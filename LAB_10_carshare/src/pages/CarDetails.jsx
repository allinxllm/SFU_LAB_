import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  createRental,
  getCars,
  getCarRating,
  getReviews,
  getUsers,
  toggleFavorite,
  getFavorites,
  isCarBusy,
} from '../api/storage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Calendar from '../components/Calendar'

const BADGES = {
  'porsche-boxster': 'Кабриолет',
  'ferrari-stradale': 'Быстрая',
  'mustang-gt500': 'Популярная',
  'bmw-m4': 'Популярная',
  'mercedes-amg-gt': 'Спорткар',
  'toyota-land-cruiser': 'Внедорожник',
}

const MULTI_PHOTO = [
  'porsche-boxster',
  'ferrari-stradale',
  'mustang-gt500',
  'bmw-m4',
]

const diffDays = (start, end) => {
  const s = new Date(start)
  const e = new Date(end)
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1)
}

export default function CarDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  const [car, setCar] = useState(null)
  const [rating, setRating] = useState({ avg: 0, count: 0 })
  const [reviews, setReviews] = useState([])
  const [users, setUsers] = useState([])
  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [isFav, setIsFav] = useState(false)
  const [imgIndex, setImgIndex] = useState(0)
  const [imgError, setImgError] = useState(false)

  const load = () => {
    const found = getCars().find((c) => c.id === Number(id))
    setCar(found || null)
    if (found) {
      setRating(getCarRating(found.id))
      setReviews(
        getReviews()
          .filter((r) => r.carId === found.id)
          .sort((a, b) => new Date(b.date) - new Date(a.date))
      )
      setUsers(getUsers())
      if (user) {
        setIsFav(
          getFavorites().some((f) => f.userId === user.id && f.carId === found.id)
        )
      }
    }
  }

  useEffect(() => {
    setImgError(false)
    setImgIndex(0)
    setStartDate(null)
    setEndDate(null)
    load()
  }, [id, user])

  const imageName = car
    ? `${car.brand}-${car.model}`
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/model-?/g, '')
        .replace(/[^a-z0-9-]/g, '')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
    : ''

  const hasMultiple = MULTI_PHOTO.includes(imageName)
  const totalPhotos = hasMultiple ? 3 : 1

  const imgSrc = imgIndex === 0
    ? `/images/${imageName}.jpg`
    : `/images/${imageName} (${imgIndex + 1}).jpg`

  const nextImg = () => {
    if (totalPhotos <= 1) return
    setImgIndex((i) => (i + 1) % totalPhotos)
    setImgError(false)
  }
  const prevImg = () => {
    if (totalPhotos <= 1) return
    setImgIndex((i) => (i - 1 + totalPhotos) % totalPhotos)
    setImgError(false)
  }

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight') nextImg()
      if (e.key === 'ArrowLeft') prevImg()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [totalPhotos])

  if (!car) {
    return (
      <section className="center">
        <h2>Автомобиль не найден</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          ← Вернуться в автопарк
        </Link>
      </section>
    )
  }

  const badge = BADGES[imageName]

  const userName = (uid) => {
    const u = users.find((x) => x.id === uid)
    return u ? u.name : 'Пользователь'
  }

  const days = startDate && endDate ? diffDays(startDate, endDate) : startDate ? 1 : 0

  const handleDayClick = (dateStr) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(dateStr)
      setEndDate(null)
    } else {
      if (dateStr < startDate) {
        setStartDate(dateStr)
        setEndDate(null)
      } else {
        const busy = isCarBusy(car.id, startDate, diffDays(startDate, dateStr))
        if (busy) {
          showToast(`В диапазоне есть занятая дата: ${busy}`, 'error')
          return
        }
        setEndDate(dateStr)
      }
    }
  }

  const handleRent = () => {
    if (!user) {
      showToast('Войдите, чтобы арендовать автомобиль', 'error')
      navigate('/login')
      return
    }
    if (!startDate) {
      showToast('Выберите дату начала аренды', 'error')
      return
    }
    const finalEnd = endDate || startDate
    const totalDays = diffDays(startDate, finalEnd)
    const busy = isCarBusy(car.id, startDate, totalDays)
    if (busy) {
      showToast(`Дата ${busy} уже занята или заблокирована`, 'error')
      return
    }
    const rental = createRental({
      userId: user.id,
      carId: car.id,
      days: totalDays,
      startDate,
    })
    showToast(
      `Забронировано! ${startDate}${endDate && endDate !== startDate ? ' — ' + endDate : ''} • ${rental.total.toLocaleString('ru-RU')} ₽`,
      'success'
    )
    navigate('/rentals')
  }

  const handleFav = () => {
    if (!user) {
      showToast('Войдите, чтобы добавлять в избранное', 'error')
      return
    }
    toggleFavorite(user.id, car.id)
    setIsFav(!isFav)
    showToast(isFav ? 'Удалено из избранного' : 'Добавлено в избранное', 'success')
  }

  return (
    <section className="car-details">
      <Link to="/" className="back-link">
        ← Назад в автопарк
      </Link>

      <div className="details-layout">
        <div>
          <div className="details-visual" style={{ background: car.color }}>
            {!imgError ? (
              <img
                src={imgSrc}
                alt={`${car.brand} ${car.model}`}
                className="car-img"
                onError={() => setImgError(true)}
              />
            ) : (
              <span className="car-emoji big">🚘</span>
            )}

            {totalPhotos > 1 && (
              <>
                <button className="gallery-arrow left" onClick={prevImg}>‹</button>
                <button className="gallery-arrow right" onClick={nextImg}>›</button>
                <span className="gallery-counter">{imgIndex + 1} / {totalPhotos}</span>
              </>
            )}
          </div>

          {totalPhotos > 1 && (
            <div className="gallery-dots">
              {Array.from({ length: totalPhotos }).map((_, i) => (
                <button
                  key={i}
                  className={`gallery-dot ${imgIndex === i ? 'active' : ''}`}
                  onClick={() => {
                    setImgIndex(i)
                    setImgError(false)
                  }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="details-info">
          <div className="title-row">
            <h1>{car.brand} {car.model}</h1>
            {badge && <span className="car-badge">{badge}</span>}
          </div>

          {rating.count > 0 && (
            <div className="rating-line big">
              <span className="stars">★</span> {rating.avg}{' '}
              <span className="muted">({rating.count} отзывов)</span>
            </div>
          )}

          <div className="details-specs">
            <div className="spec">
              <span className="spec-label">Год</span>
              <span className="spec-value">{car.year}</span>
            </div>
            <div className="spec">
              <span className="spec-label">Топливо</span>
              <span className="spec-value">{car.fuel}</span>
            </div>
            <div className="spec">
              <span className="spec-label">Цена</span>
              <span className="spec-value price">{car.price.toLocaleString('ru-RU')} ₽/день</span>
            </div>
          </div>

          <div className="specs-table">
            {car.consumption && (<div className="spec-row"><span>Расход</span><b>{car.consumption}</b></div>)}
            {car.maxSpeed && (<div className="spec-row"><span>Макс. скорость</span><b>{car.maxSpeed} км/ч</b></div>)}
            {car.acceleration && (<div className="spec-row"><span>Разгон 0–100</span><b>{car.acceleration}</b></div>)}
            {car.power && (<div className="spec-row"><span>Мощность</span><b>{car.power}</b></div>)}
            {car.seats && (<div className="spec-row"><span>Мест</span><b>{car.seats}</b></div>)}
            {car.transmission && (<div className="spec-row"><span>Коробка</span><b>{car.transmission}</b></div>)}
          </div>

          <h3 style={{ marginTop: '1rem' }}>Выберите даты аренды</h3>
          <p className="muted" style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
            Клик 1 — начало. Клик 2 — конец. Клик 3 — сброс и заново.
          </p>

          <Calendar
            selectedStart={startDate}
            selectedEnd={endDate}
            onSelect={handleDayClick}
            isOccupied={(dateStr) => isCarBusy(car.id, dateStr, 1) !== null}
          />

          {startDate && (
            <div className="range-summary">
              <span>Начало: <b>{startDate}</b></span>
              <span>Конец: <b>{endDate || '—'}</b></span>
              <span>Дней: <b>{days}</b></span>
              <span>Итого: <b>{(car.price * (days || 1)).toLocaleString('ru-RU')} ₽</b></span>
            </div>
          )}

          <div className="details-buttons" style={{ marginTop: '1rem' }}>
            <button className="btn btn-primary" onClick={handleRent}>
              Забронировать
            </button>
            <button
              className={`btn btn-outline ${isFav ? 'fav-active' : ''}`}
              onClick={handleFav}
            >
              {isFav ? '❤️ В избранном' : '🤍 В избранное'}
            </button>
          </div>
        </div>
      </div>

      <div className="reviews-section">
        <h2>Отзывы {reviews.length > 0 && `(${reviews.length})`}</h2>
        {reviews.length === 0 ? (
          <p className="muted">Отзывов пока нет. Будьте первым!</p>
        ) : (
          <div className="reviews-list">
            {reviews.map((r) => (
              <div key={r.id} className="review-card">
                <div className="review-header">
                  <span className="review-author">{userName(r.userId)}</span>
                  <span className="review-stars">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <span key={n} className={r.rating >= n ? 'star on' : 'star'}>★</span>
                    ))}
                  </span>
                </div>
                {r.comment && <p className="review-comment">{r.comment}</p>}
                <span className="muted review-date">
                  {new Date(r.date).toLocaleDateString('ru-RU')}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}