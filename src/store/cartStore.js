import { create } from 'zustand'

// Catálogo de productos — en el futuro puede venir de Firebase
export const PRODUCTS = [
  {
    id: 'comun',
    nombre: 'Docena común',
    descripcion: 'Blancos · calibre grande',
    precio: 2800,
    emoji: '🥚',
  },
  {
    id: 'campero',
    nombre: 'Docena camperos',
    descripcion: 'Crianza libre · yema bien oscura',
    precio: 3600,
    emoji: '🟤',
  },
  {
    id: 'organico',
    nombre: 'Docena orgánica',
    descripcion: 'Certificado SENASA · sin antibióticos',
    precio: 4200,
    emoji: '🌿',
  },
]

export const useCartStore = create((set, get) => ({
  // { [productId]: cantidad }
  items: {},

  // Agrega 1 unidad de un producto
  add: (id) =>
    set((state) => ({
      items: { ...state.items, [id]: (state.items[id] ?? 0) + 1 },
    })),

  // Quita 1 unidad (mínimo 0)
  remove: (id) =>
    set((state) => {
      const current = state.items[id] ?? 0
      if (current <= 1) {
        const next = { ...state.items }
        delete next[id]
        return { items: next }
      }
      return { items: { ...state.items, [id]: current - 1 } }
    }),

  // Vacía el carrito completo
  clear: () => set({ items: {} }),

  // ── Selectores ──────────────────────────────────────────

  // Cantidad de un producto específico
  getQty: (id) => get().items[id] ?? 0,

  // Total de docenas en el carrito
  totalDocenas: () => Object.values(get().items).reduce((a, b) => a + b, 0),

  // Total en pesos
  totalPrecio: () =>
    PRODUCTS.reduce((sum, p) => sum + (get().items[p.id] ?? 0) * p.precio, 0),

  // Array de ítems con datos completos (para carrito / confirmación)
  lineItems: () =>
    PRODUCTS.filter((p) => (get().items[p.id] ?? 0) > 0).map((p) => ({
      ...p,
      cantidad: get().items[p.id],
      subtotal: get().items[p.id] * p.precio,
    })),
}))
