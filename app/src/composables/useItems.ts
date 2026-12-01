import { readonly, ref } from 'vue'
import { api } from '@/services/api'
import type { Item } from '@/types'

/**
 * État partagé (module-level) pour la liste des films.
 * Toutes les pages qui appellent useItems() partagent les mêmes refs.
 */
const items = ref<Item[]>([])
const loading = ref(false)
const error = ref<string | null>(null)
let inFlight: Promise<void> | null = null

export function useItems() {
  async function refresh(): Promise<void> {
    if (inFlight) return inFlight

    loading.value = true
    error.value = null
    inFlight = api
      .listItems()
      .then((data) => {
        items.value = data
      })
      .catch((err: unknown) => {
        error.value = err instanceof Error ? err.message : 'Erreur inconnue'
      })
      .finally(() => {
        loading.value = false
        inFlight = null
      })

    return inFlight
  }

  return {
    items: readonly(items),
    loading: readonly(loading),
    error: readonly(error),
    refresh,
  }
}
