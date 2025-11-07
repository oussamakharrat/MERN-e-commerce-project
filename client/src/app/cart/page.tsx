'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Trash2, ShoppingBag, ArrowLeft, CreditCard, Truck, Shield } from '@/components/ui/icons'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import {
  SparkButton,
  QuantityCounter
} from '@/components/ui/react-bits'
import FadeContent from '@/components/ui/fade-content'
import SpotlightCard from '@/components/ui/spotlight-card'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'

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

export default function CartPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null)
  
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { 
    items, 
    removeItem, 
    updateItem, 
    clearCart, 
    getTotalItems,
    getTotalPrice 
  } = useCartStore()

  useEffect(() => {
    // Convert cart store items to local state for easier manipulation
    const itemsArray = items.map(item => ({
      _id: item.product._id,
      name: item.product.name,
      description: `Product ${item.product.name}`, // Mock description
      price: item.price,
      image: item.product.image,
      category: 'General', // Mock category
      stock: item.product.stock,
      quantity: item.quantity
    }))
    setCartItems(itemsArray)
  }, [items])

  const handleQuantityChange = async (productId: string, newQuantity: number) => {
    try {
      if (newQuantity <= 0) {
        // Find the cart item ID from the store
        const cartItem = items.find(item => item.product._id === productId)
        if (cartItem) {
          await removeItem(cartItem._id)
        }
      } else {
        // Find the cart item ID from the store
        const cartItem = items.find(item => item.product._id === productId)
        if (cartItem) {
          await updateItem(cartItem._id, newQuantity)
        }
      }
    } catch (error) {
      // Error handling is done in the store
    }
  }

  const handleRemoveItem = async (productId: string) => {
    const item = cartItems.find(item => item._id === productId)
    if (!item) return

    const confirmed = window.confirm(`Are you sure you want to remove "${item.name}" from your cart?`)
    if (!confirmed) return

    try {
      // Find the cart item ID from the store
      const cartItem = items.find(item => item.product._id === productId)
      if (cartItem) {
        await removeItem(cartItem._id)
      }
      // Toast is shown in the store
    } catch (error) {
      // Error handling is done in the store
    }
  }

  const handleClearCart = async () => {
    try {
      await clearCart()
      // Toast is shown in the store
    } catch (error) {
      // Error handling is done in the store
    }
  }

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code')
      return
    }

    // Mock coupon logic - in real app, this would call an API
    const mockCoupons = {
      'SAVE10': 10,
      'WELCOME20': 20,
      'FREESHIP': 0
    }

    const discount = mockCoupons[couponCode.toUpperCase() as keyof typeof mockCoupons]
    
    if (discount !== undefined) {
      setAppliedCoupon({ code: couponCode.toUpperCase(), discount })
      toast.success(`Coupon applied! ${discount > 0 ? `${discount}% off` : 'Free shipping'}`)
      setCouponCode('')
    } else {
      toast.error('Invalid coupon code')
    }
  }

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null)
    toast.success('Coupon removed')
  }

  const handleCheckout = () => {
    if (!isAuthenticated) {
      toast.error('Please log in to checkout')
      router.push('/login')
      return
    }

    if (cartItems.length === 0) {
      toast.error('Your cart is empty')
      return
    }

    router.push('/checkout')
  }

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0)
  }

  const calculateDiscount = () => {
    if (!appliedCoupon) return 0
    const subtotal = calculateSubtotal()
    return (subtotal * appliedCoupon.discount) / 100
  }

  const calculateShipping = () => {
    if (appliedCoupon?.code === 'FREESHIP') return 0
    return cartItems.length > 0 ? 9.99 : 0
  }

  const calculateTotal = () => {
    return calculateSubtotal() - calculateDiscount() + calculateShipping()
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center max-w-md">
          <FadeContent duration={800} delay={200} className="w-full">
            <div className="mb-8">
              <ShoppingBag className="mx-auto h-24 w-24 text-slate-400 mb-6" />
              <h1 className="text-3xl font-bold text-white mb-4">Your Cart is Empty</h1>
              <p className="text-slate-300 mb-8">
                Looks like you haven&apos;t added any items to your cart yet.
              </p>
              <Link href="/products">
                <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
                  Start Shopping
                </Button>
              </Link>
            </div>
          </FadeContent>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <FadeContent duration={800} delay={200} className="w-full">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Shopping Cart</h1>
            <p className="text-slate-300">
              {getTotalItems()} {getTotalItems() === 1 ? 'item' : 'items'} in your cart
            </p>
          </div>
          <Link href="/products">
            <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Continue Shopping
            </Button>
          </Link>
        </div>
      </FadeContent>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          <FadeContent duration={800} delay={400} className="w-full">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-white">Cart Items</h2>
              <Button
                onClick={handleClearCart}
                variant="outline"
                size="sm"
                className="text-red-400 border-red-400/20 hover:bg-red-400/10"
              >
                Clear Cart
              </Button>
            </div>
          </FadeContent>

          <div className="space-y-4">
            {cartItems.map((item, index) => (
              <FadeContent key={item._id} duration={600} delay={500 + index * 100} className="w-full">
                <SpotlightCard className="bg-slate-900/80 border-slate-700 group h-full" spotlightColor="rgba(59, 130, 246, 0.15)">
                  <Card className="bg-white/5 backdrop-blur-md border-white/10 h-full">
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <img
                            src={item.image || `https://images.unsplash.com/photo-${1500000000000 + index}?w=120&h=120&fit=crop`}
                            alt={item.name}
                            className="w-24 h-24 object-cover rounded-lg"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <h3 className="text-lg font-semibold text-white mb-2">{item.name}</h3>
                          <p className="text-slate-300 text-sm mb-2">{item.description}</p>
                          <p className="text-slate-400 text-sm">Category: {item.category}</p>
                        </div>

                        <div className="flex flex-col items-end space-y-4">
                          <div className="text-right">
                            <p className="text-lg font-bold text-primary">
                              {formatPrice(item.price)}
                            </p>
                            <p className="text-sm text-slate-400">
                              {formatPrice(item.price * item.quantity)} total
                            </p>
                          </div>

                          <div className="flex items-center space-x-3">
                            <QuantityCounter
                              value={item.quantity}
                              onIncrement={() => handleQuantityChange(item._id, item.quantity + 1)}
                              onDecrement={() => handleQuantityChange(item._id, item.quantity - 1)}
                              max={item.stock}
                            />

                            <Button
                              onClick={() => handleRemoveItem(item._id)}
                              variant="outline"
                              size="sm"
                              className="text-red-400 border-red-400/20 hover:bg-red-400/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </SpotlightCard>
              </FadeContent>
            ))}
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <FadeContent duration={800} delay={600} className="w-full">
            <SpotlightCard className="bg-slate-900/80 border-slate-700 sticky top-24" spotlightColor="rgba(245, 158, 11, 0.15)">
              <Card className="bg-white/5 backdrop-blur-md border-white/10">
              <CardHeader>
                <CardTitle className="text-2xl font-bold text-white">Order Summary</CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {/* Coupon Code */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Coupon Code
                  </label>
                  <div className="flex space-x-2">
                    <Input
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Enter code"
                      className="bg-white/10 border-white/20 text-white placeholder:text-slate-400"
                    />
                    <Button
                      onClick={handleApplyCoupon}
                      size="sm"
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Apply
                    </Button>
                  </div>
                  {appliedCoupon && (
                    <div className="mt-2 flex items-center justify-between p-2 bg-green-500/20 border border-green-500/30 rounded">
                      <span className="text-sm text-green-400">
                        {appliedCoupon.code} applied
                      </span>
                      <Button
                        onClick={handleRemoveCoupon}
                        size="sm"
                        variant="outline"
                        className="text-green-400 border-green-400/30 hover:bg-green-400/10"
                      >
                        Remove
                      </Button>
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3">
                  <div className="flex justify-between text-slate-300">
                    <span>Subtotal ({getTotalItems()} items)</span>
                    <span>{formatPrice(calculateSubtotal())}</span>
                  </div>
                  
                  {appliedCoupon && appliedCoupon.discount > 0 && (
                    <div className="flex justify-between text-green-400">
                      <span>Discount ({appliedCoupon.discount}%)</span>
                      <span>-{formatPrice(calculateDiscount())}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between text-slate-300">
                    <span>Shipping</span>
                    <span>
                      {appliedCoupon?.code === 'FREESHIP' ? (
                        <span className="text-green-400">Free</span>
                      ) : (
                        formatPrice(calculateShipping())
                      )}
                    </span>
                  </div>
                  
                  <div className="border-t border-white/20 pt-3">
                    <div className="flex justify-between text-xl font-bold text-white">
                      <span>Total</span>
                      <span>{formatPrice(calculateTotal())}</span>
                    </div>
                  </div>
                </div>

                {/* Checkout Button */}
                <SparkButton
                  onClick={handleCheckout}
                  className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                  sparkColor="#ffffff"
                >
                  Proceed to Checkout
                </SparkButton>

                {/* Security Info */}
                <div className="text-center space-y-2">
                  <div className="flex items-center justify-center space-x-2 text-slate-400">
                    <Shield className="h-4 w-4" />
                    <span className="text-sm">Secure Checkout</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-slate-400">
                    <CreditCard className="h-4 w-4" />
                    <span className="text-sm">Multiple Payment Options</span>
                  </div>
                  <div className="flex items-center justify-center space-x-2 text-slate-400">
                    <Truck className="h-4 w-4" />
                    <span className="text-sm">Fast Delivery</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            </SpotlightCard>
          </FadeContent>
        </div>
      </div>
    </div>
  )
}
