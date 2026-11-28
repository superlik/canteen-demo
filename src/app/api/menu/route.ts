import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

// SQLite stores allergens/dietaryInfo as JSON strings; parse them into arrays.
function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      include: {
        menuItems: {
          where: { isAvailable: true },
          include: {
            stockLevel: true,
          },
          orderBy: { displayOrder: "asc" },
        },
      },
      orderBy: { displayOrder: "asc" },
    })

    const serialized = categories.map((category) => ({
      ...category,
      menuItems: category.menuItems.map((item) => ({
        ...item,
        allergens: parseJsonArray(item.allergens),
        dietaryInfo: parseJsonArray(item.dietaryInfo),
      })),
    }))

    return NextResponse.json(serialized)
  } catch (error) {
    console.error("Error fetching menu:", error)
    return NextResponse.json({ error: "Failed to fetch menu" }, { status: 500 })
  }
}