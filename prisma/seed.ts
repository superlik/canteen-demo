import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("🌱 Seeding demo data...")

  // Create demo users (Parents)
  const parentPassword = await bcrypt.hash("demo123", 10)
  
  const parent1 = await prisma.parent.upsert({
    where: { email: "parent@demo.com" },
    update: {},
    create: {
      email: "parent@demo.com",
      name: "Demo Parent",
      phone: "+64 21 123 4567",
      passwordHash: parentPassword,
      role: "PARENT",
    },
  })

  const parent2 = await prisma.parent.upsert({
    where: { email: "parent2@demo.com" },
    update: {},
    create: {
      email: "parent2@demo.com",
      name: "Jane Smith",
      phone: "+64 21 987 6543",
      passwordHash: parentPassword,
      role: "PARENT",
    },
  })

  // Create demo children
  const child1 = await prisma.child.upsert({
    where: { id: "child-1" },
    update: {},
    create: {
      id: "child-1",
      name: "Alex Johnson",
      className: "Room 5",
      parentId: parent1.id,
    },
  })

  const child2 = await prisma.child.upsert({
    where: { id: "child-2" },
    update: {},
    create: {
      id: "child-2",
      name: "Sam Johnson",
      className: "Room 3",
      parentId: parent1.id,
    },
  })

  const child3 = await prisma.child.upsert({
    where: { id: "child-3" },
    update: {},
    create: {
      id: "child-3",
      name: "Emma Smith",
      className: "Room 7",
      parentId: parent2.id,
    },
  })

  // Create demo staff user
  const staffPassword = await bcrypt.hash("staff123", 10)
  
  await prisma.user.upsert({
    where: { email: "staff@demo.com" },
    update: {},
    create: {
      email: "staff@demo.com",
      name: "Demo Staff",
      role: "STAFF",
    },
  })

  // Create admin user
  await prisma.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: {
      email: "admin@demo.com",
      name: "Demo Admin",
      role: "ADMIN",
    },
  })

  // Create categories
  const hotFood = await prisma.category.upsert({
    where: { name: "Hot Food" },
    update: {},
    create: {
      name: "Hot Food",
      description: "Warm meals and hot dishes",
      displayOrder: 1,
      isActive: true,
    },
  })

  const snacks = await prisma.category.upsert({
    where: { name: "Snacks" },
    update: {},
    create: {
      name: "Snacks",
      description: "Healthy snacks and treats",
      displayOrder: 2,
      isActive: true,
    },
  })

  const drinks = await prisma.category.upsert({
    where: { name: "Drinks" },
    update: {},
    create: {
      name: "Drinks",
      description: "Beverages and refreshments",
      displayOrder: 3,
      isActive: true,
    },
  })

  const bakery = await prisma.category.upsert({
    where: { name: "Bakery" },
    update: {},
    create: {
      name: "Bakery",
      description: "Fresh baked goods",
      displayOrder: 4,
      isActive: true,
    },
  })

  // Create menu items
  const menuItems = [
    // Hot Food
    { name: "Mac & Cheese", description: "Creamy macaroni with cheese sauce", price: 4.50, categoryId: hotFood.id, allergens: JSON.stringify(["gluten", "dairy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 1 },
    { name: "Chicken Nuggets (6)", description: "Crispy baked chicken nuggets", price: 5.00, categoryId: hotFood.id, allergens: JSON.stringify(["gluten"]), dietaryInfo: JSON.stringify([]), displayOrder: 2 },
    { name: "Beef Burger", description: "Beef patty with lettuce and tomato", price: 5.50, categoryId: hotFood.id, allergens: JSON.stringify(["gluten"]), dietaryInfo: JSON.stringify([]), displayOrder: 3 },
    { name: "Vegetarian Burger", description: "Plant-based patty with salad", price: 5.50, categoryId: hotFood.id, allergens: JSON.stringify(["gluten", "soy"]), dietaryInfo: JSON.stringify(["vegetarian", "vegan"]), displayOrder: 4 },
    { name: "Butter Chicken & Rice", description: "Mild butter chicken with steamed rice", price: 6.00, categoryId: hotFood.id, allergens: JSON.stringify(["dairy"]), dietaryInfo: JSON.stringify(["halal"]), displayOrder: 5 },
    { name: "Spaghetti Bolognese", description: "Classic pasta with beef mince sauce", price: 5.00, categoryId: hotFood.id, allergens: JSON.stringify(["gluten"]), dietaryInfo: JSON.stringify([]), displayOrder: 6 },

    // Snacks
    { name: "Apple Slices", description: "Fresh apple slices with lemon", price: 1.50, categoryId: snacks.id, allergens: JSON.stringify([]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 1 },
    { name: "Carrot Sticks & Hummus", description: "Fresh carrots with hummus dip", price: 2.00, categoryId: snacks.id, allergens: JSON.stringify(["sesame"]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 2 },
    { name: "Yogurt Pouch", description: "Vanilla yogurt squeeze pouch", price: 2.50, categoryId: snacks.id, allergens: JSON.stringify(["dairy"]), dietaryInfo: JSON.stringify(["vegetarian", "gluten-free"]), displayOrder: 3 },
    { name: "Cheese & Crackers", description: "Cheddar cheese with rice crackers", price: 2.50, categoryId: snacks.id, allergens: JSON.stringify(["dairy", "gluten"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 4 },
    { name: "Popcorn", description: "Lightly salted popcorn", price: 1.50, categoryId: snacks.id, allergens: JSON.stringify([]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 5 },
    { name: "Fruit Salad Cup", description: "Seasonal fresh fruit mix", price: 3.00, categoryId: snacks.id, allergens: JSON.stringify([]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 6 },

    // Drinks
    { name: "Water Bottle (500ml)", description: "Natural spring water", price: 1.50, categoryId: drinks.id, allergens: JSON.stringify([]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 1 },
    { name: "Apple Juice (250ml)", description: "100% pure apple juice", price: 2.00, categoryId: drinks.id, allergens: JSON.stringify([]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 2 },
    { name: "Orange Juice (250ml)", description: "100% pure orange juice", price: 2.00, categoryId: drinks.id, allergens: JSON.stringify([]), dietaryInfo: JSON.stringify(["vegetarian", "vegan", "gluten-free"]), displayOrder: 3 },
    { name: "Milk (250ml)", description: "Fresh low-fat milk", price: 2.00, categoryId: drinks.id, allergens: JSON.stringify(["dairy"]), dietaryInfo: JSON.stringify(["vegetarian", "gluten-free"]), displayOrder: 4 },
    { name: "Chocolate Milk (250ml)", description: "Low-fat chocolate milk", price: 2.50, categoryId: drinks.id, allergens: JSON.stringify(["dairy"]), dietaryInfo: JSON.stringify(["vegetarian", "gluten-free"]), displayOrder: 5 },
    { name: "Up & Go", description: "Liquid breakfast drink", price: 3.00, categoryId: drinks.id, allergens: JSON.stringify(["dairy", "gluten", "soy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 6 },

    // Bakery
    { name: "Banana Muffin", description: "Freshly baked banana muffin", price: 3.00, categoryId: bakery.id, allergens: JSON.stringify(["gluten", "egg", "dairy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 1 },
    { name: "Blueberry Muffin", description: "Freshly baked blueberry muffin", price: 3.00, categoryId: bakery.id, allergens: JSON.stringify(["gluten", "egg", "dairy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 2 },
    { name: "Scroll (Cheese)", description: "Savoury cheese scroll", price: 3.50, categoryId: bakery.id, allergens: JSON.stringify(["gluten", "dairy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 3 },
    { name: "Scroll (Ham & Cheese)", description: "Ham and cheese scroll", price: 3.50, categoryId: bakery.id, allergens: JSON.stringify(["gluten", "dairy"]), dietaryInfo: JSON.stringify([]), displayOrder: 4 },
    { name: "Cookie (Choc Chip)", description: "Fresh chocolate chip cookie", price: 2.00, categoryId: bakery.id, allergens: JSON.stringify(["gluten", "egg", "dairy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 5 },
    { name: "Scone (Date)", description: "Date scone with butter", price: 3.00, categoryId: bakery.id, allergens: JSON.stringify(["gluten", "egg", "dairy"]), dietaryInfo: JSON.stringify(["vegetarian"]), displayOrder: 6 },
  ]

  for (const item of menuItems) {
    const created = await prisma.menuItem.upsert({
      where: { id: `menu-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` },
      update: {},
      create: {
        id: `menu-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        ...item,
        isAvailable: true,
      },
    })
    // Create stock level for each menu item
    await prisma.stockLevel.upsert({
      where: { menuItemId: created.id },
      update: {},
      create: {
        menuItemId: created.id,
        quantity: 50,
        lowStockThreshold: 10,
      },
    })
  }

  // Create sample orders (using upsert to handle re-runs)
  const macAndCheese = await prisma.menuItem.findFirst({ where: { name: "Mac & Cheese" } })
  const appleJuice = await prisma.menuItem.findFirst({ where: { name: "Apple Juice (250ml)" } })
  const bananaMuffin = await prisma.menuItem.findFirst({ where: { name: "Banana Muffin" } })

  await prisma.order.upsert({
    where: { orderNumber: "ORD-261128-ABCD" },
    update: {},
    create: {
      orderNumber: "ORD-261128-ABCD",
      parentId: parent1.id,
      childId: child1.id,
      status: "COMPLETED",
      paymentMethod: "CASH",
      totalAmount: 12.50,
      orderDate: new Date("2026-11-25T08:30:00"),
      completedAt: new Date("2026-11-25T12:15:00"),
      items: {
        create: [
          { menuItemId: macAndCheese!.id, quantity: 1, unitPrice: 4.50 },
          { menuItemId: appleJuice!.id, quantity: 1, unitPrice: 2.00 },
          { menuItemId: bananaMuffin!.id, quantity: 1, unitPrice: 3.00 },
        ],
      },
    },
  })

  const chickenNuggets = await prisma.menuItem.findFirst({ where: { name: "Chicken Nuggets (6)" } })
  const waterBottle = await prisma.menuItem.findFirst({ where: { name: "Water Bottle (500ml)" } })
  const fruitSalad = await prisma.menuItem.findFirst({ where: { name: "Fruit Salad Cup" } })

  await prisma.order.upsert({
    where: { orderNumber: "ORD-261128-EFGH" },
    update: {},
    create: {
      orderNumber: "ORD-261128-EFGH",
      parentId: parent1.id,
      childId: child2.id,
      status: "READY",
      paymentMethod: "PAY_LATER",
      totalAmount: 10.50,
      orderDate: new Date("2026-11-28T08:45:00"),
      pickupTime: new Date("2026-11-28T12:30:00"),
      items: {
        create: [
          { menuItemId: chickenNuggets!.id, quantity: 1, unitPrice: 5.00 },
          { menuItemId: waterBottle!.id, quantity: 1, unitPrice: 1.50 },
          { menuItemId: fruitSalad!.id, quantity: 1, unitPrice: 3.00 },
        ],
      },
    },
  })

  const vegBurger = await prisma.menuItem.findFirst({ where: { name: "Vegetarian Burger" } })
  const orangeJuice = await prisma.menuItem.findFirst({ where: { name: "Orange Juice (250ml)" } })
  const popcorn = await prisma.menuItem.findFirst({ where: { name: "Popcorn" } })

  await prisma.order.upsert({
    where: { orderNumber: "ORD-261128-IJKL" },
    update: {},
    create: {
      orderNumber: "ORD-261128-IJKL",
      parentId: parent2.id,
      childId: child3.id,
      status: "PENDING",
      paymentMethod: "CASH",
      totalAmount: 11.00,
      orderDate: new Date("2026-11-28T08:50:00"),
      pickupTime: new Date("2026-11-28T12:30:00"),
      items: {
        create: [
          { menuItemId: vegBurger!.id, quantity: 1, unitPrice: 5.50 },
          { menuItemId: orangeJuice!.id, quantity: 1, unitPrice: 2.00 },
          { menuItemId: popcorn!.id, quantity: 1, unitPrice: 1.50 },
        ],
      },
    },
  })

  console.log("✅ Demo data seeded successfully!")
  console.log("📧 Demo accounts:")
  console.log("   Parent: parent@demo.com / demo123")
  console.log("   Staff:  staff@demo.com / staff123")
  console.log("   Admin:  admin@demo.com / admin123")
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })