import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';

const CATEGORIES = ['water','electricity','food','cleaning','internet','furniture','other'];
const STATUS_COLOR = { pending: 'warning', in_progress: 'info', solved: 'success', closed: 'pending' };

export default function StudentComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ category: 'water', subject: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);

  useEffect(() => {
    api.get('/complaints/my/').then(r => { setComplaints(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    if (!form.subject || !form.description) { toast.error('Subject and description required'); return; }
    setSubmitting(true);
    try {
      // Need student id from profile
      const profileRes = await api.get('/students/my-profile/');
      const res = await api.post('/complaints/', { ...form, student: profileRes.data.id });
      setComplaints([res.data, ...complaints]);
      setShowModal(false);
      setForm({ category: 'water', subject: '', description: '' });
      toast.success('Complaint raised!');
    } catch { toast.error('Failed to submit complaint'); }
    finally { setSubmitting(false); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>My Complaints</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Raise Complaint</button>
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {complaints.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No complaints raised yet.</div>}
            {complaints.map(c => (
              <div key={c.id} className="card" onClick={() => setSelectedComplaint(c)} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem' }}>
                      <span className={`badge badge-${STATUS_COLOR[c.status]}`}>{c.status.replace('_',' ')}</span>
                      <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>{c.category}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem', marginBottom: 4 }}>{c.subject}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.description}</div>
                    {c.resolution_notes && (
                      <div style={{ marginTop: '0.5rem', padding: '0.5rem', background: '#e8f5e8', borderRadius: 'var(--radius)', fontSize: '0.8rem', color: 'var(--success)' }}>
                        ✅ Resolution: {c.resolution_notes}
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-light)', flexShrink: 0, marginLeft: '1rem' }}>
                    {new Date(c.created_at).toLocaleDateString('en-IN')}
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
              <h3>Raise New Complaint</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Category</label>
                <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Subject *</label>
                <input className="form-control" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="Brief description of issue" />
              </div>
              <div className="form-group"><label>Description *</label>
                <textarea className="form-control" rows={4} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe the issue in detail..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Complaint'}</button>
            </div>
          </div>
        </div>
      )}

      {selectedComplaint && (
        <div className="modal-overlay" onClick={() => setSelectedComplaint(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem' }}>Complaint Details</h3>
              <button onClick={() => setSelectedComplaint(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className={`badge badge-${STATUS_COLOR[selectedComplaint.status]}`}>{selectedComplaint.status.replace('_',' ')}</span>
                <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>{selectedComplaint.category}</span>
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>{selectedComplaint.subject}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                Raised on: {new Date(selectedComplaint.created_at).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6, marginBottom: '1.5rem' }}>{selectedComplaint.description}</div>
              
              {selectedComplaint.resolution_notes && (
                <div style={{ marginTop: '1rem', padding: '1rem', background: '#e8f5e8', borderRadius: 'var(--radius)', border: '1px solid #d0e8d0' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--success)', marginBottom: '0.4rem', textTransform: 'uppercase' }}>Resolution Notes</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--success)' }}>{selectedComplaint.resolution_notes}</div>
                </div>
              )}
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
