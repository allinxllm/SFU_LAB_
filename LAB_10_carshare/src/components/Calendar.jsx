import { useState } from 'react'

const MONTHS = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
]
const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const toStr = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export default function Calendar({
  onSelect,
  selectedStart,
  selectedEnd,
  isBlocked,
  isOccupied,
  mode = 'user',
}) {
  const today = new Date()
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
  const firstDayRaw = new Date(viewYear, viewMonth, 1).getDay()
  const firstDay = firstDayRaw === 0 ? 6 : firstDayRaw - 1

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11)
      setViewYear(viewYear - 1)
    } else setViewMonth(viewMonth - 1)
  }
  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0)
      setViewYear(viewYear + 1)
    } else setViewMonth(viewMonth + 1)
  }

  const todayStr = toStr(today)
  const cells = []

  for (let i = 0; i < firstDay; i++) cells.push(null)
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({
      day: d,
      dateStr: `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    })
  }

  const endOrStart = selectedEnd || selectedStart
  const inRange = (dateStr) =>
    selectedStart && endOrStart && dateStr > selectedStart && dateStr < endOrStart

  return (
    <div className="calendar">
      <div className="calendar-header">
        <button type="button" className="cal-nav" onClick={prevMonth}>‹</button>
        <span className="cal-month">
          {MONTHS[viewMonth]} {viewYear}
        </span>
        <button type="button" className="cal-nav" onClick={nextMonth}>›</button>
      </div>
      <div className="calendar-grid">
        {WEEKDAYS.map((w) => (
          <div key={w} className="cal-weekday">{w}</div>
        ))}
        {cells.map((c, idx) => {
          if (!c) return <div key={`e${idx}`} className="cal-cell empty" />
          const blocked = isBlocked && isBlocked(c.dateStr)
          const occupied = isOccupied && isOccupied(c.dateStr)
          const past = c.dateStr < todayStr
          const isStart = selectedStart === c.dateStr
          const isEnd = selectedEnd === c.dateStr
          const range = inRange(c.dateStr)
          const disabled = mode === 'user' && (past || blocked || occupied)

          return (
            <button
              key={c.dateStr}
              type="button"
              className={[
                'cal-cell',
                isStart ? 'selected-start' : '',
                isEnd ? 'selected-end' : '',
                range ? 'in-range' : '',
                blocked ? 'blocked' : '',
                occupied ? 'occupied' : '',
                past ? 'past' : '',
              ].join(' ')}
              disabled={disabled}
              onClick={() => !disabled && onSelect && onSelect(c.dateStr)}
            >
              {c.day}
            </button>
          )
        })}
      </div>
      <div className="calendar-legend">
        <span><i className="legend-box blocked" /> Занят / заблокирован</span>
        <span><i className="legend-box gold" /> Выбранные даты</span>
      </div>
    </div>
  )
}