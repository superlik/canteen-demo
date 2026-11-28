import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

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

export async function GET() {
  try {
    const session = (await getServerSession(authOptions)) as SessionWithUser | null
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const parent = await prisma.parent.findUnique({
      where: { email: session.user.email! },
      include: { children: true },
    })

    if (!parent) {
      return NextResponse.json({ error: "Parent not found" }, { status: 404 })
    }

    return NextResponse.json({ children: parent.children })
  } catch (error) {
    console.error("Error fetching cart data:", error)
    return NextResponse.json({ error: "Failed to fetch cart data" }, { status: 500 })
  }
}