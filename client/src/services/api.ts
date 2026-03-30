import axios from 'axios'
import { getApiBaseURL } from '../config/env'
import { useAuthStore } from '../store/authStore'
import type { Language, Run, Snippet, ExecuteRequest, ExecuteResponse, User } from '../types'

const api = axios.create({
  baseURL: getApiBaseURL(),
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cf_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err.response?.status === 401) {
      useAuthStore.getState().clearAuth()
    }
    return Promise.reject(err)
  },
)

export const authApi = {
  signup: (data: { email: string; password: string; name?: string }) =>
    api.post<{ token: string; user: User }>('/auth/signup', data),
  login: (data: { email: string; password: string }) =>
    api.post<{ token: string; user: User }>('/auth/login', data),
  me: () => api.get<User>('/auth/me'),
}

export const languageApi = {
  list: () => api.get<Language[]>('/languages'),
}

export const executeApi = {
  run: (data: ExecuteRequest) => api.post<ExecuteResponse>('/execute', data),
  getById: (id: string) => api.get<Run>(`/execute/${id}`),
  history: (page = 1, limit = 20) => api.get<{ runs: Run[]; total: number }>(`/execute/history?page=${page}&limit=${limit}`),
}

export const snippetApi = {
  create: (data: Partial<Snippet>) => api.post<Snippet>('/snippets', data),
  list: (params?: { page?: number; search?: string; language?: string }) =>
    api.get<{ snippets: Snippet[]; total: number }>('/snippets', { params }),
  getById: (id: string) => api.get<Snippet>(`/snippets/${id}`),
  update: (id: string, data: Partial<Snippet>) => api.put<Snippet>(`/snippets/${id}`, data),
  delete: (id: string) => api.delete(`/snippets/${id}`),
  share: (id: string) => api.post<{ shareSlug: string; url: string }>(`/snippets/${id}/share`),
  pin: (id: string) => api.post<Snippet>(`/snippets/${id}/pin`),
  getShared: (slug: string) => api.get<Snippet>(`/share/${slug}`),
}

export const adminApi = {
  stats: () => api.get('/admin/stats'),
}

export default api
