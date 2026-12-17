import { useState, useCallback } from 'react'
import { useLanguage } from '../../i18n/LanguageContext.jsx'

const SESSION_TIMES = ['18:30', '21:15', '23:50']

export function BookingOverlay({
  viewMode,
  selectedSeat,
  seats,
  onSeatSelect,
  onEscape,
  showConfirm,
  onConfirmOpen,
  onConfirmClose,
  onConfirmApprove,
  sessionTime,
  onSessionChange,
}) {
  const { lang, t } = useLanguage()
  const [viewerName, setViewerName] = useState('')
  const [confirmedTicket, setConfirmedTicket] = useState(null)

  const locale = lang === 'ru' ? 'ru-RU' : 'en-US'

  const handleApprove = useCallback(() => {
    if (!selectedSeat) return
    const seed = selectedSeat.row * 1000 + selectedSeat.seat * 13 + Date.now()
    const code = 'BQ' + String(Math.floor(100000 + Math.random() * 900000))
    setConfirmedTicket({
      code,
      seat: selectedSeat,
      session: sessionTime,
      viewer: viewerName || t('defaultGuest'),
      seed,
    })
    onConfirmApprove()
  }, [selectedSeat, sessionTime, viewerName, t, onConfirmApprove])

  const findNeighbor = useCallback(
    (dir) => {
      if (!selectedSeat) return null
      const list = seats.filter((s) => s.status === 'available')

      if (dir === 'left' || dir === 'right') {
        const sameRow = list.filter((s) => s.row === selectedSeat.row)
        sameRow.sort((a, b) => a.seat - b.seat)
        const pos = sameRow.findIndex((s) => s.id === selectedSeat.id)
        if (pos === -1) return null
        const next = dir === 'left' ? sameRow[pos - 1] : sameRow[pos + 1]
        return next ?? list[(pos + 1) % list.length] ?? null
      }

      if (dir === 'up') {
        const lower = list.filter((s) => s.row < selectedSeat.row)
        if (lower.length === 0) return null
        lower.sort((a, b) => b.seat - a.seat)
        return lower[Math.abs(selectedSeat.seat - lower[0].seat) % lower.length] ?? null
      }

      if (dir === 'down') {
        const higher = list.filter((s) => s.row > selectedSeat.row)
        if (higher.length === 0) return null
        higher.sort((a, b) => a.seat - b.seat)
        return higher[Math.abs(selectedSeat.seat - higher[0].seat) % higher.length] ?? null
      }

      return null
    },
    [selectedSeat, seats],
  )

  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top bar */}
      <div className="pointer-events-auto absolute top-0 left-0 right-0 px-5 py-4 flex items-center justify-between gap-4 bg-zinc-950/75 backdrop-blur-xl border-b border-white/10">
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-zinc-900 border border-white/10 flex items-center justify-center text-[10px] text-zinc-400 font-semibold tracking-widest">
              3D
            </div>
            <div className="text-[11px] font-semibold tracking-widest text-zinc-300 uppercase truncate">
              CINEMA 3D • IMAX LASER
            </div>
          </div>
          <div className="text-sm font-medium text-white truncate leading-tight">
            {t('filmName')}
          </div>
          <div className="flex gap-1.5 mt-0.5">
            {SESSION_TIMES.map((time) => (
              <button
                key={time}
                onClick={() => onSessionChange(time)}
                className={`px-3 py-1 rounded-full text-xs font-medium tracking-wide transition border ${
                  sessionTime === time
                    ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                    : 'bg-zinc-900/50 text-zinc-400 border-zinc-700/50 hover:border-zinc-500/50'
                }`}
              >
                {time}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {/* Language switcher */}
          <div className="pointer-events-auto flex rounded-lg bg-zinc-900/60 backdrop-blur border border-white/10 p-0.5">
            <button
              onClick={() => { if (lang !== 'ru') { const next = 'ru'; localStorage.setItem('cinema_lang', next); window.location.reload(); } }}
              className={`px-2.5 py-1 text-[11px] font-semibold tracking-wider transition ${
                lang === 'ru'
                  ? 'bg-amber-400 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              RU
            </button>
            <button
              onClick={() => { if (lang !== 'en') { const next = 'en'; localStorage.setItem('cinema_lang', next); window.location.reload(); } }}
              className={`px-2.5 py-1 text-[11px] font-semibold tracking-wider transition ${
                lang === 'en'
                  ? 'bg-amber-400 text-zinc-950'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              EN
            </button>
          </div>

          {viewMode === 'pov' && (
            <button
              onClick={onEscape}
              className="pointer-events-auto px-4 py-2 rounded-lg text-sm text-zinc-300 bg-zinc-900/60 backdrop-blur border border-white/10 hover:bg-zinc-800/70 hover:text-white transition"
            >
              {t('returnBtn')}
            </button>
          )}
        </div>
      </div>

      {/* Bottom legend in overview */}
      {viewMode === 'overview' && (
        <div className="pointer-events-auto absolute bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-xl bg-zinc-950/75 backdrop-blur-xl border border-white/10 text-sm text-zinc-300 flex flex-col items-center gap-2.5 shadow-xl">
          <div className="flex gap-5">
            {[
              { color: '#10b981', label: t('standardLegend') },
              { color: '#e11d48', label: t('vipLegend') },
              { color: '#3f3f46', label: t('occupied') },
            ].map((item) => (
              <div key={item.color} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-xs">{item.label}</span>
              </div>
            ))}
          </div>
          <p className="text-xs text-zinc-500 max-w-[260px] text-center">
            {t('overviewHint')}
          </p>
        </div>
      )}

      {/* Seat card + booking in pov */}
      {viewMode === 'pov' && selectedSeat && (
        <div className="pointer-events-auto absolute bottom-6 left-1/2 -translate-x-1/2 w-[400px] max-w-[calc(100%-2rem)] rounded-2xl bg-zinc-950/80 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
          <div className="p-5 flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wider uppercase"
                  style={{
                    backgroundColor: selectedSeat.type === 'vip' ? '#e11d4822' : '#10b98122',
                    color: selectedSeat.type === 'vip' ? '#fda4af' : '#6ee7b7',
                    border: `1px solid ${selectedSeat.type === 'vip' ? '#e11d48/30' : '#10b981/30'}`,
                  }}
                >
                  {selectedSeat.type === 'vip' ? t('vipBadge') : t('standardBadge')}
                </span>
              </div>
              <div className="text-2xl font-semibold text-white tracking-tight">
                {t('row')} {selectedSeat.row}, {t('seat')} {selectedSeat.seat}
              </div>
              <div className="text-lg text-amber-300 font-medium mt-1">
                {selectedSeat.price.toLocaleString(locale)} {t('currency')}
              </div>
            </div>

            <div className="flex gap-2">
              {[
                { dir: 'left', label: t('navLeft') },
                { dir: 'right', label: t('navRight') },
              ].map((n) => (
                <button
                  key={n.dir}
                  onClick={() => {
                    const next = findNeighbor(n.dir)
                    if (next) onSeatSelect(next)
                  }}
                  className="flex-1 px-3 py-2 rounded-lg text-sm text-zinc-400 bg-zinc-900/60 border border-white/5 hover:border-white/20 hover:text-white transition"
                >
                  {n.label}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {[
                { dir: 'up', label: t('navUp') },
                { dir: 'down', label: t('navDown') },
              ].map((n) => (
                <button
                  key={n.dir}
                  onClick={() => {
                    const next = findNeighbor(n.dir)
                    if (next) onSeatSelect(next)
                  }}
                  className="flex-1 px-3 py-2 rounded-lg text-sm text-zinc-400 bg-zinc-900/60 border border-white/5 hover:border-white/20 hover:text-white transition"
                >
                  {n.label}
                </button>
              ))}
            </div>

            <button
              onClick={onConfirmOpen}
              className="w-full py-3 rounded-xl text-base font-semibold text-zinc-950 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 transition shadow-lg"
            >
              {t('bookBtn')}
            </button>
          </div>
        </div>
      )}

      {/* Confirmation modal */}
      {showConfirm && selectedSeat && (
        <div
          className="pointer-events-auto absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) onConfirmClose()
          }}
        >
          <div className="w-full max-w-[420px] rounded-2xl bg-zinc-950/90 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden">
            <div className="p-5">
              <div className="text-sm font-semibold tracking-widest text-zinc-400 uppercase mb-1">
                {t('modalTitle')}
              </div>
              <div className="text-lg font-medium text-white mb-4">
                {t('row')} {selectedSeat.row}, {t('seat')} {selectedSeat.seat}
                {' • '}
                {selectedSeat.price.toLocaleString(locale)} {t('currency')} — {sessionTime}
              </div>

              <div className="mb-4">
                <label className="text-xs text-zinc-400 mb-1 block">
                  {t('guestNameLabel')}
                </label>
                <input
                  value={viewerName}
                  onChange={(e) => setViewerName(e.target.value)}
                  placeholder={t('guestNamePlaceholder')}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <button
                onClick={handleApprove}
                className="w-full py-3 rounded-xl text-base font-semibold text-zinc-950 bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 transition shadow-lg"
              >
                {t('confirmPayBtn')}
              </button>
            </div>

            {/* Ticket preview */}
            {confirmedTicket && (
              <div className="mx-5 mb-5 rounded-xl bg-white/5 p-4 border border-white/10">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-[11px] tracking-widest text-zinc-400 uppercase">
                    {t('ticketReadyTitle')}
                  </div>
                  <div className="text-[11px] text-zinc-500">{confirmedTicket.code}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3 text-sm">
                  <div>
                    <div className="text-zinc-500 text-[10px] uppercase tracking-wide">{t('row')}</div>
                    <div className="text-white font-medium">{confirmedTicket.seat.row}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 text-[10px] uppercase tracking-wide">{t('seat')}</div>
                    <div className="text-white font-medium">{confirmedTicket.seat.seat}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 text-[10px] uppercase tracking-wide">{t('sessionLabel')}</div>
                    <div className="text-white font-medium">{confirmedTicket.session}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500 text-[10px] uppercase tracking-wide">{t('guestNameLabel')}</div>
                    <div className="text-white font-medium">{confirmedTicket.viewer}</div>
                  </div>
                </div>
                <div className="rounded border border-zinc-700/50 p-2 flex items-center justify-center bg-zinc-950/50">
                  <svg width="140" height="140" viewBox="0 0 216 216" className="drop-shadow-md">
                    <rect x="0" y="0" width="216" height="216" rx="8" fill="#0b1220" />
                    {QR_PATTERN(confirmedTicket.seed)}
                  </svg>
                </div>
                <div className="mt-3 text-center text-xs text-zinc-500">
                  Покажите QR-код у кассы или кинопреассамблеи
                </div>
              </div>
            )}

            <div className="p-5 flex justify-end border-t border-white/5">
              {confirmedTicket && (
                <button
                  onClick={onConfirmClose}
                  className="px-5 py-2 rounded-lg text-sm text-zinc-400 bg-zinc-900/60 border border-white/5 hover:text-white hover:bg-zinc-800/70 transition"
                >
                  {t('doneBtn')}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const QR_PATTERN = (seed) => {
  const rows = 24
  const cols = 24
  const cells = []
  let s = seed
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = rand()
      cells.push(
        <rect
          key={`${r}-${c}`}
          x={c * 9 + 2}
          y={r * 9 + 2}
          width={7}
          height={7}
          fill={v > 0.5 ? '#0b1220' : '#9aa0a6'}
          rx={1}
        />,
      )
    }
  }
  const markers = [
    [0, 0],
    [0, cols - 7],
    [rows - 7, 0],
  ]
  for (const [mr, mc] of markers) {
    for (let dr = -1; dr <= 5; dr++) {
      for (let dc = -1; dc <= 5; dc++) {
        if (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) {
          const inside = dr <= 1 || dr >= 4 ? (dc <= 1 || dc >= 4 ? '#0b1220' : '#9aa0a6') : (dc <= 1 || dc >= 4 ? '#9aa0a6' : '#0b1220')
          if (dr <= 1 && dc <= 1) continue
          if (dr >= 4 && dc >= 4) continue
          if (dr <= 1 || dc <= 1 || dr >= 4 || dc >= 4) {
            cells.push(
              <rect
                key={`marker-${mr}-${mc}-${dr}-${dc}`}
                x={(mc + dc) * 9 + 2}
                y={(mr + dr) * 9 + 2}
                width={7}
                height={7}
                fill={inside}
                rx={1}
              />,
            )
          }
        }
      }
    }
  }
  return cells
}
