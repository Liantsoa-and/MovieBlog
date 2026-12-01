/** Réponses JSON et erreurs normalisées. */

export function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  })
  res.end(body)
}

export function sendError(res, status, code, message) {
  sendJson(res, status, {
    error: code,
    message,
  })
}
