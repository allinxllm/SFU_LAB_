import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'

export default function Login() {
  const { login } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')

  const submit = (e) => {
    e.preventDefault()
    try {
      const u = login(form.email, form.password)
      showToast(`Добро пожаловать, ${u.name}!`, 'success')
      navigate('/')
    } catch (err) {
      setError(err.message)
      showToast(err.message, 'error')
    }
  }

  return (
    <div className="auth-card">
      <h2>Вход</h2>
      {error && <div className="alert alert-error">{error}</div>}
      <form onSubmit={submit}>
        <label>Email</label>
        <input
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <label>Пароль</label>
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          required
        />
        <button className="btn btn-primary btn-block" type="submit">
          Войти
        </button>
      </form>
      <p className="muted center">
        Нет аккаунта? <Link to="/register">Зарегистрироваться</Link>
      </p>
      <p className="hint">
        Демо: <b>admin@carshare.ru / admin123</b> • <b>user@carshare.ru / user123</b>
      </p>
    </div>
  )
}