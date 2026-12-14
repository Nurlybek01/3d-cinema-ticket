export type SeatKind = 'regular' | 'vip' | 'disabled'

export interface Seat {
  id: string
  row: number
  number: number
  kind: SeatKind
  price: number
}
