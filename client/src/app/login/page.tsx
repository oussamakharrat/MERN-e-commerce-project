'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authAPI } from '@/lib/api'
import { useAuthStore } from '@/store/useAuthStore'
import { toast } from 'react-hot-toast'
import { SparkButton } from '@/components/ui/react-bits'
import FadeContent from '@/components/ui/fade-content'
import ShinyText from '@/components/ui/shiny-text'
import { FcGoogle } from 'react-icons/fc'

export default function LoginPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const router = useRouter()
  const { login } = useAuthStore()

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    
    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    setLoading(true)
    
    try {
      const response = await authAPI.login(formData)

      if (response.data.token) {
        login(response.data.user, response.data.token)
        toast.success('Login successful!')
        router.push('/')
      } else {
        toast.error(response.data.message || 'Login failed')
      }
    } catch (error: unknown) {
      console.error('Login error:', error)
      let errorMessage = 'Login failed. Please try again.'
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { message?: string } } }
        errorMessage = axiosError.response?.data?.message || errorMessage
      }
      toast.error(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const publicServerUrl = process.env.NEXT_PUBLIC_PUBLIC_SERVER_URL || 'http://localhost:5000'
  const googleAuthUrl = `${publicServerUrl}/auth/google`

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <FadeContent duration={800} delay={200} className="w-full">
          <div className="text-center">
            <ShinyText 
              text="Welcome Back" 
              className="text-4xl md:text-5xl font-bold mb-4"
              speed={6}
            />
            <p className="text-xl text-slate-300">
              Sign in to your account to continue shopping
            </p>
          </div>
        </FadeContent>

        <FadeContent duration={800} delay={400} className="w-full">
          <Card className="bg-white/5 backdrop-blur-md border-white/10">
            <CardHeader className="text-center">
              <CardTitle className="text-2xl font-bold text-white">
                Sign In
              </CardTitle>
              <CardDescription className="text-slate-300">
                Enter your credentials to access your account
              </CardDescription>
            </CardHeader>
            
            <CardContent>
              <div className="space-y-4">
                {/* Google OAuth Button */}
                <button
                  type="button"
                  onClick={() => { window.location.href = googleAuthUrl }}
                  className="w-full flex items-center justify-center px-4 py-3 border border-white/20 rounded-lg bg-white/5 hover:bg-white/10 transition-colors duration-200 text-white font-medium"
                >
                  <FcGoogle size={20} className="mr-3" />
                  Continue with Google
                </button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-white/20" />
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-2 bg-slate-900 text-slate-400">Or continue with email</span>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                  <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-2">
                    Email Address
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 ${
                      errors.email ? 'border-red-500 focus:ring-red-500' : ''
                    }`}
                    placeholder="Enter your email"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-400">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-2">
                    Password
                  </label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className={`bg-white/10 border-white/20 text-white placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 ${
                      errors.password ? 'border-red-500 focus:ring-red-500' : ''
                    }`}
                    placeholder="Enter your password"
                  />
                  {errors.password && (
                    <p className="mt-1 text-sm text-red-400">{errors.password}</p>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input
                      id="remember-me"
                      name="remember-me"
                      type="checkbox"
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded bg-white/10 border-white/20"
                    />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-300">
                      Remember me
                    </label>
                  </div>

                  <div className="text-sm">
                    <Link 
                      href="/forgot-password" 
                      className="font-medium text-blue-400 hover:text-blue-300 transition-colors duration-200"
                    >
                      Forgot your password?
                    </Link>
                  </div>
                </div>

                <div>
                  <SparkButton
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 text-lg font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
                    sparkColor="#ffffff"
                  >
                    {loading ? 'Signing in...' : 'Sign In'}
                  </SparkButton>
                </div>

                <div className="text-center">
                  <p className="text-slate-300">
                    Don&apos;t have an account?{' '}
                    <Link 
                      href="/register" 
                      className="font-medium text-blue-400 hover:text-blue-300 transition-colors duration-200"
                    >
                      Sign up here
                    </Link>
                  </p>
                  </div>
                </form>
              </div>
            </CardContent>
          </Card>
        </FadeContent>

        <FadeContent duration={800} delay={600} className="w-full">
          <div className="text-center">
            <p className="text-slate-400 text-sm">
              By signing in, you agree to our{' '}
              <Link href="/terms" className="text-blue-400 hover:text-blue-300">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy" className="text-blue-400 hover:text-blue-300">
                Privacy Policy
              </Link>
            </p>
          </div>
        </FadeContent>
      </div>
    </div>
  )
}
