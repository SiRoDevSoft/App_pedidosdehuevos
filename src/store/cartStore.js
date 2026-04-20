import { create } from 'zustand'
import { collection, getDocs, doc, getDoc, addDoc, Timestamp } from 'firebase/firestore'
import { db } from '../services/firebase'

export const VARIEDADES = [
  {
    id:     'comun',
    label:  'Común',
    imagen: '/huevos_comun.jpg',
    filtro: (p) => p.clase === 'Común' && p.tipo !== 'Blanco',
  },
  {
    id:     'campo',
    label:  'Campo',
    imagen: '/huevos_de_campo.jpg',
    filtro: (p) => p.clase === 'Campo',
  },
  {
    id:     'blanco',
    label:  'Blancos',
    imagen: '/huevos_blancos.jpg',
    filtro: (p) => p.tipo === 'Blanco',
  },
]

export const useCartStore = create((set, get) => ({

  productos:  [],
  logistica:  { flete: 0, min_compra: 0 },
  negocio:    { whatsapp: '', banco: '', cbu: '', alias: '', titular: '', cuil: '' },
  cargando:   true,
  errorCarga: null,
  items:      {},

  cargarDatos: async () => {
    set({ cargando: true, errorCarga: null })
    try {
      const snapProductos = await getDocs(collection(db, 'productos'))
      // Filtro activo: si el campo no existe se muestra igual (retrocompatible)
      const productos = snapProductos.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((p) => p.activo !== false)

      const snapLogistica = await getDoc(doc(db, 'variaciones', 'logistica'))
      const logistica = snapLogistica.exists()
        ? snapLogistica.data()
        : { flete: 0, min_compra: 0 }

      const snapNegocio = await getDoc(doc(db, 'negocio', 'datos'))
      const negocio = snapNegocio.exists()
        ? snapNegocio.data()
        : { whatsapp: '', banco: '', cbu: '', alias: '', titular: '', cuil: '' }

      set({ productos, logistica, negocio, cargando: false })
    } catch (err) {
      console.error('Error cargando Firebase:', err)
      set({ cargando: false, errorCarga: 'No se pudieron cargar los productos.' })
    }
  },

  guardarPedido: async (pedidoData) => {
    try {
      const ref = await addDoc(collection(db, 'pedidos'), {
        ...pedidoData,
        estado:   'recibido',
        creadoEn: Timestamp.now(),
      })
      return ref.id
    } catch (err) {
      console.error('Error guardando pedido:', err)
      return null
    }
  },

  add: (id) =>
    set((s) => ({ items: { ...s.items, [id]: (s.items[id] ?? 0) + 1 } })),

  remove: (id) =>
    set((s) => {
      const current = s.items[id] ?? 0
      if (current <= 1) {
        const next = { ...s.items }
        delete next[id]
        return { items: next }
      }
      return { items: { ...s.items, [id]: current - 1 } }
    }),

  clear: () => set({ items: {} }),

  getQty:        (id) => get().items[id] ?? 0,
  totalUnidades: ()   => Object.values(get().items).reduce((a, b) => a + b, 0),
  totalPrecio:   ()   => get().productos.reduce(
    (sum, p) => sum + (get().items[p.id] ?? 0) * p.precio, 0
  ),

  calcularEnvio: () => {
    const { logistica } = get()
    const total = get().totalPrecio()
    return total >= logistica.min_compra ? 0 : logistica.flete
  },

  lineItems: () =>
    get().productos
      .filter((p) => (get().items[p.id] ?? 0) > 0)
      .map((p) => ({
        ...p,
        cantidad: get().items[p.id],
        subtotal: get().items[p.id] * p.precio,
      })),

  productosPorVariedad: (variedadId) => {
    const variedad = VARIEDADES.find((v) => v.id === variedadId)
    if (!variedad) return []
    return get().productos.filter(variedad.filtro)
  },
}))
