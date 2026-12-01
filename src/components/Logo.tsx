export default function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-semibold tracking-tight ${className}`}>
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <defs>
          <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#1c2654" />
            <stop offset="1" stopColor="#10183a" />
          </linearGradient>
        </defs>
        <rect width="32" height="32" rx="8" fill="url(#lg)" stroke="rgb(255 255 255 / .12)" />
        <path
          d="M10 21.5c1.4 1.3 3.4 2 5.6 2 3.3 0 5.4-1.6 5.4-4.1 0-5.3-10-3.4-10-8.1 0-1.9 1.8-3.3 4.6-3.3 1.9 0 3.5.6 4.7 1.6"
          fill="none"
          stroke="#5b8cff"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
      </svg>
      <span>
        Second<span className="text-brand-400">Byte</span>
      </span>
    </span>
  )
}
