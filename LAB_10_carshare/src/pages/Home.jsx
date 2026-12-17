import { useEffect, useMemo, useState } from 'react'
import {
  getCars,
  getFavorites,
  toggleFavorite,
} from '../api/storage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import CarCard from '../components/CarCard'

export default function Home() {
  const [cars, setCars] = useState([])
  const [favs, setFavs] = useState([])
  const [search, setSearch] = useState('')
  const [maxPrice, setMaxPrice] = useState(100000)
  const [fuel, setFuel] = useState('all')
  const [onlyFavs, setOnlyFavs] = useState(false)
  const { user } = useAuth()
  const { showToast } = useToast()

  const load = () => {
    setCars(getCars())
    setFavs(user ? getFavorites().filter((f) => f.userId === user.id) : [])
  }

  useEffect(load, [user])

  const fuelTypes = useMemo(() => {
    const set = new Set(cars.map((c) => c.fuel))
    return ['all', ...Array.from(set)]
  }, [cars])

    const filtered = useMemo(() => {
    const favIds = favs.map((f) => f.carId)
    return cars
      .filter((c) => !c.isDrift)
      .filter((c) => {
        const q = search.trim().toLowerCase()
        const matchesSearch =
          !q ||
          c.brand.toLowerCase().includes(q) ||
          c.model.toLowerCase().includes(q)
        const matchesPrice = c.price <= maxPrice
        const matchesFuel = fuel === 'all' || c.fuel === fuel
        const matchesFav = !onlyFavs || favIds.includes(c.id)
        return matchesSearch && matchesPrice && matchesFuel && matchesFav
      })
  }, [cars, favs, search, maxPrice, fuel, onlyFavs])

  const handleFav = (carId) => {
    if (!user) {
      showToast('Войдите, чтобы добавлять в избранное', 'error')
      return
    }
    toggleFavorite(user.id, carId)
    load()
  }

  const isFav = (carId) => favs.some((f) => f.carId === carId)

  return (
    <section>
      <div className="hero">
        <h1>Каршеринг без границ</h1>
        <p>Выберите автомобиль и оформите аренду в один клик</p>
      </div>

      <div className="filters">
        <input
          type="text"
          placeholder="🔍 Поиск по марке или модели..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="filter-search"
        />
        <div className="filter-group">
          <label>Цена до: {maxPrice.toLocaleString('ru-RU')} ₽</label>
          <input
            type="range"
            min={5000}
            max={100000}
            step={5000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(+e.target.value)}
          />
        </div>
        <select value={fuel} onChange={(e) => setFuel(e.target.value)} className="filter-select">
          {fuelTypes.map((f) => (
            <option key={f} value={f}>
              {f === 'all' ? 'Любое топливо' : f}
            </option>
          ))}
        </select>
        {user && (
          <label className="fav-toggle">
            <input
              type="checkbox"
              checked={onlyFavs}
              onChange={(e) => setOnlyFavs(e.target.checked)}
            />
            ❤️ Только избранные
          </label>
        )}
      </div>

      {filtered.length === 0 ? (
        <p className="muted center">Ничего не найдено. Измените фильтры.</p>
      ) : (
        <div className="grid">
          {filtered.map((car) => (
            <CarCard
              key={car.id}
              car={car}
              actions={
                <button
                  className={`fav-btn ${isFav(car.id) ? 'active' : ''}`}
                  onClick={() => handleFav(car.id)}
                  title="В избранное"
                >
                  {isFav(car.id) ? '❤️' : '🤍'}
                </button>
              }
            />
          ))}
        </div>
      )}
    </section>
  )
}