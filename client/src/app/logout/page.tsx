'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { authAPI } from '@/lib/api'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'

export default function LogoutPage() {
  const { logout } = useAuthStore()
  const router = useRouter()

  useEffect(() => {
    const performLogout = async () => {
      try {
        await authAPI.logout()
        logout()
        toast.success('Logged out successfully')
        router.push('/')
      } catch (error) {
        console.error('Logout error:', error)
        logout() // Still logout locally even if API fails
        router.push('/')
      }
    }

    performLogout()
  }, [logout, router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white mb-4">Logging out...</h1>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
      </div>
    </div>
  )
}
