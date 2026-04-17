# 🥚 Huevos PWA

App de pedidos de huevos a domicilio — React + Vite + PWA.

## Requisitos

- Node.js 18 o superior
- npm 9 o superior

## Instalación y arranque

```bash
# 1. Entrar a la carpeta
cd huevos-pwa

# 2. Instalar dependencias
npm install

# 3. Correr en desarrollo
npm run dev
```

Abrí http://localhost:5173 en el navegador.

## Estado actual

- [x] Pantalla 1 — Inicio (Home)
- [x] Pantalla 2 — Selección de productos
- [ ] Pantalla 3 — Carrito
- [ ] Pantalla 4 — Datos de entrega
- [ ] Pantalla 5 — Confirmación

## Estructura

```
src/
  pages/
    Home.jsx          ← Pantalla 1 ✅
    Home.module.css
  styles/
    global.css        ← Tokens de diseño globales
  App.jsx             ← Router principal
  main.jsx            ← Entry point
```

## Próximo paso

Agregar `src/pages/Products.jsx` con selección de productos y estado del carrito (Zustand).
