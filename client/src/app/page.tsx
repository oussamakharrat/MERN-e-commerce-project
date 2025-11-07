'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ShoppingBag, Star, ArrowRight } from '@/components/ui/icons'
import { productsAPI } from '@/lib/api'
import { formatPrice } from '@/lib/utils'
import { toast } from 'react-hot-toast'
import {
  SparkButton,
  BentoGrid,
  BentoItem,
  CircularGallery,
  AnimatedCounter,
  QuantityCounter,
  RollingCounter,
  ShineButton,
  ElegantButton
} from '@/components/ui/react-bits'
import SpotlightCard from '@/components/ui/spotlight-card'
import MagicBento from '@/components/ui/magic-bento'
import ShinyText from '@/components/ui/shiny-text'
import FadeContent from '@/components/ui/fade-content'


interface Product {
  _id: string
  name: string
  description: string
  price: number
  image?: string
  category: string
  stock: number
}

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [cartQuantities, setCartQuantities] = useState<Record<string, number>>({})

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          productsAPI.getAll({ limit: 6 }),
          productsAPI.getCategories()
        ])
        setFeaturedProducts(productsResponse.data.products)
        setCategories(categoriesResponse.data.categories)
        // Initialize quantities
        const initialQuantities = productsResponse.data.products.reduce((acc: Record<string, number>, product: Product) => {
          acc[product._id] = 1
          return acc
        }, {})
        setCartQuantities(initialQuantities)
      } catch (error) {
        console.error('Error fetching data:', error)
        toast.error('Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const handleAddToCart = (productId: string) => {
    toast.success('Added to cart!')
    // Here you would typically call your cart API
  }

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    setCartQuantities(prev => ({
      ...prev,
      [productId]: newQuantity
    }))
  }

  // Map categories to images
  const getCategoryImage = (category: string) => {
    const imageMap: Record<string, string> = {
      'Electronics': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=150&h=150&fit=crop',
      'Fashion': 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=150&h=150&fit=crop',
      'Home & Garden': 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=150&h=150&fit=crop',
      'Sports': 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=150&h=150&fit=crop',
      'Books': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=150&h=150&fit=crop',
      'Beauty': 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=150&h=150&fit=crop',
    }
    return imageMap[category] || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=150&h=150&fit=crop'
  }

  const galleryItems = categories.slice(0, 6).map((category, index) => ({
    id: (index + 1).toString(),
    image: getCategoryImage(category),
    title: category
  }))

  return (
    <div className="space-y-16">
      {/* Welcome Section with Shiny Text */}
      <FadeContent duration={1200} delay={200} className="w-full">
        <section className="text-center py-24">
          <div className="max-w-5xl mx-auto px-6">
            <ShinyText 
              text="Welcome to Our E-Commerce Store" 
              className="text-5xl md:text-7xl font-bold mb-8 block"
              speed={8}
            />
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
              Discover amazing products at unbeatable prices. Shop with confidence and enjoy fast delivery.
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Link href="/products">
                <Button size="lg" className="text-lg px-10 py-4 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:via-teal-600 hover:to-cyan-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-lg relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  <ShoppingBag className="mr-3 h-6 w-6 relative z-10" />
                  <span className="relative z-10">Shop Now</span>
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" className="text-lg px-10 py-4 bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 hover:from-violet-600 hover:via-purple-600 hover:to-fuchsia-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 rounded-lg relative overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-r from-white/20 via-transparent to-white/20 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
                  <span className="relative z-10">Create Account</span>
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </FadeContent>

      {/* Magic Bento Grid */}
      <FadeContent duration={1000} delay={400} className="w-full">
        <section>
          <div className="flex items-center justify-between mb-12">
            <ShinyText 
              text="Featured Categories" 
              className="text-4xl md:text-5xl font-bold"
              speed={6}
            />
            <Link href="/products" className="text-blue-300 hover:text-blue-200 hover:underline flex items-center text-lg transition-colors duration-300">
              View All <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>
          
          <MagicBento
            enableStars={true}
            enableSpotlight={true}
            enableBorderGlow={true}
            enableTilt={false}
            enableMagnetism={true}
            clickEffect={true}
            glowColor="132, 0, 255"
            particleCount={8}
            spotlightRadius={400}
          />
        </section>
      </FadeContent>

      {/* Circular Gallery */}
      <FadeContent duration={1000} delay={600} className="w-full">
        <section>
          <div className="text-center mb-12">
            <ShinyText 
              text="Explore Categories" 
              className="text-4xl md:text-5xl font-bold"
              speed={7}
            />
          </div>
          <div className="flex justify-center">
            <CircularGallery items={galleryItems} />
          </div>
        </section>
      </FadeContent>

      {/* Featured Products with Glare and Chroma Effects */}
      <FadeContent duration={1000} delay={800} className="w-full">
        <section>
          <div className="flex items-center justify-between mb-12">
            <ShinyText 
              text="Featured Products" 
              className="text-4xl md:text-5xl font-bold"
              speed={5}
            />
            <Link href="/products" className="text-blue-300 hover:text-blue-200 hover:underline flex items-center text-lg transition-colors duration-300">
              View All <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                  <div className="bg-gray-200 h-4 rounded mb-2"></div>
                  <div className="bg-gray-200 h-4 rounded w-2/3"></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {featuredProducts.map((product, index) => (
                <SpotlightCard key={product._id} className="group h-full">
                  <div className="h-full flex flex-col">
                    <div className="pb-3 flex-shrink-0">
                      <div className="aspect-square overflow-hidden rounded-lg mb-4 relative">
                        <img
                          src={product.image || `https://images.unsplash.com/photo-${1500000000000 + index}?w=400&h=400&fit=crop`}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <h3 className="text-lg font-semibold line-clamp-2 text-white">
                        {product.name}
                      </h3>
                      <p className="line-clamp-2 text-gray-300">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-0 flex-1 flex flex-col justify-between">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < 4 ? 'text-yellow-400 fill-current' : 'text-gray-300'
                              }`}
                            />
                          ))}
                          <span className="text-sm text-gray-400 ml-1">(4.2)</span>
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
        </section>
      </FadeContent>

      {/* Features Section */}
      <FadeContent duration={1000} delay={1000} className="w-full">
        <section className="text-center py-16">
          <ShinyText 
            text="Why Choose Us?" 
            className="text-4xl md:text-5xl font-bold mb-16"
            speed={6}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto px-6">
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <ShoppingBag className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-white">Wide Selection</h3>
              <p className="text-lg text-gray-300 leading-relaxed">Thousands of products across all categories</p>
            </div>
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Star className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-white">Quality Guaranteed</h3>
              <p className="text-lg text-gray-300 leading-relaxed">All products are carefully selected and tested</p>
            </div>
            <div className="text-center group">
              <div className="w-20 h-20 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <ArrowRight className="h-10 w-10 text-white" />
              </div>
              <h3 className="text-2xl font-semibold mb-4 text-white">Fast Delivery</h3>
              <p className="text-lg text-gray-300 leading-relaxed">Quick and reliable shipping to your doorstep</p>
            </div>
          </div>
        </section>
      </FadeContent>
    </div>
  )
}
