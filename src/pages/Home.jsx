import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import styles from './Home.module.css'

function usePWAInstall() {
  const [prompt,  setPrompt]  = useState(null)
  const [mostrar, setMostrar] = useState(false)

  useEffect(() => {
    if (localStorage.getItem('pwa_banner_visto')) return
    const handler = (e) => {
      e.preventDefault()
      setPrompt(e)
      setMostrar(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const instalar = async () => {
    if (!prompt) return
    prompt.prompt()
    await prompt.userChoice
    localStorage.setItem('pwa_banner_visto', '1')
    setMostrar(false)
    setPrompt(null)
  }

  const descartar = () => {
    localStorage.setItem('pwa_banner_visto', '1')
    setMostrar(false)
  }

  return { mostrar, instalar, descartar }
}

export default function Home() {
  const navigate    = useNavigate()
  const cargarDatos = useCartStore((s) => s.cargarDatos)
  const logistica   = useCartStore((s) => s.logistica)
  const negocio     = useCartStore((s) => s.negocio)
  const { mostrar, instalar, descartar } = usePWAInstall()

  useEffect(() => { cargarDatos() }, [])

  const minCompra = logistica.min_compra

  return (
    <main className={styles.home}>

      <div className={styles.bgCircle1} aria-hidden />
      <div className={styles.bgCircle2} aria-hidden />

      <header className={styles.header}>
        <div className={styles.badge}>Mendoza · Entrega hoy</div>
      </header>

      <section className={styles.hero}>
        {/* Logo compuesto animado */}
        <div className={styles.logoWrap} aria-label="Logo Achawall Kuram">
          <img src="/fondo_logo.png" alt="" className={styles.logoFondo} />
          <img src="/huevo-solo.png" alt="" className={styles.logoHuevo} />
        </div>

        <h1 className={styles.title}>
          Huevos frescos<br />
          <em>a tu puerta</em>
        </h1>
        <p className={styles.subtitle}>
          Elegís, pedís y los recibís hoy mismo.
        </p>
      </section>

      <div className={styles.trustRow} role="list" aria-label="Beneficios">
        <div className={styles.chip} role="listitem">
          <span aria-hidden>🚚</span>
          <span>
            {minCompra > 0
              ? `Envío gratis desde $${minCompra.toLocaleString('es-AR')}`
              : 'Envío gratis'}
          </span>
        </div>
        <div className={styles.chip} role="listitem">
          <span aria-hidden>✅</span>
          <span>Pago al recibir</span>
        </div>
        <div className={styles.chip} role="listitem">
          <span aria-hidden>🌿</span>
          <span>Gallinas de campo</span>
        </div>
      </div>

      <div className={styles.actions}>
        <button className="btn-primary" onClick={() => navigate('/productos')}>
          Hacer pedido
        </button>
        <button className="btn-ghost" onClick={() => navigate('/mis-pedidos')}>
          Ver mis pedidos
        </button>
      </div>

      <footer className={styles.footer}>
        <p>
          ¿Consultas?{' '}
          <a
            href={`https://wa.me/${negocio.whatsapp || '5492625671566'}`}
            target="_blank"
            rel="noreferrer"
          >
            Escribinos por WhatsApp
          </a>
        </p>
      </footer>

      {/* Banner PWA */}
      {mostrar && (
        <div className={styles.pwaBanner} role="dialog" aria-label="Instalar aplicación">
          <img src="/icon-192.png" alt="Kuram" className={styles.pwaIcon} />
          <div className={styles.pwaText}>
            <p className={styles.pwaTitle}>Instalá Kuram</p>
            <p className={styles.pwaSub}>Pedí más rápido desde tu celular</p>
          </div>
          <div className={styles.pwaBtns}>
            <button className={styles.pwaInstalarBtn} onClick={instalar}>Instalar</button>
            <button className={styles.pwaDescartarBtn} onClick={descartar}>Ahora no</button>
          </div>
        </div>
      )}

    </main>
  )
}
