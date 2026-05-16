import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function fmtGHS(n) { return 'GHS ' + Number(n||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2}) }
function fmtDate(d) { if(!d) return '—'; return new Date(d).toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) }
const EMPTY = { full_name:'', role:'', salary:'', last_paid:'' }

export default function Payroll() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('staff').select('*').order('full_name')
    setRows(data || [])
    setLoading(false)
  }

  async function save() {
    if (!form.full_name || !form.salary) return
    await supabase.from('staff').insert([form])
    setModal(false); setForm(EMPTY); load()
  }

  async function markPaid(id) {
    await supabase.from('staff').update({ last_paid: new Date().toISOString().split('T')[0] }).eq('id', id)
    load()
  }

  async function del(id) {
    if (!confirm('Remove this staff member?')) return
    await supabase.from('staff').delete().eq('id', id)
    load()
  }

  const total = rows.reduce((a,b) => a + Number(b.salary), 0)

  return (
    <>
      <div className="page-title">Payroll</div>
      <div className="metrics">
        <div className="metric"><div className="metric-label">Monthly Payroll</div><div className="metric-value green">{fmtGHS(total)}</div></div>
        <div className="metric"><div className="metric-label">Staff Count</div><div className="metric-value">{rows.length}</div></div>
        <div className="metric"><div className="metric-label">Avg Salary</div><div className="metric-value">{fmtGHS(rows.length ? total/rows.length : 0)}</div></div>
      </div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">Staff Members</span>
          <button className="btn primary" onClick={() => setModal(true)}>+ Add Staff</button>
        </div>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Role</th><th>Monthly Salary</th><th>Last Paid</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={5}><div className="empty">No staff added yet</div></td></tr>}
                {rows.map(r => (
                  <tr key={r.id}>
                    <td style={{fontWeight:500}}>{r.full_name}</td>
                    <td><span className="badge badge-blue">{r.role}</span></td>
                    <td style={{fontWeight:500}}>{fmtGHS(r.salary)}</td>
                    <td>{fmtDate(r.last_paid)}</td>
                    <td>
                      <div className="actions">
                        <button className="btn sm" onClick={() => markPaid(r.id)}>Mark Paid</button>
                        <button className="btn sm danger" onClick={() => del(r.id)}>Remove</button>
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
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal">
            <div className="modal-title">Add Staff Member</div>
            <div className="form-grid">
              <div className="form-group"><label>Full Name</label><input value={form.full_name} onChange={e=>setForm({...form,full_name:e.target.value})} placeholder="John Mensah"/></div>
              <div className="form-group"><label>Role</label><input value={form.role} onChange={e=>setForm({...form,role:e.target.value})} placeholder="Engineer"/></div>
            </div>
            <div className="form-grid">
              <div className="form-group"><label>Monthly Salary (GHS)</label><input type="number" value={form.salary} onChange={e=>setForm({...form,salary:e.target.value})} placeholder="0.00"/></div>
              <div className="form-group"><label>Last Paid</label><input type="date" value={form.last_paid} onChange={e=>setForm({...form,last_paid:e.target.value})}/></div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn primary" onClick={save}>Add Staff</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
