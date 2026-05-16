import React, { useEffect, useState } from 'react';
import Layout from '../../components/common/Layout';
import { FiUsers, FiGrid, FiAlertCircle, FiDollarSign, FiTrendingUp, FiCheckCircle } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../../services/api';

const COLORS = ['#1a3a5c', '#c8982a', '#2d7a4f', '#b03030'];

const mockStats = {
  totalStudents: 248,
  occupiedRooms: 62,
  totalRooms: 72,
  pendingComplaints: 14,
  pendingFees: 38,
  pendingLeaves: 7,
  feeCollection: 85,
};

const occupancyData = [
  { block: 'Block A', occupied: 24, vacant: 6 },
  { block: 'Block B', occupied: 22, vacant: 2 },
  { block: 'Block C', occupied: 16, vacant: 4 },
];

const feeData = [
  { name: 'Collected', value: 85 },
  { name: 'Pending', value: 15 },
];

export default function WardenDashboard() {
  const [stats] = useState(mockStats);
  const [notices, setNotices] = useState([]);
  const [selectedNotice, setSelectedNotice] = useState(null);

  useEffect(() => {
    api.get('/notices/').then(r => setNotices((r.data.results || r.data).slice(0, 3))).catch(() => {});
  }, []);

  const statCards = [
    { label: 'Total Students', value: stats.totalStudents, icon: FiUsers, color: '#1a3a5c' },
    { label: 'Occupied Rooms', value: `${stats.occupiedRooms}/${stats.totalRooms}`, icon: FiGrid, color: '#c8982a' },
    { label: 'Pending Complaints', value: stats.pendingComplaints, icon: FiAlertCircle, color: '#b03030' },
    { label: 'Pending Fees', value: stats.pendingFees, icon: FiDollarSign, color: '#2d7a4f' },
    { label: 'Leave Requests', value: stats.pendingLeaves, icon: FiCheckCircle, color: '#7a4fa0' },
    { label: 'Fee Collection %', value: `${stats.feeCollection}%`, icon: FiTrendingUp, color: '#1a6a6a' },
  ];

  return (
    <Layout>
      <div className="animate-fade-up">
        {/* Header */}
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.8rem', fontWeight: 700 }}>
            Warden Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: 4 }}>
            Elango Hostel — Bharathiar University | Full Overview
          </p>
        </div>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {statCards.map((s) => (
            <div key={s.label} className="stat-card" style={{ '--accent': s.color }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</span>
                <s.icon color={s.color} size={18} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: s.color, fontWeight: 700 }}>
                {s.value}
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '2rem' }}>
          {/* Occupancy Bar Chart */}
          <div className="card">
            <div className="section-title">Block-wise Occupancy</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={occupancyData}>
                <XAxis dataKey="block" style={{ fontFamily: 'var(--font-body)', fontSize: 12 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="occupied" fill="var(--primary)" name="Occupied" radius={[4,4,0,0]} />
                <Bar dataKey="vacant" fill="var(--accent)" name="Vacant" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Fee Pie Chart */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="section-title">Fee Collection</div>
            <PieChart width={160} height={160}>
              <Pie data={feeData} cx={75} cy={75} innerRadius={50} outerRadius={70} dataKey="value">
                {feeData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
            </PieChart>
            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              {feeData.map((d, i) => (
                <div key={d.name} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem' }}>
                  <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i] }} />
                  {d.name}: {d.value}%
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Notices & Quick Actions */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="card">
            <div className="section-title">Recent Notices</div>
            {notices.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No recent notices</div>}
            {notices.map((n) => (
              <div key={n.id} 
                onClick={() => setSelectedNotice(n)}
                style={{ padding: '0.75rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', cursor: 'pointer' }}
              >
                <div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text)', fontWeight: 600 }}>{n.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{new Date(n.created_at).toLocaleDateString('en-IN')}</div>
                </div>
                <span className={`badge badge-${n.notice_type === 'emergency' ? 'danger' : 'info'}`}>{n.notice_type}</span>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="section-title">Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <button className="btn btn-primary" style={{ justifyContent: 'flex-start' }}>📢 Broadcast Emergency Alert</button>
              <button className="btn btn-accent" style={{ justifyContent: 'flex-start' }}>📋 Generate Monthly Report</button>
              <button className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>✅ Review Fee Reduction Requests</button>
              <button className="btn btn-outline" style={{ justifyContent: 'flex-start' }}>👤 Add New Supervisor</button>
            </div>
          </div>
        </div>
      </div>

      {selectedNotice && (
        <div className="modal-overlay" onClick={() => setSelectedNotice(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem' }}>Notice Details</h3>
              <button onClick={() => setSelectedNotice(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>{selectedNotice.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                Posted on: {new Date(selectedNotice.created_at).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{selectedNotice.content}</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedNotice(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
