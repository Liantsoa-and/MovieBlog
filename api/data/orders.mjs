/** Commandes mockées (abonnements, locations, achats de Blu-ray…). */
export const orders = [
  {
    id: 'ORD-1001',
    itemId: 'the-matrix',
    quantity: 1,
    status: 'paid',
    total: 14.99,
    createdAt: '2026-01-12T10:24:00.000Z',
  },
  {
    id: 'ORD-1002',
    itemId: 'parasite',
    quantity: 2,
    status: 'pending',
    total: 29.98,
    createdAt: '2026-02-03T18:05:00.000Z',
  },
  {
    id: 'ORD-1003',
    itemId: 'spirited-away',
    quantity: 1,
    status: 'shipped',
    total: 19.99,
    createdAt: '2026-02-21T08:41:00.000Z',
  },
]
