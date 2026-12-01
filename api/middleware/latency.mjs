/** Latence simulée pour rendre l'interface réaliste (skeletons, spinners…). */

export function readLatency(env = process.env) {
  const raw = Number(env.LATENCE_MS ?? 250)
  return Number.isFinite(raw) && raw >= 0 ? raw : 250
}

export function delay(ms) {
  if (ms <= 0) return Promise.resolve()
  // Jitter de ±50 % pour éviter des timings trop mécaniques.
  const jittered = Math.round(ms * (0.5 + Math.random()))
  return new Promise((resolve) => setTimeout(resolve, jittered))
}
