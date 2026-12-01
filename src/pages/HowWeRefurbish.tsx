import { Link } from 'react-router-dom'
import { GRADE_INFO } from '../lib/grades'
import type { Grade } from '../types'

const STEPS = [
  { t: 'Intake & IMEI check', d: 'Each device is logged by serial, checked against lost/stolen and finance-lock databases, and gets its Passport record.' },
  { t: 'Certified data erasure', d: 'Storage is wiped to NIST SP 800-88 (Purge) and verified. A certificate is issued against the serial.' },
  { t: '30+ point diagnostics', d: 'Display, touch, cameras, biometrics, speakers, mics, sensors, ports, keyboard and trackpad, each pass/fail.' },
  { t: 'Repair with quality parts', d: 'Anything that fails is repaired. Batteries under 85% health are replaced. Every part goes on the Passport.' },
  { t: 'Clean, grade & photograph', d: 'Deep-cleaned, graded A/B/C against a written standard, and photographed as the exact unit you buy.' },
  { t: 'Final QA & ship', d: 'A second technician re-runs key tests before it’s boxed with a cable and shipped free in 2 days.' },
]

export default function HowWeRefurbish() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-12">
      <p className="eyebrow">How we refurbish</p>
      <h1 className="mt-2 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-6xl">
        Six steps between “used” and <span className="text-gradient">certified.</span>
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-slate-400">
        Every step writes to the device’s Passport, so you can see what was done to the exact unit you’re buying.
      </p>

      <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {STEPS.map((s, i) => (
          <li key={s.t} className="glass group relative overflow-hidden rounded-3xl p-7 transition hover:border-leaf-400/30">
            <span className="absolute -top-6 -right-2 font-mono text-[7rem] leading-none font-semibold text-white/[0.04] transition group-hover:text-leaf-400/10">
              {i + 1}
            </span>
            <p className="font-mono text-xs text-leaf-400">STEP {String(i + 1).padStart(2, '0')}</p>
            <h2 className="mt-3 text-xl font-semibold text-white">{s.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.d}</p>
          </li>
        ))}
      </ol>

      <section id="grading" className="mt-24 scroll-mt-24">
        <p className="eyebrow">Grading standard</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">
          Grade is cosmetic only. Function is always 100%.
        </h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {(['A', 'B', 'C'] as Grade[]).map((g) => (
            <div key={g} className="glass rounded-3xl p-7">
              <div className="flex items-center gap-4">
                <span className={`grid size-14 place-items-center rounded-2xl font-mono text-2xl font-semibold ring-1 ring-inset ${GRADE_INFO[g].cls}`}>
                  {g}
                </span>
                <p className="text-lg font-medium text-white">{GRADE_INFO[g].label}</p>
              </div>
              <p className="mt-4 text-sm text-slate-400">{GRADE_INFO[g].blurb}</p>
              <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                <li>✓ All functional tests passed</li>
                <li>✓ Battery health 85% or higher</li>
                <li>✓ 12-month warranty</li>
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-24 grid items-center gap-10 lg:grid-cols-2">
        <div>
          <p className="eyebrow">Data security</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">Erased to NIST SP 800-88.</h2>
          <p className="mt-4 text-slate-400">
            NIST Special Publication 800-88 is the U.S. federal guideline for media sanitization. We use its <em>Purge</em>{' '}
            method (cryptographic erase on modern devices), which makes data unrecoverable even with lab tools, then verify
            the result. The certificate ID on each Passport ties the erasure to that serial number.
          </p>
        </div>
        <div className="glass rounded-3xl p-7 font-mono text-sm">
          {[
            ['Standard', 'NIST SP 800-88 Rev. 2'],
            ['Method', 'Purge · cryptographic erase'],
            ['Verification', 'Post-erase read-back'],
            ['Record', 'Certificate linked to serial'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-white/5 py-3 last:border-0">
              <span className="text-slate-500">{k}</span>
              <span className="text-right text-white">{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section id="warranty" className="mt-24 scroll-mt-24">
        <p className="eyebrow">Warranty &amp; returns</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-4xl">Covered like new.</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {[
            ['12 months', 'Warranty included on every device. Covers hardware faults and battery.'],
            ['30 days', 'Change your mind? Free returns within 30 days for a full refund.'],
            ['24 months', 'Optional Second Byte Protect extends cover and adds accidental damage.'],
          ].map(([k, v]) => (
            <div key={k} className="glass rounded-3xl p-7">
              <p className="font-mono text-3xl font-semibold text-white">{k}</p>
              <p className="mt-2 text-sm text-slate-400">{v}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 text-center">
          <Link to="/shop" className="btn-primary">Shop certified devices →</Link>
        </div>
      </section>
    </div>
  )
}
