import { PrismaAdapter } from "@auth/prisma-adapter"
import NextAuth, { NextAuthOptions, getServerSession as nextAuthGetServerSession } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import EmailProvider from "next-auth/providers/email"
import { prisma } from "@/lib/prisma"
import { sendVerificationRequest } from "@/lib/email"
import bcrypt from "bcryptjs"

const isDemoMode = process.env.DEMO_MODE === "true"

const providers: NextAuthOptions["providers"] = []

if (isDemoMode) {
  // Demo mode: Use credentials provider for instant login without email
  providers.push(
    CredentialsProvider({
      name: "Demo Login",
      id: "demo",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "parent@demo.com" },
        role: { label: "Role", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email) return null

        // Find or create demo user (auto-provisioning for any email in demo mode)
        const email = credentials.email
        let user = await prisma.user.findUnique({ where: { email } })

        if (!user) {
          const role = credentials.role || (email.includes("staff") ? "STAFF" : email.includes("admin") ? "ADMIN" : "PARENT")
          const name = email.split("@")[0].replace(/[._]/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())

          user = await prisma.user.create({
            data: {
              email,
              name,
              role: role as any,
            },
          })
        }

        // Keep a matching Parent row for parent-role users (upsert = safe on re-login)
        if (user.role === "PARENT") {
          await prisma.parent.upsert({
            where: { email },
            update: {},
            create: {
              email,
              name: user.name ?? email,
              role: "PARENT",
            },
          })
        }

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        }
      },
    })
  )
} else {
  // Production mode: Use email magic link
  providers.push(
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
      sendVerificationRequest,
    })
  )
}

const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  providers,
  session: {
    // Credentials (demo) sign-in only works with the JWT strategy; the
    // production magic-link flow uses database sessions.
    strategy: isDemoMode ? "jwt" : "database",
  },
  pages: {
    signIn: "/auth/signin",
    verifyRequest: "/auth/verify-request",
    error: "/auth/error",
  },
  callbacks: {
    async signIn({ user, account }) {
      // No account object => credentials (demo) sign-in.
      if (!account) return true
      if (account.provider === "email" || account.provider === "demo") {
        return true
      }
      return false
    },
    async jwt({ token, user }) {
      if (user?.email) {
        token.id = user.id
        const dbUser = await prisma.user.findUnique({
          where: { email: user.email },
          select: { role: true },
        })
        if (dbUser) token.role = dbUser.role
      }
      return token
    },
    async session({ session, token, user }) {
      if (session.user) {
        if (isDemoMode) {
          (session.user as any).id = token.id as string
          (session.user as any).role = token.role as string
        } else if (user) {
          (session.user as any).id = user.id
          const dbUser = await prisma.user.findUnique({
            where: { id: user.id },
            select: { role: true },
          })
          if (dbUser) {
            (session.user as any).role = dbUser.role
          }
        }
      }
      return session
    },
  },
}

const handler = NextAuth(authOptions)

export { handler as GET, handler as POST }
export { authOptions }
export const getServerSession = nextAuthGetServerSession