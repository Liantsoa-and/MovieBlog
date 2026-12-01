/** Modèle métier exposé à l'interface. */
export interface Item {
  id: string
  title: string
  year: number
  director: string
  summary: string
  rating: number
  poster?: string
}

/** Enveloppe standard renvoyée par l'API. */
export interface ApiResponse<T> {
  data: T
  meta: {
    version: string
    count?: number
    generatedAt: string
  }
}

/** Payload d'erreur normalisé. */
export interface ApiError {
  error: string
  message: string
}
