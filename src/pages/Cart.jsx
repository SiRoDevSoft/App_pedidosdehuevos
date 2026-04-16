import { useNavigate } from 'react-router-dom'
import { useCartStore, PRODUCTS } from '../store/cartStore'
import styles from './Cart.module.css'

export default function Cart() {
  const navigate    = useNavigate()
  const lineItems   = useCartStore((s) => s.lineItems())
  const totalPrecio = useCartStore((s) => s.totalPrecio())
  const totalDocenas = useCartStore((s) => s.totalDocenas())
  const add         = useCartStore((s) => s.add)
  const remove      = useCartStore((s) => s.remove)
  const envioGratis = totalDocenas >= 2
  const envio       = envioGratis ? 0 : 800

  // Si llegan acá sin productos, volver
  if (lineItems.length === 0) {
    return (
      <main className={styles.page}>
        <header className={styles.header}>
          <button className={styles.backBtn} onClick={() => navigate('/productos')} aria-label="Volver">←</button>
          <h1 className={styles.heading}>Tu carrito</h1>
        </header>
        <div className={styles.emptyState}>
          <span aria-hidden>🛒</span>
          <p>Tu carrito está vacío</p>
          <button className="btn-primary" onClick={() => navigate('/productos')}>
            Elegir productos
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => navigate('/productos')}
          aria-label="Volver a productos"
        >
          ←
        </button>
        <h1 className={styles.heading}>Tu carrito</h1>
      </header>

      {/* ── Ítems ── */}
      <section className={styles.itemsSection} aria-label="Productos en el carrito">
        {lineItems.map((item, i) => (
          <div
            key={item.id}
            className={styles.item}
            style={{ animationDelay: `${i * 0.07}s` }}
          >
            <span className={styles.itemEmoji} aria-hidden>{item.emoji}</span>

            <div className={styles.itemInfo}>
              <p className={styles.itemName}>{item.nombre}</p>
              <p className={styles.itemUnit}>
                ${item.precio.toLocaleString('es-AR')} c/u
              </p>
            </div>

            {/* Control cantidad inline */}
            <div className={styles.qtyControl} role="group" aria-label={`Cantidad de ${item.nombre}`}>
              <button
                className={styles.qtyBtn}
                onClick={() => remove(item.id)}
                aria-label="Quitar una docena"
              >
                −
              </button>
              <span className={styles.qtyNum} aria-live="polite">{item.cantidad}</span>
              <button
                className={`${styles.qtyBtn} ${styles.qtyBtnAdd}`}
                onClick={() => add(item.id)}
                aria-label="Agregar una docena"
              >
                +
              </button>
            </div>

            <p className={styles.itemSubtotal}>
              ${item.subtotal.toLocaleString('es-AR')}
            </p>
          </div>
        ))}
      </section>

      {/* ── Resumen de costos ── */}
      <section className={styles.summary} aria-label="Resumen de costos">
        <div className={styles.summaryRow}>
          <span>Subtotal</span>
          <span>${totalPrecio.toLocaleString('es-AR')}</span>
        </div>
        <div className={styles.summaryRow}>
          <span>Envío</span>
          {envioGratis ? (
            <span className={styles.freeTag}>GRATIS</span>
          ) : (
            <span>${envio.toLocaleString('es-AR')}</span>
          )}
        </div>
        {!envioGratis && (
          <p className={styles.shippingHint}>
            🚚 Agregá {2 - totalDocenas} docena más para envío gratis
          </p>
        )}
        <div className={styles.divider} />
        <div className={styles.totalRow}>
          <span className={styles.totalLabel}>Total</span>
          <span className={styles.totalAmount}>
            ${(totalPrecio + envio).toLocaleString('es-AR')}
          </span>
        </div>
      </section>

      {/* ── Nota de entrega ── */}
      <div className={styles.noteWrap}>
        <label className={styles.noteLabel} htmlFor="nota-entrega">
          📝 Nota para el repartidor <span>(opcional)</span>
        </label>
        <textarea
          id="nota-entrega"
          className={styles.noteInput}
          placeholder="Ej: timbre roto, llamar al llegar, dejar con el portero…"
          maxLength={140}
          rows={2}
        />
      </div>

      {/* ── CTA ── */}
      <div className={styles.bottomBar}>
        <button
          className="btn-primary"
          onClick={() => navigate('/entrega')}
        >
          Continuar →
        </button>
        <button
          className="btn-ghost"
          onClick={() => navigate('/productos')}
        >
          ← Modificar pedido
        </button>
      </div>

    </main>
  )
}
