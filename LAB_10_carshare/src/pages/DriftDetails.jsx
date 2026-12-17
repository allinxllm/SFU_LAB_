import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  addReview,
  createRental,
  getCars,
  getCarRating,
  getFavorites,
  getReviews,
  getUsers,
  isCarBusy,
  toggleFavorite,
} from '../api/storage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import Calendar from '../components/Calendar'

export const DRIFT_CARS = [
  {
    id: 'drift-1',
    brand: 'BMW',
    model: 'M3 E92',
    price: 35000,
    year: 2011,
    fuel: 'Бензин',
    color: '#3b82f6',
    power: 420,
    description: 'Атмосферный V8, задний привод и идеальная развесовка. Классика для дрифта.',
    maxSpeed: 280,
    acceleration: '4.6 с',
    seats: 4,
    transmission: 'Механика',
  },
  {
    id: 'drift-2',
    brand: 'Toyota',
    model: 'Chaser JZX100',
    price: 30000,
    year: 1998,
    fuel: 'Бензин',
    color: '#e50914',
    power: 380,
    description: 'Легендарный японский седан с 1JZ. Идеален для длинных заносов.',
    maxSpeed: 260,
    acceleration: '4.9 с',
    seats: 4,
    transmission: 'Механика',
  },
  {
    id: 'drift-3',
    brand: 'Toyota',
    model: 'Mark II JZX90',
    price: 27000,
    year: 1995,
    fuel: 'Бензин',
    color: '#f5b301',
    power: 320,
    description: 'Настоящая JDM-классика. Мягкий кузов, мощный мотор, дрифт-подвеска.',
    maxSpeed: 250,
    acceleration: '5.3 с',
    seats: 4,
    transmission: 'Механика',
  },
  {
    id: 'drift-4',
    brand: 'BMW',
    model: 'E36 Drift',
    price: 20000,
    year: 1997,
    fuel: 'Бензин',
    color: '#2ecc71',
    power: 380,
    description: 'Король любительского дрифта. Гидроручник, заниженная подвеска.',
    maxSpeed: 240,
    acceleration: '5.0 с',
    seats: 4,
    transmission: 'Механика',
  },
  {
    id: 'drift-5',
    brand: 'Nissan',
    model: 'Skyline R34',
    price: 45000,
    year: 2000,
    fuel: 'Бензин',
    color: '#9b59b6',
    power: 480,
    description: 'Легенда JDM. Твин-турбо, культовый дизайн, характер настоящего самурая.',
    maxSpeed: 280,
    acceleration: '4.4 с',
    seats: 4,
    transmission: 'Механика',
  },
  {
    id: 'drift-6',
    brand: 'Subaru',
    model: 'BRZ Drift',
    price: 28000,
    year: 2018,
    fuel: 'Бензин',
    color: '#e67e22',
    power: 300,
    description: 'Современный дрифт-кар. Атмосферный мотор, идеальная развесовка.',
    maxSpeed: 230,
    acceleration: '5.8 с',
    seats: 4,
    transmission: 'Механика',
  },
]

const diffDays = (start, end) => {
  const s = new Date(start)
  const e = new Date(end)
  return Math.max(1, Math.round((e - s) / (1000 * 60 * 60 * 24)) + 1)
}

export const getDriftImageName = (car) =>
  `${car.brand}-${car.model}`
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/model-?/g, '')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

export const getDriftCarId = (driftId) => 10000 + Number(driftId.split('-')[1])

export default function DriftDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showToast } = useToast()

  const car = DRIFT_CARS.find((c) => c.id === id)

  const [startDate, setStartDate] = useState(null)
  const [endDate, setEndDate] = useState(null)
  const [imgError, setImgError] = useState(false)
  const [rating, setRating] = useState({ avg: 0, count: 0 })
  const [reviews, setReviews] = useState([])
  const [users, setUsers] = useState([])
  const [isFav, setIsFav] = useState(false)
  const [reviewRating, setReviewRating] = useState(5)
  const [comment, setComment] = useState('')

  useEffect(() => {
    setStartDate(null)
    setEndDate(null)
    setImgError(false)
    setComment('')
    setReviewRating(5)
    if (!car) return
    const driftCarId = getDriftCarId(car.id)
    setRating(getCarRating(driftCarId))
    setReviews(
      getReviews()
        .filter((r) => r.carId === driftCarId)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    )
    setUsers(getUsers())
    if (user) {
      setIsFav(
        getFavorites().some((f) => f.userId === user.id && f.carId === driftCarId)
      )
    }
  }, [id, user])

  if (!car) {
    return (
      <section className="center">
        <h2>Дрифт-тачка не найдена</h2>
        <Link to="/drift" className="btn btn-primary" style={{ marginTop: '1rem' }}>
          ← Вернуться в дрифт
        </Link>
      </section>
    )
  }

  const driftCarId = getDriftCarId(car.id)
  const imageName = getDriftImageName(car)
  const imgSrc = `/images/drift/${imageName}.jpg`
  const days = startDate && endDate ? diffDays(startDate, endDate) : startDate ? 1 : 0

  const userName = (uid) => {
    const u = users.find((x) => x.id === uid)
    return u ? u.name : 'Пользователь'
  }

  const handleDayClick = (dateStr) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(dateStr)
      setEndDate(null)
    } else {
      if (dateStr < startDate) {
        setStartDate(dateStr)
        setEndDate(null)
      } else {
        const busy = isCarBusy(driftCarId, startDate, diffDays(startDate, dateStr))
        if (busy) {
          showToast(`В диапазоне есть занятая дата: ${busy}`, 'error')
          return
        }
        setEndDate(dateStr)
      }
    }
  }

  const handleBook = () => {
    if (!user) {
      showToast('Войдите, чтобы забронировать дрифт-тачку', 'error')
      navigate('/login')
      return
    }
    if (!startDate) {
      showToast('Выберите даты аренды', 'error')
      return
    }
    const finalEnd = endDate || startDate
    const totalDays = diffDays(startDate, finalEnd)
    const busy = isCarBusy(driftCarId, startDate, totalDays)
    if (busy) {
      showToast(`Дата ${busy} уже занята или заблокирована`, 'error')
      return
    }

    const allCars = getCars()
    const exists = allCars.some((c) => c.id === driftCarId)
    if (!exists) {
      const newCar = {
        id: driftCarId,
        brand: car.brand,
        model: car.model,
        price: car.price,
        year: car.year,
        fuel: car.fuel,
        color: car.color,
        consumption: '—',
        maxSpeed: car.maxSpeed,
        acceleration: car.acceleration,
        power: `${car.power} л.с.`,
        seats: car.seats,
        transmission: car.transmission,
        isDrift: true,
      }
      localStorage.setItem('carshare_cars', JSON.stringify([...allCars, newCar]))
    }

    const rental = createRental({
      userId: user.id,
      carId: driftCarId,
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
    toggleFavorite(user.id, driftCarId)
    setIsFav(!isFav)
    showToast(isFav ? 'Удалено из избранного' : 'Добавлено в избранное', 'success')
  }

  const submitReview = (e) => {
    e.preventDefault()
    if (!user) {
      showToast('Войдите, чтобы оставить отзыв', 'error')
      navigate('/login')
      return
    }
    addReview({
      userId: user.id,
      carId: driftCarId,
      rating: Number(reviewRating),
      comment,
    })
    showToast('Отзыв добавлен!', 'success')
    setComment('')
    setReviewRating(5)
    const driftCarIdNow = driftCarId
    setRating(getCarRating(driftCarIdNow))
    setReviews(
      getReviews()
        .filter((r) => r.carId === driftCarIdNow)
        .sort((a, b) => new Date(b.date) - new Date(a.date))
    )
  }

  return (
    <section className="car-details">
      <Link to="/drift" className="back-link">
        ← Назад в дрифт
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
              <span className="car-emoji big">🏎️</span>
            )}
            <span className="drift-badge big">🔥 DRIFT</span>
          </div>
        </div>

        <div className="details-info">
          <div className="title-row">
            <h1>
              {car.brand} {car.model}
            </h1>
            <span className="car-badge">{car.power} л.с.</span>
          </div>

          {rating.count > 0 && (
            <div className="rating-line big">
              <span className="stars">★</span> {rating.avg}{' '}
              <span className="muted">({rating.count} отзывов)</span>
            </div>
          )}

          <p className="muted" style={{ marginBottom: '1rem' }}>
            {car.description}
          </p>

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
            <div className="spec-row"><span>Мощность</span><b>{car.power} л.с.</b></div>
            <div className="spec-row"><span>Макс. скорость</span><b>{car.maxSpeed} км/ч</b></div>
            <div className="spec-row"><span>Разгон 0–100</span><b>{car.acceleration}</b></div>
            <div className="spec-row"><span>Мест</span><b>{car.seats}</b></div>
            <div className="spec-row"><span>Коробка</span><b>{car.transmission}</b></div>
          </div>

          <h3 style={{ marginTop: '1rem' }}>Выберите даты аренды</h3>
          <p className="muted" style={{ marginBottom: '0.75rem', fontSize: '0.85rem' }}>
            Клик 1 — начало. Клик 2 — конец. Клик 3 — сброс и заново.
          </p>

          <Calendar
            selectedStart={startDate}
            selectedEnd={endDate}
            onSelect={handleDayClick}
            isOccupied={(dateStr) => isCarBusy(driftCarId, dateStr, 1) !== null}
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
            <button className="btn btn-primary" onClick={handleBook}>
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

        <form className="car-form" onSubmit={submitReview} style={{ marginTop: '1.5rem' }}>
          <h3>Оставить отзыв</h3>
          <div className="star-picker">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                className={`star-btn ${reviewRating >= n ? 'active' : ''}`}
                onClick={() => setReviewRating(n)}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Как вам тачка?"
          />
          <button className="btn btn-primary" type="submit" style={{ marginTop: '0.75rem' }}>
            Отправить
          </button>
        </form>
      </div>
    </section>
  )
}