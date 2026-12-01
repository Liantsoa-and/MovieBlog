import http from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { applyCors } from './middleware/cors.mjs'
import { delay, readLatency } from './middleware/latency.mjs'
import { sendError, sendJson } from './middleware/respond.mjs'
import { resolveVersion } from './middleware/version.mjs'
import { handleItems } from './routes/items.mjs'
import { handleOrders } from './routes/orders.mjs'

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

/** Charge un .env minimaliste (sans dépendance externe). */
function loadEnv(file) {
  if (!existsSync(file)) return
  const content = readFileSync(file, 'utf8')
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const separator = trimmed.indexOf('=')
    if (separator === -1) continue
    const key = trimmed.slice(0, separator).trim()
    const value = trimmed.slice(separator + 1).trim().replace(/^["']|["']$/g, '')
    if (key && process.env[key] === undefined) process.env[key] = value
  }
}

loadEnv(path.join(rootDir, '.env'))

const flags = {
  v2: process.argv.includes('--v2'),
}
const port = Number(process.env.PORT ?? 3000)
const latency = readLatency()

const server = http.createServer(async (req, res) => {
  if (applyCors(req, res)) return

  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`)
  const { version, experimental } = resolveVersion(req, url, flags)
  const ctx = {
    pathname: url.pathname,
    version,
    experimental,
    query: url.searchParams,
  }

  await delay(latency)

  if (ctx.pathname === '/health') {
    sendJson(res, 200, { status: 'ok', version, uptime: process.uptime() })
    return
  }

  if (ctx.pathname === '/') {
    sendJson(res, 200, {
      name: 'MovieBlog API',
      version,
      experimental,
      endpoints: ['GET /items', 'GET /items/:id', 'GET /orders', 'GET /orders/:id', 'GET /health'],
    })
    return
  }

  const handlers = [handleItems, handleOrders]
  for (const handle of handlers) {
    if (handle(req, res, ctx)) return
  }

  sendError(res, 404, 'route_not_found', `Route inconnue : ${req.method} ${ctx.pathname}`)
})

server.listen(port, () => {
  console.log(`🎬 MovieBlog API sur http://localhost:${port}`)
  console.log(`   version : ${flags.v2 ? 'v2' : 'v1'}   latence : ${latency} ms`)
  console.log('   routes  : /items, /orders, /health')
})
