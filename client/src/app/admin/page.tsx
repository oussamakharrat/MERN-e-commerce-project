'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ElegantButton } from '@/components/ui/react-bits'
import { 
  Users, 
  Package, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Search,
  Filter,
  Download
} from '@/components/ui/icons'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import FadeContent from '@/components/ui/fade-content'
import SpotlightCard from '@/components/ui/spotlight-card'
import { useAuthStore } from '@/store/useAuthStore'
import { productsAPI, adminAPI, ordersAPI } from '@/lib/api'

interface DashboardStats {
  totalUsers: number
  totalProducts: number
  totalOrders: number
  totalRevenue: number
  monthlyGrowth: number
}

interface Product {
  _id: string
  name: string
  description: string
  price: number
  category: string
  stock: number
  image?: string
  createdAt: string
  updatedAt: string
}

interface User {
  _id: string
  name: string
  email: string
  address?: string
  isAdmin: boolean
  createdAt: string
  updatedAt: string
}

interface Order {
  _id: string
  orderNumber: string
  customerName: string
  totalAmount: number
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  createdAt: string
}

// Predefined product categories
const PRODUCT_CATEGORIES = [
  'Electronics',
  'Clothing',
  'Home & Garden',
  'Sports & Outdoors',
  'Books',
  'Health & Beauty',
  'Toys & Games',
  'Automotive',
  'Jewelry',
  'Furniture',
  'Appliances',
  'Office Supplies',
  'Pet Supplies',
  'Musical Instruments',
  'Art & Crafts',
  'Baby & Kids',
  'Grocery',
  'Industrial',
  'Tools & Hardware',
  'Other'
] as const

type ProductCategory = typeof PRODUCT_CATEGORIES[number]

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'products' | 'users' | 'orders'>('dashboard')
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalUsers: 0,
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    monthlyGrowth: 0
  })
  const [products, setProducts] = useState<Product[]>([])
  const [users, setUsers] = useState<User[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [userSearchTerm, setUserSearchTerm] = useState('')
  const [userPagination, setUserPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalUsers: 0
  })
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  // const [selectedOrder, setSelectedOrder] = useState<Order | null>(null)
  const [showProductModal, setShowProductModal] = useState(false)
  const [productFormData, setProductFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    image: ''
  })
  const [isEditing, setIsEditing] = useState(false)
  
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()

  useEffect(() => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    const hasToken = !!token

    if (!isAuthenticated && !hasToken) {
      router.push('/login')
      return
    }

    if (user && !user.isAdmin) {
      router.push('/')
      return
    }

    fetchDashboardData()
  }, [isAuthenticated, user, router])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)

      // Fetch real products from API
      const productsResponse = await productsAPI.getAll({ limit: 100 })
      const products = productsResponse.data.products

      // Fetch real users from API
      const usersResponse = await adminAPI.getAllUsers({ limit: 50 })
      const users = usersResponse.data.users

      // Fetch all orders (admin)
      const ordersResponse = await ordersAPI.getAll({ limit: 100 })
      const apiOrders: Array<{ _id: string; user?: { name?: string }; totalAmount: number; status: Order['status']; createdAt: string }> = ordersResponse.data.orders || []

      const mappedOrders: Order[] = apiOrders.map((o) => {
        const date = new Date(o.createdAt)
        const ymd = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`
        const suffix = String(o._id).slice(-5).toUpperCase()
        return {
          _id: o._id,
          orderNumber: `ORD-${ymd}-${suffix}`,
          customerName: o.user?.name || 'Unknown',
          totalAmount: o.totalAmount,
          status: o.status,
          createdAt: o.createdAt,
        }
      })

      // Basic stats using fetched data
      const mockStats: DashboardStats = {
        totalUsers: usersResponse.data.totalUsers,
        totalProducts: products.length,
        totalOrders: ordersResponse.data.totalOrders ?? mappedOrders.length,
        totalRevenue: mappedOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0),
        monthlyGrowth: 0
      }

      setDashboardStats(mockStats)
      setProducts(products)
      setUsers(users)
      setUserPagination({
        currentPage: usersResponse.data.currentPage,
        totalPages: usersResponse.data.totalPages,
        totalUsers: usersResponse.data.totalUsers
      })
      setOrders(mappedOrders)
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    try {
      setUpdatingOrderId(orderId)
      const response = await ordersAPI.updateStatus(orderId, { status })
      const updated = response.data.order
      setOrders(prev => prev.map(o => o._id === orderId ? {
        ...o,
        status: updated?.status || status,
      } : o))
      toast.success('Order status updated')
    } catch (error) {
      console.error('Error updating order status:', error)
      toast.error('Failed to update order status')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleAddProduct = () => {
    setProductFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
      image: ''
    })
    setIsEditing(false)
    setShowProductModal(true)
    // Reset file input
    const fileInput = document.getElementById('product-image-input') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }

  const handleEditProduct = (product: Product) => {
    setProductFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category || '',
      stock: product.stock.toString(),
      image: product.image || ''
    })
    setSelectedProduct(product)
    setIsEditing(true)
    setShowProductModal(true)
  }

  const handleDeleteProduct = async (productId: string) => {
    if (confirm('Are you sure you want to delete this product?')) {
      try {
        await productsAPI.delete(productId)
        setProducts(prev => prev.filter(p => p._id !== productId))
        toast.success('Product deleted successfully')
      } catch (error) {
        console.error('Error deleting product:', error)
        toast.error('Failed to delete product')
      }
    }
  }

  const handleViewUser = (user: User) => {
    setSelectedUser(user)
  }

  const handleViewOrder = (order: Order) => {
    toast.success(`Order ${order.orderNumber} selected`)
  }

  const handleProductFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required fields
    if (!productFormData.name.trim()) {
      toast.error('Product name is required')
      return
    }
    if (!productFormData.price || parseFloat(productFormData.price) <= 0) {
      toast.error('Valid price is required')
      return
    }
    if (!productFormData.category) {
      toast.error('Please select a category')
      return
    }

    try {
      const productData = {
        name: productFormData.name.trim(),
        description: productFormData.description.trim(),
        price: parseFloat(productFormData.price),
        category: productFormData.category,
        stock: parseInt(productFormData.stock) || 0,
        image: productFormData.image
      }

      if (isEditing && selectedProduct) {
        // Update existing product
        const response = await productsAPI.update(selectedProduct._id, productData)
        setProducts(prev => prev.map(p =>
          p._id === selectedProduct._id ? response.data.product : p
        ))
        toast.success('Product updated successfully')
      } else {
        // Create new product
        const response = await productsAPI.create(productData)
        setProducts(prev => [...prev, response.data.product])
        toast.success('Product created successfully')
      }

      setShowProductModal(false)
      setProductFormData({
        name: '',
        description: '',
        price: '',
        category: '',
        stock: '',
        image: ''
      })
      // Reset file input
      const fileInput = document.getElementById('product-image-input') as HTMLInputElement
      if (fileInput) {
        fileInput.value = ''
      }
    } catch (error) {
      console.error('Error saving product:', error)
      toast.error('Failed to save product')
    }
  }

  const handleProductFormChange = (field: string, value: string) => {
    setProductFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error('Please select a valid image file')
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Image size should be less than 5MB')
        return
      }

      const reader = new FileReader()
      reader.onload = (event) => {
        const base64String = event.target?.result as string
        setProductFormData(prev => ({ ...prev, image: base64String }))
      }
      reader.onerror = () => {
        toast.error('Failed to read image file')
      }
      reader.readAsDataURL(file)
    }
  }

  const handleExportData = (type: string) => {
    toast.success(`${type} export started`)
  }

  const fetchUsers = async (page = 1, search = '') => {
    try {
      const response = await adminAPI.getAllUsers({ 
        page, 
        limit: 12, 
        search: search || undefined 
      })
      setUsers(response.data.users)
      setUserPagination({
        currentPage: response.data.currentPage,
        totalPages: response.data.totalPages,
        totalUsers: response.data.totalUsers
      })
    } catch (error) {
      console.error('Error fetching users:', error)
      toast.error('Failed to load users')
    }
  }

  const handleUserSearch = () => {
    setUserPagination(prev => ({ ...prev, currentPage: 1 }))
    fetchUsers(1, userSearchTerm)
  }

  const handleUserPageChange = (page: number) => {
    setUserPagination(prev => ({ ...prev, currentPage: page }))
    fetchUsers(page, userSearchTerm)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  if (!isAuthenticated || !user?.isAdmin) {
    return null
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <FadeContent duration={800} delay={200} className="w-full">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">Admin Dashboard</h1>
            <p className="text-gray-300">Loading dashboard data...</p>
          </div>
        </FadeContent>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-32 rounded-lg"></div>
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
          <h1 className="text-4xl font-bold text-slate-100 mb-4">Admin Dashboard</h1>
          <p className="text-xl text-slate-300">
            Manage your e-commerce platform
          </p>
        </div>
      </FadeContent>

      {/* Navigation Tabs */}
      <FadeContent duration={800} delay={300} className="w-full">
        <div className="flex flex-wrap justify-center gap-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: TrendingUp },
            { id: 'products', label: 'Products', icon: Package },
            { id: 'users', label: 'Users', icon: Users },
            { id: 'orders', label: 'Orders', icon: ShoppingCart }
          ].map((tab) => (
            <ElegantButton
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'dashboard' | 'products' | 'users' | 'orders')}
              variant={activeTab === tab.id ? 'primary' : 'secondary'}
              size="default"
              className="min-w-0"
            >
              <tab.icon className="mr-2 h-4 w-4" />
              {tab.label}
            </ElegantButton>
          ))}
        </div>
      </FadeContent>

      {/* Dashboard Overview */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Stats Cards */}
          <FadeContent duration={800} delay={400} className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <SpotlightCard
                className="bg-slate-900/80 border-slate-700"
                spotlightColor="rgba(59, 130, 246, 0.15)"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-300">Total Users</p>
                    <p className="text-3xl font-bold text-white">{dashboardStats.totalUsers.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <Users className="h-6 w-6 text-blue-400" />
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard
                className="bg-slate-900/80 border-slate-700"
                spotlightColor="rgba(34, 197, 94, 0.15)"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-300">Total Products</p>
                    <p className="text-3xl font-bold text-white">{dashboardStats.totalProducts}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center">
                    <Package className="h-6 w-6 text-green-400" />
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard
                className="bg-slate-900/80 border-slate-700"
                spotlightColor="rgba(147, 51, 234, 0.15)"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-300">Total Orders</p>
                    <p className="text-3xl font-bold text-white">{dashboardStats.totalOrders}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <ShoppingCart className="h-6 w-6 text-purple-400" />
                  </div>
                </div>
              </SpotlightCard>

              <SpotlightCard
                className="bg-slate-900/80 border-slate-700"
                spotlightColor="rgba(245, 158, 11, 0.15)"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-300">Total Revenue</p>
                    <p className="text-3xl font-bold text-white">{formatPrice(dashboardStats.totalRevenue)}</p>
                    <p className="text-sm text-green-400">+{dashboardStats.monthlyGrowth}% this month</p>
                  </div>
                  <div className="w-12 h-12 bg-yellow-500/20 rounded-lg flex items-center justify-center">
                    <DollarSign className="h-6 w-6 text-yellow-400" />
                  </div>
                </div>
              </SpotlightCard>
            </div>
          </FadeContent>

          {/* Quick Actions */}
          <FadeContent duration={800} delay={500} className="w-full">
            <SpotlightCard
              className="bg-slate-900/80 border-slate-700"
              spotlightColor="rgba(59, 130, 246, 0.15)"
            >
              <div className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-slate-100">Quick Actions</h3>
                  <p className="text-slate-300">Common administrative tasks</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <ElegantButton
                    onClick={handleAddProduct}
                    variant="primary"
                    size="default"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    Add Product
                  </ElegantButton>
                  <ElegantButton
                    onClick={() => handleExportData('users')}
                    variant="secondary"
                    size="default"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Export Users
                  </ElegantButton>
                  <ElegantButton
                    onClick={() => handleExportData('orders')}
                    variant="secondary"
                    size="default"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    Export Orders
                  </ElegantButton>
                </div>
              </div>
            </SpotlightCard>
          </FadeContent>
        </div>
      )}

      {/* Products Management */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <FadeContent duration={800} delay={400} className="w-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-2xl font-bold text-slate-100">Products Management</h2>
                <p className="text-slate-300">Manage your product catalog</p>
              </div>
              <ElegantButton
                onClick={handleAddProduct}
                variant="primary"
                size="default"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Product
              </ElegantButton>
            </div>
          </FadeContent>

          {/* Search and Filter */}
          <FadeContent duration={800} delay={500} className="w-full">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  />
                </div>
              </div>
              <ElegantButton variant="secondary" size="default">
                <Filter className="mr-2 h-4 w-4" />
                Filter
              </ElegantButton>
            </div>
          </FadeContent>

          {/* Products List */}
          <FadeContent duration={800} delay={600} className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <SpotlightCard
                  key={product._id}
                  className="bg-slate-900/80 border-slate-700 h-full"
                  spotlightColor="rgba(34, 197, 94, 0.15)"
                >
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-white line-clamp-2">
                        {product.name}
                      </h4>
                      <p className="text-gray-300 line-clamp-2 text-sm">
                        {product.description}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Price:</span>
                        <span className="text-white font-semibold">{formatPrice(product.price)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Category:</span>
                        <span className="text-white">{product.category}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Stock:</span>
                        <span className={`font-semibold ${product.stock > 10 ? 'text-green-400' : 'text-red-400'}`}>
                          {product.stock}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Availability:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          product.stock > 0
                            ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                            : 'bg-red-500/20 text-red-400 border border-red-500/30'
                        }`}>
                          {product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </div>
                    </div>

                    <div className="flex space-x-2">
                      <ElegantButton
                        onClick={() => handleEditProduct(product)}
                        variant="secondary"
                        size="sm"
                        className="flex-1"
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit
                      </ElegantButton>
                      <ElegantButton
                        onClick={() => handleDeleteProduct(product._id)}
                        variant="destructive"
                        size="sm"
                      >
                        <Trash2 className="h-4 w-4" />
                      </ElegantButton>
                    </div>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </FadeContent>
        </div>
      )}

      {/* Users Management */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          <FadeContent duration={800} delay={400} className="w-full">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div>
                <h2 className="text-2xl font-bold text-slate-100">Users Management</h2>
                <p className="text-slate-300">Manage user accounts and permissions</p>
                <p className="text-sm text-slate-400 mt-1">
                  Total Users: {userPagination.totalUsers}
                </p>
              </div>
            </div>
          </FadeContent>

          {/* User Search */}
          <FadeContent duration={800} delay={500} className="w-full">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                  <Input
                    placeholder="Search users by name or email..."
                    value={userSearchTerm}
                    onChange={(e) => setUserSearchTerm(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleUserSearch()}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                  />
                </div>
              </div>
              <ElegantButton
                onClick={handleUserSearch}
                variant="primary"
                size="default"
              >
                <Search className="mr-2 h-4 w-4" />
                Search
              </ElegantButton>
            </div>
          </FadeContent>

          {/* Users List */}
          <FadeContent duration={800} delay={600} className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {users.map((user) => (
                <SpotlightCard
                  key={user._id}
                  className="bg-slate-900/80 border-slate-700 h-full"
                  spotlightColor="rgba(139, 92, 246, 0.15)"
                >
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-white">
                        {user.name}
                      </h4>
                      <p className="text-gray-300 text-sm">
                        {user.email}
                      </p>
                      {user.address && (
                        <p className="text-gray-400 text-xs mt-1">
                          {user.address}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Role:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          user.isAdmin
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                            : 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                          {user.isAdmin ? 'Admin' : 'User'}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Status:</span>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400 border border-green-500/30">
                          Active
                        </span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Joined:</span>
                        <span className="text-white">{formatDate(user.createdAt)}</span>
                      </div>
                    </div>

                    <ElegantButton
                      onClick={() => handleViewUser(user)}
                      variant="secondary"
                      size="sm"
                      className="w-full"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </ElegantButton>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </FadeContent>

          {/* Pagination */}
          {userPagination.totalPages > 1 && (
            <FadeContent duration={800} delay={700} className="w-full">
              <div className="flex justify-center items-center gap-2">
                <ElegantButton
                  onClick={() => handleUserPageChange(userPagination.currentPage - 1)}
                  disabled={userPagination.currentPage === 1}
                  variant="secondary"
                  size="sm"
                  className="disabled:opacity-50"
                >
                  Previous
                </ElegantButton>

                <div className="flex gap-1">
                  {Array.from({ length: Math.min(5, userPagination.totalPages) }, (_, i) => {
                    const page = i + 1
                    return (
                      <ElegantButton
                        key={page}
                        onClick={() => handleUserPageChange(page)}
                        variant={userPagination.currentPage === page ? "primary" : "secondary"}
                        size="sm"
                        className="min-w-[2.5rem]"
                      >
                        {page}
                      </ElegantButton>
                    )
                  })}
                </div>

                <ElegantButton
                  onClick={() => handleUserPageChange(userPagination.currentPage + 1)}
                  disabled={userPagination.currentPage === userPagination.totalPages}
                  variant="secondary"
                  size="sm"
                  className="disabled:opacity-50"
                >
                  Next
                </ElegantButton>
              </div>
              
              <div className="text-center mt-4">
                <p className="text-slate-400 text-sm">
                  Page {userPagination.currentPage} of {userPagination.totalPages}
                </p>
              </div>
            </FadeContent>
          )}
        </div>
      )}

      {/* Orders Management */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <FadeContent duration={800} delay={400} className="w-full">
            <div>
              <h2 className="text-2xl font-bold text-slate-100">Orders Management</h2>
              <p className="text-slate-300">Track and manage customer orders</p>
            </div>
          </FadeContent>

          <FadeContent duration={800} delay={500} className="w-full">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {orders.map((order) => (
                <SpotlightCard
                  key={order._id}
                  className="bg-slate-900/80 border-slate-700 h-full"
                  spotlightColor="rgba(245, 158, 11, 0.15)"
                >
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-lg font-semibold text-white">
                        {order.orderNumber}
                      </h4>
                      <p className="text-gray-300 text-sm">
                        {order.customerName}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Amount:</span>
                        <span className="text-white font-semibold">{formatPrice(order.totalAmount)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Status:</span>
                        <div className="flex items-center gap-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            order.status === 'delivered'
                              ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                              : order.status === 'shipped'
                              ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                              : order.status === 'processing'
                              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                              : order.status === 'pending'
                              ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                              : 'bg-red-500/20 text-red-400 border border-red-500/30'
                          }`}>
                            {order.status}
                          </span>
                          <select
                            className="bg-white/10 border border-white/20 text-white text-xs rounded px-2 py-1"
                            value={order.status}
                            disabled={updatingOrderId === order._id}
                            onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value as Order['status'])}
                          >
                            {['pending','processing','shipped','delivered','cancelled'].map(s => (
                              <option key={s} value={s} className="bg-neutral-900">{s}</option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-300">Date:</span>
                        <span className="text-white">{formatDate(order.createdAt)}</span>
                      </div>
                    </div>

                    <ElegantButton
                      onClick={() => handleViewOrder(order)}
                      variant="secondary"
                      size="sm"
                      className="w-full"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      View Details
                    </ElegantButton>
                  </div>
                </SpotlightCard>
              ))}
            </div>
          </FadeContent>
        </div>
      )}

      {/* Enhanced Product Modal */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-gradient-to-br from-slate-900/95 to-slate-800/95 backdrop-blur-xl rounded-3xl border border-slate-600 shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-gradient-to-r from-slate-900/95 to-slate-800/95 backdrop-blur-xl border-b border-slate-600 px-8 py-6 rounded-t-3xl">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Package className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-100">
                      {isEditing ? 'Edit Product' : 'Add New Product'}
                    </h3>
                    <p className="text-slate-400 text-sm">
                      {isEditing ? 'Update product information' : 'Create a new product listing'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setShowProductModal(false);
                  }}
                  className="w-8 h-8 bg-white/10 hover:bg-white/20 rounded-lg flex items-center justify-center text-gray-400 hover:text-white transition-all duration-200 z-30 relative"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-8">
              <form onSubmit={handleProductFormSubmit} className="space-y-8">
                {/* Basic Information Section */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-1 h-6 bg-gradient-to-b from-blue-500 to-purple-600 rounded-full"></div>
                    <h4 className="text-lg font-semibold text-slate-100">Basic Information</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Product Name <span className="text-red-400">*</span>
                      </label>
                      <Input
                        value={productFormData.name}
                        onChange={(e) => handleProductFormChange('name', e.target.value)}
                        placeholder="Enter product name"
                        required
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Category <span className="text-red-400">*</span>
                      </label>
                      <select
                        value={productFormData.category}
                        onChange={(e) => handleProductFormChange('category', e.target.value)}
                        required
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200"
                      >
                        <option value="" className="bg-gray-800">Select a category</option>
                        {PRODUCT_CATEGORIES.map((category) => (
                          <option key={category} value={category} className="bg-gray-800">
                            {category}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-300">
                      Description
                    </label>
                    <textarea
                      value={productFormData.description}
                      onChange={(e) => handleProductFormChange('description', e.target.value)}
                      placeholder="Describe your product in detail..."
                      rows={4}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 resize-none"
                    />
                  </div>
                </div>

                {/* Pricing & Inventory Section */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-1 h-6 bg-gradient-to-b from-green-500 to-emerald-600 rounded-full"></div>
                    <h4 className="text-lg font-semibold text-slate-100">Pricing & Inventory</h4>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Price <span className="text-red-400">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 text-lg">$</span>
                        <Input
                          type="number"
                          step="0.01"
                          value={productFormData.price}
                          onChange={(e) => handleProductFormChange('price', e.target.value)}
                          placeholder="0.00"
                          required
                          className="pl-8 bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-300">
                        Stock Quantity
                      </label>
                      <Input
                        type="number"
                        value={productFormData.stock}
                        onChange={(e) => handleProductFormChange('stock', e.target.value)}
                        placeholder="0"
                        className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                      />
                    </div>
                  </div>
                </div>

                {/* Image Upload Section */}
                <div className="space-y-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="w-1 h-6 bg-gradient-to-b from-purple-500 to-pink-600 rounded-full"></div>
                    <h4 className="text-lg font-semibold text-slate-100">Product Image</h4>
                  </div>

                  <div className="space-y-4">
                    {/* Drag and Drop Area */}
                    <div className="relative border-2 border-dashed border-white/20 rounded-2xl p-8 text-center hover:border-blue-500/50 transition-all duration-200 group">
                      <div className="space-y-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform duration-200">
                          <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <div>
                          <p className="text-white font-medium">Upload Product Image</p>
                          <p className="text-gray-400 text-sm">Drag and drop or click to browse</p>
                          <p className="text-gray-500 text-xs mt-1">PNG, JPG, GIF up to 5MB</p>
                        </div>
                      </div>
                      <input
                        id="product-image-input"
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e)}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                    </div>

                    {/* Image Preview */}
                    {productFormData.image && (
                      <div className="relative">
                        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                          <div className="flex items-center space-x-4">
                            <img
                              src={productFormData.image}
                              alt="Product preview"
                              className="w-20 h-20 object-cover rounded-xl border border-white/10"
                            />
                            <div className="flex-1">
                              <p className="text-white font-medium">Image uploaded successfully</p>
                              <p className="text-gray-400 text-sm">Click to change image</p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                setProductFormData(prev => ({ ...prev, image: '' }));
                              }}
                              className="w-8 h-8 bg-red-500/20 hover:bg-red-500/30 rounded-lg flex items-center justify-center text-red-400 hover:text-red-300 transition-all duration-200 z-20 relative"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-4 pt-6 border-t border-slate-600">
                  <ElegantButton
                    type="button"
                    onClick={() => setShowProductModal(false)}
                    variant="secondary"
                    size="default"
                    className="flex-1 bg-slate-700 text-slate-200 hover:bg-slate-600 border-slate-600"
                  >
                    Cancel
                  </ElegantButton>
                  <ElegantButton
                    type="submit"
                    variant="primary"
                    size="default"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
                  >
                    {isEditing ? 'Update Product' : 'Create Product'}
                  </ElegantButton>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modals for detailed views would go here */}
      {/* These would typically be separate components or modals */}
    </div>
  )
}
