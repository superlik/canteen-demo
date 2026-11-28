"use client"

import { useSession } from "next-auth/react"
import { signIn } from "next-auth/react"
import { useEffect, useState } from "react"
import { StaffHeader } from "@/components/layout/StaffHeader"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Select } from "@/components/ui/Select"
import { Input } from "@/components/ui/Input"
import { formatCurrency, formatDateTime } from "@/lib/utils"
import { RefreshCw, ChevronDown, ChevronUp, Loader2, CheckCircle, Package, Clock, X } from "lucide-react"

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
  parent: {
    name: string
    phone: string | null
    email: string
  }
  child: {
    id: string
    name: string
    className: string
  }
  items: OrderItem[]
}

export default function StaffOrdersPage() {
  const { data: session, status } = useSession()
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0])
  const [statusFilter, setStatusFilter] = useState<string>("")
  const [expandedOrders, setExpandedOrders] = useState<Set<string>>(new Set())
  const [updatingOrders, setUpdatingOrders] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (status === "unauthenticated") {
      signIn("email", { callbackUrl: "/staff/orders" })
    }
  }, [status, signIn])

  useEffect(() => {
    if (session) {
      fetchOrders()
    }
  }, [session, selectedDate, statusFilter])

  const fetchOrders = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ date: selectedDate })
      if (statusFilter) params.append("status", statusFilter)
      const response = await fetch(`/api/staff/orders?${params}`)
      if (response.ok) {
        const result = await response.json()
        setOrders(result.orders)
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

  const statusFlow = ["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED"]

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    setUpdatingOrders((prev) => new Set(prev).add(orderId))
    try {
      const response = await fetch("/api/staff/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status: newStatus }),
      })
      if (response.ok) {
        fetchOrders()
      }
    } catch (error) {
      console.error("Failed to update order:", error)
    } finally {
      setUpdatingOrders((prev) => {
        const next = new Set(prev)
        next.delete(orderId)
        return next
      })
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
      <StaffHeader />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-zinc-900">All Orders</h1>
            <p className="mt-1 text-zinc-500">Manage and track all orders for {new Date(selectedDate).toLocaleDateString("en-NZ", { weekday: "long", day: "numeric", month: "long" })}</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 w-40"
            />
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              options={[
                { value: "", label: "All Statuses" },
                { value: "PENDING", label: "Pending" },
                { value: "CONFIRMED", label: "Confirmed" },
                { value: "PREPARING", label: "Preparing" },
                { value: "READY", label: "Ready" },
                { value: "COMPLETED", label: "Completed" },
                { value: "CANCELLED", label: "Cancelled" },
              ]}
              className="w-40"
            />
            <Button variant="outline" onClick={fetchOrders} isLoading={loading}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </div>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="h-12 w-12 mx-auto text-zinc-300 mb-4" />
              <h3 className="text-lg font-medium text-zinc-900 mb-2">No orders found</h3>
              <p className="text-zinc-500">No orders match your filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const isExpanded = expandedOrders.has(order.id)
              const currentStatusIndex = statusFlow.indexOf(order.status)
              const nextStatus = currentStatusIndex < statusFlow.length - 1 ? statusFlow[currentStatusIndex + 1] : null
              const isUpdating = updatingOrders.has(order.id)

              return (
                <Card key={order.id} className="overflow-hidden">
                  <CardHeader className="cursor-pointer pb-2" onClick={() => toggleOrder(order.id)}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="font-mono text-sm text-zinc-500">{order.orderNumber}</span>
                        {getStatusBadge(order.status)}
                        <span className="text-sm text-zinc-500">•</span>
                        <span className="text-sm text-zinc-500">{formatDateTime(order.orderDate)}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right hidden sm:block">
                          <p className="text-lg font-bold text-zinc-900">{formatCurrency(order.totalAmount)}</p>
                          <p className="text-sm text-zinc-500">{order.items.length} item{order.items.length !== 1 ? "s" : ""}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          {nextStatus && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleStatusChange(order.id, nextStatus)
                              }}
                              disabled={isUpdating}
                              isLoading={isUpdating}
                            >
                              {isUpdating ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <>
                                  Next: {nextStatus}
                                  <ChevronDown className="h-4 w-4 ml-1" />
                                </>
                              )}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-sm text-zinc-500">
                      <div className="flex items-center gap-4">
                        <span>{order.child.name}</span>
                        <span className="px-2 py-0.5 bg-zinc-100 rounded">{order.child.className}</span>
                        <span>{order.parent.name}</span>
                        {order.parent.phone && <span>{order.parent.phone}</span>}
                        <span className="capitalize">{order.paymentMethod.toLowerCase().replace("_", " ")}</span>
                      </div>
                      <span>{isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}</span>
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
                          <div className="pt-4 border-t border-zinc-200 bg-zinc-50 rounded p-3">
                            <p className="text-sm text-zinc-600"><strong>Parent Notes:</strong> {order.notes}</p>
                          </div>
                        )}
                        {order.pickupTime && (
                          <div className="pt-4 border-t border-zinc-200">
                            <p className="text-sm text-zinc-600"><strong>Requested Pickup:</strong> {formatDateTime(order.pickupTime)}</p>
                          </div>
                        )}
                        {order.completedAt && (
                          <div className="pt-4 border-t border-zinc-200">
                            <p className="text-sm text-zinc-600"><strong>Completed:</strong> {formatDateTime(order.completedAt)}</p>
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