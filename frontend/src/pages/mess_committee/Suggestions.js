import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiMessageSquare, FiCheckCircle, FiClock, FiSearch } from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';

const STATUS_COLOR = { pending:'warning', reviewed:'info', implemented:'success' };

export default function MessCommitteeSuggestions() {
  const [suggestions, setSuggestions] = useState([]);
  const [myMembership, setMyMembership] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);
  const [response, setResponse] = useState('');
  const [statusUpdate, setStatusUpdate] = useState('pending');
  const { user } = useAuth();

  useEffect(() => {
    Promise.all([
      api.get('/mess-committee/suggestions/'),
      api.get('/mess-committee/members/my-status/'),
    ]).then(([sg, st]) => {
      setSuggestions(sg.data.results || sg.data);
      const memberships = st.data.memberships || [];
      setMyMembership(memberships[0] || null);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    if (!form.title || !form.description) { toast.error('Title and description required'); return; }
    if (!myMembership) { toast.error('You need to be a committee member to submit suggestions'); return; }
    setSubmitting(true);
    try {
      const res = await api.post('/mess-committee/suggestions/', { ...form, member: myMembership.id });
      setSuggestions([res.data, ...suggestions]);
      setShowModal(false);
      setForm({ title: '', description: '' });
      toast.success('Suggestion submitted! Supervisor will review it.');
    } catch { toast.error('Failed to submit'); }
    finally { setSubmitting(false); }
  };

  const handleUpdateResponse = async () => {
    if (!response) { toast.error('Response required'); return; }
    try {
      const res = await api.patch(`/mess-committee/suggestions/${selectedSuggestion.id}/`, {
        supervisor_response: response,
        status: statusUpdate
      });
      setSuggestions(prev => prev.map(s => s.id === selectedSuggestion.id ? res.data : s));
      setSelectedSuggestion(res.data);
      toast.success('Response updated');
    } catch { toast.error('Failed to update response'); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Mess Suggestions</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Submit food quality, menu, or hygiene suggestions</p>
          </div>
          {myMembership && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Add Suggestion</button>
          )}
        </div>

        {!myMembership && !loading && (
          <div className="card" style={{ textAlign: 'center', padding: '2rem', marginBottom: '1.5rem' }}>
            <FiMessageSquare size={32} color="var(--text-muted)" style={{ marginBottom: '0.75rem' }} />
            <div style={{ color: 'var(--text-muted)' }}>You need to be an active committee member to submit suggestions.</div>
          </div>
        )}

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {suggestions.length === 0 && (
              <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No suggestions yet. Be the first to submit one!</div>
            )}
            {suggestions.map(s => (
              <div key={s.id} className="card" onClick={() => { setSelectedSuggestion(s); setResponse(s.supervisor_response || ''); setStatusUpdate(s.status); }} style={{ cursor: 'pointer' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span className={`badge badge-${STATUS_COLOR[s.status]}`}>{s.status}</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>by {s.member_name || 'Member'}</span>
                    </div>
                    <div style={{ fontWeight: 700, color: 'var(--primary)', marginBottom: 4 }}>{s.title}</div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.6 }}>{s.description}</div>
                    {s.supervisor_response && (
                      <div style={{ marginTop: '0.75rem', padding: '0.6rem 0.85rem', background: 'rgba(26,58,92,0.06)', borderRadius: 'var(--radius)', borderLeft: '3px solid var(--primary)' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: 700, marginBottom: 2 }}>SUPERVISOR RESPONSE</div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text)' }}>{s.supervisor_response}</div>
                      </div>
                    )}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', flexShrink: 0, marginLeft: '1rem' }}>
                    {new Date(s.created_at).toLocaleDateString('en-IN')}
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
              <h3>Submit Mess Suggestion</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Title *</label>
                <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Improve breakfast quality" />
              </div>
              <div className="form-group"><label>Description *</label>
                <textarea className="form-control" rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Describe your suggestion in detail..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Suggestion'}</button>
            </div>
          </div>
        </div>
      )}

      {selectedSuggestion && (
        <div className="modal-overlay" onClick={() => setSelectedSuggestion(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Suggestion Details</h3>
              <button onClick={() => setSelectedSuggestion(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className={`badge badge-${STATUS_COLOR[selectedSuggestion.status]}`}>{selectedSuggestion.status}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg)', padding: '0.15rem 0.6rem', borderRadius: 99, border: '1px solid var(--border)' }}>
                  By: {selectedSuggestion.member_name}
                </span>
              </div>
              
              <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {selectedSuggestion.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                Submitted on: {new Date(selectedSuggestion.created_at).toLocaleString('en-IN')}
              </div>
              
              <div style={{ fontSize: '0.95rem', color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: '1.5rem' }}>
                {selectedSuggestion.description}
              </div>

              {/* Response Section */}
              <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px dashed var(--border)' }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <FiMessageSquare size={16} /> SUPERVISOR RESPONSE
                </div>
                
                {user?.role === 'supervisor' ? (
                  <div style={{ background: 'rgba(26,58,92,0.04)', padding: '1rem', borderRadius: 'var(--radius)' }}>
                    <div className="form-group">
                      <label style={{ fontSize: '0.75rem' }}>Update Status</label>
                      <select className="form-control" value={statusUpdate} onChange={e => setStatusUpdate(e.target.value)}>
                        <option value="pending">Pending</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="implemented">Implemented</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label style={{ fontSize: '0.75rem' }}>Response Message</label>
                      <textarea 
                        className="form-control" 
                        rows={3} 
                        value={response} 
                        onChange={e => setResponse(e.target.value)}
                        placeholder="Write your response here..."
                      />
                    </div>
                    <button className="btn btn-primary" style={{ width: '100%' }} onClick={handleUpdateResponse}>
                      Update Response & Status
                    </button>
                  </div>
                ) : (
                  <div style={{ padding: '1rem', background: 'rgba(26,58,92,0.06)', borderRadius: 'var(--radius)', borderLeft: '4px solid var(--primary)' }}>
                    {selectedSuggestion.supervisor_response ? (
                      <div style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.6 }}>{selectedSuggestion.supervisor_response}</div>
                    ) : (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No response from supervisor yet.</div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedSuggestion(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
