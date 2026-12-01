import { Link } from 'react-router-dom'
import DeviceArt from '../components/DeviceArt'
import Reveal from '../components/Reveal'
import ProductCard from '../components/ProductCard'
import { getUnits } from '../lib/api'
import { useAsync } from '../lib/useAsync'

export default function Home() {
  const { data: units } = useAsync(getUnits)
  const featured = (units ?? []).filter((u) => u.featured).slice(0, 4)
  const hero = units?.find((u) => u.serial === 'SB-IP14-0042')

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pt-16 pb-20 md:pt-24 lg:grid-cols-[1.15fr_1fr]">
          <div className="animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">
              <span className="size-1.5 rounded-full bg-leaf-400 shadow-[0_0_10px] shadow-leaf-400" />
              Every unit ships with a Device Passport
            </span>
            <h1 className="mt-6 text-5xl leading-[1.02] font-semibold tracking-[-0.035em] text-white md:text-7xl">
              Flagship tech.
              <br />
              <span className="text-gradient">Up to 60% less.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-slate-400">
              Certified refurbished phones, laptops and tablets. Tested on 30+ points, wiped to NIST standard, and
              backed by a 12-month warranty. You see the battery health and repair history of the exact unit before you
              buy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/shop" className="btn-primary">
                Shop devices
                <span aria-hidden>→</span>
              </Link>
              <Link to="/trade-in" className="btn-ghost">
                Get a trade-in quote
              </Link>
            </div>
            <dl className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-white/10 pt-6">
              {[
                ['30+', 'point inspection'],
                ['85%+', 'battery minimum'],
                ['12 mo', 'warranty included'],
              ].map(([k, v]) => (
                <div key={v}>
                  <dt className="font-mono text-2xl font-semibold text-white">{k}</dt>
                  <dd className="mt-1 text-xs text-slate-500">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Floating passport preview */}
          <div className="relative animate-rise [animation-delay:150ms]">
            <div className="absolute -inset-10 rounded-full bg-leaf-500/10 blur-3xl" />
            <div className="glass relative rounded-[2rem] p-6 shadow-2xl shadow-black/40">
              <DeviceArt category="phone" color="Midnight" className="h-64" />
              {hero && (
                <Link
                  to={`/product/${hero.serial}`}
                  className="mt-2 block rounded-2xl border border-leaf-400/20 bg-ink-900/80 p-4 transition hover:border-leaf-400/40"
                >
                  <div className="flex items-center justify-between">
                    <p className="eyebrow">Device Passport</p>
                    <p className="font-mono text-[11px] text-slate-400">{hero.serial}</p>
                  </div>
                  <p className="mt-2 font-medium text-white">
                    {hero.model} · {hero.storage}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-xl bg-white/5 py-2">
                      <p className="font-mono text-lg text-leaf-300">{hero.batteryHealth}%</p>
                      <p className="text-[10px] text-slate-500 uppercase">Battery</p>
                    </div>
                    <div className="rounded-xl bg-white/5 py-2">
                      <p className="font-mono text-lg text-white">
                        {Object.values(hero.tests).filter(Boolean).length}/{Object.keys(hero.tests).length}
                      </p>
                      <p className="text-[10px] text-slate-500 uppercase">Tests</p>
                    </div>
                    <div className="rounded-xl bg-white/5 py-2">
                      <p className="font-mono text-lg text-white">${hero.price}</p>
                      <p className="text-[10px] text-slate-500 uppercase">vs ${hero.newPrice}</p>
                    </div>
                  </div>
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Value props: bento */}
      <section className="mx-auto max-w-7xl px-5">
        <div className="grid gap-4 md:grid-cols-3">
          <Reveal className="glass relative overflow-hidden rounded-3xl p-7 md:col-span-2">
            <div className="absolute -top-20 -right-20 size-64 rounded-full bg-leaf-500/15 blur-3xl" />
            <p className="eyebrow">01 · Price</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">Pay for the device, not the box.</h3>
            <p className="mt-2 max-w-md text-slate-400">
              An iPhone 14 is $389 here vs. $699 new. Same performance, same apps, $310 left in your pocket.
            </p>
            <div className="mt-6 flex items-end gap-3">
              <div className="reveal-bar h-24 w-16 rounded-xl bg-white/10" title="New price" />
              <div className="reveal-bar h-[54px] w-16 rounded-xl bg-leaf-400 shadow-[0_0_30px] shadow-leaf-400/40" title="Our price" />
              <p className="ml-2 text-sm text-slate-400">
                <span className="font-mono text-white">$699</span> new
                <br />
                <span className="font-mono text-leaf-300">$389</span> Second Byte
              </p>
            </div>
          </Reveal>
          <Reveal className="glass rounded-3xl p-7" delay={120}>
            <p className="eyebrow">02 · Passport</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">No mystery devices.</h3>
            <p className="mt-2 text-slate-400">
              Battery health, every test result, parts replaced and the data-erasure certificate, for the exact serial
              you buy.
            </p>
          </Reveal>
          <Reveal className="glass rounded-3xl p-7">
            <p className="eyebrow">03 · Warranty</p>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">12 months, included.</h3>
            <p className="mt-2 text-slate-400">30-day returns, no questions. Extend to 24 months with accident cover.</p>
          </Reveal>
          <Reveal delay={120} className="glass flex flex-col justify-between gap-6 rounded-3xl p-7 md:col-span-2 md:flex-row md:items-center">
            <div>
              <p className="eyebrow">Trade in</p>
              <h3 className="mt-3 text-2xl font-semibold tracking-tight text-white">Your old phone is worth something.</h3>
              <p className="mt-2 max-w-md text-slate-400">
                Answer three questions, get an instant quote locked for 14 days, and put it toward your next device.
              </p>
            </div>
            <Link to="/trade-in" className="btn-primary shrink-0">
              Get my quote →
            </Link>
          </Reveal>
        </div>
      </section>

      {/* Best sellers */}
      <section className="mx-auto mt-24 max-w-7xl px-5">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Best sellers</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">In stock right now</h2>
          </div>
          <Link to="/shop" className="text-sm text-slate-400 hover:text-white">
            View all →
          </Link>
        </Reveal>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {units
            ? featured.map((u, i) => (
                <Reveal key={u.serial} delay={i * 90}>
                  <ProductCard unit={u} />
                </Reveal>
              ))
            : Array.from({ length: 4 }, (_, i) => <div key={i} className="glass h-80 animate-pulse rounded-3xl" />)}
        </div>
      </section>
    </>
  )
}
