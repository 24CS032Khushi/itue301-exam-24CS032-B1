import { useState } from 'react'
import { ArrowRight, CalendarDays, Check, Eye, EyeOff } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { api, apiMessage } from '../api'
import { useAuth } from '../AuthContext'
import Brand from '../components/Brand'

export default function LoginPage() {
  const { token, role, login } = useAuth()
  const [registering, setRegistering] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  if (token && role === 'doctor') return <Navigate to="/doctor" replace />
  if (token && role === 'patient') return <Navigate to="/book" replace />

  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const credentials = { email: email.trim(), password }
    const name = String(fields.get('name') || '').trim()
    if ((registering && !name) || !password.trim() || new TextEncoder().encode(password).length > 72) {
      setError('Enter a name when registering and use a password of up to 72 bytes.')
      return
    }
    setBusy(true)
    setError('')
    setNotice('')
    try {
      if (registering) {
        const phone = fields.get('phone')
        await api.post('/auth/register', { ...credentials, name, ...(phone ? { phone } : {}) })
        setRegistering(false)
        setPassword('')
        setShowPassword(false)
        setNotice('Your account is ready. Sign in to book your first visit.')
      } else {
        const { data } = await api.post('/auth/login', credentials)
        if (!['patient', 'doctor'].includes(data.user.role)) {
          setError('This portal is available to patients and doctors.')
          return
        }
        login(data)
      }
    } catch (failure) {
      setError(apiMessage(failure, 'Unable to connect. Please try again.'))
    } finally {
      setBusy(false)
    }
  }

  function switchMode() {
    setRegistering(value => !value)
    setPassword('')
    setShowPassword(false)
    setError('')
    setNotice('')
  }

  return (
    <main className="auth-layout" id="main">
      <section className="auth-story" aria-label="About MediSlot">
        <Brand />
        <div className="auth-story-content">
          <p className="eyebrow">Clinic appointments</p>
          <h2>Make time<br />for your health.</h2>
          <p>Book a clinic or video visit and manage your appointments in one place.</p>
        </div>
        <div className="care-graphic" aria-hidden="true">
          <div className="calendar-art">
            <CalendarDays size={23} />
            <div className="calendar-grid">{Array.from({ length: 12 }, (_, index) => (
              <span key={index} className={index === 6 ? 'calendar-selected' : ''}>{index === 6 && <Check size={17} />}</span>
            ))}</div>
          </div>
          <span className="graphic-plus">+</span>
        </div>
      </section>
      <section className="auth-form-area" aria-labelledby="auth-title">
        <div className="auth-form-wrap">
          <div className="mobile-brand"><Brand /></div>
          <h1 id="auth-title">{registering ? 'Create your account' : 'Welcome back'}</h1>
          <p className="muted">{registering ? 'Register as a patient to book and manage visits.' : 'Sign in to your MediSlot account.'}</p>
          <form className="auth-form" onSubmit={submit}>
            {registering && <label>Full name<input name="name" autoComplete="name" required placeholder="Your full name" /></label>}
            <label>Email address<input name="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required placeholder="you@example.com" /></label>
            {registering && <label>Phone number <span className="muted">(optional)</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" pattern="[0-9]{10}" title="Enter 10 digits" placeholder="10-digit number" /></label>}
            <label htmlFor="password">Password</label>
            <div className="password-field">
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete={registering ? 'new-password' : 'current-password'} value={password} onChange={event => setPassword(event.target.value)} required placeholder="Enter your password" />
              <button type="button" className="icon-button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>
            {error && <p className="message error" role="alert">{error}</p>}
            {notice && <p className="message success" role="status">{notice}</p>}
            <button className="button primary auth-submit" disabled={busy}>{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}<ArrowRight size={17} aria-hidden="true" /></button>
          </form>
          <p className="auth-switch">{registering ? 'Already registered?' : 'New to MediSlot?'} <button type="button" className="text-button" disabled={busy} onClick={switchMode}>{registering ? 'Sign in' : 'Create a patient account'}</button></p>
        </div>
      </section>
    </main>
  )
}
