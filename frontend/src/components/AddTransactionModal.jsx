import React, { useState } from 'react'

const CATEGORIES = ['Transfer', 'Payment', 'Refund', 'Withdrawal', 'Deposit']
const STATUSES   = ['success', 'failed', 'pending']

const inp = {
  background: 'var(--surface2)',
  border: '0.5px solid var(--border2)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text)',
  padding: '0.6rem 0.85rem',
  fontSize: 14,
  width: '100%',
  outline: 'none',
}

export default function AddTransactionModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    sender: '', receiver: '', amount: '', currency: 'USD',
    category: 'Transfer', status: 'success', note: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  async function handleSubmit() {
    if (!form.sender || !form.receiver || !form.amount) {
      setError('Sender, receiver and amount are required.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await onAdd({ ...form, amount: parseFloat(form.amount) })
      onClose()
    } catch {
      setError('Failed to add transaction. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 100, padding: 16,
    }}>
      <div style={{
        background: 'var(--surface)', border: '0.5px solid var(--border2)',
        borderRadius: 'var(--radius)', padding: '2rem', width: '100%', maxWidth: 480,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>New Transaction</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--muted)', fontSize: 20, cursor: 'pointer' }}>✕</button>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {[['sender', 'Sender Name'], ['receiver', 'Receiver Name']].map(([k, lbl]) => (
            <div key={k}>
              <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>{lbl}</label>
              <input style={inp} value={form[k]} onChange={e => set(k, e.target.value)} placeholder={lbl} />
            </div>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: 8 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Amount</label>
              <input style={inp} type="number" min="0" step="0.01" value={form.amount}
                onChange={e => set('amount', e.target.value)} placeholder="0.00" />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Currency</label>
              <select style={inp} value={form.currency} onChange={e => set('currency', e.target.value)}>
                {['USD','EUR','GBP','INR','JPY'].map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Category</label>
              <select style={inp} value={form.category} onChange={e => set('category', e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Status</label>
              <select style={inp} value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--muted)', display: 'block', marginBottom: 4 }}>Note (optional)</label>
            <input style={inp} value={form.note} onChange={e => set('note', e.target.value)} placeholder="Any remarks..." />
          </div>
        </div>

        {error && <p style={{ color: 'var(--red)', fontSize: 13, marginTop: 10 }}>{error}</p>}

        <div style={{ display: 'flex', gap: 10, marginTop: '1.5rem' }}>
          <button onClick={onClose} style={{
            flex: 1, padding: '0.7rem', borderRadius: 'var(--radius-sm)',
            border: '0.5px solid var(--border2)', background: 'none',
            color: 'var(--muted)', cursor: 'pointer', fontSize: 14,
          }}>Cancel</button>
          <button onClick={handleSubmit} disabled={loading} style={{
            flex: 2, padding: '0.7rem', borderRadius: 'var(--radius-sm)',
            border: 'none', background: 'var(--accent)',
            color: '#fff', cursor: 'pointer', fontSize: 14, fontWeight: 600,
            fontFamily: 'var(--font)', opacity: loading ? 0.7 : 1,
          }}>
            {loading ? 'Adding...' : 'Add Transaction'}
          </button>
        </div>
      </div>
    </div>
  )
}
