import React, { useEffect, useState } from 'react'
import { fetchTransactions } from '../utils/api'

export default function FraudAlerts() {
  const [flagged, setFlagged] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchTransactions()
      .then(txs => setFlagged(txs.filter(t => t.flagged)))
      .catch(() => setFlagged([]))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ color: 'var(--muted)', padding: '2rem' }}>Loading...</p>

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div style={{
        background: 'rgba(248,113,113,0.08)', border: '0.5px solid rgba(248,113,113,0.3)',
        borderRadius: 'var(--radius)', padding: '1rem 1.25rem',
        display: 'flex', alignItems: 'center', gap: 10,
      }}>
        <span style={{ fontSize: 20 }}>🚨</span>
        <div>
          <p style={{ fontWeight: 600, fontSize: 15 }}>{flagged.length} High-Value Alert{flagged.length !== 1 ? 's' : ''}</p>
          <p style={{ fontSize: 13, color: 'var(--muted)' }}>Transactions exceeding $7,000 are automatically flagged for review.</p>
        </div>
      </div>

      {flagged.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '3rem', fontSize: 14 }}>
          No flagged transactions. All clear ✅
        </div>
      )}

      {flagged.map(tx => (
        <div key={tx.id} style={{
          background: 'var(--surface)', border: '0.5px solid rgba(248,113,113,0.25)',
          borderRadius: 'var(--radius)', padding: '1.25rem',
          display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '1rem',
        }}>
          {[
            ['Sender',   tx.sender],
            ['Receiver', tx.receiver],
            ['Amount',   `${tx.currency} ${tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`],
            ['Category', tx.category],
            ['Status',   tx.status],
            ['Time',     new Date(tx.timestamp).toLocaleString('en-IN')],
          ].map(([lbl, val]) => (
            <div key={lbl}>
              <p style={{ fontSize: 11, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 3 }}>{lbl}</p>
              <p style={{ fontSize: 14, fontWeight: lbl === 'Amount' ? 700 : 400, color: lbl === 'Amount' ? 'var(--red)' : 'var(--text)' }}>{val}</p>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
