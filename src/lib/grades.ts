import type { Grade } from '../types'

export const GRADE_INFO: Record<Grade, { label: string; blurb: string; cls: string }> = {
  A: {
    label: 'Excellent',
    blurb: 'No visible marks at arm’s length. Looks close to new.',
    cls: 'text-leaf-300 bg-leaf-400/10 ring-leaf-400/30',
  },
  B: {
    label: 'Very good',
    blurb: 'Light scuffs or micro-scratches on the body. Screen is clean.',
    cls: 'text-sky-300 bg-sky-400/10 ring-sky-400/30',
  },
  C: {
    label: 'Good',
    blurb: 'Visible signs of wear on the body. Works exactly like grade A.',
    cls: 'text-amber-300 bg-amber-400/10 ring-amber-400/30',
  },
}
