import axios from 'axios'

const API_BASE_URL = '/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  register: (data: { name: string; email: string; password: string; address?: string }) => api.post('/users/register', data),
  login: (data: { email: string; password: string }) => api.post('/users/login', data),
  logout: () => api.post('/users/logout'),
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data: { name?: string; email?: string; address?: string; profileImage?: string; firstName?: string; lastName?: string; phone?: string; city?: string; state?: string; zipCode?: string; country?: string }) => api.put('/users/profile', data),
  changePassword: (data: { currentPassword: string; newPassword: string }) => api.put('/users/change-password', data),
}

// Products API
export const productsAPI = {
  getAll: (params?: { search?: string; category?: string; sort?: string; page?: number; limit?: number }) => api.get('/products', { params }),
  getCategories: () => api.get('/products/categories'),
  getById: (id: string) => api.get(`/products/${id}`),
  create: (data: { name: string; description?: string; price: number; category?: string; stock?: number; image?: string }) => api.post('/products', data),
  update: (id: string, data: { name?: string; description?: string; price?: number; category?: string; stock?: number; image?: string }) => api.put(`/products/${id}`, data),
  delete: (id: string) => api.delete(`/products/${id}`),
  updateStock: (id: string, data: { stock: number }) => api.patch(`/products/${id}/stock`, data),
}

// Cart API
export const cartAPI = {
  get: () => api.get('/cart'),
  addItem: (data: { productId: string; quantity?: number }) => api.post('/cart/add', data),
  updateItem: (itemId: string, data: { quantity: number }) => api.put(`/cart/items/${itemId}`, data),
  removeItem: (itemId: string) => api.delete(`/cart/items/${itemId}`),
  clear: () => api.delete('/cart/clear'),
}

// Orders API
export const ordersAPI = {
  createPaymentIntent: () => api.post('/orders/create-payment-intent'),
  place: (data: { address?: string; paymentMethod?: string }) => api.post('/orders/place', data),
  getUserOrders: (params?: { page?: number; limit?: number }) => api.get('/orders/my-orders', { params }),
  getUserOrder: (orderId: string) => api.get(`/orders/my-orders/${orderId}`),
  getAll: (params?: { status?: string; page?: number; limit?: number }) => api.get('/orders/all', { params }),
  updateStatus: (orderId: string, data: { status: string }) => api.patch(`/orders/${orderId}/status`, data),
  getStats: () => api.get('/orders/stats'),
}

// Admin API
export const adminAPI = {
  getAllUsers: (params?: { page?: number; limit?: number; search?: string }) => api.get('/users/all', { params }),
  getUser: (userId: string) => api.get(`/users/${userId}`),
  updateUser: (userId: string, data: { name?: string; email?: string; address?: string; isAdmin?: boolean }) => api.put(`/users/${userId}`, data),
  deleteUser: (userId: string) => api.delete(`/users/${userId}`),
}

// Test API for CORS verification
export const testAPI = {
  corsTest: () => api.get('/test'),
}
