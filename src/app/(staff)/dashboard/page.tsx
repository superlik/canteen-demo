"use client"

import { useSession } from "next-auth/react"
import { signIn } from "next-auth/react"
import { useEffect, useState } from "react"
import { StaffHeader } from "@/components/layout/StaffHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { formatCurrency } from "@/lib/utils"
import { RefreshCw, ChefHat, Package, Clock, AlertCircle, CheckCircle, Loader2 } from "lucide-react"
import Link from "next/link"

interface PrepQuantity {
  menuItem: {
    id: string
    name: string
    category: { name: string }
  }
  quantity: number
}

interface GroupedOrders {
  [className: string]: any[]
}

interface StaffDashboardData {
  orders: any[]
  groupedOrders: GroupedOrders
  prepQuantities: PrepQuantity[]
  date: string
}

export default function StaffDashboardPage() {
  const { data: session, status } = useSession()
  const [data, setData] = useState<StaffDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])

  useEffect(() => {
    if (status === "unauthenticated") {
      signIn("email", { callbackUrl: "/staff/dashboard" })
    }
  }, [status, signIn])

  useEffect(() => {
    if (session) {
      fetchDashboard()
    }
  }, [session, selectedDate])

  const fetchDashboard = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/staff/orders?date=${selectedDate}`)
      if (response.ok) {
        const result = await response.json()
        setData(result)
      }
    } catch (error) {
      console.error("Failed to fetch dashboard:", error)
    } finally {
      setLoading(false)
    }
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

  const getNextStatus = (status: string) => {
    const flow = ["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED"]
    const currentIndex = flow.indexOf(status)
    return currentIndex < flow.length - 1 ? flow[currentIndex + 1] : null
  }

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent" />
      </div>
    )
  }

  if (!session || !data) {
    return null
  }

  const { orders, groupedOrders, prepQuantities } = data
  const pendingCount = orders.filter((o) => ["PENDING", "CONFIRMED"].includes(o.status)).length
  const preparingCount = orders.filter((o) => o.status === "PREPARING").length
  const readyCount = orders.filter((o) => o.status === "READY").length
  const completedCount = orders.filter((o) => o.status === "COMPLETED").length
  const attentionOrders = orders.filter((o) => ["PENDING", "CONFIRMED"].includes(o.status))

  return (
    <div className="min-h-screen bg-zinc-50">
      <StaffHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">Staff Dashboard</h1>
            <p className="mt-1 text-zinc-500">Manage orders for {new Date(selectedDate).toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long" })}</p>
          </div>
          <div className="flex items-center gap-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <Button variant="outline" onClick={fetchDashboard} isLoading={loading}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        <div className="grid gap-6 mb-8 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 rounded-xl text-yellow-600">
                  <Clock className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Pending</p>
                  <p className="text-2xl font-bold text-zinc-900">{pendingCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                  <Loader2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Preparing</p>
                  <p className="text-2xl font-bold text-zinc-900">{preparingCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 rounded-xl text-green-600">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Ready</p>
                  <p className="text-2xl font-bold text-zinc-900">{readyCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-zinc-100 rounded-xl text-zinc-600">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-zinc-500">Completed</p>
                  <p className="text-2xl font-bold text-zinc-900">{completedCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Prep Quantities
              </CardTitle>
            </CardHeader>
            <CardContent>
              {prepQuantities.length === 0 ? (
                <p className="text-zinc-500 text-center py-8">No items to prepare</p>
              ) : (
                <div className="space-y-3">
                  {prepQuantities.map((item) => (
                    <div key={item.menuItem.id} className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg">
                      <div>
                        <p className="font-medium text-zinc-900">{item.menuItem.name}</p>
                        <p className="text-sm text-zinc-500">{item.menuItem.category.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-primary-600">{item.quantity}</p>
                        <p className="text-xs text-zinc-500">portions</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Needs Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              {attentionOrders.length === 0 ? (
                <p className="text-zinc-500 text-center py-8">All caught up!</p>
              ) : (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {attentionOrders.slice(0, 10).map((order) => (
                    <Link key={order.id} href="/staff/orders" className="block">
                      <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg hover:bg-zinc-100 transition-colors">
                        <div>
                          <p className="font-medium text-zinc-900">{order.orderNumber}</p>
                          <p className="text-sm text-zinc-500">{order.child.name} • {order.child.className}</p>
                        </div>
                        <div className="text-right">
                          {getStatusBadge(order.status)}
                        </div>
                      </div>
                    </Link>
                  ))}
                  {attentionOrders.length > 10 && (
                    <Link href="/staff/orders" className="block text-center text-sm text-primary-600 hover:underline mt-2">
                      View all {attentionOrders.length} orders
                    </Link>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="mt-8">
          <h2 className="text-2xl font-bold text-zinc-900 mb-4">Orders by Class</h2>
          <div className="space-y-6">
            {Object.entries(groupedOrders).map(([className, classOrders]) => (
              <Card key={className}>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center justify-between">
                    <span>{className}</span>
                    <span className="text-sm font-normal text-zinc-500">{classOrders.length} orders</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    {classOrders.map((order) => (
                      <Link key={order.id} href="/staff/orders" className="block">
                        <div className="flex items-center justify-between p-3 bg-zinc-50 rounded-lg hover:bg-zinc-100 transition-colors">
                          <div className="flex items-center gap-4">
                            {getStatusBadge(order.status)}
                            <div>
                              <p className="font-medium text-zinc-900">{order.orderNumber}</p>
                              <p className="text-sm text-zinc-500">{order.child.name} • {order.items.length} items • {formatCurrency(order.totalAmount)}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {getNextStatus(order.status) && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={(e) => {
                                  e.preventDefault()
                                  updateOrderStatus(order.id, getNextStatus(order.status)!)
                                }}
                              >
                                Next: {getNextStatus(order.status)}
                              </Button>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )

  function updateOrderStatus(orderId: string, status: string) {
    fetch("/api/staff/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, status }),
    }).then(() => fetchDashboard())
  }
}