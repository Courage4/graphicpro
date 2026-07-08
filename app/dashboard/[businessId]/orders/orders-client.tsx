'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'

interface Order {
  order: {
    id: string
    orderNumber: string
    status: string
    totalPrice: string
    paymentStatus: string
    deliveryMethod: string
    createdAt: Date
    updatedAt: Date
  }
  customer: {
    id: string
    name: string
    email: string
    phone: string
  }
}

const STATUS_COLORS: Record<string, string> = {
  'pending-payment': 'bg-yellow-500/10 text-yellow-600 border-yellow-500/20',
  'paid': 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  'processing': 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  'printing': 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20',
  'finishing': 'bg-pink-500/10 text-pink-600 border-pink-500/20',
  'ready': 'bg-green-500/10 text-green-600 border-green-500/20',
  'out-for-delivery': 'bg-cyan-500/10 text-cyan-600 border-cyan-500/20',
  'completed': 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20',
  'cancelled': 'bg-red-500/10 text-red-600 border-red-500/20',
}

const STATUS_LABELS: Record<string, string> = {
  'pending-payment': 'Pending Payment',
  'paid': 'Paid',
  'processing': 'Processing',
  'printing': 'Printing',
  'finishing': 'Finishing',
  'ready': 'Ready',
  'out-for-delivery': 'Out for Delivery',
  'completed': 'Completed',
  'cancelled': 'Cancelled',
}

const PAYMENT_STATUS_COLORS: Record<string, string> = {
  'pending': 'bg-yellow-500/10 text-yellow-600',
  'paid': 'bg-green-500/10 text-green-600',
  'failed': 'bg-red-500/10 text-red-600',
  'refunded': 'bg-gray-500/10 text-gray-600',
}

export default function OrdersClient({
  businessId,
  initialOrders,
  currency = 'GHS',
}: {
  businessId: string
  initialOrders: Order[]
  currency?: string
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')

  // Filter orders
  const filteredOrders = initialOrders.filter((item) => {
    const matchesSearch =
      item.order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.customer.email.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesStatus = statusFilter === 'all' || item.order.status === statusFilter
    const matchesPayment = paymentFilter === 'all' || item.order.paymentStatus === paymentFilter

    return matchesSearch && matchesStatus && matchesPayment
  })

  // Calculate stats
  const stats = {
    total: initialOrders.length,
    pending: initialOrders.filter((o) => o.order.status === 'pending-payment').length,
    processing: initialOrders.filter((o) => 
      ['processing', 'printing', 'finishing'].includes(o.order.status)
    ).length,
    completed: initialOrders.filter((o) => o.order.status === 'completed').length,
    totalRevenue: initialOrders
      .filter((o) => o.order.paymentStatus === 'paid')
      .reduce((sum, o) => sum + parseFloat(o.order.totalPrice), 0),
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl sm:text-3xl font-bold">Orders</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1 sm:mt-2">
          Manage and track all customer orders
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4 px-4 sm:px-0">
        <Card className="p-4 sm:p-6 bg-gradient-to-br from-blue-500/10 to-blue-600/5 border-blue-500/20">
          <div className="text-xs sm:text-sm text-muted-foreground mb-1">Total Orders</div>
          <div className="text-2xl sm:text-3xl font-bold">{stats.total}</div>
        </Card>
        <Card className="p-4 sm:p-6 bg-gradient-to-br from-yellow-500/10 to-yellow-600/5 border-yellow-500/20">
          <div className="text-xs sm:text-sm text-muted-foreground mb-1">Pending</div>
          <div className="text-2xl sm:text-3xl font-bold">{stats.pending}</div>
        </Card>
        <Card className="p-4 sm:p-6 bg-gradient-to-br from-purple-500/10 to-purple-600/5 border-purple-500/20">
          <div className="text-xs sm:text-sm text-muted-foreground mb-1">In Progress</div>
          <div className="text-2xl sm:text-3xl font-bold">{stats.processing}</div>
        </Card>
        <Card className="p-4 sm:p-6 bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <div className="text-xs sm:text-sm text-muted-foreground mb-1">Completed</div>
          <div className="text-2xl sm:text-3xl font-bold">{stats.completed}</div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="mx-4 sm:mx-0 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-sm font-medium mb-2 block">Search</label>
            <Input
              type="search"
              placeholder="Order #, customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Status</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
            >
              <option value="all">All Status</option>
              <option value="pending-payment">Pending Payment</option>
              <option value="paid">Paid</option>
              <option value="processing">Processing</option>
              <option value="printing">Printing</option>
              <option value="finishing">Finishing</option>
              <option value="ready">Ready</option>
              <option value="out-for-delivery">Out for Delivery</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div>
            <label className="text-sm font-medium mb-2 block">Payment</label>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm"
            >
              <option value="all">All Payments</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <Card className="mx-4 sm:mx-0 p-8 sm:p-12 text-center">
          <div className="text-5xl sm:text-6xl mb-4">📋</div>
          <p className="text-muted-foreground mb-2">
            {searchQuery || statusFilter !== 'all' || paymentFilter !== 'all'
              ? 'No orders match your filters'
              : 'No orders yet'}
          </p>
          <p className="text-sm text-muted-foreground">
            {searchQuery || statusFilter !== 'all' || paymentFilter !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Orders will appear here when customers place them'}
          </p>
        </Card>
      ) : (
        <div className="space-y-3 sm:space-y-4 px-4 sm:px-0">
          {filteredOrders.map((item) => (
            <Link
              key={item.order.id}
              href={`/dashboard/${businessId}/orders/${item.order.id}`}
            >
              <Card className="p-4 sm:p-6 hover:border-primary hover:shadow-lg transition-all cursor-pointer">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                  {/* Order Icon */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-2xl sm:text-3xl">
                      📦
                    </div>
                  </div>

                  {/* Order Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                      <h3 className="font-bold text-base sm:text-lg font-mono">
                        {item.order.orderNumber}
                      </h3>
                      <div className="flex gap-2 flex-wrap">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${
                          STATUS_COLORS[item.order.status] || STATUS_COLORS['processing']
                        }`}>
                          {STATUS_LABELS[item.order.status] || item.order.status}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          PAYMENT_STATUS_COLORS[item.order.paymentStatus] || PAYMENT_STATUS_COLORS['pending']
                        }`}>
                          {item.order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Customer: </span>
                        <span className="font-medium">{item.customer.name}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Email: </span>
                        <span className="font-medium text-xs sm:text-sm truncate block sm:inline">
                          {item.customer.email}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Delivery: </span>
                        <span className="font-medium capitalize">{item.order.deliveryMethod}</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Amount & Date */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 pt-3 sm:pt-0 border-t sm:border-t-0">
                    <div className="text-right">
                      <div className="text-xl sm:text-2xl font-bold text-primary">
                        {currency} {parseFloat(item.order.totalPrice).toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(item.order.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Results Count */}
      {filteredOrders.length > 0 && (
        <div className="text-center text-sm text-muted-foreground px-4 sm:px-0">
          Showing {filteredOrders.length} of {initialOrders.length} orders
        </div>
      )}
    </div>
  )
}
