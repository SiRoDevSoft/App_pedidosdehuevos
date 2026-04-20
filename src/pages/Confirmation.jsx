import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import styles from './Confirmation.module.css'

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
  efectivo:      'Efectivo al recibir',
  transferencia: 'Transferencia bancaria',
}

export default function Confirmation() {
  const navigate      = useNavigate()
  const lineItems     = useCartStore((s) => s.lineItems())
  const totalPrecio   = useCartStore((s) => s.totalPrecio())
  const calcularEnvio = useCartStore((s) => s.calcularEnvio)
  const negocio       = useCartStore((s) => s.negocio)
  const guardarPedido = useCartStore((s) => s.guardarPedido)
  const clearCart     = useCartStore((s) => s.clear)

  const envio = calcularEnvio()

  const [cartSnapshot]  = useState(lineItems)
  const [totalSnapshot] = useState(totalPrecio)
  const [envioSnapshot] = useState(envio)
  const [numeroPedido]  = useState(generarNumeroPedido)

  const [entrega,  setEntrega]  = useState(null)
  const [nota,     setNota]     = useState('')
  const [guardando, setGuardando] = useState(false)
  const [copiado,  setCopiado]  = useState(false)

  useEffect(() => {
    const raw     = sessionStorage.getItem('pedido_entrega')
    const notaRaw = sessionStorage.getItem('pedido_nota') ?? ''
    if (!raw) return

    const datosEntrega = JSON.parse(raw)
    setEntrega(datosEntrega)
    setNota(notaRaw)

    const guardar = async () => {
      setGuardando(true)
      await guardarPedido({
        numeroPedido,
        cliente: {
          nombre:    datosEntrega.nombre,
          direccion: datosEntrega.direccion,
          telefono:  datosEntrega.telefono,
        },
        horario:  datosEntrega.horario,
        pago:     datosEntrega.pago,
        nota:     notaRaw,
        productos: cartSnapshot.map((i) => ({
          id: i.id, nombre: i.nombre,
          cantidad: i.cantidad, precio: i.precio, subtotal: i.subtotal,
        })),
        subtotal: totalSnapshot,
        envio:    envioSnapshot,
        total:    totalSnapshot + envioSnapshot,
      })
      setGuardando(false)
    }

    guardar()
    clearCart()
    sessionStorage.removeItem('pedido_entrega')
    sessionStorage.removeItem('pedido_nota')
  }, [])

  // ── WhatsApp ─────────────────────────────────────────────
  const buildWhatsAppMsg = () => {
    if (!entrega) return ''
    const items = cartSnapshot
      .map((i) => `  • ${i.nombre} x${i.cantidad} — $${i.subtotal.toLocaleString('es-AR')}`)
      .join('\n')

    const msg = [
      `🥚 *Nuevo pedido ${numeroPedido}*`,
      '',
      `👤 ${entrega.nombre}`,
      `📍 ${entrega.direccion}`,
      `📞 ${entrega.telefono}`,
      `🕐 ${LABEL_HORARIO[entrega.horario] ?? entrega.horario}`,
      entrega.pago === 'transferencia'
        ? `💳 Transferencia — *pendiente de comprobante*`
        : `💵 Efectivo al recibir`,
      ...(nota.trim() ? [`📝 Nota: ${nota.trim()}`] : []),
      '',
      '*Productos:*',
      items,
      '',
      envioSnapshot === 0
        ? `🚚 Envío: GRATIS`
        : `🚚 Envío: $${envioSnapshot.toLocaleString('es-AR')}`,
      `💰 *Total: $${(totalSnapshot + envioSnapshot).toLocaleString('es-AR')}*`,
    ].join('\n')

    return encodeURIComponent(msg)
  }

  const whatsappUrl = negocio.whatsapp
    ? `https://wa.me/${negocio.whatsapp}?text=${buildWhatsAppMsg()}`
    : null

  // ── Copiar CBU con fallback ──────────────────────────────
  const copiarCBU = () => {
    if (!negocio.cbu) return
    const copiar = (text) => {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => fallback(text))
      } else {
        fallback(text)
      }
    }
    const fallback = (text) => {
      const el = document.createElement('textarea')
      el.value = text
      el.style.position = 'fixed'
      el.style.opacity  = '0'
      document.body.appendChild(el)
      el.focus(); el.select()
      document.execCommand('copy')
      document.body.removeChild(el)
    }
    copiar(negocio.cbu)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2500)
  }

  const esTransferencia = entrega?.pago === 'transferencia'

  return (
    <main className={styles.page}>

      <section className={styles.hero}>
        <div className={styles.checkCircle} aria-hidden><span>✓</span></div>
        <h1 className={styles.title}>¡Pedido confirmado!</h1>
        <p className={styles.subtitle}>
          {esTransferencia
            ? 'Realizá la transferencia y envianos el comprobante.'
            : 'Te avisamos cuando salga para entrega.'}
        </p>
      </section>

      <div className={styles.orderNum}>
        <span className={styles.orderNumLabel}>Pedido</span>
        <span className={styles.orderNumVal}>{numeroPedido}</span>
        {guardando && <span className={styles.savingDot} title="Guardando…" />}
      </div>

      {/* Datos de transferencia */}
      {esTransferencia && negocio.alias && (
        <section className={styles.transferCard} aria-label="Datos para transferencia">
          <p className={styles.transferTitle}>📲 Datos para transferir</p>
          <div className={styles.transferRow}>
            <span className={styles.transferLabel}>Banco</span>
            <span className={styles.transferVal}>{negocio.banco}</span>
          </div>
          <div className={styles.transferRow}>
            <span className={styles.transferLabel}>Titular</span>
            <span className={styles.transferVal}>{negocio.titular}</span>
          </div>
          <div className={styles.transferRow}>
            <span className={styles.transferLabel}>Alias</span>
            <span className={styles.transferVal}>{negocio.alias}</span>
          </div>
          <div className={styles.transferRow}>
            <span className={styles.transferLabel}>CBU</span>
            <span className={styles.transferVal}>{negocio.cbu}</span>
          </div>
          <div className={styles.transferMonto}>
            <span>Monto a transferir</span>
            <span className={styles.transferMontoVal}>
              ${(totalSnapshot + envioSnapshot).toLocaleString('es-AR')}
            </span>
          </div>
          <button className={styles.copiarBtn} onClick={copiarCBU}>
            {copiado ? '✓ CBU copiado' : 'Copiar CBU'}
          </button>
          <p className={styles.transferNote}>
            Después de transferir, envianos el comprobante por WhatsApp.
          </p>
        </section>
      )}

      {/* Resumen */}
      <section className={styles.summary} aria-label="Resumen del pedido">
        <div className={styles.summaryBlock}>
          <p className={styles.blockTitle}>Productos</p>
          {cartSnapshot.map((item) => (
            <div key={item.id} className={styles.summaryRow}>
              <span>{item.nombre} ×{item.cantidad}</span>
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

        {entrega && (
          <>
            <div className={styles.divider} />
            <div className={styles.summaryBlock}>
              <p className={styles.blockTitle}>Entrega</p>
              <div className={styles.deliveryRow}><span>👤</span><span>{entrega.nombre}</span></div>
              <div className={styles.deliveryRow}><span>📍</span><span>{entrega.direccion}</span></div>
              <div className={styles.deliveryRow}><span>🕐</span><span>{LABEL_HORARIO[entrega.horario] ?? entrega.horario}</span></div>
              <div className={styles.deliveryRow}><span>💳</span><span>{LABEL_PAGO[entrega.pago] ?? entrega.pago}</span></div>
              {nota.trim() && (
                <div className={styles.deliveryRow}>
                  <span>📝</span>
                  <span className={styles.notaText}>{nota}</span>
                </div>
              )}
            </div>
          </>
        )}
      </section>

      <div className={styles.actions}>
        {whatsappUrl ? (
          <a href={whatsappUrl} target="_blank" rel="noreferrer" className={styles.btnWhatsApp}>
            <span aria-hidden>💬</span>
            {esTransferencia ? 'Enviar comprobante por WhatsApp' : 'Seguir por WhatsApp'}
          </a>
        ) : (
          <p className={styles.whatsappFallback}>Cargando datos de contacto…</p>
        )}
        <button className="btn-ghost" onClick={() => navigate('/')}>Volver al inicio</button>
      </div>

    </main>
  )
}
