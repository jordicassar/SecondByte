import type { Category } from '../types'

export const usd = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: n % 1 === 0 ? 0 : 2 })

/** Protection plan: 12-month warranty is included; this extends it to 24 months with accidental damage. */
export const PROTECTION_PRICE: Record<Category, number> = { phone: 49, tablet: 59, laptop: 89 }

export const STUDENT_CODE = 'STUDENT10'
export const STUDENT_RATE = 0.1

export const TEST_LABELS: Record<string, string> = {
  display: 'Display & touch',
  cameras: 'Cameras',
  faceId: 'Face ID',
  touchId: 'Touch ID',
  fingerprint: 'Fingerprint sensor',
  speakers: 'Speakers & mics',
  charging: 'Charging & port',
  keyboard: 'Keyboard',
  trackpad: 'Trackpad',
  ports: 'Ports',
  webcam: 'Webcam',
}
