import { useNavigate } from 'react-router-dom'
import styles from './Home.module.css'

export default function Home() {
  const navigate = useNavigate()

  return (
    <main className={styles.home}>

      {/* ── Fondo decorativo ── */}
      <div className={styles.bgCircle1} aria-hidden />
      <div className={styles.bgCircle2} aria-hidden />

      {/* ── Encabezado / Logo ── */}
      <header className={styles.header}>
        <div className={styles.badge}>San Rafael · Entrega hoy</div>
      </header>

      {/* ── Hero ── */}
      <section className={styles.hero}>
        <div className={styles.eggIcon} aria-hidden>🥚</div>
        <h1 className={styles.title}>
          Huevos frescos<br />
          <em>a tu puerta</em>
        </h1>
        <p className={styles.subtitle}>
          Elegís, pedís y los recibís hoy mismo.
        </p>
      </section>

      {/* ── Chips de confianza ── */}
      <div className={styles.trustRow} role="list" aria-label="Beneficios">
        {[
          { icon: '🚚', text: 'Envío gratis' },
          { icon: '💵', text: 'Pago al recibir' },
          { icon: '🌎', text: 'Productos 100% naturales' },
        ].map(({ icon, text }) => (
          <div key={text} className={styles.chip} role="listitem">
            <span aria-hidden>{icon}</span>
            <span>{text}</span>
          </div>
        ))}
      </div>

      {/* ── Acciones ── */}
      <div className={styles.actions}>
        <button
          className="btn-primary"
          onClick={() => navigate('/productos')}
          aria-label="Empezar a hacer un pedido"
        >
          Hacer pedido
        </button>

        <button
          className="btn-ghost"
          onClick={() => navigate('/pedidos')}
          aria-label="Ver historial de pedidos anteriores"
        >
          Ver mis pedidos
        </button>
      </div>

      {/* ── Footer mínimo ── */}
      <footer className={styles.footer}>
        <p>¿Consultas? <a href="https://wa.me/5492625671566" target="_blank" rel="noreferrer">Escribinos por WhatsApp</a></p>
      </footer>

    </main>
  )
}
