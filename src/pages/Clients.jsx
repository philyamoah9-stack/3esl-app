import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const EMPTY = { name:'', type:'Client', contact_person:'', email:'', phone:'', notes:'' }

export default function Clients() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('clients').select('*').order('name')
    setRows(data || [])
    setLoading(false)
  }

  async function save() {
    if (!form.name) return
    await supabase.from('clients').insert([form])
    setModal(false); setForm(EMPTY); load()
  }

  async function del(id) {
    if (!confirm('Delete this record?')) return
    await supabase.from('clients').delete().eq('id', id)
    load()
  }

  const filtered = filter === 'All' ? rows : rows.filter(r => r.type === filter)

  return (
    <>
      <div className="page-title">Clients & Vendors</div>
      <div className="metrics">
        <div className="metric"><div className="metric-label">Total Records</div><div className="metric-value">{rows.length}</div></div>
        <div className="metric"><div className="metric-label">Clients</div><div className="metric-value green">{rows.filter(r=>r.type==='Client').length}</div></div>
        <div className="metric"><div className="metric-label">Vendors</div><div className="metric-value">{rows.filter(r=>r.type==='Vendor').length}</div></div>
      </div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Records</span>
          <div className="actions">
            <select className="btn sm" value={filter} onChange={e=>setFilter(e.target.value)} style={{border:'1px solid #e5e7eb',borderRadius:6,padding:'4px 8px',fontSize:12}}>
              <option>All</option><option>Client</option><option>Vendor</option>
            </select>
            <button className="btn primary" onClick={()=>setModal(true)}>+ Add Record</button>
          </div>
        </div>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Type</th><th>Contact</th><th>Email</th><th>Phone</th><th>Actions</th></tr></thead>
              <tbody>
                {filtered.length === 0 && <tr><td colSpan={6}><div className="empty">No records yet</div></td></tr>}
                {filtered.map(r => (
                  <tr key={r.id}>
                    <td style={{fontWeight:500}}>{r.name}</td>
                    <td><span className={`badge ${r.type==='Client'?'badge-green':'badge-yellow'}`}>{r.type}</span></td>
                    <td>{r.contact_person}</td>
                    <td style={{color:'#6b7280'}}>{r.email}</td>
                    <td>{r.phone}</td>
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
            <div className="modal-title">Add Client / Vendor</div>
            <div className="form-grid">
              <div className="form-group"><label>Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Company or individual"/></div>
              <div className="form-group"><label>Type</label>
                <select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}>
                  <option>Client</option><option>Vendor</option>
                </select>
              </div>
            </div>
            <div className="form-grid">
              <div className="form-group"><label>Contact Person</label><input value={form.contact_person} onChange={e=>setForm({...form,contact_person:e.target.value})} placeholder="John Doe"/></div>
              <div className="form-group"><label>Phone</label><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+233..."/></div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Email</label><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="email@example.com"/></div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Notes</label><textarea rows={2} value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Any additional notes..."/></div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn primary" onClick={save}>Save Record</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
