import type { Category } from '../types'

/**
 * Stylised device illustration used in place of product photos.
 * Deliberately abstract so it never reads as a photo of real stock.
 */
const tints: Record<string, string> = {
  midnight: '#1e2a44',
  starlight: '#d9d2c3',
  'natural titanium': '#a39d93',
  'phantom black': '#20232a',
  obsidian: '#22252b',
  red: '#b4232c',
  'space gray': '#5b6170',
  platinum: '#c8ccd2',
  black: '#1b1d22',
  blue: '#5b8bd6',
}

export default function DeviceArt({
  category,
  color,
  className = '',
  size = 'md',
}: {
  category: Category
  color: string
  className?: string
  size?: 'md' | 'lg'
}) {
  const tint = tints[color.toLowerCase()] ?? '#4a5568'
  const id = `${category}-${color}`.replace(/\W/g, '')
  return (
    <div
      className={`relative grid place-items-center overflow-hidden ${className}`}
      role="img"
      aria-label={`Illustration of a ${color} ${category}`}
    >
      <div
        className="absolute inset-x-10 bottom-4 h-1/2 rounded-full opacity-60 blur-3xl"
        style={{ background: `radial-gradient(closest-side, ${tint}, transparent)` }}
      />
      <svg
        viewBox="0 0 200 160"
        className={`relative ${size === 'lg' ? 'h-72 md:h-96' : 'h-40'} w-auto drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:-translate-y-1 group-hover:scale-[1.03]`}
      >
        <defs>
          <linearGradient id={`b${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={tint} stopOpacity="1" />
            <stop offset="1" stopColor={tint} stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0f1e3d" />
            <stop offset="0.55" stopColor="#081022" />
            <stop offset="1" stopColor="#0c1a44" />
          </linearGradient>
          <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.16" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {category === 'phone' && (
          <g>
            <rect x="72" y="8" width="56" height="144" rx="12" fill={`url(#b${id})`} />
            <rect x="76" y="12" width="48" height="136" rx="9" fill={`url(#s${id})`} />
            <rect x="91" y="17" width="18" height="5" rx="2.5" fill="#000" />
            <path d="M76 40 L124 20 L124 60 L76 100Z" fill={`url(#g${id})`} />
            <circle cx="100" cy="80" r="10" fill="none" stroke="#5b8cff" strokeOpacity=".5" strokeWidth="1.5" />
          </g>
        )}
        {category === 'tablet' && (
          <g>
            <rect x="40" y="10" width="120" height="140" rx="10" fill={`url(#b${id})`} />
            <rect x="45" y="15" width="110" height="130" rx="6" fill={`url(#s${id})`} />
            <path d="M45 50 L155 18 L155 70 L45 120Z" fill={`url(#g${id})`} />
            <circle cx="100" cy="80" r="12" fill="none" stroke="#5b8cff" strokeOpacity=".5" strokeWidth="1.5" />
          </g>
        )}
        {category === 'laptop' && (
          <g>
            <rect x="34" y="20" width="132" height="90" rx="6" fill={`url(#b${id})`} />
            <rect x="38" y="24" width="124" height="82" rx="3" fill={`url(#s${id})`} />
            <path d="M38 50 L162 26 L162 60 L38 100Z" fill={`url(#g${id})`} />
            <path d="M18 114 H182 L176 124 Q174 128 168 128 H32 Q26 128 24 124Z" fill={`url(#b${id})`} />
            <rect x="86" y="114" width="28" height="3" rx="1.5" fill="#000" opacity=".35" />
            <circle cx="100" cy="65" r="10" fill="none" stroke="#5b8cff" strokeOpacity=".5" strokeWidth="1.5" />
          </g>
        )}
      </svg>
    </div>
  )
}
