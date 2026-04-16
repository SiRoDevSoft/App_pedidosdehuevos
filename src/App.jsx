import { Routes, Route } from 'react-router-dom'
import Home         from './pages/Home.jsx'
import Products     from './pages/Products.jsx'
import Cart         from './pages/Cart.jsx'
import Delivery     from './pages/Delivery.jsx'
import Confirmation from './pages/Confirmation.jsx'

export default function App() {
  return (
    <div className="app-shell">
      <Routes>
        <Route path="/"              element={<Home />} />
        <Route path="/productos"     element={<Products />} />
        <Route path="/carrito"       element={<Cart />} />
        <Route path="/entrega"       element={<Delivery />} />
        <Route path="/confirmacion"  element={<Confirmation />} />
      </Routes>
    </div>
  )
}
