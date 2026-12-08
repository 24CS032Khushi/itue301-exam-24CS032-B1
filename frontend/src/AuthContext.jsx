import { createContext, useCallback, useContext, useState } from 'react'

const AuthContext = createContext(null)
const storageKey = 'medislot.session'

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(storageKey))
    if (typeof session?.token !== 'string' || !session.user?.id) return null
    const part = session.token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/')
    const { exp } = JSON.parse(atob(part))
    if (Number.isFinite(exp) && exp * 1000 > Date.now()) return session
    sessionStorage.removeItem(storageKey)
  } catch {
    // The app can still run when browser storage is unavailable.
  }
  return null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  const login = useCallback(({ user, token }) => {
    const next = { user, token }
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)) } catch { /* in-memory session */ }
    setSession(next)
  }, [])

  const logout = useCallback(() => {
    try { sessionStorage.removeItem(storageKey) } catch { /* in-memory session */ }
    setSession(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user: session?.user, token: session?.token, role: session?.user.role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
