import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX } from 'react-icons/fi';

export default function SupervisorLeave() {
  const [leaves, setLeaves] = useState([]);
  const [filter, setFilter] = useState('pending');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = filter === 'all' ? '/leave/' : `/leave/?status=${filter}`;
    api.get(url).then(r => { setLeaves(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, [filter]);

  const review = async (id, action) => {
    try {
      await api.post(`/leave/${id}/review/`, { action });
      setLeaves(prev => prev.map(l => l.id === id ? { ...l, status: action === 'approve' ? 'approved' : 'rejected' } : l));
      toast.success(`Leave ${action === 'approve' ? 'approved' : 'rejected'}!`);
    } catch { toast.error('Action failed'); }
  };

  const statusColor = { pending: 'warning', approved: 'success', rejected: 'danger', cancelled: 'pending' };

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Leave Management
        </h1>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {['pending', 'approved', 'rejected', 'all'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700,
                background: filter === s ? 'var(--primary)' : 'var(--bg-card)',
                color: filter === s ? '#fff' : 'var(--text-muted)',
                border: filter === s ? 'none' : '1px solid var(--border)',
              }}
            >{s}</button>
          ))}
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Student</th><th>Hostel ID</th><th>Type</th><th>From</th><th>To</th><th>Days</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {leaves.length === 0 ? (
                  <tr><td colSpan={9} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No leave requests found</td></tr>
                ) : leaves.map(l => (
                  <tr key={l.id}>
                    <td>{l.student_name}</td>
                    <td style={{ fontWeight: 700, color: 'var(--primary)' }}>{l.student_hostel_id}</td>
                    <td style={{ textTransform: 'capitalize' }}>{l.leave_type}</td>
                    <td>{l.from_date}</td>
                    <td>{l.to_date}</td>
                    <td style={{ fontWeight: 700 }}>{l.days}</td>
                    <td style={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.reason}</td>
                    <td><span className={`badge badge-${statusColor[l.status]}`}>{l.status}</span></td>
                    <td>
                      {l.status === 'pending' ? (
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          <button className="btn btn-primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }} onClick={() => review(l.id, 'approve')}><FiCheck size={12} /> Approve</button>
                          <button className="btn btn-danger" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }} onClick={() => review(l.id, 'reject')}><FiX size={12} /> Reject</button>
                        </div>
                      ) : <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Done</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
