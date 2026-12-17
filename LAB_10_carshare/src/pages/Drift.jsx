import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getCarRating } from '../api/storage'
import {
  DRIFT_CARS,
  getDriftImageName,
  getDriftCarId,
} from './DriftDetails'

export default function Drift() {
  const [search, setSearch] = useState('')
  const [maxPrice, setMaxPrice] = useState(60000)
  const [minPower, setMinPower] = useState(0)
  const [sort, setSort] = useState('default')
  const [imgErrors, setImgErrors] = useState({})

  const filtered = useMemo(() => {
    let list = DRIFT_CARS.filter((c) => {
      const q = search.trim().toLowerCase()
      const matchesSearch =
        !q ||
        c.brand.toLowerCase().includes(q) ||
        c.model.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q)
      const matchesPrice = c.price <= maxPrice
      const matchesPower = c.power >= minPower
      return matchesSearch && matchesPrice && matchesPower
    })

    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'power-desc') list = [...list].sort((a, b) => b.power - a.power)
    if (sort === 'year-desc') list = [...list].sort((a, b) => b.year - a.year)

    return list
  }, [search, maxPrice, minPower, sort])

  return (
    <section className="drift-page">
      <div className="drift-hero">
        <span className="drift-badge">🔥 NEW</span>
        <h1>Дрифт-тачки</h1>
        <p>Настоящие машины для бокового скольжения. Только для тех, кто не боится дыма от покрышек.</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="🔍 Поиск по марке, модели или описанию..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="filter-search"
        />
        <div className="filter-group">
          <label>Цена до: {maxPrice.toLocaleString('ru-RU')} ₽</label>
          <input
            type="range"
            min={15000}
            max={60000}
            step={5000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(+e.target.value)}
          />
        </div>
        <div className="filter-group">
          <label>Мощность от: {minPower} л.с.</label>
          <input
            type="range"
            min={0}
            max={600}
            step={50}
            value={minPower}
            onChange={(e) => setMinPower(+e.target.value)}
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="filter-select"
        >
          <option value="default">Сортировка</option>
          <option value="price-asc">Цена ↑</option>
          <option value="price-desc">Цена ↓</option>
          <option value="power-desc">Мощность ↓</option>
          <option value="year-desc">Год ↓</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <p className="muted center">Ничего не найдено. Измените фильтры.</p>
      ) : (
        <div className="drift-grid">
          {filtered.map((car) => {
            const name = getDriftImageName(car)
            const driftCarId = getDriftCarId(car.id)
            const rating = getCarRating(driftCarId)

            return (
              <div key={car.id} className="drift-card">
                <div className="drift-card-visual square" style={{ background: car.color }}>
                  {!imgErrors[car.id] && (
                    <img
                      src={`/images/drift/${name}.jpg`}
                      alt={`${car.brand} ${car.model}`}
                      className="car-img"
                      onError={() =>
                        setImgErrors((prev) => ({ ...prev, [car.id]: true }))
                      }
                    />
                  )}
                  {imgErrors[car.id] && <span className="car-emoji">🏎️</span>}
                  <span className="drift-power-badge">{car.power} л.с.</span>
                </div>
                <div className="drift-card-body">
                  <h3>{car.brand} {car.model}</h3>
                  <p className="muted">
                    {car.year} г. • {car.fuel}
                  </p>
                  {rating.count > 0 && (
                    <div className="rating-line">
                      <span className="stars">★</span> {rating.avg}{' '}
                      <span className="muted">({rating.count})</span>
                    </div>
                  )}
                  <p className="drift-desc">{car.description}</p>
                  <div className="card-footer">
                    <span className="price">{car.price.toLocaleString('ru-RU')} ₽/день</span>
                  </div>
                  <Link to={`/drift/${car.id}`} className="btn btn-primary btn-sm details-link">
                    Забронировать
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="drift-note">
        <p className="muted">
          Дрифт-тачки выдаются только на закрытых площадках и трек-днях.
          Все пилоты проходят краткий инструктаж.
        </p>
        <Link to="/cars" className="btn btn-outline">
          ← Вернуться в автопарк
        </Link>
      </div>
    </section>
  )
}