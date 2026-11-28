"use client"

import { useSession } from "next-auth/react"
import { signIn } from "next-auth/react"
import { useEffect, useState } from "react"
import { ParentHeader } from "@/components/layout/ParentHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import { RefreshCw, ChevronDown, ChevronUp, Eye } from "lucide-react"
import Link from "next/link"

interface OrderItem {
  id: string
  quantity: number
  unitPrice: number
  notes: string | null
  menuItem: {
    id: string
    name: string
    imageUrl: string | null
  }
}

interface Order {
  id: string
  orderNumber: string
  status: string
  paymentMethod: string
  totalAmount: number
  notes: string | null
  orderDate: string
  pickupTime: string | null
  completedAt: string | null
  child: {
    id: string
    name: string
    className: string
  }
  items: OrderItem[]
}

export default function OrdersPage() {
  const { data: session, status } = useSession()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (status === "unauthenticated") {
      signIn("email", { callbackUrl: "/orders" })
    }
  }, [status, signIn])

  useEffect(() => {
    if (session) {
      fetchOrders()
    }
  }, [session])

  const fetchOrders = async () => {
    try {
      const response = await fetch("/api/orders")
      if (response.ok) {
        const data = await response.json()
        setOrders(data)
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleOrder = (orderId: string) => {
    setExpandedOrders((prev) => {
      const next = new Set(prev)
      if (next.has(orderId)) {
        next.delete(orderId)
      } else {
        next.add(orderId)
      }
      return next
    })
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <Badge variant="warning">{status}</Badge>
      case "CONFIRMED":
        return <Badge variant="info">{status}</Badge>
      case "PREPARING":
        return <Badge variant="default">{status}</Badge>
      case "READY":
        return <Badge variant="success">{status}</Badge>
      case "COMPLETED":
        return <Badge variant="success">{status}</Badge>
      case "CANCELLED":
        return <Badge variant="destructive">{status}</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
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
    <div className="min-h-screen bg-zinc-50">
      <ParentHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">Order History</h1>
            <p className="mt-1 text-zinc-500">View your past and current orders</p>
          </div>
          <Button variant="outline" onClick={fetchOrders} isLoading={loading}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <svg className="h-12 w-12 mx-auto text-zinc-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v4m0 0h12m-12 0l1.586 1.586A2 2 0 008 14.414V20a2 2 0 002 2h8a2 2 0 002-2v-5.586A2 2 0 0016 14.414L17.414 13" />
              </svg>
              <h3 className="text-lg font-medium text-zinc-900 mb-2">No orders yet</h3>
              <p className="text-zinc-500 mb-6">When you place an order, it will appear here.</p>
              <Link href="/menu">
                <Button>Browse Menu</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrders.has(order.id)
              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="cursor-pointer" onClick={() => toggleOrder(order.id)}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-sm text-zinc-500">{order.orderNumber}</span>
                            {getStatusBadge(order.status)}
                            <span className="text-sm text-zinc-500">•</span>
                            <span className="text-sm text-zinc-500">{formatDateTime(order.orderDate)}</span>
                          </div>
                          <p className="mt-1 text-sm text-zinc-600">
                            {order.child.name} • {order.child.className} • {order.paymentMethod === "PAY_LATER" ? "Pay Later" : "Cash"}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold text-zinc-900">{formatCurrency(order.totalAmount)}</p>
                          <p className="text-sm text-zinc-500">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                        </div>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-zinc-400">
                        <span className="text-sm">Click to expand</span>
                        {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                      </div>
                    </div>
                  </CardHeader>

                  {isExpanded && (
                    <CardContent className="pt-0">
                      <div className="space-y-3 border-t border-zinc-200 pt-4">
                        {order.items.map((item) => (
                          <div key={item.id} className="flex gap-4">
                            <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-zinc-100 overflow-hidden">
                              {item.menuItem.imageUrl ? (
                                <img src={item.menuItem.imageUrl} alt={item.menuItem.name} className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-zinc-400">
                                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-zinc-900">{item.menuItem.name}</p>
                              <p className="text-sm text-zinc-500">Qty: {item.quantity} × {formatCurrency(item.unitPrice)}</p>
                              {item.notes && <p className="text-sm text-zinc-600 italic">"{item.notes}"</p>}
                            </div>
                            <div className="text-right font-medium text-zinc-900">
                              {formatCurrency(item.unitPrice * item.quantity)}
                            </div>
                          </div>
                        ))}
                        {order.notes && (
                          <div className="pt-4 border-t border-zinc-200">
                            <p className="text-sm text-zinc-600"><strong>Notes:</strong> {order.notes}</p>
                          </div>
                        )}
                        {order.pickupTime && (
                          <div className="pt-4 border-t border-zinc-200">
                            <p className="text-sm text-zinc-600"><strong>Pickup:</strong> {formatDateTime(order.pickupTime)}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}