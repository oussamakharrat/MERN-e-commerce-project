import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  _id: string
  name: string
  email: string
  address?: string
  isAdmin: boolean
  firstName?: string
  lastName?: string
  phone?: string
  city?: string
  state?: string
  zipCode?: string
  country?: string
  profileImage?: string
  googleId?: string
  createdAt?: string
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (user: User, token: string) => void
  logout: () => void
  setLoading: (loading: boolean) => void
  updateUser: (user: User) => void
  refreshUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      login: (user: User, token: string) => {
        console.log('Auth store login - user data:', user);
        console.log('Auth store login - user profileImage:', user.profileImage);
        localStorage.setItem('token', token)
        set({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        })
      },
      logout: () => {
        localStorage.removeItem('token')
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        })
      },
      setLoading: (loading: boolean) =>
        set({ isLoading: loading }),
      updateUser: (user: User) =>
        set({ user }),
      refreshUser: (user: User) =>
        set({ user }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
      onRehydrateStorage: (state) => {
        if (state?.token) {
          localStorage.setItem('token', state.token)
        }
      },
    }
  )
)
