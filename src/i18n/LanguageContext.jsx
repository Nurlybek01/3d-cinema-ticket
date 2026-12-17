import { createContext, useContext, useState, useCallback, useEffect } from 'react'

const DEFAULT_LANG = 'ru'

const DICTIONARY = {
  ru: {
    filmName: 'Дюна: Часть вторая • IMAX Laser',
    returnBtn: '← Обзор всего зала (Esc)',
    standardLegend: 'Стандарт (2 500 – 2 800 ₸)',
    vipLegend: 'VIP 5-й ряд (4 500 ₸)',
    occupied: 'Занято',
    overviewHint: 'Нажмите на свободное кресло, чтобы занять место и проверить обзор экрана',
    vipBadge: 'VIP ЛОЖА',
    standardBadge: 'СТАНДАРТ',
    row: 'Ряд',
    seat: 'Место',
    navLeft: '← Левее',
    navRight: 'Правее →',
    navUp: '↑ Ряд выше',
    navDown: '↓ Ряд ниже',
    bookBtn: 'Оформить билет',
    modalTitle: 'Оформление билета',
    sessionLabel: 'Сеанс',
    guestNameLabel: 'Имя зрителя',
    guestNamePlaceholder: 'Введите ваше имя',
    defaultGuest: 'Гость',
    cancelBtn: 'Отмена',
    confirmPayBtn: 'Подтвердить оплату',
    ticketReadyTitle: 'Ваш билет готов',
    orderNumber: 'Заказ',
    doneBtn: 'Готово',
    currency: '₸',
  },
  en: {
    filmName: 'Dune: Part Two • IMAX Laser',
    returnBtn: '← Hall Overview (Esc)',
    standardLegend: 'Standard (2,500 – 2,800 ₸)',
    vipLegend: 'VIP Row 5 (4,500 ₸)',
    occupied: 'Occupied',
    overviewHint: 'Click any available seat to take a seat and preview the screen view',
    vipBadge: 'VIP LOUNGE',
    standardBadge: 'STANDARD',
    row: 'Row',
    seat: 'Seat',
    navLeft: '← Left',
    navRight: 'Right →',
    navUp: '↑ Row Up',
    navDown: '↓ Row Down',
    bookBtn: 'Book Ticket',
    modalTitle: 'Ticket Checkout',
    sessionLabel: 'Showtime',
    guestNameLabel: 'Guest Name',
    guestNamePlaceholder: 'Enter your name',
    defaultGuest: 'Guest',
    cancelBtn: 'Cancel',
    confirmPayBtn: 'Confirm Payment',
    ticketReadyTitle: 'Your Ticket is Ready',
    orderNumber: 'Order',
    doneBtn: 'Done',
    currency: '₸',
  },
}

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangRaw] = useState(() => {
    try {
      const saved = localStorage.getItem('cinema_lang')
      return saved === 'ru' || saved === 'en' ? saved : DEFAULT_LANG
    } catch {
      return DEFAULT_LANG
    }
  })

  const setLang = useCallback((next) => {
    if (next !== lang) {
      try {
        localStorage.setItem('cinema_lang', next)
      } catch {
        // noop
      }
      setLangRaw(next)
    }
  }, [lang])

  const t = useCallback(
    (key) => {
      const dict = DICTIONARY[lang] || DICTIONARY[DEFAULT_LANG]
      return dict[key] != null ? dict[key] : key
    },
    [lang],
  )

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) {
    throw new Error('useLanguage must be used within LanguageProvider')
  }
  return ctx
}
