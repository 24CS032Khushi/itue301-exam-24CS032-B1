import { Navigate } from 'react-router-dom'
import { useAuth } from '../useAuth'

export default function ProtectedRoute({ role, children }) {
  const auth = useAuth()
  if (!auth.token) return <Navigate to="/" replace />
  if (role && auth.role !== role) {
    const destination = role === 'doctor' ? '/my-appointments' : auth.role === 'doctor' ? '/doctor' : '/'
    return <Navigate to={destination} replace />
  }
  return children
}
