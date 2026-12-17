import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Register() {
  const { register } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    try {
      register(form)
      showToast('Аккаунт создан!', 'success')
      navigate('/')
    } catch (err) {
      setError(err.message)
      showToast(err.message, 'error')
    }
  }

  return (
    <div className="auth-card">
      <h2>Регистрация</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <label>Имя</label>
        <input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <label>Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <label>Телефон</label>
        <input
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <label>Пароль</label>
        <input
          type="password"
          minLength={6}
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="btn btn-primary btn-block" type="submit">
          Создать аккаунт
        </button>
      </form>
      <p className="muted center">
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </div>
  )
}