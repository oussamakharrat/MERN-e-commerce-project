'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useCartStore } from '@/store/useCartStore'
import { useAuthStore } from '@/store/useAuthStore'
import { ArrowLeft } from '@/components/ui/icons'
import dynamic from 'next/dynamic'

// Dynamically import Stripe components with SSR disabled
const CheckoutForm = dynamic(() => import('@/components/CheckoutForm'), {
  ssr: false,
  loading: () => <div className="text-center py-8">Loading payment form...</div>
})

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

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { items } = useCartStore()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    // Convert cart store items to local state
    const itemsArray = items.map(item => ({
      _id: item.product._id,
      name: item.product.name,
      description: `Product ${item.product.name}`,
      price: item.price,
      image: item.product.image,
      category: 'General',
      stock: item.product.stock,
      quantity: item.quantity
    }))
    setCartItems(itemsArray)

    if (itemsArray.length === 0) {
      router.push('/cart')
      return
    }
  }, [isAuthenticated, items, router])

  const handleCheckoutSuccess = () => {
    router.push('/orders')
  }

  if (!isAuthenticated) {
    return null
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-white mb-4">No items to checkout</h1>
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold text-white mb-2">Checkout</h1>
          <p className="text-slate-300">
            Complete your order
          </p>
        </div>
        <Link href="/cart">
          <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Cart
          </Button>
        </Link>
      </div>

      <CheckoutForm cartItems={cartItems} onSuccess={handleCheckoutSuccess} />
    </div>
  )
}