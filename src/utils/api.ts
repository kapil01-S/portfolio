const rawApiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim()

export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '')

/**
 * Resolves a backend API path against `VITE_API_BASE_URL` when frontend and backend
 * are deployed on separate origins, or keeps it relative for same-origin/proxy dev.
 */
export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath
}
