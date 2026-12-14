import type { SeatKind, Seat } from '../types/hall'
export const ROW_SIZES: Record<number, number> = {
  1: 25,
  2: 25,
  3: 25,
  4: 25,
  5: 16,
  6: 25,
  7: 25,
  8: 25,
  9: 25,
  10: 29,
}

function getPrice(row: number, kind: SeatKind): number {
  if (kind === 'disabled') {
    return 0
  }
  if (kind === 'vip') {
    return 4000
  }
  const base = 1500
  return base + (row - 1) * 100
}
export function buildSeats(): Seat[] {
  const seats: Seat[] = []

  for (let row = 1; row <= 10; row++) {
    const size = ROW_SIZES[row]
    for (let number = 1; number <= size; number++) {
      const isVipRow = row === 5

      const kind: SeatKind = isVipRow ? 'vip' : 'regular'

      seats.push({
        id: `${row}-${number}`,
        row,
        number,
        kind,
        price: getPrice(row, kind),
      })
    }
  }

  return seats
}
export const SEATS: Seat[] = buildSeats()
