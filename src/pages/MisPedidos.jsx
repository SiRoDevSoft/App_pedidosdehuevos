import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import styles from './MisPedidos.module.css'

export default function MisPedidos() {
  const navigate = useNavigate()
  const negocio  = useCartStore((s) => s.negocio)

  const whatsappUrl = `https://wa.me/${negocio.whatsapp || '5492625671566'}?text=${encodeURIComponent('Hola! Quiero consultar el estado de mi pedido.')}`

  return (
    <main className={styles.page}>

      <header className={styles.header}>
        <button className={styles.backBtn} onClick={() => navigate('/')} aria-label="Volver al inicio">←</button>
        <h1 className={styles.heading}>Mis pedidos</h1>
      </header>

      <div className={styles.content}>

        <div className={styles.ilustracion} aria-hidden>
          <img src="/huevo-solo.png" alt="" className={styles.huevoImg} />
        </div>

        <h2 className={styles.titulo}>¡Próximamente!</h2>
        <p className={styles.descripcion}>
          Acá vas a poder ver el historial de tus pedidos y repetirlos con un solo toque.
        </p>

        <div className={styles.separador}>
          <div className={styles.linea} />
          <span>Por ahora</span>
          <div className={styles.linea} />
        </div>

        <p className={styles.consultaText}>
          ¿Querés saber el estado de un pedido?
        </p>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          className={styles.btnWhatsApp}
        >
          <span aria-hidden>💬</span>
          Consultá por WhatsApp
        </a>

        <button className="btn-ghost" onClick={() => navigate('/')} style={{ marginTop: 8 }}>
          Volver al inicio
        </button>

      </div>

    </main>
  )
}
