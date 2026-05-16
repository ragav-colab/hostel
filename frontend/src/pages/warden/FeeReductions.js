import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX } from 'react-icons/fi';

export default function WardenFeeReductions() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/fees/reductions/').then(r => { setRequests(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const review = async (id, action) => {
    try {
      await api.post(`/fees/reductions/${id}/review/`, { action });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: action === 'approve' ? 'approved' : 'rejected' } : r));
      toast.success(`Request ${action === 'approve' ? 'approved' : 'rejected'}!`);
    } catch { toast.error('Action failed'); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Fee Reduction Requests
        </h1>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Student</th><th>Hostel ID</th><th>Requested Reduction</th><th>Reason</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {requests.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No requests found</td></tr>
                ) : requests.map(r => (
                  <tr key={r.id}>
                    <td>{r.student_name}</td>
                    <td style={{ fontWeight: 700 }}>{r.student_hostel_id}</td>
                    <td>₹{parseFloat(r.requested_reduction).toLocaleString()}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.reason}</td>
                    <td><span className={`badge badge-${r.status === 'approved' ? 'success' : r.status === 'rejected' ? 'danger' : 'warning'}`}>{r.status}</span></td>
                    <td>
                      {r.status === 'pending' && (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button className="btn btn-primary" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem' }} onClick={() => review(r.id, 'approve')}><FiCheck /> Approve</button>
                          <button className="btn btn-danger" style={{ padding: '0.3rem 0.7rem', fontSize: '0.75rem' }} onClick={() => review(r.id, 'reject')}><FiX /> Reject</button>
                        </div>
                      )}
                      {r.status !== 'pending' && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Reviewed</span>}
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
