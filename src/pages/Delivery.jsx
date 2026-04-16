import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCartStore } from '../store/cartStore'
import styles from './Delivery.module.css'

const HORARIOS = [
  { id: 'manana', label: 'Mañana',  rango: '8 – 13 hs' },
  { id: 'tarde',  label: 'Tarde',   rango: '14 – 18 hs' },
  { id: 'noche',  label: 'Noche',   rango: '18 – 21 hs' },
]

const PAGOS = [
  { id: 'efectivo',     label: 'Efectivo',      icon: '💵' },
  { id: 'transferencia',label: 'Transferencia', icon: '🏦' },
  { id: 'mercadopago',  label: 'MercadoPago',   icon: '💳' },
]

export default function Delivery() {
  const navigate     = useNavigate()
  const totalPrecio  = useCartStore((s) => s.totalPrecio())
  const totalDocenas = useCartStore((s) => s.totalDocenas())
  const envio        = totalDocenas >= 2 ? 0 : 800

  const [form, setForm] = useState({
    nombre:    '',
    direccion: '',
    telefono:  '',
    horario:   '',
    pago:      '',
  })

  const [errors, setErrors] = useState({})

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    // Limpiar error al escribir
    if (errors[field]) setErrors((e) => ({ ...e, [field]: '' }))
  }

  const validate = () => {
    const e = {}
    if (!form.nombre.trim())          e.nombre    = 'Ingresá tu nombre'
    if (!form.direccion.trim())       e.direccion = 'Ingresá tu dirección'
    if (!form.telefono.trim())        e.telefono  = 'Ingresá tu teléfono'
    else if (!/^\d{7,15}$/.test(form.telefono.replace(/\s/g, '')))
                                      e.telefono  = 'Teléfono inválido'
    if (!form.horario)                e.horario   = 'Elegí un horario'
    if (!form.pago)                   e.pago      = 'Elegí una forma de pago'
    return e
  }

  const handleSubmit = () => {
    const e = validate()
    if (Object.keys(e).length > 0) {
      setErrors(e)
      // Hacer scroll al primer error
      const firstKey = Object.keys(e)[0]
      document.getElementById(firstKey)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    // Guardar en sessionStorage para la pantalla de confirmación
    sessionStorage.setItem('pedido_entrega', JSON.stringify(form))
    navigate('/confirmacion')
  }

  return (
    <main className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={() => navigate('/carrito')}
          aria-label="Volver al carrito"
        >
          ←
        </button>
        <h1 className={styles.heading}>¿Dónde te llevamos?</h1>
      </header>

      {/* ── Formulario ── */}
      <div className={styles.form}>

        {/* Nombre */}
        <div className={styles.field} id="nombre">
          <label className={styles.label} htmlFor="input-nombre">
            Tu nombre
          </label>
          <input
            id="input-nombre"
            className={`${styles.input} ${errors.nombre ? styles.inputError : ''}`}
            type="text"
            placeholder="María García"
            autoComplete="name"
            value={form.nombre}
            onChange={(e) => set('nombre', e.target.value)}
          />
          {errors.nombre && <p className={styles.errorMsg}>{errors.nombre}</p>}
        </div>

        {/* Dirección */}
        <div className={styles.field} id="direccion">
          <label className={styles.label} htmlFor="input-direccion">
            Dirección de entrega
          </label>
          <input
            id="input-direccion"
            className={`${styles.input} ${errors.direccion ? styles.inputError : ''}`}
            type="text"
            placeholder="San Martín 540, Godoy Cruz"
            autoComplete="street-address"
            value={form.direccion}
            onChange={(e) => set('direccion', e.target.value)}
          />
          {errors.direccion && <p className={styles.errorMsg}>{errors.direccion}</p>}
        </div>

        {/* Teléfono */}
        <div className={styles.field} id="telefono">
          <label className={styles.label} htmlFor="input-telefono">
            Teléfono de contacto
          </label>
          <input
            id="input-telefono"
            className={`${styles.input} ${errors.telefono ? styles.inputError : ''}`}
            type="tel"
            placeholder="261 4000000"
            autoComplete="tel"
            inputMode="numeric"
            value={form.telefono}
            onChange={(e) => set('telefono', e.target.value)}
          />
          {errors.telefono && <p className={styles.errorMsg}>{errors.telefono}</p>}
        </div>

        {/* Horario */}
        <div className={styles.field} id="horario">
          <label className={styles.label}>Horario preferido</label>
          <div className={styles.optionGrid} role="group" aria-label="Seleccionar horario">
            {HORARIOS.map((h) => (
              <button
                key={h.id}
                className={`${styles.optionBtn} ${form.horario === h.id ? styles.optionActive : ''}`}
                onClick={() => set('horario', h.id)}
                type="button"
                aria-pressed={form.horario === h.id}
              >
                <span className={styles.optionLabel}>{h.label}</span>
                <span className={styles.optionSub}>{h.rango}</span>
              </button>
            ))}
          </div>
          {errors.horario && <p className={styles.errorMsg}>{errors.horario}</p>}
        </div>

        {/* Forma de pago */}
        <div className={styles.field} id="pago">
          <label className={styles.label}>Forma de pago</label>
          <div className={styles.optionGrid} role="group" aria-label="Seleccionar forma de pago">
            {PAGOS.map((p) => (
              <button
                key={p.id}
                className={`${styles.optionBtn} ${form.pago === p.id ? styles.optionActive : ''}`}
                onClick={() => set('pago', p.id)}
                type="button"
                aria-pressed={form.pago === p.id}
              >
                <span className={styles.optionIcon} aria-hidden>{p.icon}</span>
                <span className={styles.optionLabel}>{p.label}</span>
              </button>
            ))}
          </div>
          {errors.pago && <p className={styles.errorMsg}>{errors.pago}</p>}
        </div>

      </div>

      {/* ── Resumen mini ── */}
      <div className={styles.miniSummary}>
        <span className={styles.miniLabel}>Total a pagar</span>
        <span className={styles.miniTotal}>
          ${(totalPrecio + envio).toLocaleString('es-AR')}
        </span>
      </div>

      {/* ── CTA ── */}
      <div className={styles.bottomBar}>
        <button className="btn-primary" onClick={handleSubmit}>
          Confirmar pedido →
        </button>
      </div>

    </main>
  )
}
