import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiHome, FiDollarSign, FiAlertCircle, FiBell, FiCoffee } from 'react-icons/fi';
import ilango from '../../assets/ilango_adigal.png';
import logo from '../../assets/bharathiar_logo.png';

export default function StudentDashboard() {
  const [profile, setProfile] = useState(null);
  const [notices, setNotices] = useState([]);
  const [fees, setFees] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedNotice, setSelectedNotice] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/students/my-profile/'),
      api.get('/notices/'),
      api.get('/fees/my/'),
      api.get('/complaints/my/'),
    ]).then(([p, n, f, c]) => {
      if (p.status === 'fulfilled') setProfile(p.value.data);
      if (n.status === 'fulfilled') setNotices((n.value.data.results || n.value.data).slice(0, 5));
      if (f.status === 'fulfilled') setFees(f.value.data.results || f.value.data);
      if (c.status === 'fulfilled') setComplaints(c.value.data.results || c.value.data);
      setLoading(false);
    });
  }, []);

  const pendingFees = fees.filter(f => f.status === 'pending');
  const pendingBalance = pendingFees.reduce((sum, f) => sum + parseFloat(f.balance || 0), 0);
  const activeComplaints = complaints.filter(c => c.status !== 'solved').length;

  if (loading) return <Layout><div style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}><div className="spinner" /></div></Layout>;

  return (
    <Layout>
      <div className="animate-fade-up">
        {/* Welcome Banner */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))',
          borderRadius: 'var(--radius-lg)', padding: '1.5rem 2rem',
          marginBottom: '1.5rem', position: 'relative', overflow: 'hidden',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', marginBottom: 4 }}>Welcome back,</div>
            <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '1.6rem', fontWeight: 700 }}>
              {profile?.name || 'Student'}
            </div>
            <div style={{ color: 'var(--accent)', fontSize: '0.85rem', marginTop: 4 }}>
              {profile?.hostel_id} &nbsp;•&nbsp; {profile?.department} &nbsp;•&nbsp; Year {profile?.year}
            </div>
            {profile?.room_info && (
              <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.8rem', marginTop: 4 }}>
                🛏 {profile.room_info.block} — Room {profile.room_info.room}, Bed {profile.room_info.bed}
              </div>
            )}
          </div>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <img src={logo} alt="BU" style={{ width: 50, height: 50, objectFit: 'contain', opacity: 0.6 }} />
            <img src={ilango} alt="Ilango" style={{ width: 55, height: 70, objectFit: 'cover', objectPosition: 'top', borderRadius: 8, opacity: 0.7 }} />
          </div>
        </div>

        {/* Quick Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Room', value: profile?.room_info ? `${profile.room_info.block}-${profile.room_info.room}` : 'Not Alloc.', icon: FiHome, color: '#1a3a5c' },
            { label: 'Fee Balance', value: `₹${pendingBalance.toLocaleString()}`, icon: FiDollarSign, color: pendingBalance > 0 ? '#b03030' : '#2d7a4f' },
            { label: 'Active Complaints', value: activeComplaints, icon: FiAlertCircle, color: '#c8982a' },
            { label: 'Notices', value: notices.length, icon: FiBell, color: '#7a4fa0' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ '--accent': s.color }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</span>
                <s.icon color={s.color} size={16} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: s.color, fontWeight: 700 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Notices + Fees */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          <div className="card">
            <div className="section-title">Latest Notices</div>
            {notices.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No notices</div>}
            {notices.map(n => (
              <div key={n.id} 
                onClick={() => setSelectedNotice(n)}
                style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}
              >
                <div style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary)' }}>{n.title}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2 }}>{new Date(n.created_at).toLocaleDateString('en-IN')}</div>
              </div>
            ))}
          </div>

          <div className="card">
            <div className="section-title">Fee Summary</div>
            {fees.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No fee records</div>}
            {fees.map(f => (
              <div key={f.id} style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{f.academic_year} — Sem {f.semester}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Due: {f.due_date}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: parseFloat(f.balance || 0) > 0 ? 'var(--danger)' : 'var(--success)' }}>
                    ₹{parseFloat(f.balance || 0).toLocaleString()}
                  </div>
                  <span className={`badge badge-${f.status === 'paid' ? 'success' : 'warning'}`}>{f.status}</span>
                </div>
              </div>
            ))}
            {pendingBalance > 0 && (
              <a href="/student/fees" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.75rem', textDecoration: 'none' }}>
                💳 Pay Now
              </a>
            )}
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
