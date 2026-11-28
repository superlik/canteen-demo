import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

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

const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED", "CANCELLED"]),
})

export async function GET(request: Request) {
  try {
    const session = (await getServerSession(authOptions)) as SessionWithUser | null
    if (!session?.user || (session.user.role !== "STAFF" && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get("date") || new Date().toISOString().split("T")[0]
    const status = searchParams.get("status")

    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)
    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    const where: any = {
      orderDate: { gte: startOfDay, lte: endOfDay },
    }

    if (status) {
      where.status = status
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        parent: { select: { name: true, phone: true, email: true } },
        child: true,
        items: { include: { menuItem: true } },
      },
      orderBy: [{ status: "asc" }, { orderDate: "asc" }],
    })

    const groupedOrders = orders.reduce((acc, order) => {
      const className = order.child.className
      if (!acc[className]) {
        acc[className] = []
      }
      acc[className].push(order)
      return acc
    }, {} as Record<string, typeof orders>)

    const prepQuantities = orders
      .filter((o) => ["CONFIRMED", "PREPARING", "READY"].includes(o.status))
      .flatMap((o) => o.items)
      .reduce((acc, item) => {
        const key = item.menuItemId
        if (!acc[key]) {
          acc[key] = { menuItem: item.menuItem, quantity: 0 }
        }
        acc[key].quantity += item.quantity
        return acc
      }, {} as Record<string, { menuItem: any; quantity: number }>)

    return NextResponse.json({
      orders,
      groupedOrders,
      prepQuantities: Object.values(prepQuantities),
      date,
    })
  } catch (error) {
    console.error("Error fetching staff orders:", error)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }
}

export async function PATCH(request: Request) {
  try {
    const session = (await getServerSession(authOptions)) as SessionWithUser | null
    if (!session?.user || (session.user.role !== "STAFF" && session.user.role !== "ADMIN")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { orderId, ...data } = body
    const validated = updateOrderStatusSchema.parse(data)

    const updateData: any = { status: validated.status }
    if (validated.status === "COMPLETED") {
      updateData.completedAt = new Date()
    }

    const order = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        child: true,
        items: { include: { menuItem: true } },
      },
    })

    return NextResponse.json(order)
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error("Error updating order:", error)
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 })
  }
}