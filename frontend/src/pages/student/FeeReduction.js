import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiUpload } from 'react-icons/fi';

const STATUS_COLOR = { pending: 'warning', approved: 'success', rejected: 'danger' };

export default function StudentFeeReduction() {
  const [requests, setRequests] = useState([]);
  const [fees, setFees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ hostel_fee: '', requested_reduction: '', reason: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.allSettled([api.get('/fees/reductions/'), api.get('/fees/my/')])
      .then(([r, f]) => {
        if (r.status === 'fulfilled') setRequests(r.value.data.results || r.value.data);
        if (f.status === 'fulfilled') setFees((f.value.data.results || f.value.data).filter(fee => fee.status !== 'paid'));
        setLoading(false);
      });
  }, []);

  const handleSubmit = async () => {
    if (!form.hostel_fee || !form.requested_reduction || !form.reason) {
      toast.error('All fields are required'); return;
    }
    setSubmitting(true);
    try {
      const profileRes = await api.get('/students/my-profile/');
      const res = await api.post('/fees/reductions/', { ...form, student: profileRes.data.id });
      setRequests([res.data, ...requests]);
      setShowModal(false);
      setForm({ hostel_fee: '', requested_reduction: '', reason: '' });
      toast.success('Fee reduction request submitted!');
    } catch { toast.error('Failed to submit'); }
    finally { setSubmitting(false); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Fee Reduction Requests</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Apply for scholarship or fee concession</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Apply Reduction</button>
        </div>

        {/* Info Banner */}
        <div style={{ background: 'rgba(26,58,92,0.06)', border: '1px solid rgba(26,58,92,0.15)', borderRadius: 'var(--radius)', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.875rem', color: 'var(--primary)' }}>
          📋 You can apply for fee reduction if you have a scholarship letter, BC/MBC certificate, or any government-approved financial aid document. Upload your document and the Warden will review within 3 working days.
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {requests.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No reduction requests yet.</div>}
            {requests.map(r => (
              <div key={r.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <span className={`badge badge-${STATUS_COLOR[r.status]}`}>{r.status}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>
                      Reduction Request — ₹{parseFloat(r.requested_reduction).toLocaleString()}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{r.reason}</div>
                    {r.review_notes && (
                      <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: r.status === 'approved' ? '#e8f5e8' : '#fde8e8', borderRadius: 'var(--radius)', fontSize: '0.8rem' }}>
                        {r.status === 'approved' ? '✅' : '❌'} Warden note: {r.review_notes}
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', flexShrink: 0 }}>
                    {new Date(r.created_at).toLocaleDateString('en-IN')}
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
              <h3>Apply for Fee Reduction</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Select Fee Record *</label>
                <select className="form-control" value={form.hostel_fee} onChange={e => setForm({ ...form, hostel_fee: e.target.value })}>
                  <option value="">Select fee</option>
                  {fees.map(f => <option key={f.id} value={f.id}>{f.academic_year} — Sem {f.semester} (Balance: ₹{parseFloat(f.balance||0).toLocaleString()})</option>)}
                </select>
              </div>
              <div className="form-group"><label>Requested Reduction Amount (₹) *</label>
                <input type="number" className="form-control" value={form.requested_reduction} onChange={e => setForm({ ...form, requested_reduction: e.target.value })} placeholder="e.g. 5000" />
              </div>
              <div className="form-group"><label>Reason / Basis for Reduction *</label>
                <textarea className="form-control" rows={4} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} placeholder="e.g. BC scholarship recipient, annual income below 2.5 lakhs..." />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem', background: 'var(--bg)', borderRadius: 'var(--radius)', border: '1px dashed var(--border)', color: 'var(--text-muted)', fontSize: '0.85rem', cursor: 'pointer' }}>
                <FiUpload /> Upload supporting document (PDF/Image) — optional for now
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Request'}</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
