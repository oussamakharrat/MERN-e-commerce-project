import { create } from 'zustand'
import { cartAPI } from '@/lib/api'
import { toast } from 'react-hot-toast'

interface CartItem {
  _id: string
  product: {
    _id: string
    name: string
    price: number
    image?: string
    stock: number
  }
  quantity: number
  price: number
}

interface CartState {
  items: CartItem[]
  isLoading: boolean
  setItems: (items: CartItem[]) => void
  addItem: (item: CartItem) => Promise<void>
  updateItem: (itemId: string, quantity: number) => Promise<void>
  removeItem: (itemId: string) => Promise<void>
  clearCart: () => Promise<void>
  setLoading: (loading: boolean) => void
  getTotalItems: () => number
  getTotalPrice: () => number
  loadCart: () => Promise<void>
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  isLoading: false,
  setItems: (items: CartItem[]) => set({ items }),

  addItem: async (item: CartItem) => {
    try {
      set({ isLoading: true })
      const response = await cartAPI.addItem({
        productId: item.product._id,
        quantity: item.quantity
      })

      // Update local state with server response
      const serverItems = response.data.cart.items.map(serverItem => ({
        _id: serverItem._id,
        product: {
          _id: serverItem.product._id,
          name: serverItem.product.name,
          price: serverItem.price,
          image: serverItem.product.image,
          stock: serverItem.product.stock
        },
        quantity: serverItem.quantity,
        price: serverItem.price
      }))

      set({ items: serverItems })
      toast.success('Item added to cart')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add item to cart')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  updateItem: async (itemId: string, quantity: number) => {
    try {
      set({ isLoading: true })
      await cartAPI.updateItem(itemId, { quantity })

      // Update local state
      const { items } = get()
      set({
        items: items.map(item =>
          item._id === itemId ? { ...item, quantity } : item
        )
      })
      toast.success('Cart updated')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to update cart')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  removeItem: async (itemId: string) => {
    try {
      set({ isLoading: true })
      await cartAPI.removeItem(itemId)

      // Update local state
      const { items } = get()
      set({ items: items.filter(item => item._id !== itemId) })
      toast.success('Item removed from cart')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to remove item')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  clearCart: async () => {
    try {
      set({ isLoading: true })
      await cartAPI.clear()
      set({ items: [] })
      toast.success('Cart cleared')
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to clear cart')
      throw error
    } finally {
      set({ isLoading: false })
    }
  },

  loadCart: async () => {
    try {
      set({ isLoading: true })
      const response = await cartAPI.get()

      const serverItems = response.data.items.map(serverItem => ({
        _id: serverItem._id,
        product: {
          _id: serverItem.product._id,
          name: serverItem.product.name,
          price: serverItem.price,
          image: serverItem.product.image,
          stock: serverItem.product.stock
        },
        quantity: serverItem.quantity,
        price: serverItem.price
      }))

      set({ items: serverItems })
    } catch (error: any) {
      console.error('Failed to load cart:', error)
      // Don't show error toast for loading cart, as user might not be logged in
    } finally {
      set({ isLoading: false })
    }
  },

  setLoading: (loading: boolean) => set({ isLoading: loading }),
  getTotalItems: () => {
    const { items } = get()
    return items.reduce((total, item) => total + item.quantity, 0)
  },
  getTotalPrice: () => {
    const { items } = get()
    return items.reduce((total, item) => total + (item.price * item.quantity), 0)
  },
}))
