import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function fmtGHS(n) { return 'GHS ' + Number(n||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2}) }
function fmtDate(d) { if(!d) return '—'; return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) }
const STATUS_CLASSES = {Paid:'badge-green',Pending:'badge-yellow',Overdue:'badge-red',Draft:'badge-gray'}
const EMPTY = { invoice_number:'', client:'', date:'', amount:'', status:'Pending', description:'' }

export default function Invoices() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('invoices').select('*').order('created_at', { ascending: false })
    setRows(data || [])
    setLoading(false)
  }

  async function save() {
    if (!form.client || !form.amount) return
    await supabase.from('invoices').insert([form])
    setModal(false); setForm(EMPTY); load()
  }

  async function updateStatus(id, status) {
    await supabase.from('invoices').update({ status }).eq('id', id)
    load()
  }

  async function del(id) {
    if (!confirm('Delete this invoice?')) return
    await supabase.from('invoices').delete().eq('id', id)
    load()
  }

  const total = rows.reduce((a,b) => a + Number(b.amount), 0)
  const paid = rows.filter(r => r.status === 'Paid').reduce((a,b) => a + Number(b.amount), 0)
  const outstanding = rows.filter(r => r.status !== 'Paid').reduce((a,b) => a + Number(b.amount), 0)

  return (
    <>
      <div className="page-title">Invoices</div>
      <div className="metrics">
        <div className="metric"><div className="metric-label">Total</div><div className="metric-value">{fmtGHS(total)}</div></div>
        <div className="metric"><div className="metric-label">Paid</div><div className="metric-value green">{fmtGHS(paid)}</div></div>
        <div className="metric"><div className="metric-label">Outstanding</div><div className="metric-value">{fmtGHS(outstanding)}</div></div>
        <div className="metric"><div className="metric-label">Count</div><div className="metric-value">{rows.length}</div></div>
      </div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Invoices</span>
          <button className="btn primary" onClick={() => setModal(true)}>+ New Invoice</button>
        </div>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Invoice #</th><th>Client</th><th>Date</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={6}><div className="empty">No invoices yet</div></td></tr>}
                {rows.map(r => (
                  <tr key={r.id}>
                    <td style={{fontWeight:500}}>{r.invoice_number}</td>
                    <td>{r.client}</td>
                    <td>{fmtDate(r.date)}</td>
                    <td style={{fontWeight:500}}>{fmtGHS(r.amount)}</td>
                    <td><span className={`badge ${STATUS_CLASSES[r.status]||'badge-gray'}`}>{r.status}</span></td>
                    <td>
                      <div className="actions">
                        <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)} style={{border:'1px solid #e5e7eb',borderRadius:6,padding:'3px 6px',fontSize:12,background:'#fff',cursor:'pointer'}}>
                          {['Draft','Pending','Paid','Overdue'].map(s => <option key={s}>{s}</option>)}
                        </select>
                        <button className="btn sm danger" onClick={() => del(r.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <div className="modal-overlay" onClick={e => e.target===e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-title">New Invoice</div>
            <div className="form-grid">
              <div className="form-group"><label>Invoice #</label><input value={form.invoice_number} onChange={e=>setForm({...form,invoice_number:e.target.value})} placeholder="INV-001"/></div>
              <div className="form-group"><label>Client</label><input value={form.client} onChange={e=>setForm({...form,client:e.target.value})} placeholder="Client name"/></div>
            </div>
            <div className="form-grid">
              <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></div>
              <div className="form-group"><label>Amount (GHS)</label><input type="number" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} placeholder="0.00"/></div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Description</label><textarea rows={2} value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Services rendered..."/></div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Status</label>
                <select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}>
                  {['Draft','Pending','Paid','Overdue'].map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={() => setModal(false)}>Cancel</button>
              <button className="btn primary" onClick={save}>Save Invoice</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
