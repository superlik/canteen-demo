"use client"

import { useSession } from "next-auth/react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import Link from "next/link"
import { ParentHeader } from "@/components/layout/ParentHeader"
import { CartProvider, useCart } from "@/components/layout/CartProvider"
import { Button } from "@/components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Select } from "@/components/ui/Select"
import { formatCurrency } from "@/lib/utils"
import { Plus, Minus, Trash2, ArrowLeft, ArrowRight, ShoppingCart } from "lucide-react"
import { useState } from "react"

interface CartItem {
  menuItemId: string
  name: string
  price: number
  quantity: number
  notes?: string
  imageUrl?: string
  categoryName: string
}

interface Child {
  id: string
  name: string
  className: string
}

export default function CartPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { state, updateQuantity, removeItem, setChild, totalItems, totalPrice, clearCart } = useCart()
  const [children, setChildren] = useState<Child[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [notes, setNotes] = useState("")
  const [pickupTime, setPickupTime] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "PAY_LATER">("CASH")

  useEffect(() => {
    if (status === "unauthenticated") {
      signIn("email", { callbackUrl: "/cart" })
    }
  }, [status, signIn])

  useEffect(() => {
    if (session) {
      fetchChildren()
    }
  }, [session])

  const fetchChildren = async () => {
    try {
      const response = await fetch("/api/cart")
      if (response.ok) {
        const data = await response.json()
        setChildren(data.children)
        if (data.children.length > 0 && !state.childId) {
          setChild(data.children[0].id)
        } else if (state.childId) {
          setChild(state.childId)
        }
      }
    } catch (error) {
      console.error("Failed to fetch children:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!state.childId || state.items.length === 0) return

    setSubmitting(true)
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childId: state.childId,
          items: state.items.map((item) => ({
            menuItemId: item.menuItemId,
            quantity: item.quantity,
            notes: item.notes,
          })),
          paymentMethod,
          notes,
          pickupTime: pickupTime ? new Date(pickupTime).toISOString() : undefined,
        }),
      })

      if (response.ok) {
        clearCart()
        router.push("/orders")
      } else {
        const error = await response.json()
        alert(error.error || "Failed to place order")
      }
    } catch (error) {
      console.error("Checkout error:", error)
      alert("Failed to place order")
    } finally {
      setSubmitting(false)
    }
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

  return (
    <CartProvider>
      <div className="min-h-screen bg-zinc-50">
        <ParentHeader />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900">Cart</h1>
              <p className="mt-1 text-zinc-500">Review your order before checkout</p>
            </div>
            <Link
              href="/menu"
              className="flex items-center gap-2 text-primary-600 hover:text-primary-700 font-medium"
            >
              <ArrowLeft className="h-5 w-5" />
              Continue Shopping
            </Link>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Order Items ({totalItems})</CardTitle>
                </CardHeader>
                <CardContent>
                  {state.items.length === 0 ? (
                    <div className="text-center py-12 text-zinc-500">
                      <ShoppingCart className="h-12 w-12 mx-auto text-zinc-300 mb-4" />
                      <p>Your cart is empty</p>
                      <Link href="/menu" className="mt-4 inline-block text-primary-600 hover:underline">
                        Browse Menu
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {state.items.map((item) => (
                        <div key={item.menuItemId} className="flex gap-4 p-4 bg-zinc-50 rounded-lg">
                          <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-zinc-100 overflow-hidden">
                            {item.imageUrl ? (
                              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between">
                              <div>
                                <h3 className="font-medium text-zinc-900">{item.name}</h3>
                                <p className="text-sm text-zinc-500">{item.categoryName}</p>
                                <p className="text-sm font-medium text-zinc-900">{formatCurrency(item.price)} each</p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeItem(item.menuItemId)}
                                className="text-red-600 hover:text-red-700"
                                aria-label={`Remove ${item.name}`}
                              >
                                <Trash2 className="h-5 w-5" />
                              </Button>
                            </div>
                            <div className="mt-3 flex items-center gap-3">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
                                aria-label={`Decrease ${item.name} quantity`}
                              >
                                <Minus className="h-4 w-4" />
                              </Button>
                              <span className="w-10 text-center font-medium">{item.quantity}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
                                aria-label={`Increase ${item.name} quantity`}
                              >
                                <Plus className="h-4 w-4" />
                              </Button>
                              <span className="ml-auto font-medium text-zinc-900">{formatCurrency(item.price * item.quantity)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <CardTitle>Checkout</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCheckout} className="space-y-4">
                    <Select
                      label="Child"
                      value={state.childId || ""}
                      onChange={(e) => setChild(e.target.value || null)}
                      options={children.map((c) => ({ value: c.id, label: `${c.name} (${c.className})` }))}
                      placeholder="Select child"
                      required
                    />

                    <Select
                      label="Payment Method"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as "CASH" | "PAY_LATER")}
                      options={[
                        { value: "CASH", label: "Cash on Pickup" },
                        { value: "PAY_LATER", label: "Pay Later (Account)" },
                      ]}
                    />

                    <Input
                      type="datetime-local"
                      label="Pickup Time (Optional)"
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      helperText="Leave empty for ASAP"
                    />

                    <Input
                      type="text"
                      label="Notes (Optional)"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any special instructions..."
                    />

                    <div className="border-t border-zinc-200 pt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-zinc-600">Subtotal</span>
                        <span className="font-medium">{formatCurrency(totalPrice)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-zinc-600">Delivery</span>
                        <span className="font-medium">Free</span>
                      </div>
                      <div className="flex justify-between text-base font-semibold border-t border-zinc-200 pt-2">
                        <span>Total</span>
                        <span>{formatCurrency(totalPrice)}</span>
                      </div>
                    </div>

                    <Button type="submit" className="w-full" size="lg" disabled={!state.childId || state.items.length === 0 || submitting} isLoading={submitting}>
                      Place Order
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </CartProvider>
  )
}