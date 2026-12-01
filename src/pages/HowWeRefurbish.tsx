import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import FullPageSections, { SectionFrame, SlideFooter, SlideItem, type FullPageSection } from '../components/FullPageSections'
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

const CHAPTERS = [
  { id: 'process', n: '01', t: 'The 6-step process' },
  { id: 'grading', n: '02', t: 'Grading standard' },
  { id: 'data-security', n: '03', t: 'Data security' },
  { id: 'warranty', n: '04', t: 'Warranty & returns' },
]

const SECTIONS: FullPageSection[] = [
  {
    id: 'intro',
    label: 'Overview',
    content: (
      <SectionFrame>
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative grid items-center gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <SlideItem i={0}>
              <p className="eyebrow">How we refurbish</p>
            </SlideItem>
            <SlideItem i={1}>
              <h1 className="mt-3 text-5xl leading-[1.02] font-semibold tracking-[-0.035em] text-white md:text-7xl">
                Six steps between “used” and <span className="text-gradient">certified.</span>
              </h1>
            </SlideItem>
            <SlideItem i={2}>
              <p className="mt-6 max-w-xl text-lg text-slate-400">
                Every step writes to the device’s Passport, so you can see what was done to the exact unit you’re buying.
              </p>
            </SlideItem>
          </div>
          <ol className="space-y-2">
            {CHAPTERS.map((c, i) => (
              <SlideItem as="li" key={c.id} i={i + 2}>
                <Link
                  to={`/how-we-refurbish#${c.id}`}
                  className="glass group flex items-center justify-between rounded-2xl px-5 py-4 transition hover:border-brand-400/30"
                >
                  <span className="flex items-center gap-4">
                    <span className="font-mono text-xs text-brand-400">{c.n}</span>
                    <span className="text-white">{c.t}</span>
                  </span>
                  <span className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-white" aria-hidden>
                    →
                  </span>
                </Link>
              </SlideItem>
            ))}
          </ol>
        </div>
      </SectionFrame>
    ),
  },
  {
    id: 'process',
    label: 'The process',
    content: (
      <SectionFrame>
        <SlideItem i={0}>
          <p className="eyebrow">01 · The process</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-5xl">From intake to your door.</h2>
        </SlideItem>
        <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <SlideItem
              as="li"
              key={s.t}
              i={i + 1}
              className="glass group relative overflow-hidden rounded-3xl p-6 transition hover:border-brand-400/30"
            >
              <span className="absolute -top-6 -right-2 font-mono text-[7rem] leading-none font-semibold text-white/[0.04] transition group-hover:text-brand-400/10">
                {i + 1}
              </span>
              <p className="font-mono text-xs text-brand-400">STEP {String(i + 1).padStart(2, '0')}</p>
              <h3 className="mt-3 text-xl font-semibold text-white">{s.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.d}</p>
            </SlideItem>
          ))}
        </ol>
      </SectionFrame>
    ),
  },
  {
    id: 'grading',
    label: 'Grading standard',
    content: (
      <SectionFrame>
        <SlideItem i={0}>
          <p className="eyebrow">02 · Grading standard</p>
          <h2 className="mt-2 max-w-3xl text-3xl font-semibold tracking-tight text-white md:text-5xl">
            Grade is cosmetic only. Function is always 100%.
          </h2>
        </SlideItem>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {(['A', 'B', 'C'] as Grade[]).map((g, i) => (
            <SlideItem key={g} i={i + 1} className="glass rounded-3xl p-7">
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
            </SlideItem>
          ))}
        </div>
      </SectionFrame>
    ),
  },
  {
    id: 'data-security',
    label: 'Data security',
    content: (
      <SectionFrame>
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SlideItem i={0}>
              <p className="eyebrow">03 · Data security</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-5xl">Erased to NIST SP 800-88.</h2>
            </SlideItem>
            <SlideItem i={1}>
              <p className="mt-5 text-slate-400">
                NIST Special Publication 800-88 is the U.S. federal guideline for media sanitization. We use its{' '}
                <em>Purge</em> method (cryptographic erase on modern devices), which makes data unrecoverable even with lab
                tools, then verify the result. The certificate ID on each Passport ties the erasure to that serial number.
              </p>
            </SlideItem>
          </div>
          <SlideItem i={2} className="glass rounded-3xl p-7 font-mono text-sm">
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
          </SlideItem>
        </div>
      </SectionFrame>
    ),
  },
  {
    id: 'warranty',
    label: 'Warranty & returns',
    content: (
      <>
        <SectionFrame last>
          <SlideItem i={0}>
            <p className="eyebrow">04 · Warranty &amp; returns</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white md:text-5xl">Covered like new.</h2>
          </SlideItem>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              ['12 months', 'Warranty included on every device. Covers hardware faults and battery.'],
              ['30 days', 'Change your mind? Free returns within 30 days for a full refund.'],
              ['24 months', 'Optional Second Byte Protect extends cover and adds accidental damage.'],
            ].map(([k, v], i) => (
              <SlideItem key={k} i={i + 1} className="glass rounded-3xl p-7">
                <p className="font-mono text-3xl font-semibold text-white">{k}</p>
                <p className="mt-2 text-sm text-slate-400">{v}</p>
              </SlideItem>
            ))}
          </div>
          <SlideItem i={4} className="mt-10">
            <Link to="/shop" className="btn-primary">
              Shop certified devices →
            </Link>
          </SlideItem>
        </SectionFrame>
        <SlideFooter>
          <Footer />
        </SlideFooter>
      </>
    ),
  },
]

export default function HowWeRefurbish() {
  return <FullPageSections sections={SECTIONS} />
}
