import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import styles from './Confirmation.module.css'

// Genera un número de pedido legible
function generarNumeroPedido() {
  const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  const sufijo = Array.from({ length: 3 }, () =>
    letras[Math.floor(Math.random() * letras.length)]
  ).join('')
  const numero = Math.floor(1000 + Math.random() * 9000)
  return `HPD-${sufijo}${numero}`
}

const LABEL_HORARIO = {
  manana: 'Mañana (8 – 13 hs)',
  tarde:  'Tarde (14 – 18 hs)',
  noche:  'Noche (18 – 21 hs)',
}

const LABEL_PAGO = {
  efectivo:      'Efectivo',
  transferencia: 'Transferencia bancaria',
  mercadopago:   'MercadoPago',
}

export default function Confirmation() {
  const navigate     = useNavigate()
  const lineItems    = useCartStore((s) => s.lineItems())
  const totalPrecio  = useCartStore((s) => s.totalPrecio())
  const totalDocenas = useCartStore((s) => s.totalDocenas())
  const clearCart    = useCartStore((s) => s.clear)
  const envio        = totalDocenas >= 2 ? 0 : 800

  const [entrega, setEntrega]       = useState(null)
  const [numeroPedido]              = useState(generarNumeroPedido)
  const [cartSnapshot]              = useState(lineItems)       // snapshot antes de limpiar
  const [totalSnapshot]             = useState(totalPrecio)
  const [envioSnapshot]             = useState(envio)

  useEffect(() => {
    // Leer datos de entrega guardados en Pantalla 4
    const raw = sessionStorage.getItem('pedido_entrega')
    if (raw) {
      setEntrega(JSON.parse(raw))
    }
    // Limpiar carrito y sessionStorage al llegar a esta pantalla
    clearCart()
    sessionStorage.removeItem('pedido_entrega')
  }, [])

  // Armar mensaje de WhatsApp pre-llenado
  const buildWhatsAppMsg = () => {
    if (!entrega) return ''
    const items = cartSnapshot
      .map((i) => `  • ${i.nombre} x${i.cantidad} = $${i.subtotal.toLocaleString('es-AR')}`)
      .join('\n')
    const msg = [
      `🥚 *Nuevo pedido ${numeroPedido}*`,
      '',
      `👤 ${entrega.nombre}`,
      `📍 ${entrega.direccion}`,
      `📞 ${entrega.telefono}`,
      `🕐 ${LABEL_HORARIO[entrega.horario] ?? entrega.horario}`,
      `💳 ${LABEL_PAGO[entrega.pago] ?? entrega.pago}`,
      '',
      '*Productos:*',
      items,
      '',
      `*Total: $${(totalSnapshot + envioSnapshot).toLocaleString('es-AR')}*`,
    ].join('\n')
    return encodeURIComponent(msg)
  }

  const whatsappUrl = `https://wa.me/5492614000000?text=${buildWhatsAppMsg()}`

  return (
    <main className={styles.page}>

      {/* ── Hero de confirmación ── */}
      <section className={styles.hero}>
        <div className={styles.checkCircle} aria-hidden>
          <span>✓</span>
        </div>
        <h1 className={styles.title}>¡Tu pedido está<br />en camino!</h1>
        <p className={styles.subtitle}>
          Te avisamos cuando salga para entrega.
        </p>
      </section>

      {/* ── Número de pedido ── */}
      <div className={styles.orderNum}>
        <span className={styles.orderNumLabel}>Número de pedido</span>
        <span className={styles.orderNumVal}>{numeroPedido}</span>
      </div>

      {/* ── Resumen del pedido ── */}
      <section className={styles.summary} aria-label="Resumen del pedido">

        {/* Productos */}
        <div className={styles.summaryBlock}>
          <p className={styles.blockTitle}>Productos</p>
          {cartSnapshot.map((item) => (
            <div key={item.id} className={styles.summaryRow}>
              <span>{item.emoji} {item.nombre} ×{item.cantidad}</span>
              <span>${item.subtotal.toLocaleString('es-AR')}</span>
            </div>
          ))}
          <div className={styles.summaryRow}>
            <span className={styles.dimText}>Envío</span>
            <span className={styles.dimText}>
              {envioSnapshot === 0 ? 'GRATIS' : `$${envioSnapshot.toLocaleString('es-AR')}`}
            </span>
          </div>
          <div className={`${styles.summaryRow} ${styles.totalRow}`}>
            <span>Total</span>
            <span className={styles.totalAmt}>
              ${(totalSnapshot + envioSnapshot).toLocaleString('es-AR')}
            </span>
          </div>
        </div>

        <div className={styles.divider} />

        {/* Datos de entrega */}
        {entrega && (
          <div className={styles.summaryBlock}>
            <p className={styles.blockTitle}>Entrega</p>
            <div className={styles.deliveryRow}>
              <span aria-hidden>👤</span>
              <span>{entrega.nombre}</span>
            </div>
            <div className={styles.deliveryRow}>
              <span aria-hidden>📍</span>
              <span>{entrega.direccion}</span>
            </div>
            <div className={styles.deliveryRow}>
              <span aria-hidden>🕐</span>
              <span>{LABEL_HORARIO[entrega.horario] ?? entrega.horario}</span>
            </div>
            <div className={styles.deliveryRow}>
              <span aria-hidden>💳</span>
              <span>{LABEL_PAGO[entrega.pago] ?? entrega.pago}</span>
            </div>
          </div>
        )}

      </section>

      {/* ── Acciones ── */}
      <div className={styles.actions}>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.btnWhatsApp}
          aria-label="Seguir el pedido por WhatsApp"
        >
          <span aria-hidden>💬</span>
          Seguir por WhatsApp
        </a>

        <button
          className="btn-ghost"
          onClick={() => navigate('/')}
        >
          Volver al inicio
        </button>
      </div>

    </main>
  )
}
