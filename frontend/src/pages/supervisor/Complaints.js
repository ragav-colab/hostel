import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_COLORS = { pending: 'warning', in_progress: 'info', solved: 'success', closed: 'pending' };

export default function SupervisorComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    const url = filter === 'all' ? '/complaints/' : `/complaints/?status=${filter}`;
    api.get(url).then(r => { setComplaints(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, [filter]);

  const updateStatus = async (id, newStatus) => {
    try {
      await api.patch(`/complaints/${id}/`, { status: newStatus });
      setComplaints(prev => prev.map(c => c.id === id ? { ...c, status: newStatus } : c));
      toast.success('Status updated!');
    } catch { toast.error('Update failed'); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>Complaint Management</h1>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          {['all','pending','in_progress','solved'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              style={{
                padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-body)', fontSize: '0.8rem', fontWeight: 700,
                background: filter === s ? 'var(--primary)' : 'var(--bg-card)',
                color: filter === s ? '#fff' : 'var(--text-muted)',
                border: filter === s ? 'none' : '1px solid var(--border)',
              }}
            >{s.replace('_', ' ')}</button>
          ))}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {complaints.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No complaints found.</div>}
            {complaints.map(c => (
              <div key={c.id} className="card" onClick={() => setSelectedComplaint(c)} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span className={`badge badge-${STATUS_COLORS[c.status]}`}>{c.status.replace('_',' ')}</span>
                      <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>{c.category}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>{c.subject}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: 4 }}>{c.description}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                      By: {c.student_name} ({c.student_hostel_id}) • {new Date(c.created_at).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginLeft: '1rem' }}>
                    {c.status === 'pending' && <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }} onClick={() => updateStatus(c.id, 'in_progress')}>Start</button>}
                    {c.status === 'in_progress' && <button className="btn btn-accent" style={{ fontSize: '0.75rem', padding: '0.3rem 0.7rem' }} onClick={() => updateStatus(c.id, 'solved')}>Mark Solved</button>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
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
                <span className={`badge badge-${STATUS_COLORS[selectedComplaint.status]}`}>{selectedComplaint.status.replace('_',' ')}</span>
                <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>{selectedComplaint.category}</span>
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>{selectedComplaint.subject}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                By: {selectedComplaint.student_name} ({selectedComplaint.student_hostel_id}) • {new Date(selectedComplaint.created_at).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6, marginBottom: '1.5rem' }}>{selectedComplaint.description}</div>
              
              <div style={{ padding: '1rem', background: '#f5f0e8', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.8rem', textTransform: 'uppercase' }}>Update Status</div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  {['pending', 'in_progress', 'solved'].map(s => (
                    <button key={s} 
                      onClick={(e) => { e.stopPropagation(); updateStatus(selectedComplaint.id, s); setSelectedComplaint(null); }}
                      className={`btn ${selectedComplaint.status === s ? 'btn-primary' : 'btn-outline'}`}
                      style={{ fontSize: '0.7rem', padding: '0.4rem 0.8rem' }}
                    >
                      {s.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>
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
