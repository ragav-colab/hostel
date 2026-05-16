import React, { useState } from 'react';
import Layout from '../../components/common/Layout';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid, Legend } from 'recharts';

const feeMonthData = [
  { month: 'Jan', collected: 120000, pending: 30000 },
  { month: 'Feb', collected: 135000, pending: 20000 },
  { month: 'Mar', collected: 110000, pending: 40000 },
  { month: 'Apr', collected: 145000, pending: 15000 },
  { month: 'May', collected: 98000, pending: 55000 },
];

const complaintData = [
  { month: 'Jan', raised: 12, solved: 10 },
  { month: 'Feb', raised: 8, solved: 8 },
  { month: 'Mar', raised: 15, solved: 12 },
  { month: 'Apr', raised: 6, solved: 6 },
  { month: 'May', raised: 10, solved: 7 },
];

export default function WardenReports() {
  const [activeTab, setActiveTab] = useState('fee');

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Reports & Analytics
        </h1>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          {[['fee', 'Fee Reports'], ['complaint', 'Complaint Reports'], ['occupancy', 'Occupancy']].map(([key, label]) => (
            <button key={key} onClick={() => setActiveTab(key)}
              style={{
                padding: '0.5rem 1.25rem', borderRadius: 'var(--radius)',
                border: 'none', cursor: 'pointer', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.85rem',
                background: activeTab === key ? 'var(--primary)' : 'var(--bg-card)',
                color: activeTab === key ? '#fff' : 'var(--text-muted)',
                border: activeTab === key ? 'none' : '1px solid var(--border)',
              }}
            >{label}</button>
          ))}
        </div>

        {activeTab === 'fee' && (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              {[
                { label: 'Total Billed', value: '₹6,08,000', color: 'var(--primary)' },
                { label: 'Total Collected', value: '₹5,08,000', color: 'var(--success)' },
                { label: 'Pending', value: '₹1,00,000', color: 'var(--danger)' },
              ].map(s => (
                <div key={s.label} className="stat-card">
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: s.color, marginTop: 4 }}>{s.value}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <div className="section-title">Monthly Fee Collection</div>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={feeMonthData}>
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={v => `₹${v.toLocaleString()}`} />
                  <Legend />
                  <Bar dataKey="collected" fill="var(--primary)" name="Collected" radius={[4,4,0,0]} />
                  <Bar dataKey="pending" fill="var(--accent)" name="Pending" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem' }}>
              <button className="btn btn-primary">⬇ Download Fee Report (PDF)</button>
              <button className="btn btn-outline">⬇ Export to Excel</button>
            </div>
          </div>
        )}

        {activeTab === 'complaint' && (
          <div className="card">
            <div className="section-title">Complaints — Raised vs Solved</div>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={complaintData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="raised" stroke="var(--danger)" strokeWidth={2} name="Raised" dot />
                <Line type="monotone" dataKey="solved" stroke="var(--success)" strokeWidth={2} name="Solved" dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {activeTab === 'occupancy' && (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {[
              { block: 'Block A', total: 30, occupied: 27, vacant: 3 },
              { block: 'Block B', total: 25, occupied: 22, vacant: 3 },
              { block: 'Block C', total: 20, occupied: 16, vacant: 4 },
            ].map(b => (
              <div key={b.block} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                  <span style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700 }}>{b.block}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{b.occupied}/{b.total} occupied</span>
                </div>
                <div style={{ background: 'var(--border)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                  <div style={{
                    width: `${(b.occupied / b.total) * 100}%`,
                    height: '100%', background: 'var(--primary)', borderRadius: 99,
                    transition: 'width 0.5s ease',
                  }} />
                </div>
                <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  <span>✅ Occupied: {b.occupied}</span>
                  <span>🔵 Vacant: {b.vacant}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
