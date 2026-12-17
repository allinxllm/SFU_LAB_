import { createContext, useContext, useEffect, useState } from 'react'
import { initDB, loginUser, registerUser, updateUser } from '../api/storage'

const AuthContext = createContext(null)
const CURRENT_KEY = 'carshare_current_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    initDB()
    const saved = localStorage.getItem(CURRENT_KEY)
    if (saved) setUser(JSON.parse(saved))
    setLoading(false)
  }, [])

  const persist = (u) => {
    setUser(u)
    if (u) localStorage.setItem(CURRENT_KEY, JSON.stringify(u))
    else localStorage.removeItem(CURRENT_KEY)
  }

  const login = (email, password) => {
    const u = loginUser(email, password)
    persist(u)
    return u
  }

  const register = (data) => {
    const u = registerUser(data)
    persist(u)
    return u
  }

  const logout = () => persist(null)

  const updateProfile = (data) => {
    const updated = updateUser({ ...user, ...data })
    persist(updated)
    return updated
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        isAdmin: user?.role === 'admin',
        isAuth: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)