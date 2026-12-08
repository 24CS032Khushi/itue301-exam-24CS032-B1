import { CalendarDays, CalendarPlus, ClipboardList, LogOut } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../AuthContext'
import Brand from './Brand'

export default function NavBar() {
  const { user, role, logout } = useAuth()
  const home = role === 'doctor' ? '/doctor' : '/my-appointments'
  return (
    <header className="site-header">
      <div className="nav-shell">
        <Link className="brand-link" to={home} aria-label="MediSlot home"><Brand /></Link>
        <nav className="main-nav" aria-label="Main navigation">
          {role === 'doctor' ? (
            <NavLink to="/doctor"><ClipboardList size={17} aria-hidden="true" />Doctor Panel</NavLink>
          ) : (
            <>
              <NavLink to="/book"><CalendarPlus size={17} aria-hidden="true" />Book a visit</NavLink>
              <NavLink to="/my-appointments"><CalendarDays size={17} aria-hidden="true" />My appointments</NavLink>
            </>
          )}
        </nav>
        <div className="nav-user">
          <span className="avatar" aria-hidden="true">{user.name?.trim().charAt(0).toUpperCase() || 'M'}</span>
          <div className="identity"><strong title={user.name}>{user.name}</strong><span>{role}</span></div>
          <button className="icon-button" type="button" aria-label="Sign out" title="Sign out" onClick={logout}><LogOut size={18} aria-hidden="true" /></button>
        </div>
      </div>
    </header>
  )
}
