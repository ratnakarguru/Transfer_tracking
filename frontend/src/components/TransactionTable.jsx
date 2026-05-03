import React from 'react'

const STATUS_STYLE = {
  success: { color: 'var(--green)',  bg: 'rgba(34,211,166,0.1)'  },
  failed:  { color: 'var(--red)',   bg: 'rgba(248,113,113,0.1)' },
  pending: { color: 'var(--amber)', bg: 'rgba(251,191,36,0.1)'  },
}

function Avatar({ name }) {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
  const colors   = ['#6c63ff','#22d3a6','#f87171','#fbbf24','#a78bfa','#34d399']
  const color    = colors[name.charCodeAt(0) % colors.length]
  return (
    <div style={{
      width: 32, height: 32, borderRadius: '50%',
      background: color + '22', color, border: `1px solid ${color}44`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 11, fontWeight: 700, flexShrink: 0,
    }}>{initials}</div>
  )
}

export default function TransactionTable({ transactions, onDelete }) {
  if (!transactions.length) return (
    <div style={{ textAlign: 'center', color: 'var(--muted)', padding: '3rem', fontSize: 14 }}>
      No transactions found.
    </div>
  )

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ borderBottom: '0.5px solid var(--border)' }}>
            {['Sender','Receiver','Amount','Category','Status','Flag','Time',''].map(h => (
              <th key={h} style={{
                padding: '0.6rem 0.75rem', textAlign: 'left',
                color: 'var(--muted)', fontWeight: 500, fontSize: 11,
                textTransform: 'uppercase', letterSpacing: '0.06em', whiteSpace: 'nowrap',
              }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {transactions.map(tx => {
            const st = STATUS_STYLE[tx.status] || STATUS_STYLE.pending
            const time = new Date(tx.timestamp).toLocaleString('en-IN', {
              month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
            })
            return (
              <tr key={tx.id} style={{ borderBottom: '0.5px solid var(--border)', transition: 'background 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Avatar name={tx.sender} />
                    <span style={{ whiteSpace: 'nowrap' }}>{tx.sender}</span>
                  </div>
                </td>
                <td style={{ padding: '0.75rem', color: 'var(--muted)', whiteSpace: 'nowrap' }}>{tx.receiver}</td>
                <td style={{ padding: '0.75rem', fontFamily: 'var(--mono)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                  {tx.currency} {tx.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{
                    background: 'var(--surface2)', border: '0.5px solid var(--border2)',
                    borderRadius: 6, padding: '2px 8px', fontSize: 12, whiteSpace: 'nowrap',
                  }}>{tx.category}</span>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{
                    background: st.bg, color: st.color,
                    borderRadius: 6, padding: '2px 10px', fontSize: 12, fontWeight: 500,
                  }}>{tx.status}</span>
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'center', fontSize: 16 }}>
                  {tx.flagged ? '🚨' : '—'}
                </td>
                <td style={{ padding: '0.75rem', color: 'var(--muted)', fontSize: 12, whiteSpace: 'nowrap', fontFamily: 'var(--mono)' }}>
                  {time}
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <button onClick={() => onDelete(tx.id)} style={{
                    background: 'none', border: 'none', color: 'var(--muted)',
                    cursor: 'pointer', fontSize: 14, padding: '2px 6px',
                    borderRadius: 4, transition: 'color 0.15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.color = 'var(--red)'}
                    onMouseLeave={e => e.currentTarget.style.color = 'var(--muted)'}
                  >✕</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
