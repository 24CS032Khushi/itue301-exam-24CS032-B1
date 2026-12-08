import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './AuthContext'
import NavBar from './components/NavBar'
import ProtectedRoute from './components/ProtectedRoute'
import DoctorPanel from './pages/DoctorPanel'
import LoginPage from './pages/LoginPage'
import BookAppointmentPage from './pages/BookAppointmentPage'
import MyAppointmentsPage from './pages/MyAppointmentsPage'
import './appointments.css'

function Workspace({ role, children }) {
  return (
    <ProtectedRoute role={role}>
      <a className="skip-link" href="#main">Skip to content</a>
      <NavBar />
      <main className="workspace" id="main" tabIndex={-1}>{children}</main>
    </ProtectedRoute>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LoginPage />} />
          <Route path="/book" element={<Workspace role="patient"><BookAppointmentPage /></Workspace>} />
          <Route path="/my-appointments" element={<Workspace role="patient"><MyAppointmentsPage /></Workspace>} />
          <Route path="/doctor" element={<Workspace role="doctor"><DoctorPanel /></Workspace>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
