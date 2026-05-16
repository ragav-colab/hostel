import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import { FiUsers, FiGrid, FiAlertCircle, FiDollarSign, FiCalendar, FiBell } from 'react-icons/fi';

export default function SupervisorDashboard() {
  const [stats, setStats] = useState({ students: 0, rooms: 0, complaints: 0, pendingLeaves: 0, pendingFees: 0, notices: 0 });
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/students/'),
      api.get('/rooms/stats/'),
      api.get('/complaints/?status=pending'),
      api.get('/leave/?status=pending'),
      api.get('/notices/'),
    ]).then(([s, r, c, l, n]) => {
      setStats({
        students: s.status === 'fulfilled' ? (s.value.data.count || (s.value.data.results || s.value.data).length) : 0,
        rooms: r.status === 'fulfilled' ? r.value.data.total_rooms : 0,
        complaints: c.status === 'fulfilled' ? (c.value.data.count || (c.value.data.results || c.value.data).length) : 0,
        pendingLeaves: l.status === 'fulfilled' ? (l.value.data.count || (l.value.data.results || l.value.data).length) : 0,
        notices: n.status === 'fulfilled' ? (n.value.data.count || (n.value.data.results || n.value.data).length) : 0,
      });
      if (c.status === 'fulfilled') setComplaints((c.value.data.results || c.value.data).slice(0, 4));
    });
  }, []);

  const cards = [
    { label: 'Total Students', value: stats.students, icon: FiUsers, color: '#1a3a5c' },
    { label: 'Total Rooms', value: stats.rooms, icon: FiGrid, color: '#c8982a' },
    { label: 'Pending Complaints', value: stats.complaints, icon: FiAlertCircle, color: '#b03030' },
    { label: 'Leave Requests', value: stats.pendingLeaves, icon: FiCalendar, color: '#2d7a4f' },
    { label: 'Active Notices', value: stats.notices, icon: FiBell, color: '#7a4fa0' },
  ];

  const quickActions = [
    { label: '➕ Add New Student', path: '/supervisor/students' },
    { label: '🛏 Allocate Room', path: '/supervisor/rooms' },
    { label: '💰 Generate Mess Bills', path: '/supervisor/mess' },
    { label: '📋 Post Notice', path: '/supervisor/notices' },
    { label: '✅ Generate No-Due', path: '/supervisor/no-due' },
  ];

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.8rem' }}>Supervisor Dashboard</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Elango Hostel — Manage Students, Rooms & Operations</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
          {cards.map(c => (
            <div key={c.label} className="stat-card" style={{ '--accent': c.color }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{c.label.toUpperCase()}</span>
                <c.icon color={c.color} size={16} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: c.color, fontWeight: 700 }}>{c.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="card">
            <div className="section-title">Quick Actions</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {quickActions.map(a => (
                <a key={a.label} href={a.path} className="btn btn-outline" style={{ justifyContent: 'flex-start', textDecoration: 'none' }}>{a.label}</a>
              ))}
            </div>
          </div>

          <div className="card">
            <div className="section-title">Pending Actions</div>
            {complaints.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No pending complaints</div>}
            {complaints.map((c) => (
              <div key={c.id} 
                onClick={() => setSelectedComplaint(c)}
                style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
              >
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{c.subject}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{new Date(c.created_at).toLocaleString('en-IN')}</div>
                </div>
                <span className="badge badge-danger">pending</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedComplaint && (
        <div className="modal-overlay" onClick={() => setSelectedComplaint(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem' }}>Complaint Details</h3>
              <button onClick={() => setSelectedComplaint(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className="badge badge-danger">pending</span>
                <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>{selectedComplaint.category}</span>
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>{selectedComplaint.subject}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                Raised on: {new Date(selectedComplaint.created_at).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>{selectedComplaint.description}</div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedComplaint(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
