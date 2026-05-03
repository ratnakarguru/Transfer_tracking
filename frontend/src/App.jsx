import React, { useState } from 'react'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import FraudAlerts from './pages/FraudAlerts'

const NAV = [
  { id: 'dashboard',    label: 'Dashboard',    icon: '◈' },
  { id: 'transactions', label: 'Transactions', icon: '⇄' },
  { id: 'alerts',       label: 'Fraud Alerts', icon: '⚠' },
]

export default function App() {
  const [page, setPage] = useState('dashboard')

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>

      {/* Sidebar */}
      <aside style={{
        width: 220, background: 'var(--surface)', borderRight: '0.5px solid var(--border)',
        display: 'flex', flexDirection: 'column', padding: '1.5rem 0',
        position: 'sticky', top: 0, height: '100vh', flexShrink: 0,
      }}>
        {/* Logo */}
        <div style={{ padding: '0 1.5rem 2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 32, height: 32, background: 'var(--accent)',
              borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16, fontWeight: 800,
            }}>₱</div>
            <span style={{ fontSize: 18, fontWeight: 800, letterSpacing: '-0.02em' }}>PayFlow</span>
          </div>
          <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 4, marginLeft: 40 }}>TNS Pay Team</p>
        </div>

        {/* Nav links */}
        <nav style={{ flex: 1 }}>
          {NAV.map(n => (
            <button key={n.id} onClick={() => setPage(n.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              width: '100%', padding: '0.65rem 1.5rem',
              background: page === n.id ? 'rgba(108,99,255,0.12)' : 'none',
              borderLeft: page === n.id ? '2px solid var(--accent)' : '2px solid transparent',
              border: 'none', borderRight: 'none',
              color: page === n.id ? 'var(--accent2)' : 'var(--muted)',
              fontSize: 14, fontWeight: page === n.id ? 600 : 400,
              cursor: 'pointer', textAlign: 'left', fontFamily: 'var(--font)',
              transition: 'all 0.15s',
            }}>
              <span style={{ fontSize: 16, width: 18, textAlign: 'center' }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
        </nav>

        <div style={{ padding: '1rem 1.5rem', borderTop: '0.5px solid var(--border)' }}>
          <p style={{ fontSize: 11, color: 'var(--muted)' }}>PayFlow v1.0</p>
          <p style={{ fontSize: 11, color: 'var(--muted)' }}>FastAPI + React</p>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: 'auto' }}>
        {/* Top bar */}
        <header style={{
          padding: '1.25rem 2rem', borderBottom: '0.5px solid var(--border)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, background: 'var(--bg)', zIndex: 10,
        }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>
              {NAV.find(n => n.id === page)?.label}
            </h1>
            <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <div style={{
            background: 'var(--surface)', border: '0.5px solid var(--border)',
            borderRadius: 20, padding: '6px 14px', fontSize: 12, color: 'var(--muted)',
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--green)', display: 'inline-block' }} />
            API Connected
          </div>
        </header>

        <div style={{ padding: '1.5rem 2rem' }}>
          {page === 'dashboard'    && <Dashboard />}
          {page === 'transactions' && <Transactions />}
          {page === 'alerts'       && <FraudAlerts />}
        </div>
      </main>
    </div>
  )
}
