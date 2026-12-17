import { useEffect, useMemo, useState } from 'react'
import {
  addCar,
  deleteCar,
  deleteReview,
  deleteUser,
  getCars,
  getRentals,
  getReviews,
  getUsers,
  updateCar,
  updateUser,
  isDateBlocked,
  toggleBlocked,
} from '../api/storage'
import { useToast } from '../context/ToastContext'
import Calendar from '../components/Calendar'

export default function Admin() {
  const [tab, setTab] = useState('stats')
  const [cars, setCars] = useState([])
  const [users, setUsers] = useState([])
  const [rentals, setRentals] = useState([])
  const [reviews, setReviews] = useState([])
  const [carForm, setCarForm] = useState({
    brand: '',
    model: '',
    price: 8,
    year: 2024,
    fuel: 'Бензин',
    color: '#e50914',
  })
  const [editingCar, setEditingCar] = useState(null)
  const [userSearch, setUserSearch] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [calCarId, setCalCarId] = useState(null)
  const [blockedTick, setBlockedTick] = useState(0)
  const { showToast } = useToast()

  const load = () => {
    setCars(getCars())
    setUsers(getUsers())
    setRentals(getRentals())
    setReviews(getReviews())
  }

  useEffect(load, [])

  useEffect(() => {
    if (cars.length && !calCarId) setCalCarId(cars[0].id)
  }, [cars, calCarId])

  const stats = useMemo(() => {
    const active = rentals.filter((r) => r.status === 'active')
    const revenue = active.reduce((sum, r) => sum + r.total, 0)
    return {
      cars: cars.length,
      users: users.length,
      rentals: rentals.length,
      activeRentals: active.length,
      revenue,
    }
  }, [cars, users, rentals])

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase()
    if (!q) return users
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        (u.phone || '').toLowerCase().includes(q)
    )
  }, [users, userSearch])

  const carName = (id) => {
    const car = cars.find((c) => c.id === id)
    return car ? `${car.brand} ${car.model}` : '—'
  }

  const userName = (id) => {
    const u = users.find((x) => x.id === id)
    return u ? u.name : '—'
  }

  const submitCar = (e) => {
    e.preventDefault()
    if (editingCar) {
      updateCar({ ...carForm, id: editingCar.id })
      showToast('Автомобиль обновлён', 'success')
      setEditingCar(null)
    } else {
      addCar(carForm)
      showToast('Автомобиль добавлен', 'success')
    }
    setCarForm({ brand: '', model: '', price: 8, year: 2024, fuel: 'Бензин', color: '#e50914' })
    load()
  }

  const startEdit = (car) => {
    setEditingCar(car)
    setCarForm({
      brand: car.brand,
      model: car.model,
      price: car.price,
      year: car.year,
      fuel: car.fuel,
      color: car.color,
    })
  }

  const toggleRole = (u) => {
    updateUser({ ...u, role: u.role === 'admin' ? 'user' : 'admin' })
    showToast(`Роль пользователя ${u.name} изменена`, 'success')
    load()
  }

  const askDelete = (type, item) => {
    setConfirmDelete({ type, item })
  }

  const confirmDeleteAction = () => {
    if (!confirmDelete) return
    const { type, item } = confirmDelete
    if (type === 'car') {
      deleteCar(item.id)
      showToast(`Автомобиль ${item.brand} ${item.model} удалён`, 'success')
    } else if (type === 'user') {
      deleteUser(item.id)
      showToast(`Пользователь ${item.name} удалён`, 'success')
    }
    setConfirmDelete(null)
    load()
  }

  return (
    <section>
      <h2>Админ-панель</h2>

      <div className="tabs">
        <button className={`tab ${tab === 'stats' ? 'active' : ''}`} onClick={() => setTab('stats')}>
          Статистика
        </button>
        <button className={`tab ${tab === 'cars' ? 'active' : ''}`} onClick={() => setTab('cars')}>
          Автомобили
        </button>
        <button className={`tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
          Пользователи
        </button>
        <button className={`tab ${tab === 'rentals' ? 'active' : ''}`} onClick={() => setTab('rentals')}>
          История аренд
        </button>
        <button className={`tab ${tab === 'reviews' ? 'active' : ''}`} onClick={() => setTab('reviews')}>
          Отзывы
        </button>
        <button className={`tab ${tab === 'calendar' ? 'active' : ''}`} onClick={() => setTab('calendar')}>
          Календарь
        </button>
      </div>

      {tab === 'stats' && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{stats.cars}</div>
            <div className="stat-label">Автомобилей</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.users}</div>
            <div className="stat-label">Пользователей</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.rentals}</div>
            <div className="stat-label">Всего аренд</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{stats.activeRentals}</div>
            <div className="stat-label">Активных аренд</div>
          </div>
          <div className="stat-card highlight">
            <div className="stat-value">{stats.revenue.toLocaleString('ru-RU')} ₽</div>
            <div className="stat-label">Выручка (активные)</div>
          </div>
        </div>
      )}

      {tab === 'cars' && (
        <>
          <form className="car-form" onSubmit={submitCar}>
            <h3>{editingCar ? 'Редактировать автомобиль' : 'Добавить автомобиль'}</h3>
            <div className="form-row">
              <input
                placeholder="Марка"
                value={carForm.brand}
                onChange={(e) => setCarForm({ ...carForm, brand: e.target.value })}
                required
              />
              <input
                placeholder="Модель"
                value={carForm.model}
                onChange={(e) => setCarForm({ ...carForm, model: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Цена/день"
                min={1}
                value={carForm.price}
                onChange={(e) => setCarForm({ ...carForm, price: +e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Год"
                value={carForm.year}
                onChange={(e) => setCarForm({ ...carForm, year: +e.target.value })}
              />
              <select
                value={carForm.fuel}
                onChange={(e) => setCarForm({ ...carForm, fuel: e.target.value })}
              >
                <option>Бензин</option>
                <option>Дизель</option>
                <option>Электро</option>
                <option>Гибрид</option>
              </select>
              <input
                type="color"
                value={carForm.color}
                onChange={(e) => setCarForm({ ...carForm, color: e.target.value })}
              />
              <button className="btn btn-primary" type="submit">
                {editingCar ? 'Сохранить' : 'Добавить'}
              </button>
              {editingCar && (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => {
                    setEditingCar(null)
                    setCarForm({
                      brand: '',
                      model: '',
                      price: 8,
                      year: 2024,
                      fuel: 'Бензин',
                      color: '#e50914',
                    })
                  }}
                >
                  Отмена
                </button>
              )}
            </div>
          </form>

          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Марка</th>
                  <th>Модель</th>
                  <th>Год</th>
                  <th>Топливо</th>
                  <th>Цена</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {cars.map((car) => (
                  <tr key={car.id}>
                    <td>{car.brand}</td>
                    <td>{car.model}</td>
                    <td>{car.year}</td>
                    <td>{car.fuel}</td>
                    <td>{car.price.toLocaleString('ru-RU')} ₽</td>
                    <td className="actions">
                      <button className="btn btn-outline btn-sm" onClick={() => startEdit(car)}>
                        Изменить
                      </button>
                      <button className="btn btn-danger btn-sm" onClick={() => askDelete('car', car)}>
                        Удалить
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'users' && (
        <>
          <input
            type="text"
            className="filter-search"
            placeholder="🔍 Поиск по имени, email или телефону..."
            value={userSearch}
            onChange={(e) => setUserSearch(e.target.value)}
            style={{ marginBottom: '1rem' }}
          />
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Имя</th>
                  <th>Email</th>
                  <th>Телефон</th>
                  <th>Роль</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="muted center">
                      Ничего не найдено
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.phone || '—'}</td>
                      <td>
                        <span className={`badge ${u.role}`}>
                          {u.role === 'admin' ? 'Администратор' : 'Пользователь'}
                        </span>
                      </td>
                      <td className="actions">
                        <button className="btn btn-outline btn-sm" onClick={() => toggleRole(u)}>
                          Сменить роль
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => askDelete('user', u)}>
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === 'rentals' && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Пользователь</th>
                <th>Автомобиль</th>
                <th>Начало</th>
                <th>Дней</th>
                <th>Сумма</th>
                <th>Статус</th>
              </tr>
            </thead>
            <tbody>
              {rentals.length === 0 ? (
                <tr>
                  <td colSpan="6" className="muted center">
                    Аренд пока нет
                  </td>
                </tr>
              ) : (
                [...rentals]
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((r) => (
                    <tr key={r.id}>
                      <td>{userName(r.userId)}</td>
                      <td>{carName(r.carId)}</td>
                      <td>{new Date(r.startDate || r.date).toLocaleDateString('ru-RU')}</td>
                      <td>{r.days}</td>
                      <td>{r.total.toLocaleString('ru-RU')} ₽</td>
                      <td>
                        <span className={`badge ${r.status}`}>
                          {r.status === 'active' ? 'Активна' : 'Отменена'}
                        </span>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Пользователь</th>
                <th>Автомобиль</th>
                <th>Оценка</th>
                <th>Комментарий</th>
                <th>Дата</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan="6" className="muted center">
                    Отзывов пока нет
                  </td>
                </tr>
              ) : (
                [...reviews]
                  .sort((a, b) => new Date(b.date) - new Date(a.date))
                  .map((r) => (
                    <tr key={r.id}>
                      <td>{userName(r.userId)}</td>
                      <td>{carName(r.carId)}</td>
                      <td>
                        <span className="stars">★</span> {r.rating}
                      </td>
                      <td>{r.comment || '—'}</td>
                      <td>{new Date(r.date).toLocaleDateString('ru-RU')}</td>
                      <td>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => {
                            deleteReview(r.id)
                            showToast('Отзыв удалён', 'success')
                            load()
                          }}
                        >
                          Удалить
                        </button>
                      </td>
                    </tr>
                  ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'calendar' && (
        <div>
          <div className="filter-group" style={{ maxWidth: 320, marginBottom: '1rem' }}>
            <label>Автомобиль</label>
            <select
              className="filter-select"
              value={calCarId || ''}
              onChange={(e) => setCalCarId(Number(e.target.value))}
            >
              {cars.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.brand} {c.model}
                </option>
              ))}
            </select>
          </div>

          {calCarId && (
            <Calendar
              key={blockedTick}
              mode="admin"
              isBlocked={(dateStr) => isDateBlocked(calCarId, dateStr)}
              onSelect={(dateStr) => {
                toggleBlocked(calCarId, dateStr)
                setBlockedTick(blockedTick + 1)
              }}
            />
          )}

          <p className="muted" style={{ marginTop: '1rem' }}>
            Клик по дню — заблокировать или разблокировать. Заблокированные дни пользователи не смогут выбрать.
          </p>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={() => setConfirmDelete(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Подтвердите удаление</h3>
            <p className="modal-text">
              {confirmDelete.type === 'car'
                ? `Удалить автомобиль ${confirmDelete.item.brand} ${confirmDelete.item.model}?`
                : `Удалить пользователя ${confirmDelete.item.name}?`}
            </p>
            <p className="muted">Это действие нельзя отменить.</p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setConfirmDelete(null)}>
                Отмена
              </button>
              <button className="btn btn-danger" onClick={confirmDeleteAction}>
                Удалить
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}