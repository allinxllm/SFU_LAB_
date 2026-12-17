import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCarRating } from '../api/storage'

const BADGES = {
  'porsche-boxster': 'Кабриолет',
  'ferrari-stradale': 'Быстрая',
  'mustang-gt500': 'Популярная',
  'bmw-m4': 'Популярная',
  'mercedes-amg-gt': 'Спорткар',
  'toyota-land-cruiser': 'Внедорожник',
}

export default function CarCard({ car, actions }) {
  const [rating, setRating] = useState({ avg: 0, count: 0 })
  const [imgError, setImgError] = useState(false)

  useEffect(() => {
    setRating(getCarRating(car.id))
  }, [car.id])

  const imageName = `${car.brand}-${car.model}`
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/model-?/g, '')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  const imgSrc = `/images/${imageName}.jpg`
  const badge = BADGES[imageName]

  return (
    <div className="card">
      <div className="card-visual" style={{ background: car.color }}>
        {!imgError && (
          <img
            src={imgSrc}
            alt={`${car.brand} ${car.model}`}
            className="car-img"
            onError={() => setImgError(true)}
          />
        )}
        {imgError && <span className="car-emoji">🚘</span>}
        {badge && <span className="car-badge small">{badge}</span>}
        {actions}
      </div>
      <div className="card-body">
        <h3>
          <Link to={`/car/${car.id}`} className="card-title-link">
            {car.brand} {car.model}
          </Link>
        </h3>
        <p className="muted">
          {car.year} г. • {car.fuel}
        </p>
        {rating.count > 0 && (
          <div className="rating-line">
            <span className="stars">★</span> {rating.avg}{' '}
            <span className="muted">({rating.count})</span>
          </div>
        )}
        <div className="card-footer">
          <span className="price">{car.price.toLocaleString('ru-RU')} ₽/день</span>
        </div>
        <Link to={`/car/${car.id}`} className="btn btn-primary btn-sm details-link">
          Забронировать
        </Link>
      </div>
    </div>
  )
}