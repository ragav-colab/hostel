import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';

const STATUS_COLOR = { pending: 'warning', approved: 'success', rejected: 'danger', cancelled: 'pending' };

export default function StudentLeave() {
  const [leaves, setLeaves] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leave_type: 'day', from_date: '', to_date: '', reason: '', destination: '', parent_phone: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/leave/my/').then(r => { setLeaves(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    if (!form.from_date || !form.to_date || !form.reason) { toast.error('All required fields must be filled'); return; }
    setSubmitting(true);
    try {
      const profileRes = await api.get('/students/my-profile/');
      const res = await api.post('/leave/', { ...form, student: profileRes.data.id });
      setLeaves([res.data, ...leaves]);
      setShowModal(false);
      setForm({ leave_type: 'day', from_date: '', to_date: '', reason: '', destination: '', parent_phone: '' });
      toast.success('Leave application submitted!');
    } catch { toast.error('Failed to submit'); }
    finally { setSubmitting(false); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Leave Applications</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Apply Leave</button>
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {leaves.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No leave applications yet.</div>}
            {leaves.map(l => (
              <div key={l.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <span className={`badge badge-${STATUS_COLOR[l.status]}`}>{l.status}</span>
                      <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>{l.leave_type}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)' }}>{l.from_date} → {l.to_date} &nbsp;<span style={{ color: 'var(--accent)' }}>({l.days} day{l.days > 1 ? 's' : ''})</span></div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: 4 }}>{l.reason}</div>
                    {l.destination && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 {l.destination}</div>}
                    {l.review_notes && <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Note: {l.review_notes}</div>}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', flexShrink: 0 }}>
                    {new Date(l.created_at).toLocaleDateString('en-IN')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Apply for Leave</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Leave Type</label>
                  <select className="form-control" value={form.leave_type} onChange={e => setForm({ ...form, leave_type: e.target.value })}>
                    {['day','vacation','emergency'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Parent Phone</label>
                  <input className="form-control" value={form.parent_phone} onChange={e => setForm({ ...form, parent_phone: e.target.value })} />
                </div>
                <div className="form-group"><label>From Date *</label>
                  <input type="date" className="form-control" value={form.from_date} onChange={e => setForm({ ...form, from_date: e.target.value })} />
                </div>
                <div className="form-group"><label>To Date *</label>
                  <input type="date" className="form-control" value={form.to_date} onChange={e => setForm({ ...form, to_date: e.target.value })} />
                </div>
              </div>
              <div className="form-group"><label>Destination</label>
                <input className="form-control" value={form.destination} onChange={e => setForm({ ...form, destination: e.target.value })} placeholder="e.g. Home — Coimbatore" />
              </div>
              <div className="form-group"><label>Reason *</label>
                <textarea className="form-control" rows={3} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="Reason for leave..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Application'}</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
