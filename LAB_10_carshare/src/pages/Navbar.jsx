import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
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
        {user && <NavLink to="/rentals">Мои аренды</NavLink>}
        {user && <NavLink to="/profile">Профиль</NavLink>}
        {isAdmin && <NavLink to="/admin">Админ-панель</NavLink>}
      </nav>
      <div className="nav-actions">
        {user ? (
          <>
            <span className="nav-user">{user.name}</span>
            <button className="btn btn-outline" onClick={handleLogout}>
              Выйти
            </button>
          </>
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