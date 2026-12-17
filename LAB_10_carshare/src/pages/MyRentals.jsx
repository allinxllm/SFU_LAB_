import { useEffect, useState } from 'react'
import { addReview, cancelRental, getCars, getRentals } from '../api/storage'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function MyRentals() {
  const { user } = useAuth()
  const { showToast } = useToast()
  const [rentals, setRentals] = useState([])
  const [cars, setCars] = useState([])
  const [reviewFor, setReviewFor] = useState(null)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const load = () => {
    setRentals(getRentals().filter((r) => r.userId === user.id))
    setCars(getCars())
  }

  useEffect(load, [user.id])

  const carOf = (id) => cars.find((c) => c.id === id)

  const submitReview = (e) => {
    e.preventDefault()
    if (!reviewFor) return
    addReview({
      userId: user.id,
      carId: reviewFor.carId,
      rating: Number(rating),
      comment,
    })
    showToast('Отзыв добавлен!', 'success')
    setReviewFor(null)
    setRating(5)
    setComment('')
  }

  return (
    <section>
      <h2>Мои аренды</h2>
      {rentals.length === 0 ? (
        <p className="muted">У вас ещё нет аренд.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Автомобиль</th>
                <th>Начало</th>
                <th>Дней</th>
                <th>Сумма</th>
                <th>Статус</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rentals.map((r) => {
                const car = carOf(r.carId)
                return (
                  <tr key={r.id}>
                    <td>{car ? `${car.brand} ${car.model}` : '—'}</td>
                    <td>{new Date(r.startDate || r.date).toLocaleDateString('ru-RU')}</td>
                    <td>{r.days}</td>
                    <td>{r.total.toLocaleString('ru-RU')} ₽</td>
                    <td>
                      <span className={`badge ${r.status}`}>
                        {r.status === 'active' ? 'Активна' : 'Отменена'}
                      </span>
                    </td>
                    <td className="actions">
                      {r.status === 'active' && (
                        <button
                          className="btn btn-outline btn-sm"
                          onClick={() => {
                            cancelRental(r.id)
                            showToast('Аренда отменена', 'info')
                            load()
                          }}
                        >
                          Отменить
                        </button>
                      )}
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => setReviewFor(r)}
                      >
                        ★ Отзыв
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {reviewFor && (
        <div className="modal-overlay" onClick={() => setReviewFor(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>Оставить отзыв</h3>
            <p className="modal-text">
              {carOf(reviewFor.carId)?.brand} {carOf(reviewFor.carId)?.model}
            </p>
            <form onSubmit={submitReview}>
              <label>Оценка</label>
              <div className="star-picker">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    className={`star-btn ${rating >= n ? 'active' : ''}`}
                    onClick={() => setRating(n)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <label>Комментарий</label>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Как вам автомобиль?"
              />
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setReviewFor(null)}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Отправить
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}