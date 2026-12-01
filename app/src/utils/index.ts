/** Fonctions pures : formatage, validation et helpers. */

export function formatYear(year: number): string {
  return Number.isFinite(year) ? String(Math.trunc(year)) : '—'
}

export function formatRating(rating: number): string {
  return `${Math.max(0, Math.min(5, rating)).toFixed(1)} / 5`
}

export function truncate(text: string, max = 120): string {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1).trimEnd()}…`
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function isNonEmpty(value: string | null | undefined): value is string {
  return typeof value === 'string' && value.trim().length > 0
}
