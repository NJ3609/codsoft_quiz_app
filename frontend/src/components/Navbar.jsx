import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const isActive = (path) => location.pathname === path ? 'nav-link active' : 'nav-link'

  const handleLogout = () => {
    logout()
    navigate('/')
    setOpen(false)
  }

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-logo" onClick={() => setOpen(false)}>
          <span>⚡</span> QuizCraft
        </Link>

        <div className={`nav-links${open ? ' open' : ''}`}>
          <Link to="/" className={isActive('/')} onClick={() => setOpen(false)}>Home</Link>
          <Link to="/quizzes" className={isActive('/quizzes')} onClick={() => setOpen(false)}>Browse</Link>
          {user && (
            <Link to="/create" className={isActive('/create')} onClick={() => setOpen(false)}>Create Quiz</Link>
          )}
          {user ? (
            <div className="nav-user">
              <div className="nav-avatar">{user.username?.[0]?.toUpperCase()}</div>
              <span className="nav-username">{user.username}</span>
              <button className="nav-btn nav-btn-outline btn-sm" onClick={handleLogout}>
                Logout
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="nav-btn nav-btn-outline" onClick={() => setOpen(false)}>Login</Link>
              <Link to="/register" className="nav-btn nav-btn-solid" onClick={() => setOpen(false)}>Sign Up</Link>
            </>
          )}
        </div>

        <button className="hamburger" onClick={() => setOpen(!open)} aria-label="Menu">
          <span /><span /><span />
        </button>
      </div>
    </nav>
  )
}
