import { NextResponse } from "next/server"
import { getServerSession } from "@/lib/auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { generateOrderNumber } from "@/lib/utils"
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

const orderItemSchema = z.object({
  menuItemId: z.string(),
  quantity: z.number().int().positive(),
  notes: z.string().optional(),
})

const createOrderSchema = z.object({
  childId: z.string(),
  items: z.array(orderItemSchema).min(1),
  paymentMethod: z.enum(["CASH", "PAY_LATER"]),
  notes: z.string().optional(),
  pickupTime: z.string().datetime().optional(),
})

export async function GET(request: Request) {
  try {
    const session = (await getServerSession(authOptions)) as SessionWithUser | null
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const status = searchParams.get("status")
    const date = searchParams.get("date")

    const where: any = {}

    if (session.user.role === "PARENT") {
      where.parent = { email: session.user.email }
    }

    if (status) {
      where.status = status
    }

    if (date) {
      const startOfDay = new Date(date)
      startOfDay.setHours(0, 0, 0, 0)
      const endOfDay = new Date(date)
      endOfDay.setHours(23, 59, 59, 999)
      where.orderDate = { gte: startOfDay, lte: endOfDay }
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        child: true,
        items: {
          include: { menuItem: true },
        },
      },
      orderBy: { orderDate: "desc" },
    })

    return NextResponse.json(orders)
  } catch (error) {
    console.error("Error fetching orders:", error)
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const session = (await getServerSession(authOptions)) as SessionWithUser | null
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const validated = createOrderSchema.parse(body)

    const parent = await prisma.parent.findUnique({
      where: { email: session.user.email! },
    })

    if (!parent) {
      return NextResponse.json({ error: "Parent not found" }, { status: 404 })
    }

    const child = await prisma.child.findFirst({
      where: { id: validated.childId, parentId: parent.id },
    })

    if (!child) {
      return NextResponse.json({ error: "Child not found" }, { status: 404 })
    }

    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: validated.items.map((i) => i.menuItemId) } },
      include: { stockLevel: true },
    })

    let totalAmount = 0
    const orderItems = validated.items.map((item) => {
      const menuItem = menuItems.find((m) => m.id === item.menuItemId)
      if (!menuItem) throw new Error(`Menu item ${item.menuItemId} not found`)
      if (!menuItem.isAvailable) throw new Error(`${menuItem.name} is not available`)
      if (menuItem.stockLevel && menuItem.stockLevel.quantity < item.quantity) {
        throw new Error(`Insufficient stock for ${menuItem.name}`)
      }
      const unitPrice = Number(menuItem.price)
      totalAmount += unitPrice * item.quantity
      return {
        menuItemId: menuItem.id,
        quantity: item.quantity,
        unitPrice,
        notes: item.notes,
      }
    })

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        parentId: parent.id,
        childId: child.id,
        paymentMethod: validated.paymentMethod,
        totalAmount,
        notes: validated.notes,
        pickupTime: validated.pickupTime ? new Date(validated.pickupTime) : null,
        items: { create: orderItems },
      },
      include: {
        child: true,
        items: { include: { menuItem: true } },
      },
    })

    return NextResponse.json(order, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors }, { status: 400 })
    }
    console.error("Error creating order:", error)
    return NextResponse.json({ error: error instanceof Error ? error.message : "Failed to create order" }, { status: 500 })
  }
}