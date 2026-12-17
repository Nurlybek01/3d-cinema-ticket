import { useState, useEffect, useCallback } from 'react'
import { CinemaScene } from './components/3d/CinemaScene'
import { BookingOverlay } from './components/ui/BookingOverlay'
import { generateHallSeats } from './data/hallConfig'

const SESSION_TIMES = ['18:30', '21:15', '23:50']

function App() {
  const [viewMode, setViewMode] = useState('overview')
  const [selectedSeat, setSelectedSeat] = useState(null)
  const [seats, setSeats] = useState(() => generateHallSeats())
  const [sessionTime, setSessionTime] = useState('18:30')
  const [showConfirm, setShowConfirm] = useState(false)
  const [confirmedTicket, setConfirmedTicket] = useState(null)

  const reseedSeats = useCallback(() => {
    setSeats(generateHallSeats())
    setSessionTime('18:30')
    setSelectedSeat(null)
    setViewMode('overview')
  }, [])

  const onSeatSelect = useCallback((seat) => {
    if (seat && seat.status === 'available') {
      setSelectedSeat(seat)
      setViewMode('pov')
    }
  }, [])

  const onConfirmOpen = useCallback(() => setShowConfirm(true), [])
  const onConfirmClose = useCallback(() => {
    setShowConfirm(false)
    setConfirmedTicket(null)
    setSelectedSeat(null)
    setViewMode('overview')
  }, [])
  const onConfirmApprove = useCallback(() => {
    if (!selectedSeat) return
    setSeats((prev) => prev.map((s) => (s.id === selectedSeat.id ? { ...s, status: 'occupied' } : s)))
    setSelectedSeat(null)
    setViewMode('overview')
    setShowConfirm(false)
  }, [selectedSeat])

  const onSessionChange = useCallback((time) => {
    setSessionTime(time)
    reseedSeats()
  }, [reseedSeats])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onConfirmClose()
        setSelectedSeat(null)
        setViewMode('overview')
        return
      }

      if (!selectedSeat) return
      if (!e.shiftKey && e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return

      const seatsArr = seats
      const curRow = selectedSeat.row
      const curSeat = selectedSeat.seat

      const isVipRow = seatsArr.some((s) => s.row === curRow && s.type === 'vip')
      if (isVipRow) {
        const rowSeats = seatsArr.filter((s) => s.row === curRow && s.type === 'vip')
        const maxSeatNum = Math.max(...rowSeats.map((s) => s.seat))

        let targetSeat

        if (e.key === 'ArrowLeft') {
          targetSeat = curSeat - 1 >= 1 ? curSeat - 1 : curSeat
        } else if (e.key === 'ArrowRight') {
          targetSeat = curSeat + 1 <= maxSeatNum ? curSeat + 1 : curSeat
        } else if (e.key === 'ArrowUp') {
          const upRow = curRow - 1
          const upSeats = seatsArr.filter((s) => s.row === upRow && s.type === (upRow === 5 ? 'vip' : 'standard'))
          if (upSeats.length > 0) {
            const upSeatNum = Math.min(curSeat, upSeats.length)
            targetSeat = upSeats[upSeatNum - 1]
          } else {
            targetSeat = selectedSeat
          }
        } else if (e.key === 'ArrowDown') {
          const downRow = curRow + 1
          const downSeats = seatsArr.filter((s) => s.row === downRow && s.type === (downRow === 5 ? 'vip' : 'standard'))
          if (downSeats.length > 0) {
            const downSeatNum = Math.min(curSeat, downSeats.length)
            targetSeat = downSeats[downSeatNum - 1]
          } else {
            targetSeat = selectedSeat
          }
        } else {
          targetSeat = selectedSeat
        }

        if (targetSeat && targetSeat !== selectedSeat) {
          setSelectedSeat(targetSeat)
          setViewMode('pov')
        }
        return
      }

      const rowSeats = seatsArr.filter((s) => s.row === curRow)
      const maxSeatNum = Math.max(...rowSeats.map((s) => s.seat))

      let targetSeat

      if (e.key === 'ArrowLeft') {
        targetSeat = curSeat - 1 >= 1 ? curSeat - 1 : curSeat
      } else if (e.key === 'ArrowRight') {
        targetSeat = curSeat + 1 <= maxSeatNum ? curSeat + 1 : curSeat
      } else if (e.key === 'ArrowUp') {
        const upRow = curRow - 1
        const upSeats = seatsArr.filter((s) => s.row === upRow)
        if (upSeats.length > 0) {
          const upSeatNum = Math.min(curSeat, upSeats.length)
          targetSeat = upSeats[upSeatNum - 1]
        } else {
          targetSeat = selectedSeat
        }
      } else if (e.key === 'ArrowDown') {
        const downRow = curRow + 1
        const downSeats = seatsArr.filter((s) => s.row === downRow)
        if (downSeats.length > 0) {
          const downSeatNum = Math.min(curSeat, downSeats.length)
          targetSeat = downSeats[downSeatNum - 1]
        } else {
          targetSeat = selectedSeat
        }
      } else {
        targetSeat = selectedSeat
      }

      if (targetSeat && targetSeat !== selectedSeat) {
        setSelectedSeat(targetSeat)
        setViewMode('pov')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onConfirmClose])

  return (
    <div className="w-screen h-screen relative">
      <CinemaScene selectedSeat={selectedSeat} viewMode={viewMode} seats={seats} onSeatSelect={onSeatSelect} onEscape={onConfirmClose} />
      <BookingOverlay
        viewMode={viewMode}
        selectedSeat={selectedSeat}
        seats={seats}
        onSeatSelect={onSeatSelect}
        onEscape={onConfirmClose}
        showConfirm={showConfirm}
        onConfirmOpen={onConfirmOpen}
        onConfirmClose={onConfirmClose}
        onConfirmApprove={onConfirmApprove}
        sessionTime={sessionTime}
        onSessionChange={onSessionChange}
      />
    </div>
  )
}

export default App
