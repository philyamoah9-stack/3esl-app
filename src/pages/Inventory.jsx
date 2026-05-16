import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

function fmtGHS(n) { return 'GHS ' + Number(n||0).toLocaleString('en-GH',{minimumFractionDigits:2,maximumFractionDigits:2}) }
const EMPTY = { name:'', category:'', qty:'', reorder_at:'5', unit_price:'' }

export default function Inventory() {
  const [rows, setRows] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(true)

  useEffect(() => { load() }, [])

  async function load() {
    const { data } = await supabase.from('inventory').select('*').order('name')
    setRows(data || [])
    setLoading(false)
  }

  async function save() {
    if (!form.name) return
    await supabase.from('inventory').insert([form])
    setModal(false); setForm(EMPTY); load()
  }

  async function adjQty(id, delta) {
    const item = rows.find(r => r.id === id)
    if (!item) return
    const newQty = Math.max(0, Number(item.qty) + delta)
    await supabase.from('inventory').update({ qty: newQty }).eq('id', id)
    load()
  }

  async function del(id) {
    if (!confirm('Delete this item?')) return
    await supabase.from('inventory').delete().eq('id', id)
    load()
  }

  const totalValue = rows.reduce((a,b) => a + Number(b.qty)*Number(b.unit_price), 0)
  const lowCount = rows.filter(r => Number(r.qty) <= Number(r.reorder_at)).length

  return (
    <>
      <div className="page-title">Inventory</div>
      <div className="metrics">
        <div className="metric"><div className="metric-label">Stock Value</div><div className="metric-value green">{fmtGHS(totalValue)}</div></div>
        <div className="metric"><div className="metric-label">Item Types</div><div className="metric-value">{rows.length}</div></div>
        <div className="metric"><div className="metric-label">Low Stock</div><div className={`metric-value ${lowCount>0?'red':'green'}`}>{lowCount}</div></div>
      </div>
      <div className="card">
        <div className="card-header">
          <span className="card-title">All Items</span>
          <button className="btn primary" onClick={() => setModal(true)}>+ Add Item</button>
        </div>
        {loading ? <div className="loading">Loading...</div> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Item</th><th>Category</th><th>Qty</th><th>Reorder At</th><th>Unit Price</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={7}><div className="empty">No items yet</div></td></tr>}
                {rows.map(r => (
                  <tr key={r.id}>
                    <td style={{fontWeight:500}}>{r.name}</td>
                    <td><span className="badge badge-blue">{r.category}</span></td>
                    <td style={{fontWeight:500}}>{r.qty}</td>
                    <td>{r.reorder_at}</td>
                    <td>{fmtGHS(r.unit_price)}</td>
                    <td>
                      {Number(r.qty) <= Number(r.reorder_at)
                        ? <span className="badge badge-red">Low</span>
                        : <span className="badge badge-green">OK</span>}
                    </td>
                    <td>
                      <div className="actions">
                        <button className="btn sm" onClick={() => adjQty(r.id, 1)}>＋</button>
                        <button className="btn sm" onClick={() => adjQty(r.id, -1)}>−</button>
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
        <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&setModal(false)}>
          <div className="modal">
            <div className="modal-title">Add Inventory Item</div>
            <div className="form-grid">
              <div className="form-group"><label>Item Name</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="400W Solar Panel"/></div>
              <div className="form-group"><label>Category</label><input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="Panels"/></div>
            </div>
            <div className="form-grid">
              <div className="form-group"><label>Quantity</label><input type="number" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} placeholder="0"/></div>
              <div className="form-group"><label>Reorder At</label><input type="number" value={form.reorder_at} onChange={e=>setForm({...form,reorder_at:e.target.value})} placeholder="5"/></div>
            </div>
            <div className="form-grid full">
              <div className="form-group"><label>Unit Price (GHS)</label><input type="number" value={form.unit_price} onChange={e=>setForm({...form,unit_price:e.target.value})} placeholder="0.00"/></div>
            </div>
            <div className="modal-footer">
              <button className="btn" onClick={()=>setModal(false)}>Cancel</button>
              <button className="btn primary" onClick={save}>Add Item</button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
