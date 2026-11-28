import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { CartProvider } from "@/components/layout/CartProvider"

interface SessionUser {
  id: string
  name?: string | null
  email?: string | null
  image?: string | null
  role: string
}

interface SessionWithUser {
  user: SessionUser
  expires: string
}

export default async function ParentLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = (await getServerSession(authOptions)) as SessionWithUser | null
  
  if (!session?.user) {
    redirect("/auth/signin?callbackUrl=/menu")
  }
  
  if (session.user.role === "STAFF" || session.user.role === "ADMIN") {
    redirect("/staff/dashboard")
  }

  return (
    <CartProvider>
      {children}
    </CartProvider>
  )
}