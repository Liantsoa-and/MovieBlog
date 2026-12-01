import { items } from '../data/items.mjs'
import { sendError, sendJson } from '../middleware/respond.mjs'

/** Handlers de la ressource /items. Retourne true si la requête a été traitée. */
export function handleItems(req, res, ctx) {
  const { pathname, version } = ctx

  if (req.method !== 'GET') return false

  if (pathname === '/items') {
    sendJson(
      res,
      200,
      {
        data: items,
        meta: {
          version,
          count: items.length,
          generatedAt: new Date().toISOString(),
        },
      },
      { 'X-API-Version': version },
    )
    return true
  }

  const match = pathname.match(/^\/items\/([^/]+)$/)
  if (!match) return false

  const id = decodeURIComponent(match[1])
  const item = items.find((entry) => entry.id === id)

  if (!item) {
    sendError(res, 404, 'not_found', `Aucun film avec l'identifiant « ${id} ».`)
    return true
  }

  sendJson(
    res,
    200,
    {
      data: item,
      meta: {
        version,
        generatedAt: new Date().toISOString(),
      },
    },
    { 'X-API-Version': version },
  )
  return true
}
