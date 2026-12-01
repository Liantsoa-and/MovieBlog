import type { ApiError, ApiResponse, Item } from '@/types'

const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

class HttpError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message)
    this.name = 'HttpError'
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      Accept: 'application/json',
      ...init?.headers,
    },
    ...init,
  })

  if (!response.ok) {
    let message = `Erreur HTTP ${response.status}`
    try {
      const body = (await response.json()) as ApiError
      message = body.message ?? message
    } catch {
      // Réponse non JSON : on garde le message par défaut.
    }
    throw new HttpError(response.status, message)
  }

  return (await response.json()) as T
}

export const api = {
  async listItems(signal?: AbortSignal): Promise<Item[]> {
    const res = await request<ApiResponse<Item[]>>('/items', { signal })
    return res.data
  },

  async getItem(id: string, signal?: AbortSignal): Promise<Item> {
    const res = await request<ApiResponse<Item>>(`/items/${encodeURIComponent(id)}`, { signal })
    return res.data
  },
}

export { HttpError }
