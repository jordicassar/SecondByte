import { Link } from 'react-router-dom'
import type { Unit } from '../types'
import BatteryBadge from './BatteryBadge'
import DeviceArt from './DeviceArt'
import GradeBadge from './GradeBadge'
import PriceVsNew from './PriceVsNew'

export default function ProductCard({ unit }: { unit: Unit }) {
  return (
    <Link
      to={`/product/${unit.serial}`}
      className="group glass relative flex h-full flex-col overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-0.5 hover:border-brand-400/30 hover:shadow-[0_20px_60px_-20px_rgba(74,222,128,0.25)]"
    >
      <div className="relative">
        <DeviceArt category={unit.category} color={unit.color} className="h-52 bg-gradient-to-b from-white/[0.03] to-transparent" />
        <div className="absolute top-3 left-3 flex gap-1.5">
          <GradeBadge grade={unit.grade} />
        </div>
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-black/30 px-2 py-1 font-mono text-[10px] tracking-wide text-slate-300 ring-1 ring-white/10 backdrop-blur">
          <span className="size-1.5 rounded-full bg-brand-400 shadow-[0_0_8px] shadow-brand-400" />
          PASSPORT
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5 pt-2">
        <div>
          <h3 className="font-medium text-white">{unit.model}</h3>
          <p className="text-sm text-slate-400">
            {unit.storage} · {unit.color}
          </p>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2">
          <PriceVsNew price={unit.price} newPrice={unit.newPrice} />
          <BatteryBadge health={unit.batteryHealth} />
        </div>
      </div>
    </Link>
  )
}
