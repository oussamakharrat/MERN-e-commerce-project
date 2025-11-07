'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'
import { ordersAPI } from '@/lib/api'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { Shield, Truck } from '@/components/ui/icons'
import type { AxiosError } from 'axios'

interface CartItem {
  _id: string
  name: string
  description: string
  price: number
  image?: string
  category: string
  stock: number
  quantity: number
}

interface CheckoutFormProps {
  cartItems: CartItem[]
  onSuccess: () => void
}

export default function CheckoutForm({ cartItems, onSuccess }: CheckoutFormProps) {
  const [loading, setLoading] = useState(false)
  const [processing, setProcessing] = useState(false)
  const [clientSecret, setClientSecret] = useState('')
  const [shippingAddress, setShippingAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: ''
  })

  const { user } = useAuthStore()
  const { clearCart, getTotalItems } = useCartStore()
  const stripe = useStripe()
  const elements = useElements()

  useEffect(() => {
    if (cartItems.length > 0) {
      createPaymentIntent()
    }
  }, [cartItems])

  const createPaymentIntent = async () => {
    try {
      setLoading(true)
      const response = await ordersAPI.createPaymentIntent()
      setClientSecret(response.data.clientSecret)
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>
      const message = axiosError?.response?.data?.message || (error instanceof Error ? error.message : 'Failed to create payment intent')
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!stripe || !elements) {
      toast.error('Payment system not available. Please check your configuration.')
      return
    }

    if (!clientSecret) {
      toast.error('Payment not ready')
      return
    }

    // Validate shipping address
    if (!shippingAddress.street || !shippingAddress.city || !shippingAddress.zipCode || !shippingAddress.country) {
      toast.error('Please fill in all shipping address fields')
      return
    }

    setProcessing(true)

    const cardElement = elements.getElement(CardElement)

    if (!cardElement) {
      toast.error('Card element not found')
      setProcessing(false)
      return
    }

    try {
      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: user?.name || '',
            email: user?.email || '',
            address: {
              line1: shippingAddress.street,
              city: shippingAddress.city,
              state: shippingAddress.state,
              postal_code: shippingAddress.zipCode,
              country: shippingAddress.country
            }
          }
        }
      })

      if (error) {
        toast.error(error.message || 'Payment failed')
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Place the order
        await ordersAPI.place({
          address: `${shippingAddress.street}, ${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}, ${shippingAddress.country}`,
          paymentMethod: 'stripe'
        })

        clearCart()
        toast.success('Order placed successfully!')
        onSuccess()
      }
    } catch (error: unknown) {
      const axiosError = error as AxiosError<{ message?: string }>
      const message = axiosError?.response?.data?.message || (error instanceof Error ? error.message : 'Order placement failed')
      toast.error(message)
    } finally {
      setProcessing(false)
    }
  }

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const calculateShipping = () => {
    return cartItems.length > 0 ? 9.99 : 0
  }

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping()
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Column - Shipping & Payment */}
      <div className="space-y-6">
        {/* Shipping Address */}
        <Card className="bg-white/5 backdrop-blur-md border-white/10">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white">Shipping Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="street" className="text-gray-300">Street Address</label>
                <Input
                  id="street"
                  value={shippingAddress.street}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, street: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  placeholder="123 Main St"
                  required
                />
              </div>
              <div>
                <label htmlFor="city" className="text-gray-300">City</label>
                <Input
                  id="city"
                  value={shippingAddress.city}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, city: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  placeholder="New York"
                  required
                />
              </div>
              <div>
                <label htmlFor="state" className="text-gray-300">State/Province</label>
                <Input
                  id="state"
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, state: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  placeholder="NY"
                />
              </div>
              <div>
                <label htmlFor="zipCode" className="text-gray-300">ZIP/Postal Code</label>
                <Input
                  id="zipCode"
                  value={shippingAddress.zipCode}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  placeholder="10001"
                  required
                />
              </div>
              <div>
                <label htmlFor="country" className="text-gray-300">Country</label>
                <Input
                  id="country"
                  value={shippingAddress.country}
                  onChange={(e) => setShippingAddress(prev => ({ ...prev, country: e.target.value }))}
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  placeholder="United States"
                  required
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment */}
        <Card className="bg-white/5 backdrop-blur-md border-white/10">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white">Payment Information</CardTitle>
            <CardDescription className="text-gray-400">
              Your payment information is secure and encrypted
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-gray-300">Card Details</label>
              <div className="mt-2 p-3 bg-white/10 border border-white/20 rounded-md">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#ffffff',
                        '::placeholder': {
                          color: '#9ca3af',
                        },
                      },
                    },
                  }}
                />
              </div>
              <div className="mt-2 text-xs text-gray-400">
                Use Stripe test card: 4242 4242 4242 4242, any future expiry, any CVC, any ZIP.
              </div>
            </div>

            {(!stripe) && (
              <div className="text-amber-400 text-sm">
                Stripe is not fully initialized. Ensure NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is set.
              </div>
            )}

            <div className="flex items-center space-x-2 text-gray-400">
              <Shield className="h-4 w-4" />
              <span className="text-sm">SSL Encrypted Payment</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column - Order Summary */}
      <div>
        <Card className="bg-white/5 backdrop-blur-md border-white/10 sticky top-24">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-white">Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Order Items */}
            <div className="space-y-3">
              {cartItems.map((item) => (
                <div key={item._id} className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors">
                  <img
                    src={(item.image && item.image.startsWith('/'))
                      ? `${process.env.NEXT_PUBLIC_PUBLIC_SERVER_URL || ''}${item.image}`
                      : (item.image || '/placeholder.png')}
                    alt={item.name}
                    className="w-16 h-16 object-cover rounded-md border border-white/20 flex-shrink-0"
                    onError={(e) => {
                      const img = e.target as HTMLImageElement;
                      img.src = '/placeholder.png';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-semibold text-base truncate">{item.name}</h4>
                    <p className="text-gray-300 text-sm">Quantity: {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-white font-bold text-lg">{formatPrice(item.price * item.quantity)}</p>
                    <p className="text-gray-400 text-xs">{formatPrice(item.price)} each</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Breakdown */}
            <div className="space-y-3 border-t border-white/20 pt-4">
              <div className="flex justify-between text-gray-300">
                <span>Subtotal ({getTotalItems()} items)</span>
                <span>{formatPrice(calculateSubtotal())}</span>
              </div>
              <div className="flex justify-between text-gray-300">
                <span>Shipping</span>
                <span>{formatPrice(calculateShipping())}</span>
              </div>
              <div className="border-t border-white/20 pt-3">
                <div className="flex justify-between text-xl font-bold text-white">
                  <span>Total</span>
                  <span>{formatPrice(calculateTotal())}</span>
                </div>
              </div>
            </div>

            {/* Checkout Button */}
            <Button
              type="submit"
              disabled={loading || processing || !clientSecret}
              className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {processing ? 'Processing...' : `Pay ${formatPrice(calculateTotal())}`}
            </Button>

            {/* Security Info */}
            <div className="text-center space-y-2">
              <div className="flex items-center justify-center space-x-2 text-gray-400">
                <Shield className="h-4 w-4" />
                <span className="text-sm">Secure Checkout</span>
              </div>
              <div className="flex items-center justify-center space-x-2 text-gray-400">
                <Truck className="h-4 w-4" />
                <span className="text-sm">Fast Delivery</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </form>
  )
}