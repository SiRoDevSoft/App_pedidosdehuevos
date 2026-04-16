import { useNavigate } from 'react-router-dom'
import { PRODUCTS, useCartStore } from '../store/cartStore'
import styles from './Products.module.css'

// ── Componente de tarjeta de producto ───────────────────────
function ProductCard({ product }) {
  const add    = useCartStore((s) => s.add)
  const remove = useCartStore((s) => s.remove)
  const qty    = useCartStore((s) => s.getQty(product.id))

  return (
    <article className={`${styles.card} ${qty > 0 ? styles.cardActive : ''}`}>
      <div className={styles.cardLeft}>
        <span className={styles.cardEmoji} aria-hidden>{product.emoji}</span>
        <div className={styles.cardInfo}>
          <h2 className={styles.cardName}>{product.nombre}</h2>
          <p className={styles.cardDesc}>{product.descripcion}</p>
          <p className={styles.cardPrice}>
            ${product.precio.toLocaleString('es-AR')}
            <span className={styles.cardUnit}> / docena</span>
          </p>
        </div>
      </div>

      <div className={styles.qtyControl} role="group" aria-label={`Cantidad de ${product.nombre}`}>
        <button
          className={styles.qtyBtn}
          onClick={() => remove(product.id)}
          disabled={qty === 0}
          aria-label="Quitar una docena"
        >
          −
        </button>
        <span className={styles.qtyNum} aria-live="polite">{qty}</span>
        <button
          className={`${styles.qtyBtn} ${styles.qtyBtnAdd}`}
          onClick={() => add(product.id)}
          aria-label="Agregar una docena"
        >
          +
        </button>
      </div>
    </article>
  )
}

// ── Pantalla principal ──────────────────────────────────────
export default function Products() {
  const navigate     = useNavigate()
  const totalDocenas = useCartStore((s) => s.totalDocenas())
  const totalPrecio  = useCartStore((s) => s.totalPrecio())
  const envioGratis  = totalDocenas >= 2

  return (
    <main className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => navigate('/')}
          aria-label="Volver al inicio"
        >
          ←
        </button>
        <h1 className={styles.heading}>¿Qué querés pedir?</h1>
      </header>

      {/* ── Lista de productos ── */}
      <section className={styles.productList} aria-label="Productos disponibles">
        {PRODUCTS.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </section>

      {/* ── Banner envío gratis ── */}
      <div
        className={`${styles.shippingBanner} ${envioGratis ? styles.shippingFree : ''}`}
        role="status"
        aria-live="polite"
      >
        {envioGratis ? (
          <>
            <span aria-hidden>🎉</span>
            <span>¡Envío gratis incluido!</span>
          </>
        ) : (
          <>
            <span aria-hidden>🚚</span>
            <span>
              {totalDocenas === 0
                ? 'Pedí 2 docenas y el envío es gratis'
                : `Agregá ${2 - totalDocenas} docena más para envío gratis`}
            </span>
          </>
        )}
      </div>

      {/* ── Barra inferior con total y CTA ── */}
      <div className={styles.bottomBar}>
        {totalDocenas > 0 ? (
          <>
            <div className={styles.bottomSummary}>
              <span className={styles.bottomDocenas}>
                {totalDocenas} {totalDocenas === 1 ? 'docena' : 'docenas'}
              </span>
              <span className={styles.bottomTotal}>
                ${totalPrecio.toLocaleString('es-AR')}
              </span>
            </div>
            <button
              className="btn-primary"
              onClick={() => navigate('/carrito')}
            >
              Ver carrito →
            </button>
          </>
        ) : (
          <p className={styles.emptyHint}>
            Elegí al menos una docena para continuar
          </p>
        )}
      </div>

    </main>
  )
}
