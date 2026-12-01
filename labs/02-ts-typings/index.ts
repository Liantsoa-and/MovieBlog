// Lab 02 — Typage TypeScript
// Lance `npm run labs:02` (Node 22+).

type MediaKind = 'film' | 'series'

interface Media {
  id: string
  title: string
  year: number
  kind: MediaKind
  rating: number
}

type Film = Media & { kind: 'film'; durationMinutes: number }
type Series = Media & { kind: 'series'; seasons: number }
type CatalogEntry = Film | Series

interface Paginated<T> {
  items: T[]
  total: number
  page: number
}

// TODO 1 : ajoute un champ `status` discriminé aux commandes.
type OrderStatus = 'pending' | 'paid' | 'shipped' | 'cancelled'

interface Order {
  id: string
  itemId: string
  status: OrderStatus
}

// TODO 2 : rends le titre immuable.
type ReadonlyTitle = Readonly<Pick<Media, 'title'>>

const catalog: CatalogEntry[] = [
  { id: 'the-matrix', title: 'The Matrix', year: 1999, kind: 'film', rating: 4.7, durationMinutes: 136 },
  { id: 'dark', title: 'Dark', year: 2017, kind: 'series', rating: 4.6, seasons: 3 },
]

function isFilm(entry: CatalogEntry): entry is Film {
  return entry.kind === 'film'
}

// TODO 3 : complète la fonction générique.
function paginate<T>(items: T[], page = 1, pageSize = 10): Paginated<T> {
  const start = (page - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page,
  }
}

function assert(label: string, condition: boolean): void {
  console.log(`${condition ? 'OK ' : 'KO '} — ${label}`)
  if (!condition) process.exitCode = 1
}

const films = catalog.filter(isFilm)
assert('1. garde de type', films.every((film) => film.durationMinutes > 0))
assert('2. union discriminée', catalog.some((entry) => entry.kind === 'series'))

const page = paginate(catalog, 1, 1)
assert('3. générique Paginated', page.items.length === 1 && page.total === 2)

const order: Order = { id: 'ORD-1', itemId: 'the-matrix', status: 'paid' }
assert('4. statut de commande', order.status === 'paid')

const title: ReadonlyTitle = { title: 'The Matrix' }
assert('5. titre immuable (type)', title.title === 'The Matrix')

console.log('\nLab 02 terminé.')
