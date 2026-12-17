import { useState, useEffect, useRef } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const handleLogout = () => {
    setOpen(false)
    logout()
    navigate('/')
  }

  return (
    <header className="navbar">
      <Link to="/" className="logo">
        🏎️ Car<span>EliteShare</span>
      </Link>

      <nav className="nav-links">
        <NavLink to="/" end>Главная</NavLink>
        <NavLink to="/cars">Автопарк</NavLink>
        <NavLink to="/drift">Дрифт NEW</NavLink>
      </nav>

      <div className="nav-actions">
        {user ? (
          <div className="user-menu" ref={menuRef}>
            <button className="user-menu-btn" onClick={() => setOpen((o) => !o)}>
              <span className="user-avatar">{user.name.charAt(0).toUpperCase()}</span>
              <span className="user-name">{user.name}</span>
              <span className={`user-caret ${open ? 'open' : ''}`}>▾</span>
            </button>

            {open && (
              <div className="user-dropdown">
                <Link to="/profile" onClick={() => setOpen(false)}>
                  👤 Профиль
                </Link>
                <Link to="/rentals" onClick={() => setOpen(false)}>
                  🚗 Мои аренды
                </Link>
                {isAdmin && (
                  <Link to="/admin" onClick={() => setOpen(false)}>
                    🛠 Админ-панель
                  </Link>
                )}
                <button onClick={handleLogout}>🚪 Выйти</button>
              </div>
            )}
          </div>
        ) : (
          <>
            <Link to="/login" className="btn btn-outline">
              Войти
            </Link>
            <Link to="/register" className="btn btn-primary">
              Регистрация
            </Link>
          </>
        )}
      </div>
    </header>
  )
}