import { Link } from 'react-router-dom'
import Logo from './Logo'

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo className="text-lg" />
          <p className="mt-3 max-w-sm text-sm text-slate-400">
            Certified refurbished phones, laptops and tablets. Every unit ships with a Device Passport and a 12-month
            warranty.
          </p>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3">Shop</p>
          <ul className="space-y-2 text-slate-400">
            <li><Link className="hover:text-white" to="/shop?category=phone">Phones</Link></li>
            <li><Link className="hover:text-white" to="/shop?category=laptop">Laptops</Link></li>
            <li><Link className="hover:text-white" to="/shop?category=tablet">Tablets</Link></li>
            <li><Link className="hover:text-white" to="/trade-in">Trade in</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="eyebrow mb-3">Trust</p>
          <ul className="space-y-2 text-slate-400">
            <li><Link className="hover:text-white" to="/how-we-refurbish">How we refurbish</Link></li>
            <li><Link className="hover:text-white" to="/how-we-refurbish#grading">Grading standard</Link></li>
            <li><Link className="hover:text-white" to="/how-we-refurbish#warranty">Warranty &amp; returns</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/5">
        <p className="mx-auto max-w-7xl px-5 py-5 font-mono text-[11px] text-slate-500">
          Prototype storefront · mock inventory and prices · no real orders are placed
        </p>
      </div>
    </footer>
  )
}
