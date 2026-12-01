import { useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Home from './pages/Home'
import HowWeRefurbish from './pages/HowWeRefurbish'
import Product from './pages/Product'
import Shop from './pages/Shop'
import TradeIn from './pages/TradeIn'

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    // HashRouter: in-page anchors arrive as /how-we-refurbish#grading.
    // Full-page sections scroll to their own anchors, so leave those alone.
    const target = hash ? document.getElementById(hash.slice(1)) : null
    if (target?.closest('[data-fullpage]')) return
    if (target) target.scrollIntoView({ behavior: 'smooth' })
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-32 text-center">
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-3xl font-semibold text-white">This page was refurbished out of existence.</h1>
      <Link to="/shop" className="btn-primary mt-8">Browse devices</Link>
    </div>
  )
}

/** Pages built from full-screen slides render the footer inside their last slide. */
const FULL_PAGE_ROUTES = ['/', '/how-we-refurbish']

export default function App() {
  const { pathname } = useLocation()
  const fullPage = FULL_PAGE_ROUTES.includes(pathname)
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollManager />
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/product/:serial" element={<Product />} />
          <Route path="/trade-in" element={<TradeIn />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/how-we-refurbish" element={<HowWeRefurbish />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!fullPage && <Footer />}
    </div>
  )
}
