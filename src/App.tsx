import { useState, useEffect } from 'react'
import './index.css'
import HallScene from './scenes/HallScene'

const STORAGE_KEY_SEAT = 'cinema-selected-seat'
const STORAGE_KEY_CONFIRMED = 'cinema-confirmed'
const STORAGE_KEY_MODE = 'cinema-mode'

function clearTicketStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY_SEAT)
    localStorage.removeItem(STORAGE_KEY_CONFIRMED)
    localStorage.removeItem(STORAGE_KEY_MODE)
    sessionStorage.removeItem(STORAGE_KEY_SEAT)
    sessionStorage.removeItem(STORAGE_KEY_CONFIRMED)
    sessionStorage.removeItem(STORAGE_KEY_MODE)
  } catch {
    // ignore
  }
}

function parseSeatId(seatId: string): { r: number; s: number } | null {
  const m = seatId.match(/^(\d+)-(\d+)$/)
  if (!m) return null
  return {
    r: Number(m[1]),
    s: Number(m[2]),
  }
}

function seatInfo(seatId: string) {
  const parsed = parseSeatId(seatId)
  if (!parsed) return null

  const r = parsed.r + 1
  const s = parsed.s
  const isVip = r >= 6
  const type = isVip ? 'VIP' : 'Обычное'
  const price = isVip ? 4000 : 2000
  const placeNumber = s + 1

  return { r, s, placeNumber, isVip, type, price }
}

function App() {
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState<boolean>(false)
  const [mode, setMode] = useState<'intro' | 'selecting'>('intro')

  // Cleanup on mount: remove stale ticket data
  useEffect(() => {
    clearTicketStorage()
  }, [])

  const [seatPosition, setSeatPosition] = useState<[number, number, number]>([0, 0.5, 0])

  const handleSelect = (id: string) => {
    const parsed = parseSeatId(id)
    const r = parsed ? parsed.r : -1
    const s = parsed ? parsed.s : 0
    const isVip = r + 1 >= 6
    const count = isVip ? 8 : 12
    const stepX = isVip ? 0.85 : 0.6
    const startX = -(count - 1) * stepX / 2
    let x: number, z: number
    if (parsed) {
      x = startX + s * stepX
      z = -4 + (r + 1) * 1.0
    } else {
      x = 0
      z = 0
    }
    setSeatPosition([x, 0.5, z])
    setSelectedSeat(id)
    setConfirmed(false)
    setMode('selecting')
  }

  const info = selectedSeat !== null ? seatInfo(selectedSeat) : null

  const handleStart = () => {
    setMode('selecting')
  }

  const handleBuy = () => {
    if (selectedSeat === null) return
    setConfirmed(true)
  }

  const handleChangeSeat = () => {
    setSelectedSeat(null)
    setConfirmed(false)
    setMode('selecting')
  }

  const handleBackToMenu = () => {
    setMode('intro')
    setConfirmed(false)
    setSelectedSeat(null)
  }

  const handleBackFromViewer = () => {
    if (selectedSeat !== null) {
      handleChangeSeat()
    } else {
      handleBackToMenu()
    }
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedSeat !== null) {
        handleChangeSeat()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [selectedSeat])

  return (
    <main style={styles.main}>
      <button
        style={styles.backButton}
        onClick={handleBackFromViewer}
        aria-label="Назад"
      >
        ←
      </button>
      <div style={styles.sceneWrapper}>
        <HallScene selectedSeat={selectedSeat} onSelect={handleSelect} confirmed={confirmed} interactive={mode === 'selecting' || (selectedSeat !== null)} mode={mode} seatPosition={seatPosition} rows={10} seatsPerRow={12} />
      </div>
      <div style={styles.panelOuter}>
        <div style={styles.panelInner}>
          {confirmed && info ? (
            <div style={styles.panelInfoBlock}>
              <span className="confirmed-panel">Билет оформлен:</span>
              <span>Ряд {info.r + 1}</span>
              <span>,</span>
              <span>место {info.placeNumber}</span>
              <span>·</span>
              <span>{info.price} ₸</span>
            </div>
          ) : info ? (
            <div style={styles.panelInfoBlock}>
              <span>Ряд {info.r + 1}</span>
              <span>·</span>
              <span>Место {info.placeNumber}</span>
              <span>·</span>
              <span>{info.type}</span>
              <span>·</span>
              <span>{info.price} ₸</span>
            </div>
          ) : (
            <span style={styles.emptyText}>Место не выбрано</span>
          )}
          {info && !confirmed && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                className="choose-button"
                style={styles.buyButtonStyle}
                onClick={handleBuy}
              >
                Купить билет
              </button>
              <button
                className="choose-button secondary"
                style={styles.anotherButtonStyle}
                onClick={handleChangeSeat}
              >
                Выбрать другое место
              </button>
            </div>
          )}
          {info && confirmed && (
            <button
              className="choose-button secondary"
              style={styles.anotherButtonStyle}
              onClick={handleChangeSeat}
            >
              Выбрать другое место
            </button>
          )}
        </div>
      </div>
      {mode === 'intro' && info === null ? (
        <div className={'intro-overlay' + (mode === 'intro' ? '' : ' going-up')}
             style={styles.introOverlay}>
          <div style={styles.introContent}>
            <h1 style={styles.introTitle}>G Cinema</h1>
            <p style={styles.introSubtitle}>Выберите место и оформите билет</p>
            <button style={styles.introButton} onClick={handleStart}>
              Купить билет
            </button>
          </div>
        </div>
      ) : null}
    </main>
  )
}

const styles = {
  main: {
    position: 'fixed',
    inset: 0,
    width: '100vw',
    height: '100dvh',
    color: '#f5f5f5',
    background: '#0a0a0f',
    overflow: 'hidden',
  },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    zIndex: 30,
    background: 'rgba(20,20,24,0.85)',
    backdropFilter: 'blur(4px)',
    color: '#f5f5f5',
    border: 'none',
    borderRadius: 8,
    padding: '8px 14px',
    fontSize: 18,
    fontWeight: 700,
    cursor: 'pointer',
    pointerEvents: 'auto',
    lineHeight: 1,
  },
  panelOuter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 16,
    padding: 0,
    background: 'transparent',
    pointerEvents: 'none',
    zIndex: 20,
    display: 'flex',
    justifyContent: 'center',
  },
  panelInner: {
    width: 'fit-content',
    maxWidth: 720,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: 'rgba(20,20,24,0.85)',
    backdropFilter: 'blur(8px)',
    padding: '10px 18px',
    borderRadius: 12,
    gap: 16,
    pointerEvents: 'auto',
    fontSize: 14,
    margin: 0,
  },
  panelInfoBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    color: '#f5f5f5',
    fontSize: 14,
    whiteSpace: 'nowrap',
  },
  emptyText: {
    display: 'flex',
    alignItems: 'center',
    color: '#f5f5f5',
    fontSize: 14,
  },
  buyButtonStyle: {
    background: '#2e7d32',
    color: '#f5f5f5',
    border: 'none',
    borderRadius: 6,
    padding: '6px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
  },
  anotherButtonStyle: {
    background: 'transparent',
    color: '#90caf9',
    border: '1px solid rgba(144,202,249,0.5)',
    borderRadius: 6,
    padding: '6px 14px',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'transform 0.2s ease',
  },
  sceneWrapper: {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    zIndex: 0,
  },
  introOverlay: {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
    background: 'linear-gradient(to bottom, transparent 50%, rgba(10,10,15,0.92) 100%)',
    zIndex: 10,
  },
  introContent: {
    textAlign: 'center',
    padding: '2rem',
    maxWidth: 540,
  },
  introTitle: {
    fontSize: 56,
    fontWeight: 700,
    color: '#f5f5f5',
    margin: 0,
    letterSpacing: 2,
  },
  introSubtitle: {
    fontSize: 20,
    color: '#d1d5db',
    margin: '0.5rem 0 2rem',
    opacity: 0.85,
  },
  introButton: {
    background: '#2e7d32',
    color: '#f5f5f5',
    border: 'none',
    borderRadius: 8,
    padding: '12px 32px',
    fontSize: 18,
    fontWeight: 600,
    cursor: 'pointer',
    pointerEvents: 'auto',
  },
} as const

export default App
