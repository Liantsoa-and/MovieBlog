import { orders } from '../data/orders.mjs'
import { sendError, sendJson } from '../middleware/respond.mjs'

/** Handlers de la ressource /orders. Retourne true si la requête a été traitée. */
export function handleOrders(req, res, ctx) {
  const { pathname, version } = ctx

  if (req.method !== 'GET') return false

  if (pathname === '/orders') {
    sendJson(
      res,
      200,
      {
        data: orders,
        meta: {
          version,
          count: orders.length,
          generatedAt: new Date().toISOString(),
        },
      },
      { 'X-API-Version': version },
    )
    return true
  }

  const match = pathname.match(/^\/orders\/([^/]+)$/)
  if (!match) return false

  const id = decodeURIComponent(match[1])
  const order = orders.find((entry) => entry.id === id)

  if (!order) {
    sendError(res, 404, 'not_found', `Aucune commande avec l'identifiant « ${id} ».`)
    return true
  }

  sendJson(
    res,
    200,
    {
      data: order,
      meta: {
        version,
        generatedAt: new Date().toISOString(),
      },
    },
    { 'X-API-Version': version },
  )
  return true
}
