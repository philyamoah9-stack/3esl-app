import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './hooks/useAuth'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Invoices from './pages/Invoices'
import Quotes from './pages/Quotes'
import Payroll from './pages/Payroll'
import Inventory from './pages/Inventory'
import Expenses from './pages/Expenses'
import Clients from './pages/Clients'

function Guard({ children, module }) {
  const { user, loading, can } = useAuth()
  if (loading) return <div className="loading">Loading...</div>
  if (!user) return <Navigate to="/login" replace />
  if (module && !can(module)) return (
    <div className="denied">
      <h2>Access Restricted</h2>
      <p>You don't have permission to view this module.</p>
    </div>
  )
  return children
}

function AppRoutes() {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading">Loading...</div>

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<Guard><Layout><Dashboard /></Layout></Guard>} />
      <Route path="/invoices" element={<Guard module="invoices"><Layout><Invoices /></Layout></Guard>} />
      <Route path="/quotes" element={<Guard module="quotes"><Layout><Quotes /></Layout></Guard>} />
      <Route path="/payroll" element={<Guard module="payroll"><Layout><Payroll /></Layout></Guard>} />
      <Route path="/inventory" element={<Guard module="inventory"><Layout><Inventory /></Layout></Guard>} />
      <Route path="/expenses" element={<Guard module="expenses"><Layout><Expenses /></Layout></Guard>} />
      <Route path="/clients" element={<Guard module="clients"><Layout><Clients /></Layout></Guard>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
