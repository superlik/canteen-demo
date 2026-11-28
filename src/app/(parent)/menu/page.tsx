"use client"

import { useSession } from "next-auth/react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { ParentHeader } from "@/components/layout/ParentHeader"
import { CartProvider } from "@/components/layout/CartProvider"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Badge } from "@/components/ui/Badge"
import { useCart } from "@/components/layout/CartProvider"
import { formatCurrency } from "@/lib/utils"
import { Plus, Minus, ShoppingCart, ArrowRight, CheckCircle } from "lucide-react"
import { useState } from "react"
import Link from "next/link"

interface MenuItem {
  id: string
  name: string
  description: string | null
  price: number
  imageUrl: string | null
  categoryName: string
  allergens: string[]
  dietaryInfo: string[]
  stockLevel: { quantity: number; lowStockThreshold: number } | null
}

interface Category {
  id: string
  name: string
  menuItems: MenuItem[]
}

export default function MenuPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { addItem, totalItems } = useCart()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [addedItem, setAddedItem] = useState<string | null>(null)

  useEffect(() => {
    if (status === "unauthenticated") {
      signIn("email", { callbackUrl: "/menu" })
    }
  }, [status, signIn])

  useEffect(() => {
    if (session) {
      fetchMenu()
    }
  }, [session])

  const fetchMenu = async () => {
    try {
      const response = await fetch("/api/menu")
      if (response.ok) {
        const data = await response.json()
        setCategories(data)
        if (data.length > 0 && !selectedCategory) {
          setSelectedCategory(data[0].id)
        }
      }
    } catch (error) {
      console.error("Failed to fetch menu:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = (item: MenuItem) => {
    if (item.stockLevel && item.stockLevel.quantity <= 0) return
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: 1,
      categoryName: item.categoryName,
      imageUrl: item.imageUrl || undefined,
    })
    setAddedItem(item.id)
    setTimeout(() => setAddedItem(null), 2000)
  }

  const handleQuantityChange = (item: MenuItem, delta: number) => {
    const newQty = delta + 1
    if (item.stockLevel && newQty > item.stockLevel.quantity) return
    addItem({
      menuItemId: item.id,
      name: item.name,
      price: item.price,
      quantity: newQty,
      categoryName: item.categoryName,
      imageUrl: item.imageUrl || undefined,
    })
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
      </div>
    )
  }

  if (!session) {
    return null
  }

  const currentCategory = categories.find((c) => c.id === selectedCategory)

  return (
    <CartProvider>
      <div className="min-h-screen bg-zinc-50">
        <ParentHeader />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-zinc-900">Menu</h1>
            <p className="mt-1 text-zinc-500">Select items for your child's order</p>
          </div>

          <div className="flex gap-8">
            <aside className="w-48 flex-shrink-0">
              <nav className="sticky top-24 space-y-1" aria-label="Menu categories">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      selectedCategory === category.id
                        ? "bg-primary-100 text-primary-700"
                        : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                    }`}
                    aria-current={selectedCategory === category.id ? "page" : undefined}
                  >
                    {category.name}
                    <span className="ml-2 text-xs text-zinc-400">{category.menuItems.length}</span>
                  </button>
                ))}
              </nav>
            </aside>

            <div className="flex-1 min-w-0">
              {currentCategory ? (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-semibold text-zinc-900">{currentCategory.name}</h2>
                    {totalItems > 0 && (
                      <Link
                        href="/cart"
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                      >
                        <ShoppingCart className="h-5 w-5" />
                        <span>Cart ({totalItems})</span>
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>

                  {currentCategory.menuItems.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500">
                      <p>No items available in this category</p>
                    </div>
                  ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {currentCategory.menuItems.map((item) => (
                        <Card key={item.id} className="relative">
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <div className="flex-shrink-0 w-20 h-20 rounded-lg bg-zinc-100 overflow-hidden">
                                {item.imageUrl ? (
                                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                    <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <h3 className="font-medium text-zinc-900 truncate">{item.name}</h3>
                                {item.description && (
                                  <p className="mt-1 text-sm text-zinc-500 line-clamp-2">{item.description}</p>
                                )}
                                <div className="mt-2 flex flex-wrap gap-1">
                                  {item.allergens.slice(0, 3).map((allergen) => (
                                    <Badge key={allergen} variant="outline" className="text-xs">
                                      {allergen}
                                    </Badge>
                                  ))}
                                  {item.dietaryInfo.slice(0, 2).map((diet) => (
                                    <Badge key={diet} variant="info" className="text-xs">
                                      {diet}
                                    </Badge>
                                  ))}
                                </div>
                                <div className="mt-3 flex items-center justify-between">
                                  <span className="text-lg font-bold text-zinc-900">{formatCurrency(item.price)}</span>
                                  <div className="flex items-center gap-2">
                                    {addedItem === item.id ? (
                                      <Button variant="ghost" size="sm" className="text-green-600" disabled>
                                        <CheckCircle className="h-4 w-4" />
                                        Added
                                      </Button>
                                    ) : item.stockLevel && item.stockLevel.quantity <= 0 ? (
                                      <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
                                    ) : (
<Button
                                          size="sm"
                                          onClick={() => handleAddToCart(item)}
                                          disabled={!!(item.stockLevel && item.stockLevel.quantity <= 0)}
                                          aria-label={`Add ${item.name} to cart`}
                                        >
                                        <Plus className="h-4 w-4" />
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-zinc-500">
                  <p>Select a category to view items</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </CartProvider>
  )
}