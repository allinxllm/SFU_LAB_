const USERS_KEY = 'carshare_users'
const CARS_KEY = 'carshare_cars'
const RENTALS_KEY = 'carshare_rentals'
const FAVORITES_KEY = 'carshare_favorites'
const REVIEWS_KEY = 'carshare_reviews'
const BLOCKED_KEY = 'carshare_blocked'

const read = (key, fallback = []) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

const write = (key, value) => localStorage.setItem(key, JSON.stringify(value))

export function initDB() {
  if (!localStorage.getItem(USERS_KEY)) {
    write(USERS_KEY, [
      {
        id: 1,
        name: 'Администратор',
        email: 'admin@carshare.ru',
        password: 'admin123',
        role: 'admin',
        phone: '+7 900 000-00-00',
      },
      {
        id: 2,
        name: 'Иван Петров',
        email: 'user@carshare.ru',
        password: 'user123',
        role: 'user',
        phone: '+7 900 111-11-11',
      },
    ])
  }
  if (!localStorage.getItem(CARS_KEY)) {
    write(CARS_KEY, [
      {
        id: 1, brand: 'Tesla', model: 'Model 3', price: 15000, year: 2023, fuel: 'Электро', color: '#e50914',
        consumption: '0 л/100 км (электро)', maxSpeed: 225, acceleration: '6.1 с', power: '283 л.с.', seats: 5, transmission: 'Автомат',
      },
      {
        id: 2, brand: 'Mustang', model: 'GT500', price: 35000, year: 2023, fuel: 'Бензин', color: '#111111',
        consumption: '15.6 л/100 км', maxSpeed: 290, acceleration: '3.5 с', power: '760 л.с.', seats: 4, transmission: 'Автомат',
      },
      {
        id: 3, brand: 'Chevrolet', model: 'Camaro ZL1', price: 30000, year: 2022, fuel: 'Бензин', color: '#f5b301',
        consumption: '14.8 л/100 км', maxSpeed: 318, acceleration: '3.5 с', power: '650 л.с.', seats: 4, transmission: 'Автомат',
      },
      {
        id: 4, brand: 'BMW', model: 'M4', price: 28000, year: 2024, fuel: 'Бензин', color: '#3b82f6',
        consumption: '10.5 л/100 км', maxSpeed: 290, acceleration: '3.9 с', power: '510 л.с.', seats: 4, transmission: 'Автомат',
      },
      {
        id: 5, brand: 'BMW', model: 'X5', price: 25000, year: 2024, fuel: 'Дизель', color: '#2ecc71',
        consumption: '8.2 л/100 км', maxSpeed: 243, acceleration: '5.5 с', power: '340 л.с.', seats: 5, transmission: 'Автомат',
      },
      {
        id: 6, brand: 'Porsche', model: 'Boxster', price: 45000, year: 2022, fuel: 'Бензин', color: '#9b59b6',
        consumption: '9.8 л/100 км', maxSpeed: 285, acceleration: '4.4 с', power: '400 л.с.', seats: 2, transmission: 'Автомат',
      },
      {
        id: 7, brand: 'Ferrari', model: 'Stradale', price: 80000, year: 2023, fuel: 'Бензин', color: '#ff1f2d',
        consumption: '13.5 л/100 км', maxSpeed: 330, acceleration: '2.9 с', power: '720 л.с.', seats: 2, transmission: 'Автомат',
      },
      {
        id: 8, brand: 'Porsche', model: '911', price: 60000, year: 2024, fuel: 'Бензин', color: '#e67e22',
        consumption: '10.2 л/100 км', maxSpeed: 310, acceleration: '3.2 с', power: '480 л.с.', seats: 4, transmission: 'Автомат',
      },
      {
        id: 9, brand: 'Mustang', model: 'GT350', price: 32000, year: 2022, fuel: 'Бензин', color: '#1abc9c',
        consumption: '14.2 л/100 км', maxSpeed: 290, acceleration: '3.9 с', power: '526 л.с.', seats: 4, transmission: 'Автомат',
      },
      {
        id: 10, brand: 'Mercedes', model: 'AMG GT', price: 50000, year: 2023, fuel: 'Бензин', color: '#8e44ad',
        consumption: '11.5 л/100 км', maxSpeed: 318, acceleration: '3.2 с', power: '585 л.с.', seats: 2, transmission: 'Автомат',
      },
      {
        id: 11, brand: 'Mercedes', model: 'G-Class', price: 42000, year: 2024, fuel: 'Бензин', color: '#34495e',
        consumption: '13.1 л/100 км', maxSpeed: 220, acceleration: '4.5 с', power: '585 л.с.', seats: 5, transmission: 'Автомат',
      },
      {
        id: 12, brand: 'Toyota', model: 'Land Cruiser', price: 28000, year: 2023, fuel: 'Дизель', color: '#7f8c8d',
        consumption: '9.5 л/100 км', maxSpeed: 210, acceleration: '6.7 с', power: '309 л.с.', seats: 7, transmission: 'Автомат',
      },
    ])
  }
  if (!localStorage.getItem(RENTALS_KEY)) write(RENTALS_KEY, [])
  if (!localStorage.getItem(FAVORITES_KEY)) write(FAVORITES_KEY, [])
  if (!localStorage.getItem(REVIEWS_KEY)) write(REVIEWS_KEY, [])
  if (!localStorage.getItem(BLOCKED_KEY)) write(BLOCKED_KEY, [])
}

export const getUsers = () => read(USERS_KEY)
export const saveUsers = (u) => write(USERS_KEY, u)

export function registerUser({ name, email, password, phone }) {
  const users = getUsers()
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    throw new Error('Пользователь с таким email уже существует')
  }
  const user = {
    id: Date.now(),
    name,
    email,
    password,
    phone: phone || '',
    role: 'user',
  }
  users.push(user)
  saveUsers(users)
  return user
}

export function loginUser(email, password) {
  const user = getUsers().find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  )
  if (!user) throw new Error('Неверный email или пароль')
  return user
}

export function updateUser(updated) {
  const users = getUsers().map((u) => (u.id === updated.id ? { ...u, ...updated } : u))
  saveUsers(users)
  return updated
}

export function deleteUser(id) {
  saveUsers(getUsers().filter((u) => u.id !== id))
  write(RENTALS_KEY, getRentals().filter((r) => r.userId !== id))
}

export const getCars = () => read(CARS_KEY)
export const saveCars = (c) => write(CARS_KEY, c)

export function addCar(car) {
  const cars = getCars()
  const newCar = { ...car, id: Date.now() }
  cars.push(newCar)
  saveCars(cars)
  return newCar
}

export function updateCar(car) {
  saveCars(getCars().map((c) => (c.id === car.id ? car : c)))
  return car
}

export function deleteCar(id) {
  saveCars(getCars().filter((c) => c.id !== id))
}

export const getRentals = () => read(RENTALS_KEY)

export function createRental({ userId, carId, days, startDate }) {
  const car = getCars().find((c) => c.id === carId)
  if (!car) throw new Error('Автомобиль не найден')
  const rentals = getRentals()
  const rental = {
    id: Date.now(),
    userId,
    carId,
    days,
    total: car.price * days,
    date: startDate || new Date().toISOString().slice(0, 10),
    startDate: startDate || new Date().toISOString().slice(0, 10),
    status: 'active',
  }
  rentals.push(rental)
  write(RENTALS_KEY, rentals)
  return rental
}

export function cancelRental(id) {
  const rentals = getRentals().map((r) => (r.id === id ? { ...r, status: 'cancelled' } : r))
  write(RENTALS_KEY, rentals)
}

export const getFavorites = () => read(FAVORITES_KEY)
export const getReviews = () => read(REVIEWS_KEY)
export const getBlocked = () => read(BLOCKED_KEY)

export function toggleFavorite(userId, carId) {
  const favs = getFavorites()
  const exists = favs.find((f) => f.userId === userId && f.carId === carId)
  let updated
  if (exists) {
    updated = favs.filter((f) => !(f.userId === userId && f.carId === carId))
  } else {
    updated = [...favs, { userId, carId, id: Date.now() }]
  }
  write(FAVORITES_KEY, updated)
  return updated
}

export function isFavorite(userId, carId) {
  return getFavorites().some((f) => f.userId === userId && f.carId === carId)
}

export function addReview({ userId, carId, rating, comment }) {
  const reviews = getReviews()
  const review = {
    id: Date.now(),
    userId,
    carId,
    rating,
    comment,
    date: new Date().toISOString(),
  }
  reviews.push(review)
  write(REVIEWS_KEY, reviews)
  return review
}

export function deleteReview(id) {
  write(REVIEWS_KEY, getReviews().filter((r) => r.id !== id))
}

export function getCarRating(carId) {
  const reviews = getReviews().filter((r) => r.carId === carId)
  if (reviews.length === 0) return { avg: 0, count: 0 }
  const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
  return { avg: Math.round(avg * 10) / 10, count: reviews.length }
}

export function isDateBlocked(carId, dateStr) {
  return getBlocked().some((b) => b.carId === carId && b.date === dateStr)
}

export function toggleBlocked(carId, dateStr) {
  const blocked = getBlocked()
  const exists = blocked.find((b) => b.carId === carId && b.date === dateStr)
  let updated
  if (exists) {
    updated = blocked.filter((b) => !(b.carId === carId && b.date === dateStr))
  } else {
    updated = [...blocked, { carId, date: dateStr, id: Date.now() }]
  }
  write(BLOCKED_KEY, updated)
  return updated
}

export function isCarBusy(carId, startDate, days) {
  const rentals = getRentals().filter((r) => r.carId === carId && r.status === 'active')
  const start = new Date(startDate)
  for (let i = 0; i < days; i++) {
    const d = new Date(start)
    d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().slice(0, 10)
    if (isDateBlocked(carId, dateStr)) return dateStr
    for (const r of rentals) {
      const rStart = new Date(r.startDate || r.date)
      for (let j = 0; j < r.days; j++) {
        const rd = new Date(rStart)
        rd.setDate(rd.getDate() + j)
        if (rd.toISOString().slice(0, 10) === dateStr) return dateStr
      }
    }
  }
  return null
}