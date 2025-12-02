import { Link, useLocation } from 'react-router-dom'

export const NavBar = ({
  currentUserName,
  onSignOut,
}: {
  currentUserName: string
  onSignOut: () => void
}) => {
  const location = useLocation()
  return (
    <nav className="top-nav">
      <div className="brand">
        <span className="dot" />
        splitwise
      </div>
      <div className="nav-links">
        <NavLink to="/" active={location.pathname === '/'} label="Dashboard" />
        <NavLink to="/people" active={location.pathname === '/people'} label="People" />
        <NavLink to="/expenses" active={location.pathname === '/expenses'} label="Expenses" />
        <NavLink to="/profile" active={location.pathname === '/profile'} label="Profile" />
      </div>
      <div className="nav-actions">
        <span className="nav-user">{currentUserName}</span>
        <button className="ghost" onClick={onSignOut}>
          Sign out
        </button>
      </div>
    </nav>
  )
}

const NavLink = ({ to, active, label }: { to: string; active: boolean; label: string }) => (
  <Link className={`nav-link ${active ? 'active' : ''}`} to={to}>
    {label}
  </Link>
)
