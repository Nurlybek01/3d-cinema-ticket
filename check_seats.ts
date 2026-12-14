import type { Seat } from './src/types/hall'

const SCREEN_CENTER = { x: 0, y: 2, z: -6 }
const halfFloorWidth = 6
const vipCount = 8
const vipStepX = 0.85
const regularStepX = 0.6
const seatsPerRow = 12

function seatPosition(seat: Seat): [number, number, number] {
  const r = seat.row
  const s = seat.number
  const isVip = r >= 6
  let x: number, z: number
  const seatY = 0.5
  if (isVip) {
    const startX = -(vipCount - 1) * vipStepX / 2
    x = startX + (s - 1) * vipStepX
    z = -4 + r * 1.0
  } else {
    x = (s - 1 - (seatsPerRow - 1) / 2) * regularStepX
    z = -4 + r * 1.0
  }
  const y = Math.max(seatY + 1.0, seatY)
  return [x, y, z]
}

function baseYaw(eye: [number, number, number]): number {
  const dx = SCREEN_CENTER.x - eye[0]
  const dz = SCREEN_CENTER.z - eye[2]
  return Math.atan2(-dx, -dz)
}

const seats: Seat[] = [
  { id: '1-1', row: 1, number: 1, kind: 'regular' as const, price: 0 },
  { id: '1-12', row: 1, number: 12, kind: 'regular' as const, price: 0 },
  { id: '6-1', row: 6, number: 1, kind: 'vip' as const, price: 0 },
  { id: '6-8', row: 6, number: 8, kind: 'vip' as const, price: 0 },
  { id: '10-1', row: 10, number: 1, kind: 'regular' as const, price: 0 },
  { id: '10-12', row: 10, number: 12, kind: 'regular' as const, price: 0 },
]

console.log('final values (real seats only):')
for (const seat of seats) {
  const pos = seatPosition(seat)
  const yaw = baseYaw(pos)
  const pitch = 0
  console.log(`seat ${seat.id} (${seat.kind}), eyePos (${pos[0].toFixed(3)}, ${pos[1].toFixed(3)}, ${pos[2].toFixed(3)}), baseYaw ${yaw.toFixed(4)} rad, pitch ${pitch.toFixed(4)} rad`)
}
