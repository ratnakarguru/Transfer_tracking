import React, { useEffect, useState, useCallback } from 'react'
import TransactionTable from '../components/TransactionTable'
import AddTransactionModal from '../components/AddTransactionModal'
import { fetchTransactions, createTransaction, deleteTransaction } from '../utils/api'

const CATEGORIES = ['', 'Transfer', 'Payment', 'Refund', 'Withdrawal', 'Deposit']
const STATUSES   = ['', 'success', 'failed', 'pending']

const selStyle = {
  background: 'var(--surface)',
  border: '0.5px solid var(--border2)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text)',
  padding: '0.5rem 0.85rem',
  fontSize: 13,
  cursor: 'pointer',
}

export default function Transactions() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading]           = useState(true)
  const [showModal, setShowModal]       = useState(false)
  const [filters, setFilters]           = useState({ status: '', category: '', search: '' })

  const load = useCallback(() => {
    setLoading(true)
    fetchTransactions(filters)
      .then(setTransactions)
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false))
  }, [filters])

  useEffect(() => { load() }, [load])

  async function handleAdd(data) {
    await createTransaction(data)
    load()
  }

  async function handleDelete(id) {
    await deleteTransaction(id)
    setTransactions(prev => prev.filter(t => t.id !== id))
  }

  const setFilter = (k, v) => setFilters(f => ({ ...f, [k]: v }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Toolbar */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          style={{ ...selStyle, flex: 1, minWidth: 180 }}
          placeholder="Search sender or receiver..."
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
        />
        <select style={selStyle} value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          {STATUSES.map(s => <option key={s} value={s}>{s || 'All statuses'}</option>)}
        </select>
        <select style={selStyle} value={filters.category} onChange={e => setFilter('category', e.target.value)}>
          {CATEGORIES.map(c => <option key={c} value={c}>{c || 'All categories'}</option>)}
        </select>
        <button onClick={() => setShowModal(true)} style={{
          background: 'var(--accent)', color: '#fff', border: 'none',
          borderRadius: 'var(--radius-sm)', padding: '0.5rem 1.1rem',
          fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)',
        }}>
          + Add
        </button>
      </div>

      {/* Table */}
      <div style={{
        background: 'var(--surface)', border: '0.5px solid var(--border)',
        borderRadius: 'var(--radius)', overflow: 'hidden',
      }}>
        {loading
          ? <p style={{ color: 'var(--muted)', padding: '2rem', fontSize: 14 }}>Loading...</p>
          : <TransactionTable transactions={transactions} onDelete={handleDelete} />
        }
      </div>

      <p style={{ fontSize: 12, color: 'var(--muted)' }}>{transactions.length} transaction{transactions.length !== 1 ? 's' : ''} shown</p>

      {showModal && <AddTransactionModal onClose={() => setShowModal(false)} onAdd={handleAdd} />}
    </div>
  )
}
