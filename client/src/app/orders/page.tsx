'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Package, Eye, Download, Truck, CheckCircle, Clock, XCircle } from '@/components/ui/icons'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import { saveAs } from 'file-saver'
import SpotlightCard from '@/components/ui/spotlight-card'
import FadeContent from '@/components/ui/fade-content'
import InvoicePreview from '@/components/InvoicePreview'
import { useAuthStore } from '@/store/useAuthStore'
import { ordersAPI } from '@/lib/api'

interface OrderItem {
  _id: string
  product: {
    _id: string
    name: string
    description: string
    price: number
    image?: string
  }
  quantity: number
  price: number
}

interface Order {
  _id: string
  orderNumber: string
  items: OrderItem[]
  totalAmount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  shippingAddress: {
    firstName: string
    lastName: string
    address: string
    city: string
    state: string
    zipCode: string
    country: string
  }
  paymentMethod: string
  createdAt: string
  updatedAt: string
}

const orderStatusConfig = {
  pending: {
    label: 'Pending',
    icon: Clock,
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-400/20',
    borderColor: 'border-yellow-400/30'
  },
  processing: {
    label: 'Processing',
    icon: Package,
    color: 'text-blue-400',
    bgColor: 'bg-blue-400/20',
    borderColor: 'border-blue-400/30'
  },
  shipped: {
    label: 'Shipped',
    icon: Truck,
    color: 'text-purple-400',
    bgColor: 'bg-purple-400/20',
    borderColor: 'border-purple-400/30'
  },
  delivered: {
    label: 'Delivered',
    icon: CheckCircle,
    color: 'text-green-400',
    bgColor: 'bg-green-400/20',
    borderColor: 'border-green-400/30'
  },
  cancelled: {
    label: 'Cancelled',
    icon: XCircle,
    color: 'text-red-400',
    bgColor: 'bg-red-400/20',
    borderColor: 'border-red-400/30'
  }
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  
  const router = useRouter()
  const { isAuthenticated, user } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    fetchOrders()
  }, [isAuthenticated, router])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const { data } = await ordersAPI.getUserOrders()
      const apiOrders = data?.orders || []

      const mapped: Order[] = apiOrders.map((o: any) => {
        // Synthesize an order number like ORD-YYYYMMDD-XXXXX
        const date = new Date(o.createdAt)
        const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
        const suffix = String(o._id).slice(-5).toUpperCase()

        // Parse address string ("street, city, state zip, country") if present
        const addrStr: string = o.address || ''
        const parts = addrStr.split(',').map((s: string) => s.trim())
        const [street = '', city = '', stateZip = '', country = ''] = parts
        const [state = '', zipCode = ''] = stateZip.split(' ').map((s: string) => s.trim())

        return {
          _id: o._id,
          orderNumber: `ORD-${ymd}-${suffix}`,
          items: (o.orderItems || []).map((it: any) => ({
            _id: it._id,
            product: {
              _id: it.product?._id || '',
              name: it.product?.name || 'Product',
              description: undefined as unknown as string,
              price: it.product?.price ?? it.price ?? 0,
              image: it.product?.image,
            },
            quantity: it.quantity,
            price: it.price,
          })),
          totalAmount: o.totalAmount,
          status: o.status,
          shippingAddress: {
            firstName: user?.name?.split(' ')[0] || '',
            lastName: user?.name?.split(' ').slice(1).join(' ') || '',
            address: street || addrStr,
            city,
            state,
            zipCode,
            country,
          },
          paymentMethod: o.paymentMethod || 'stripe',
          createdAt: o.createdAt,
          updatedAt: o.updatedAt,
        }
      })

      setOrders(mapped)
    } catch (error) {
      console.error('Error fetching orders:', error)
      toast.error('Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order)
  }

  const handleCloseOrder = () => {
    setSelectedOrder(null)
  }

  const handleViewInvoice = (order: Order) => {
    setSelectedOrder(order)
  }

  const handleDownloadInvoice = async () => {
    if (!selectedOrder) return

    try {
      const response = await fetch(`/api/orders/my-orders/${selectedOrder._id}/invoice`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });

      if (!response.ok) {
        throw new Error('Failed to download invoice');
      }

      const blob = await response.blob();
      saveAs(blob, `invoice-${selectedOrder.orderNumber}.pdf`);
      toast.success('Invoice downloaded successfully');
      setSelectedOrder(null) // Close preview after download
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download invoice');
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!isAuthenticated) {
    return null
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <FadeContent duration={800} delay={200} className="w-full">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">My Orders</h1>
            <p className="text-slate-300">Loading your order history...</p>
          </div>
        </FadeContent>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-slate-200 h-48 rounded-lg mb-4"></div>
              <div className="bg-slate-200 h-4 rounded mb-2"></div>
              <div className="bg-slate-200 h-4 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <FadeContent duration={800} delay={200} className="w-full">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white mb-4">My Orders</h1>
          <p className="text-xl text-slate-300">
            Track your orders and view order history
          </p>
        </div>
      </FadeContent>

      {orders.length === 0 ? (
        <FadeContent duration={800} delay={400} className="w-full">
          <div className="text-center py-16">
            <Package className="mx-auto h-24 w-24 text-slate-400 mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">No Orders Yet</h2>
            <p className="text-slate-300 mb-8">
              You haven&apos;t placed any orders yet. Start shopping to see your orders here!
            </p>
            <Link href="/products">
              <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                Start Shopping
              </Button>
            </Link>
          </div>
        </FadeContent>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {orders.map((order, index) => (
            <FadeContent key={order._id} duration={600} delay={400 + index * 100} className="w-full">
              <SpotlightCard className="bg-slate-900/80 border-slate-700 h-full" spotlightColor="rgba(59, 130, 246, 0.15)">
                <Card className="bg-white/5 backdrop-blur-md border-white/10 h-full">
                    <CardHeader>
                      <div className="flex items-center justify-between mb-2">
                        <CardTitle className="text-lg font-semibold text-white">
                          {order.orderNumber}
                        </CardTitle>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${orderStatusConfig[order.status].bgColor} ${orderStatusConfig[order.status].borderColor} border`}>
                          <span className={orderStatusConfig[order.status].color}>
                            {orderStatusConfig[order.status].label}
                          </span>
                        </div>
                      </div>
                      <CardDescription className="text-slate-300">
                        Placed on {formatDate(order.createdAt)}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      {/* Order Items Preview */}
                      <div className="space-y-3">
                        {order.items.slice(0, 2).map((item) => (
                          <div key={item._id} className="flex items-center space-x-3">
                            <img
                              src={item.product.image || `https://images.unsplash.com/photo-${1500000000000 + Math.random()}?w=60&h=60&fit=crop`}
                              alt={item.product.name}
                              className="w-12 h-12 object-cover rounded-lg"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-white truncate">
                                {item.product.name}
                              </p>
                              <p className="text-xs text-slate-400">
                                Qty: {item.quantity} × {formatPrice(item.price)}
                              </p>
                            </div>
                          </div>
                        ))}
                        {order.items.length > 2 && (
                          <p className="text-xs text-slate-400 text-center">
                            +{order.items.length - 2} more items
                          </p>
                        )}
                      </div>

                      {/* Order Total */}
                      <div className="border-t border-white/20 pt-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-slate-300">Total</span>
                          <span className="text-lg font-bold text-primary">
                            {formatPrice(order.totalAmount)}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex space-x-2">
                        <Button
                          onClick={() => handleViewOrder(order)}
                          variant="outline"
                          size="sm"
                          className="flex-1 bg-white/10 border-white/20 text-white hover:bg-white/20"
                        >
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                        <Button
                          onClick={() => handleViewInvoice(order)}
                          variant="outline"
                          size="sm"
                          className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
              </SpotlightCard>
            </FadeContent>
          ))}
        </div>
      )}

      {/* Invoice Preview Modal */}
      {selectedOrder && (
        <InvoicePreview
          order={selectedOrder}
          onClose={handleCloseOrder}
          onDownload={handleDownloadInvoice}
        />
      )}
    </div>
  )
}
