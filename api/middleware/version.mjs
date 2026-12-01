/**
 * Sélection de version de l'API.
 * Priorité : flag CLI --v2 > en-tête X-API-Version > query ?version=2 > v1.
 */
export function resolveVersion(req, url, flags = {}) {
  const forced = flags.v2 ? 'v2' : null
  const header = req.headers['x-api-version']
  const query = url.searchParams.get('version')

  const requested = forced ?? (header ? `v${header}` : null) ?? (query ? `v${query}` : null)
  const version = requested === 'v2' ? 'v2' : 'v1'

  return {
    version,
    experimental: version === 'v2',
  }
}
