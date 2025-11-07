'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { authAPI } from '@/lib/api'
import { toast } from 'react-hot-toast'

interface AuthCallbackClientProps {
  searchParams: { [key: string]: string | string[] | undefined }
}

export default function AuthCallbackClient({ searchParams }: AuthCallbackClientProps) {
  const router = useRouter()
  const { login, refreshUser } = useAuthStore()

  useEffect(() => {
    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null
    const token = (searchParams.token as string) || urlParams?.get('token') || ''
    const userParam = (searchParams.user as string) || urlParams?.get('user') || ''

    if (token && userParam) {
      try {
        const decoded = userParam.includes('%') ? decodeURIComponent(userParam) : userParam
        const user = JSON.parse(decoded)
        console.log('Auth callback - received user data:', user)
        console.log('Auth callback - user profileImage:', user.profileImage)

        // Store initial user data
        login(user, token)

        // Fetch fresh user data to ensure profile image is properly loaded
        const fetchFreshUserData = async () => {
          try {
            const response = await authAPI.getProfile()
            if (response.data) {
              console.log('Auth callback - fetched fresh user data:', response.data)
              console.log('Auth callback - fresh profileImage:', response.data.profileImage)
              // Update with fresh data
              refreshUser(response.data)
            }
          } catch (error) {
            console.error('Failed to fetch fresh user data after OAuth:', error)
            // Continue with initial data if fetch fails
          }
        }

        // Fetch fresh data in background
        fetchFreshUserData()

        toast.success('Successfully logged in with Google!')
        router.push('/')
      } catch (error) {
        console.error('Error parsing OAuth response:', error)
        toast.error('Authentication failed')
        router.push('/login')
      }
    } else {
      toast.error('Authentication failed - missing parameters')
      router.push('/login')
    }
  }, [searchParams, login, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
        <p className="text-white">Completing authentication...</p>
      </div>
    </div>
  )
}