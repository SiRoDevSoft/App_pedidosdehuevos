import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { VARIEDADES, useCartStore } from '../store/cartStore'
import styles from './Products.module.css'

// ─────────────────────────────────────────────────────────────
// Paso 1 — Selección de variedad
// ─────────────────────────────────────────────────────────────
function PasoVariedad({ onSelect }) {
  return (
    <div className={styles.paso}>
      <p className={styles.instruccion}>1. Elegí el tipo de huevo</p>
      <div className={styles.variedadList}>
        {VARIEDADES.map((v, i) => (
          <button
            key={v.id}
            className={styles.variedadCard}
            onClick={() => onSelect(v.id)}
            style={{ animationDelay: `${i * 0.08}s` }}
            aria-label={`Seleccionar huevos ${v.label}`}
          >
            <div className={styles.variedadImgWrap}>
              <img
                src={v.imagen}
                alt={`Huevos ${v.label}`}
                className={styles.variedadImg}
                loading="lazy"
              />
            </div>
            <span className={styles.variedadLabel}>{v.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Tarjeta de producto con +/−
// ─────────────────────────────────────────────────────────────
function ProductCard({ product }) {
  const add    = useCartStore((s) => s.add)
  const remove = useCartStore((s) => s.remove)
  const qty    = useCartStore((s) => s.getQty(product.id))

  return (
    <article className={`${styles.prodCard} ${qty > 0 ? styles.prodCardActive : ''}`}>
      <div className={styles.prodInfo}>
        <div>
          <h3 className={styles.prodNombre}>{product.nombre}</h3>
          <p className={styles.prodDesc}>{product.descripcion}</p>
        </div>
        <p className={styles.prodPrecio}>
          ${product.precio.toLocaleString('es-AR')}
        </p>
      </div>

      <div className={styles.qtyControl} role="group" aria-label={`Cantidad de ${product.nombre}`}>
        <button
          className={styles.qtyBtn}
          onClick={() => remove(product.id)}
          disabled={qty === 0}
          aria-label="Quitar uno"
        >−</button>
        <span className={styles.qtyNum} aria-live="polite">{qty}</span>
        <button
          className={`${styles.qtyBtn} ${styles.qtyBtnAdd}`}
          onClick={() => add(product.id)}
          aria-label="Agregar uno"
        >+</button>
      </div>
    </article>
  )
}

// ─────────────────────────────────────────────────────────────
// Paso 2 — Selección de formato
// ─────────────────────────────────────────────────────────────
function PasoFormatos({ variedadId, onVolver }) {
  const variedad   = VARIEDADES.find((v) => v.id === variedadId)
  const productos  = useCartStore((s) => s.productosPorVariedad(variedadId))
  const cargando   = useCartStore((s) => s.cargando)

  return (
    <div className={styles.paso}>
      {/* Mini header de variedad seleccionada */}
      <div className={styles.variedadSeleccionada}>
        <img
          src={variedad.imagen}
          alt={variedad.label}
          className={styles.variedadMiniImg}
        />
        <div>
          <p className={styles.instruccion} style={{ marginBottom: 2 }}>
            2. Elegí el formato
          </p>
          <p className={styles.variedadMiniLabel}>Huevos {variedad.label}</p>
        </div>
        <button
          className={styles.cambiarBtn}
          onClick={onVolver}
          aria-label="Cambiar variedad"
        >
          Cambiar
        </button>
      </div>

      {/* Lista de productos */}
      {cargando ? (
        <div className={styles.loadingWrap}>
          <span className={styles.spinner} aria-hidden />
          <p>Cargando productos…</p>
        </div>
      ) : productos.length === 0 ? (
        <p className={styles.sinProductos}>
          No hay productos disponibles para esta variedad.
        </p>
      ) : (
        <div className={styles.prodList}>
          {productos.map((p, i) => (
            <div key={p.id} style={{ animationDelay: `${i * 0.07}s` }}>
              <ProductCard product={p} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Pantalla principal — orquesta los dos pasos
// ─────────────────────────────────────────────────────────────
export default function Products() {
  const navigate       = useNavigate()
  const cargarDatos    = useCartStore((s) => s.cargarDatos)
  const cargando       = useCartStore((s) => s.cargando)
  const errorCarga     = useCartStore((s) => s.errorCarga)
  const totalUnidades  = useCartStore((s) => s.totalUnidades())
  const totalPrecio    = useCartStore((s) => s.totalPrecio())
  const logistica      = useCartStore((s) => s.logistica)
  const calcularEnvio  = useCartStore((s) => s.calcularEnvio)

  const [variedadId, setVariedadId] = useState(null)   // null = paso 1
  const [animDir, setAnimDir]       = useState('right') // dirección del slide

  const envioGratis = calcularEnvio() === 0 && totalPrecio > 0

  // Carga productos y logística al montar
  useEffect(() => {
    cargarDatos()
  }, [])

  const seleccionarVariedad = (id) => {
    setAnimDir('right')
    setVariedadId(id)
  }

  const volverAVariedades = () => {
    setAnimDir('left')
    setVariedadId(null)
  }

  return (
    <main className={styles.page}>

      {/* ── Header ── */}
      <header className={styles.header}>
        <button
          className={styles.backBtn}
          onClick={variedadId ? volverAVariedades : () => navigate('/')}
          aria-label={variedadId ? 'Volver a variedades' : 'Volver al inicio'}
        >
          ←
        </button>
        <h1 className={styles.heading}>Elegí tus huevos</h1>
      </header>

      {/* ── Error de carga ── */}
      {errorCarga && (
        <div className={styles.errorBanner} role="alert">
          <span>⚠️</span> {errorCarga}
          <button onClick={cargarDatos}>Reintentar</button>
        </div>
      )}

      {/* ── Contenedor del slide ── */}
      <div className={styles.slideWrap}>
        <div
          className={`${styles.slideTrack} ${
            variedadId ? styles.slideToLeft : styles.slideToRight
          }`}
        >
          {/* Paso 1 */}
          <div className={styles.slidePanel}>
            {cargando && !variedadId ? (
              <div className={styles.loadingWrap}>
                <span className={styles.spinner} aria-hidden />
                <p>Cargando…</p>
              </div>
            ) : (
              <PasoVariedad onSelect={seleccionarVariedad} />
            )}
          </div>

          {/* Paso 2 */}
          <div className={styles.slidePanel}>
            {variedadId && (
              <PasoFormatos
                variedadId={variedadId}
                onVolver={volverAVariedades}
              />
            )}
          </div>
        </div>
      </div>

      {/* ── Banner envío ── */}
      {totalUnidades > 0 && (
        <div
          className={`${styles.shippingBanner} ${envioGratis ? styles.shippingFree : ''}`}
          role="status"
          aria-live="polite"
        >
          {envioGratis ? (
            <><span aria-hidden>🎉</span><span>¡Envío gratis incluido!</span></>
          ) : (
            <><span aria-hidden>🚚</span>
            <span>
              Falta ${(logistica.min_compra - totalPrecio).toLocaleString('es-AR')} para envío gratis
            </span></>
          )}
        </div>
      )}

      {/* ── Barra inferior ── */}
      <div className={styles.bottomBar}>
        {totalUnidades > 0 ? (
          <>
            <div className={styles.bottomSummary}>
              <span className={styles.bottomUnidades}>
                {totalUnidades} {totalUnidades === 1 ? 'unidad' : 'unidades'}
              </span>
              <span className={styles.bottomTotal}>
                ${totalPrecio.toLocaleString('es-AR')}
              </span>
            </div>
            <button className="btn-primary" onClick={() => navigate('/carrito')}>
              Ver carrito →
            </button>
          </>
        ) : (
          <p className={styles.emptyHint}>Elegí al menos un producto para continuar</p>
        )}
      </div>

    </main>
  )
}
