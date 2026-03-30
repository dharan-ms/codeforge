/** REST API base. In Vite dev, default to `/api` (proxied to the backend). */
export function getApiBaseURL(): string {
  const v = import.meta.env.VITE_API_URL?.trim()
  if (v) return v.replace(/\/$/, '')
  if (import.meta.env.DEV) return '/api'
  return 'http://localhost:4000'
}

/**
 * Socket.IO origin. In dev, same origin so `/socket.io` hits the Vite proxy.
 */
export function getSocketURL(): string {
  const v = import.meta.env.VITE_WS_URL?.trim()
  if (v) return v.replace(/\/$/, '')
  if (import.meta.env.DEV) return typeof window !== 'undefined' ? window.location.origin : ''
  const api = import.meta.env.VITE_API_URL?.trim()
  if (api) return api.replace(/\/$/, '')
  return 'http://localhost:4000'
}
