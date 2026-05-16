import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiTrash2 } from 'react-icons/fi';

export default function SupervisorNotices() {
  const [notices, setNotices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedNotice, setSelectedNotice] = useState(null);
  const [confirmModal, setConfirmModal] = useState({ show: false, id: null });
  const [form, setForm] = useState({ title: '', content: '', notice_type: 'general', target: 'all', posted_by: 'Supervisor' });

  useEffect(() => {
    api.get('/notices/').then(r => setNotices(r.data.results || r.data)).catch(() => toast.error('Failed to load'));
  }, []);

  const handleSubmit = async () => {
    if (!form.title || !form.content) { toast.error('Title and content required'); return; }
    try {
      const res = await api.post('/notices/', form);
      setNotices([res.data, ...notices]);
      setShowModal(false);
      setForm({ title: '', content: '', notice_type: 'general', target: 'all', posted_by: 'Supervisor' });
      toast.success('Notice posted!');
    } catch { toast.error('Failed to post'); }
  };

  const deleteNotice = async (id) => {
    setConfirmModal({ show: true, id });
  };

  const executeDelete = async () => {
    const { id } = confirmModal;
    setConfirmModal({ show: false, id: null });
    try {
      await api.delete(`/notices/${id}/`);
      setNotices(prev => prev.filter(n => n.id !== id));
      toast.success('Notice deleted');
    } catch { toast.error('Delete failed'); }
  };

  const typeColor = { general: 'info', emergency: 'danger', fee: 'warning', mess: 'success', leave: 'pending' };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Notices</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Post Notice</button>
        </div>

        <div style={{ display: 'grid', gap: '1rem' }}>
          {notices.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No notices posted yet.</div>}
          {notices.map(n => (
            <div key={n.id} className="card" onClick={() => setSelectedNotice(n)} style={{ cursor: 'pointer' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.4rem', alignItems: 'center' }}>
                    <span className={`badge badge-${typeColor[n.notice_type] || 'info'}`}>{n.notice_type}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg)', borderRadius: 99, padding: '0.15rem 0.5rem', border: '1px solid var(--border)' }}>Target: {n.target}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 600, marginBottom: 4 }}>{n.title}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.6 }}>{n.content}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '0.4rem' }}>
                    {new Date(n.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); deleteNotice(n.id); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', marginLeft: '1rem', flexShrink: 0 }}>
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Post New Notice</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX size={20} /></button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Title *</label><input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Notice title" /></div>
              <div className="form-group"><label>Content *</label><textarea className="form-control" rows={4} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} placeholder="Notice details..." /></div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Type</label>
                  <select className="form-control" value={form.notice_type} onChange={e => setForm({ ...form, notice_type: e.target.value })}>
                    {['general', 'emergency', 'fee', 'mess', 'leave'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Target</label>
                  <select className="form-control" value={form.target} onChange={e => setForm({ ...form, target: e.target.value })}>
                    {['all', 'block_a', 'block_b', 'year1', 'year2', 'year3'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Post</button>
            </div>
          </div>
        </div>
      )}

      {selectedNotice && (
        <div className="modal-overlay" onClick={() => setSelectedNotice(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1rem' }}>Notice Details</h3>
              <button onClick={() => setSelectedNotice(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '1.2rem' }}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className={`badge badge-${typeColor[selectedNotice.notice_type] || 'info'}`}>{selectedNotice.notice_type}</span>
                <span style={{ background: '#e8e0d0', borderRadius: 99, padding: '0.15rem 0.6rem', fontSize: '0.7rem', fontWeight: 700, color: '#5a4020', textTransform: 'capitalize' }}>Target: {selectedNotice.target}</span>
              </div>
              <div style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>{selectedNotice.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border)' }}>
                Posted on: {new Date(selectedNotice.created_at).toLocaleString('en-IN')}
              </div>
              <div style={{ fontSize: '0.9rem', color: 'var(--text)', whiteSpace: 'pre-wrap', lineHeight: 1.6, marginBottom: '1.5rem' }}>{selectedNotice.content}</div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
                <button 
                  onClick={(e) => { e.stopPropagation(); deleteNotice(selectedNotice.id); setSelectedNotice(null); }} 
                  className="btn btn-danger" 
                  style={{ fontSize: '0.75rem', padding: '0.4rem 1rem' }}
                >
                  <FiTrash2 size={14} /> Delete Notice
                </button>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedNotice(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {confirmModal.show && (
        <div className="modal-overlay" onClick={() => setConfirmModal({ show: false, id: null })}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ background: 'var(--danger)' }}>
              <h3>Confirm Deletion</h3>
              <button onClick={() => setConfirmModal({ show: false, id: null })} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(176,48,48,0.1)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <FiTrash2 size={30} />
              </div>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Delete this notice?</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Are you sure you want to delete this notice? This action cannot be undone.
              </p>
            </div>
            <div className="modal-footer" style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-outline" onClick={() => setConfirmModal({ show: false, id: null })}>Cancel</button>
              <button className="btn btn-danger" onClick={executeDelete}>Yes, Delete Notice</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
