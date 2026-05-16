import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'

function fmtGHS(n) { return 'GHS ' + Number(n || 0).toLocaleString('en-GH', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }
function fmtDate(d) { if (!d) return '—'; return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) }
function statusClass(s) { const m = {Paid:'badge-green',Pending:'badge-yellow',Overdue:'badge-red',Draft:'badge-gray',Sent:'badge-yellow',Accepted:'badge-green',Rejected:'badge-red'}; return m[s]||'badge-gray' }

export default function Dashboard() {
  const { can } = useAuth()
  const [metrics, setMetrics] = useState({})
  const [recentInv, setRecentInv] = useState([])
  const [lowStock, setLowStock] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const [invRes, staffRes, expRes, invItems] = await Promise.all([
      supabase.from('invoices').select('amount, status'),
      can('payroll') ? supabase.from('staff').select('salary') : Promise.resolve({ data: [] }),
      supabase.from('expenses').select('amount'),
      supabase.from('inventory').select('*'),
    ])
    const invoices = invRes.data || []
    const staff = staffRes.data || []
    const expenses = expRes.data || []
    const items = invItems.data || []

    setMetrics({
      totalInv: invoices.reduce((a, b) => a + Number(b.amount), 0),
      outstanding: invoices.filter(i => i.status !== 'Paid').reduce((a, b) => a + Number(b.amount), 0),
      payroll: staff.reduce((a, b) => a + Number(b.salary), 0),
      expenses: expenses.reduce((a, b) => a + Number(b.amount), 0),
      staffCount: staff.length,
    })
    setLowStock(items.filter(i => Number(i.qty) <= Number(i.reorder_at)))

    const recent = await supabase.from('invoices').select('*').order('created_at', { ascending: false }).limit(5)
    setRecentInv(recent.data || [])
    setLoading(false)
  }

  if (loading) return <div className="loading">Loading dashboard...</div>

  return (
    <>
      <div className="page-title">Dashboard</div>
      <div className="metrics">
        <div className="metric"><div className="metric-label">Total Invoiced</div><div className="metric-value green">{fmtGHS(metrics.totalInv)}</div></div>
        <div className="metric"><div className="metric-label">Outstanding</div><div className="metric-value">{fmtGHS(metrics.outstanding)}</div></div>
        {can('payroll') && <div className="metric"><div className="metric-label">Monthly Payroll</div><div className="metric-value">{fmtGHS(metrics.payroll)}</div></div>}
        <div className="metric"><div className="metric-label">Total Expenses</div><div className="metric-value">{fmtGHS(metrics.expenses)}</div></div>
        {can('payroll') && <div className="metric"><div className="metric-label">Staff</div><div className="metric-value">{metrics.staffCount}</div></div>}
        <div className="metric"><div className="metric-label">Low Stock Items</div><div className={`metric-value ${lowStock.length > 0 ? 'red' : 'green'}`}>{lowStock.length}</div></div>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1.25rem'}}>
        <div className="card">
          <div className="card-header"><span className="card-title">Recent Invoices</span></div>
          {recentInv.length === 0 ? <div className="empty">No invoices yet</div> :
            recentInv.map(i => (
              <div key={i.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 0',borderBottom:'1px solid #f3f4f6'}}>
                <div>
                  <div style={{fontWeight:500,fontSize:13}}>{i.client}</div>
                  <div style={{fontSize:11,color:'#9ca3af'}}>{i.invoice_number} · {fmtDate(i.date)}</div>
                </div>
                <div style={{textAlign:'right'}}>
                  <div style={{fontSize:13,fontWeight:500}}>{fmtGHS(i.amount)}</div>
                  <span className={`badge ${statusClass(i.status)}`}>{i.status}</span>
                </div>
              </div>
            ))}
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Low Stock Alerts</span></div>
          {lowStock.length === 0 ? <div className="empty">All stock levels OK ✓</div> :
            lowStock.map(i => (
              <div key={i.id} style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'9px 0',borderBottom:'1px solid #f3f4f6'}}>
                <span style={{fontSize:13}}>{i.name}</span>
                <span className="badge badge-red">Qty: {i.qty}</span>
              </div>
            ))}
        </div>
      </div>
    </>
  )
}
