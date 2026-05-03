import React, { useEffect, useState } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import StatCard from '../components/StatCard'
import { fetchStats } from '../utils/api'

const PIE_COLORS = ['#6c63ff', '#22d3a6', '#f87171', '#fbbf24', '#a78bfa']

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <p style={{ color: 'var(--muted)', padding: '2rem' }}>Loading stats...</p>
  if (!stats) return (
    <div style={{ padding: '2rem', color: 'var(--red)' }}>
      Could not load stats — make sure the backend is running on <code>http://localhost:8000</code>
    </div>
  )

  const statusData = [
    { name: 'Success', value: stats.success, color: '#22d3a6' },
    { name: 'Failed',  value: stats.failed,  color: '#f87171' },
    { name: 'Pending', value: stats.pending, color: '#fbbf24' },
  ]

  const catData = Object.entries(stats.by_category).map(([name, value]) => ({ name, value }))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        <StatCard label="Total Transactions" value={stats.total} icon="📊" color="var(--accent)" />
        <StatCard label="Total Volume" value={`$${(stats.volume / 1000).toFixed(1)}k`} icon="💰" color="var(--green)" />
        <StatCard label="Success Rate" value={`${stats.success_rate}%`} icon="✅" color="var(--green)" />
        <StatCard label="Flagged" value={stats.flagged} sub="High-value alerts" icon="🚨" color="var(--red)" />
        <StatCard label="Failed" value={stats.failed} icon="❌" color="var(--red)" />
        <StatCard label="Pending" value={stats.pending} icon="⏳" color="var(--amber)" />
      </div>

      {/* Charts row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 12 }}>
        {/* Status pie */}
        <div style={{
          background: 'var(--surface)', border: '0.5px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '1.25rem',
        }}>
          <p style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1rem' }}>Status Breakdown</p>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                dataKey="value" paddingAngle={3}>
                {statusData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip
                contentStyle={{ background: 'var(--surface2)', border: '0.5px solid var(--border2)', borderRadius: 8, fontSize: 13 }}
                formatter={(v, n) => [v, n]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, marginTop: 8 }}>
            {statusData.map(d => (
              <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--muted)' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: d.color, display: 'inline-block' }} />
                {d.name}
              </div>
            ))}
          </div>
        </div>

        {/* Category bar */}
        <div style={{
          background: 'var(--surface)', border: '0.5px solid var(--border)',
          borderRadius: 'var(--radius)', padding: '1.25rem',
        }}>
          <p style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1rem' }}>Transactions by Category</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={catData} barSize={28}>
              <XAxis dataKey="name" tick={{ fill: 'var(--muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--surface2)', border: '0.5px solid var(--border2)', borderRadius: 8, fontSize: 13 }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {catData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
