import Seat3D from './Seat3D'

interface SeatRowsProps {
  rows: number
  seatsPerRow: number
  selectedSeat: string | null
  onSelect: (id: string) => void
  confirmed: boolean
  interactive: boolean
}

export default function SeatRows({ rows, seatsPerRow: _seatsPerRow, selectedSeat, onSelect, confirmed, interactive }: SeatRowsProps) {
  const vipCount = 8
  const vipStepX = 0.85
  const regularStepX = 0.6
  const regularCount = _seatsPerRow
  const halfFloorWidth = 6

  const isViewer = selectedSeat !== null

  const seatLayout = (rowZero: number, seatIndex: number): [number, number, number] => {
    const r = rowZero + 1
    const isVip = r >= 6
    if (isVip) {
      const startX = -(vipCount - 1) * vipStepX / 2
      const x = startX + seatIndex * vipStepX
      const z = -4 + r * 1.0
      return [x, 0, z]
    }
    const x = (seatIndex - (regularCount - 1) / 2) * regularStepX
    const z = -4 + r * 1.0
    return [x, 0, z]
  }

  return (
    <>
      {Array.from({ length: rows }).map((_, r0) => {
        const rowY = isViewer ? r0 * 0.15 : 0
        const isVip = (r0 + 1) >= 6

        if (isVip) {
          return Array.from({ length: vipCount }).map((_, s) => {
            const [x, , z] = seatLayout(r0, s)
            const seatId = `${r0+1}-${s+1}`
            const isSelected = seatId === selectedSeat

            const halfWidth = 0.76 / 2
            const fits = Math.abs(x) + halfWidth <= halfFloorWidth

            const hideBack = isViewer && isSelected
            const hideArmrests = isViewer && isSelected
            const isFrontSeat = isViewer && selectedSeat && (r0+1 === Number(selectedSeat.split('-')[0]) - 1) && (s+1 === Number(selectedSeat.split('-')[1]))
            const showInViewer = isViewer ? (isSelected || !isFrontSeat) : true

            return (
              <Seat3D
                key={seatId}
                kind="vip"
                position={[x, rowY, z]}
                seatId={seatId}
                selected={isSelected}
                confirmed={confirmed && isSelected}
                interactive={!isSelected && (interactive || isViewer)}
                onSelect={(id) => {
                  if (isViewer) return
                  onSelect(id)
                }}
                visible={fits && showInViewer}
                hideBack={hideBack}
                hideArmrests={hideArmrests}
              />
            )
          })
        }

        return Array.from({ length: regularCount }).map((_, s) => {
          const [x, , z] = seatLayout(r0, s)
          const seatId = `${r0+1}-${s+1}`
          const isSelected = seatId === selectedSeat

          const hideBack = isViewer && isSelected
          const hideArmrests = isViewer && isSelected
          const isFrontSeat = isViewer && selectedSeat && (r0+1 === Number(selectedSeat.split('-')[0]) - 1) && (s+1 === Number(selectedSeat.split('-')[1]))
          const showInViewer = isViewer ? (isSelected || !isFrontSeat) : true

          return (
            <Seat3D
              key={seatId}
              kind="regular"
              position={[x, rowY, z]}
              seatId={seatId}
              selected={isSelected}
              confirmed={confirmed && isSelected}
              interactive={!isSelected && (interactive || isViewer)}
              onSelect={(id) => {
                if (isViewer) return
                onSelect(id)
              }}
              visible={showInViewer}
              hideBack={hideBack}
              hideArmrests={hideArmrests}
            />
          )
        })
      })}
    </>
  )
}
