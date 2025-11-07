'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { ShoppingBag, Star, Filter, Search, Grid, List } from '@/components/ui/icons'
import { productsAPI } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import {
  SparkButton,
  QuantityCounter,
  ShineButton,
  ElegantButton,
  RollingCounter,
  ElegantSelect
} from '@/components/ui/react-bits'
import SpotlightCard from '@/components/ui/spotlight-card'
import FadeContent from '@/components/ui/fade-content'
import { useCartStore } from '@/store/useCartStore'

interface Product {
  _id: string
  name: string
  description: string
  price: number
  image?: string
  category: string
  stock: number
}

interface FilterOptions {
  category: string
  sortBy: string
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [filters, setFilters] = useState<FilterOptions>({
    category: '',
    sortBy: 'createdAt'
  })
  const [categories, setCategories] = useState<string[]>([])
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>({})
  const { addItem, getTotalItems } = useCartStore()

  const itemsPerPage = 12

  useEffect(() => {
    fetchCategories()
  }, [])

  // Debounced search effect
  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (currentPage !== 1) {
        setCurrentPage(1) // Reset to first page when searching
      } else {
        fetchProducts()
      }
    }, 500) // 500ms debounce

    return () => clearTimeout(debounceTimer)
  }, [searchTerm, filters])

  // Effect for pagination and initial load
  useEffect(() => {
    fetchProducts()
  }, [currentPage])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const params: {
        page: number
        limit: number
        sort?: string
        search?: string
        category?: string
      } = {
        page: currentPage,
        limit: itemsPerPage
      }

      // Map sortBy to backend sort parameter
      if (filters.sortBy === 'price') params.sort = 'price_asc'
      else if (filters.sortBy === '-price') params.sort = 'price_desc'
      else if (filters.sortBy === 'name_asc') params.sort = 'name_asc'
      else if (filters.sortBy === 'name_desc') params.sort = 'name_desc'
      else if (filters.sortBy === 'createdAt') params.sort = 'createdAt'

      if (searchTerm) params.search = searchTerm
      if (filters.category) params.category = filters.category

      // Note: minPrice and maxPrice filtering would need backend support
      // For now, we'll implement client-side filtering if needed

      const response = await productsAPI.getAll(params)
      setProducts(response.data.products)
      setTotalPages(Math.ceil(response.data.total / itemsPerPage))

      // Initialize quantities
      const initialQuantities = response.data.products.reduce((acc: Record<string, number>, product: Product) => {
        acc[product._id] = 1
        return acc
      }, {})
      setCartQuantities(initialQuantities)
    } catch (error) {
      console.error('Error fetching products:', error)
      toast.error('Failed to load products')
    } finally {
      setLoading(false)
    }
  }

  // Predefined categories for consistent filtering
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
  ]

  const fetchCategories = async () => {
    try {
      const response = await productsAPI.getCategories()
      setCategories(response.data.categories)
    } catch (error) {
      console.error('Error fetching categories:', error)
      // Fallback to predefined categories
      setCategories(PRODUCT_CATEGORIES)
    }
  }

  const handleFilterChange = (key: keyof FilterOptions, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
    setCurrentPage(1)
  }

  const handleAddToCart = async (productId: string) => {
    const quantity = cartQuantities[productId] || 1
    const product = products.find(p => p._id === productId)
    if (product) {
      try {
        await addItem({
          _id: productId,
          product: {
            _id: product._id,
            name: product.name,
            price: product.price,
            image: product.image,
            stock: product.stock
          },
          quantity,
          price: product.price
        })
        // Toast is already shown in the store
      } catch (error) {
        // Error is already handled in the store
      }
    }
  }

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    setCartQuantities(prev => ({
      ...prev,
      [productId]: newQuantity
    }))
  }

  const resetFilters = () => {
    setFilters({
      category: '',
      sortBy: 'createdAt'
    })
    setSearchTerm('')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <FadeContent duration={800} delay={200} className="w-full">
        <div className="text-center relative">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            Our Products
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Discover our amazing collection of products. Use filters and search to find exactly what you&apos;re looking for.
          </p>
          
          {/* Cart Icon with Counter */}
          <div className="absolute top-0 right-0">
            <Link href="/cart" className="relative inline-block p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/20 hover:bg-white/20 transition-all duration-200 group">
              <ShoppingBag className="h-6 w-6 text-white group-hover:scale-110 transition-transform duration-200" />
              {getTotalItems() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center animate-pulse">
                  {getTotalItems()}
                </span>
              )}
            </Link>
          </div>
        </div>
      </FadeContent>

      {/* Search and Filters */}
      <FadeContent duration={800} delay={400} className="w-full">
        <div className="bg-white/5 backdrop-blur-md rounded-2xl p-6 border border-white/10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
            {/* Search */}
            <div className="lg:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-slate-400"
                />
              </div>
            </div>

            {/* Category Filter */}
            <div>
              <ElegantSelect
                value={filters.category}
                onChange={(value) => handleFilterChange('category', value)}
                variant="secondary"
                selectSize="default"
                fullWidth={true}
                placeholder="All Categories"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </ElegantSelect>
            </div>

            {/* Sort */}
            <div>
              <ElegantSelect
                value={filters.sortBy}
                onChange={(value) => handleFilterChange('sortBy', value)}
                variant="secondary"
                selectSize="default"
                fullWidth={true}
                placeholder="Sort by Name (A-Z)"
              >
                <option value="name_asc">Sort by Name (A-Z)</option>
                <option value="name_desc">Sort by Name (Z-A)</option>
                <option value="price">Sort by Price (Low to High)</option>
                <option value="-price">Sort by Price (High to Low)</option>
                <option value="createdAt">Sort by Newest</option>
              </ElegantSelect>
            </div>
          </div>

          {/* Reset Filters */}
          <div className="flex justify-end mb-6">
            <ElegantButton
              onClick={resetFilters}
              variant="secondary"
              size="default"
            >
              Reset Filters
            </ElegantButton>
          </div>

          {/* View Mode Toggle */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <div className="flex items-center space-x-2">
              <ElegantButton
                onClick={() => setViewMode('grid')}
                variant={viewMode === 'grid' ? 'primary' : 'secondary'}
                size="sm"
              >
                <Grid className="h-4 w-4" />
              </ElegantButton>
              <ElegantButton
                onClick={() => setViewMode('list')}
                variant={viewMode === 'list' ? 'primary' : 'secondary'}
                size="sm"
              >
                <List className="h-4 w-4" />
              </ElegantButton>
            </div>
            <p className="text-slate-400 text-sm whitespace-nowrap">
              {products.length} products found
            </p>
          </div>
        </div>
      </FadeContent>

      {/* Products Grid/List */}
      <FadeContent duration={800} delay={600} className="w-full">
        {loading ? (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          }`}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-slate-200 h-48 rounded-lg mb-4"></div>
                <div className="bg-slate-200 h-4 rounded mb-2"></div>
                <div className="bg-slate-200 h-4 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className={`grid gap-6 ${
            viewMode === 'grid' 
              ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
              : 'grid-cols-1'
          }`}>
            {products.map((product, index) => (
              <SpotlightCard key={product._id} className="group h-full">
                <div className="h-full flex flex-col">
                  <div className="pb-3 flex-shrink-0">
                    <div className="aspect-square overflow-hidden rounded-lg mb-4">
                      <img
                        src={product.image || `https://images.unsplash.com/photo-${1500000000000 + index}?w=400&h=400&fit=crop`}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                    <h3 className="text-lg font-semibold line-clamp-2 text-white">
                      {product.name}
                    </h3>
                    <p className="line-clamp-2 text-slate-300">
                      {product.description}
                    </p>
                    <div className="text-sm text-slate-400">
                      Category: {product.category}
                    </div>
                  </div>

                  <div className="pt-0 flex-1 flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < 4 ? 'text-yellow-400 fill-current' : 'text-slate-300'
                            }`}
                          />
                        ))}
                        <span className="text-sm text-slate-400 ml-1">(4.2)</span>
                      </div>
                      <span className="text-lg font-bold text-white">
                        {formatPrice(product.price)}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-center space-x-4">
                        <ShineButton
                          onClick={() => handleQuantityChange(product._id, Math.max(1, (cartQuantities[product._id] || 1) - 1))}
                          disabled={(cartQuantities[product._id] || 1) <= 1}
                          variant="ghost"
                          size="sm"
                          shineColor="rgba(255, 255, 255, 0.2)"
                        >
                          <span className="text-sm font-medium text-white">−</span>
                        </ShineButton>

                        <div className="flex items-center justify-center min-w-[3rem]">
                          <RollingCounter
                            value={cartQuantities[product._id] || 1}
                            fontSize={20}
                            textColor="white"
                            fontWeight="bold"
                            places={[10, 1]}
                            gap={1}
                            horizontalPadding={2}
                          />
                        </div>

                        <ShineButton
                          onClick={() => handleQuantityChange(product._id, (cartQuantities[product._id] || 1) + 1)}
                          disabled={(cartQuantities[product._id] || 1) >= product.stock}
                          variant="ghost"
                          size="sm"
                          shineColor="rgba(255, 255, 255, 0.2)"
                        >
                          <span className="text-sm font-medium text-white">+</span>
                        </ShineButton>
                      </div>

                      <ElegantButton
                        onClick={() => handleAddToCart(product._id)}
                        variant="primary"
                        size="default"
                        fullWidth={true}
                      >
                        Add to Cart
                      </ElegantButton>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </FadeContent>

      {/* Pagination */}
      {totalPages > 1 && (
        <FadeContent duration={800} delay={800} className="w-full">
          <div className="flex justify-center items-center space-x-2">
            <ElegantButton
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              variant="secondary"
              size="default"
            >
              Previous
            </ElegantButton>

            {[...Array(totalPages)].map((_, i) => (
              <ElegantButton
                key={i + 1}
                onClick={() => setCurrentPage(i + 1)}
                variant={currentPage === i + 1 ? 'primary' : 'secondary'}
                size="default"
              >
                {i + 1}
              </ElegantButton>
            ))}

            <ElegantButton
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              variant="secondary"
              size="default"
            >
              Next
            </ElegantButton>
          </div>
        </FadeContent>
      )}
    </div>
  )
}
