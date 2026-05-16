import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function fmtGHS(n) { return 'GHS ' + Number(n||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2}) }
function fmtDate(d) { if(!d) return '—'; return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) }
const CATS = ['Travel','Equipment','Utilities','Salaries','Fuel','Office','Miscellaneous']
const EMPTY = { date:'', description:'', category:'Travel', amount:'' }

export default function Expenses() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [filterCat, setFilterCat] = useState('All')

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('expenses').select('*').order('date', { ascending: false })
    setRows(data || [])
    setLoading(false)
  }

  async function save() {
    if (!form.description || !form.amount) return
    await supabase.from('expenses').insert([form])
    setModal(false); setForm(EMPTY); load()
  }

  async function del(id) {
    if (!confirm('Delete this expense?')) return
    await supabase.from('expenses').delete().eq('id', id)
    load()
  }

  const filtered = filterCat === 'All' ? rows : rows.filter(r => r.category === filterCat)
  const total = filtered.reduce((a,b) => a + Number(b.amount), 0)

  return (
    <>
      <div className="page-title">Expenses</div>
      <div className="metrics">
        <div className="metric"><div className="metric-label">Total Expenses</div><div className="metric-value">{fmtGHS(rows.reduce((a,b)=>a+Number(b.amount),0))}</div></div>
        <div className="metric"><div className="metric-label">Entries</div><div className="metric-value">{rows.length}</div></div>
        {CATS.slice(0,2).map(cat => (
          <div key={cat} className="metric">
            <div className="metric-label">{cat}</div>
            <div className="metric-value">{fmtGHS(rows.filter(r=>r.category===cat).reduce((a,b)=>a+Number(b.amount),0))}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Expenses</span>
          <div className="actions">
            <select className="btn sm" value={filterCat} onChange={e=>setFilterCat(e.target.value)} style={{border:'1px solid #e5e7eb',borderRadius:6,padding:'4px 8px',fontSize:12}}>
              <option>All</option>
              {CATS.map(c=><option key={c}>{c}</option>)}
            </select>
            <button className="btn primary" onClick={()=>setModal(true)}>+ Log Expense</button>
          </div>
        </div>
        {filterCat!=='All' && <div style={{fontSize:13,color:'#6b7280',marginBottom:'0.75rem'}}>Showing: <strong>{filterCat}</strong> — {fmtGHS(total)}</div>}
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.length === 0 && <tr><td colSpan={5}><div className="empty">No expenses logged yet</div></td></tr>}
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td>{fmtDate(r.date)}</td>
                    <td>{r.description}</td>
                    <td><span className="badge badge-gray">{r.category}</span></td>
                    <td style={{fontWeight:500}}>{fmtGHS(r.amount)}</td>
                    <td><button className="btn sm danger" onClick={()=>del(r.id)}>Delete</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal">
            <div className="modal-title">Log Expense</div>
            <div className="form-grid">
              <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
              <div className="form-group"><label>Category</label>
                <select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>
                  {CATS.map(c=><option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Description</label><input value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Expense details..."/></div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Amount (GHS)</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00"/></div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn primary" onClick={save}>Log Expense</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
