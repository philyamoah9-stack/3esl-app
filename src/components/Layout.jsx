import { useAuth } from '../hooks/useAuth'
import { signOut } from '../lib/auth'
import { useNavigate, useLocation, Link } from 'react-router-dom'

const NAV = [
  { path: '/', label: 'Dashboard', module: 'dashboard' },
  { path: '/invoices', label: 'Invoices', module: 'invoices' },
  { path: '/quotes', label: 'Quotes', module: 'quotes' },
  { path: '/payroll', label: 'Payroll', module: 'payroll' },
  { path: '/inventory', label: 'Inventory', module: 'inventory' },
  { path: '/expenses', label: 'Expenses', module: 'expenses' },
  { path: '/clients', label: 'Clients & Vendors', module: 'clients' },
]

export default function Layout({ children }) {
  const auth = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  const profile = auth?.profile
  const role = auth?.role ?? 'staff'
  const can = auth?.can ?? (() => false)

  async function handleSignOut() {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-logo">
          <span className="topbar-badge">3ESL</span>
          Business Manager
        </div>
        <div className="topbar-right">
          <span>{profile?.full_name || profile?.email}</span>
          <span className="topbar-role">{role}</span>
          <button className="btn sm" onClick={handleSignOut}>Sign out</button>
        </div>
      </header>
      <div className="body">
        <nav className="sidebar">
          <div className="nav-section">Navigation</div>
          {NAV.map(item => {
            if (item.module !== 'dashboard' && !can(item.module)) return null
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            )
          })}
        </nav>
        <main className="main">{children}</main>
      </div>
    </div>
  )
}