import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const { showToast } = useToast()
  const [form, setForm] = useState({
    name: user.name,
    phone: user.phone || '',
    password: '',
  })
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = { name: form.name, phone: form.phone }
      if (form.password) {
        if (form.password.length < 6) throw new Error('Пароль минимум 6 символов')
        data.password = form.password
      }
      updateProfile(data)
      showToast('Данные сохранены', 'success')
      setForm({ ...form, password: '' })
    } catch (err) {
      setError(err.message)
      showToast(err.message, 'error')
    }
  }

  return (
    <div className="auth-card">
      <h2>Профиль</h2>
      <p className="muted">Email: {user.email}</p>
      <p className="muted">Роль: {user.role === 'admin' ? 'Администратор' : 'Пользователь'}</p>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <label>Имя</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <label>Телефон</label>
        <input
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <label>Новый пароль (необязательно)</label>
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="Оставьте пустым, чтобы не менять"
        />
        <button className="btn btn-primary btn-block" type="submit">
          Сохранить
        </button>
      </form>
    </div>
  )
}