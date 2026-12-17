import { Routes, Route, Navigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'
import AdminRoute from './components/AdminRoute'
import Landing from './pages/Landing'
import Home from './pages/Home'
import Drift from './pages/Drift'
import DriftDetails from './pages/DriftDetails'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import MyRentals from './pages/MyRentals'
import Admin from './pages/Admin'
import CarDetails from './pages/CarDetails'
import { useAuth } from './context/AuthContext'

export default function App() {
  const { loading } = useAuth()
  if (loading) return <div className="loading">Загрузка...</div>

  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/cars" element={<Home />} />
          <Route path="/drift" element={<Drift />} />
          <Route path="/drift/:id" element={<DriftDetails />} />
          <Route path="/car/:id" element={<CarDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/rentals"
            element={
              <PrivateRoute>
                <MyRentals />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Admin />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  )
}