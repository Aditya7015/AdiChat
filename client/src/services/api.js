import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getMe: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),
}

export const messageAPI = {
  sendMessage: (messageData) => api.post('/messages/send', messageData),
  getConversation: (userId, page = 1, limit = 50) => 
    api.get(`/messages/conversation/${userId}?page=${page}&limit=${limit}`),
  getConversations: () => api.get('/messages/conversations'),
  markAsRead: (data) => api.put('/messages/read', data),
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
}

export default api