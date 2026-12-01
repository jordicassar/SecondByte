import { useState } from 'react'
import type { Unit } from '../types'
import { TEST_LABELS } from '../lib/format'
import { GRADE_INFO } from '../lib/grades'

function Ring({ value }: { value: number }) {
  const r = 34
  const c = 2 * Math.PI * r
  const good = value >= 85
  return (
    <div className="relative size-24 shrink-0">
      <svg viewBox="0 0 80 80" className="size-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgb(255 255 255 / .08)" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={good ? '#4ade80' : '#fbbf24'}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          style={{ filter: `drop-shadow(0 0 6px ${good ? '#4ade8088' : '#fbbf2488'})` }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-mono text-xl font-semibold text-white">{value}%</p>
          <p className="text-[10px] tracking-wide text-slate-400 uppercase">Battery</p>
        </div>
      </div>
    </div>
  )
}

export default function PassportPanel({ unit }: { unit: Unit }) {
  const [showCert, setShowCert] = useState(false)
  const tests = Object.entries(unit.tests)
  const passed = tests.filter(([, ok]) => ok).length

  return (
    <section
      aria-labelledby="passport-title"
      className="relative overflow-hidden rounded-3xl border border-brand-400/20 bg-gradient-to-br from-ink-800/80 via-ink-900/80 to-[#0a1230]/80 p-6 shadow-[0_0_80px_-30px_rgba(91,140,255,0.35)] md:p-8"
    >
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="relative">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="eyebrow">Device Passport</p>
            <h2 id="passport-title" className="mt-1 text-2xl font-semibold tracking-tight text-white">
              This exact unit, documented.
            </h2>
          </div>
          <div className="rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-right">
            <p className="text-[10px] tracking-widest text-slate-500 uppercase">Serial</p>
            <p className="font-mono text-sm text-white">{unit.serial}</p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="flex items-center gap-5 rounded-2xl border border-white/8 bg-black/20 p-4">
            <Ring value={unit.batteryHealth} />
            <div className="text-sm">
              <p className="font-medium text-white">Battery health</p>
              <p className="mt-1 text-slate-400">
                Measured capacity vs. original. We only sell units at 85% or higher.
              </p>
            </div>
          </div>
          <div className="rounded-2xl border border-white/8 bg-black/20 p-4">
            <p className="text-sm font-medium text-white">Cosmetic grade {unit.grade}</p>
            <p className="mt-1 text-sm text-slate-400">{GRADE_INFO[unit.grade].blurb}</p>
            <p className="mt-3 text-sm font-medium text-white">Parts replaced</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {unit.partsReplaced.length ? (
                unit.partsReplaced.map((p) => (
                  <span key={p} className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-slate-200 ring-1 ring-white/10">
                    New {p.toLowerCase()}
                  </span>
                ))
              ) : (
                <span className="text-sm text-slate-400">None, all original parts</span>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-white/8 bg-black/20 p-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-white">Functional tests</p>
            <p className="font-mono text-xs text-leaf-300">
              {passed}/{tests.length} passed
            </p>
          </div>
          <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {tests.map(([k, ok]) => (
              <li key={k} className="flex items-center gap-2 text-sm text-slate-300">
                <span
                  className={`grid size-5 place-items-center rounded-full ${ok ? 'bg-leaf-400/15 text-leaf-300' : 'bg-red-400/15 text-red-300'}`}
                >
                  <svg viewBox="0 0 16 16" className="size-3" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
                    {ok ? <path d="m3.5 8.5 3 3 6-7" /> : <path d="m4 4 8 8M12 4l-8 8" />}
                  </svg>
                </span>
                {TEST_LABELS[k] ?? k}
                <span className="sr-only">{ok ? 'passed' : 'failed'}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-4 rounded-2xl border border-white/8 bg-black/20 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-xl bg-leaf-400/15 text-leaf-300">
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
                  <path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.3 7.5 9.5 4.4-1.2 7.5-5.1 7.5-9.5V6L12 3Z" />
                  <path d="m8.5 12 2.5 2.5 4.5-5" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-medium text-white">Data erased to {unit.erasure.standard}</p>
                <p className="font-mono text-xs text-slate-400">Certificate {unit.erasure.certificateId}</p>
              </div>
            </div>
            <button
              onClick={() => setShowCert((s) => !s)}
              className="text-sm font-medium text-brand-300 underline-offset-4 hover:underline"
              aria-expanded={showCert}
            >
              {showCert ? 'Hide certificate' : 'View erasure certificate →'}
            </button>
          </div>
          {showCert && (
            <dl className="mt-4 grid animate-rise grid-cols-2 gap-x-6 gap-y-2 rounded-xl border border-dashed border-white/15 p-4 font-mono text-xs sm:grid-cols-4">
              <div><dt className="text-slate-500">Certificate</dt><dd className="text-white">{unit.erasure.certificateId}</dd></div>
              <div><dt className="text-slate-500">Device serial</dt><dd className="text-white">{unit.serial}</dd></div>
              <div><dt className="text-slate-500">Method</dt><dd className="text-white">Purge (crypto erase)</dd></div>
              <div><dt className="text-slate-500">Verified</dt><dd className="text-white">{unit.erasure.date} · {unit.erasure.technician}</dd></div>
              <p className="col-span-full mt-1 font-sans text-[11px] text-slate-500">
                Sample record. In production this is a signed PDF stored in Amazon S3.
              </p>
            </dl>
          )}
        </div>
      </div>
    </section>
  )
}
