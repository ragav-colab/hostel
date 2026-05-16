import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiUserMinus, FiRefreshCw, FiEdit2 } from 'react-icons/fi';

const ROLES = [{ v: 'member', l: 'Member' }, { v: 'secretary', l: 'Secretary' }, { v: 'head', l: 'Head of Committee' }];
const ROLE_COLOR = { head: 'danger', secretary: 'info', member: 'success' };

export default function SupervisorMessCommittee() {
  const [members, setMembers] = useState([]);
  const [removed, setRemoved] = useState([]);
  const [students, setStudents] = useState([]);
  const [committees, setCommittees] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showTab, setShowTab] = useState('active');  // active | removed
  const [form, setForm] = useState({ committee: '', student: '', role: 'member' });
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState({ show: false, id: null, name: '' });
  const [roleConfirm, setRoleConfirm] = useState({ show: false, id: null, name: '', role: '' });

  useEffect(() => {
    Promise.all([
      api.get('/mess-committee/members/'),
      api.get('/mess-committee/members/?include_removed=1'),
      api.get('/students/'),
      api.get('/mess-committee/'),
    ]).then(([a, all, s, c]) => {
      setMembers((a.data.results || a.data));
      const allArr = all.data.results || all.data;
      setRemoved(allArr.filter(m => m.is_deleted));
      setStudents(s.data.results || s.data);
      setCommittees(c.data.results || c.data);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleAdd = async () => {
    if (!form.committee || !form.student) { toast.error('Select committee and student'); return; }
    try {
      const res = await api.post('/mess-committee/members/', form);
      setMembers(prev => [...prev, res.data]);
      setShowAddModal(false);
      setForm({ committee: '', student: '', role: 'member' });
      toast.success('Member added! Permissions granted.');
    } catch { toast.error('Failed to add member'); }
  };

  const handleRemove = async (id, name) => {
    setConfirmModal({ show: true, id, name });
  };

  const executeRemove = async () => {
    const { id, name } = confirmModal;
    setConfirmModal({ show: false, id: null, name: '' });
    try {
      await api.post(`/mess-committee/members/${id}/remove/`, { reason: 'Removed by supervisor' });
      const m = members.find(x => x.id === id);
      setMembers(prev => prev.filter(x => x.id !== id));
      if (m) setRemoved(prev => [...prev, { ...m, is_deleted: true }]);
      toast.success(`${name} removed. Permissions revoked.`);
    } catch { toast.error('Remove failed'); }
  };

  const handleRevive = async (id, name) => {
    try {
      await api.post(`/mess-committee/members/${id}/revive/`);
      const m = removed.find(x => x.id === id);
      setRemoved(prev => prev.filter(x => x.id !== id));
      if (m) setMembers(prev => [...prev, { ...m, is_deleted: false }]);
      toast.success(`${name} re-added! Permissions restored.`);
    } catch { toast.error('Revival failed'); }
  };

  const changeRole = async (id, role, name) => {
    setRoleConfirm({ show: true, id, name, role });
  };

  const executeRoleChange = async () => {
    const { id, name, role } = roleConfirm;
    setRoleConfirm({ show: false, id: null, name: '', role: '' });
    try {
      await api.post(`/mess-committee/members/${id}/change-role/`, { role });
      setMembers(prev => prev.map(m => m.id === id ? { ...m, role } : m));
      toast.success(`${name}'s role updated to ${role}`);
    } catch { toast.error('Role change failed'); }
  };

  const display = showTab === 'active' ? members : removed;

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Mess Committee</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{members.length} active members · {removed.length} removed</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}><FiPlus /> Add Member</button>
        </div>

        {/* Info box */}
        <div style={{ background: 'rgba(26,58,92,0.06)', border: '1px solid rgba(26,58,92,0.15)', borderRadius: 'var(--radius)', padding: '0.85rem 1rem', marginBottom: '1.25rem', fontSize: '0.82rem', color: 'var(--primary)' }}>
          🔐 <strong>Dynamic RBAC:</strong> Adding a student → mess committee permissions granted automatically. Removing → permissions instantly revoked. Revival (Re-add) → permissions restored (overwrite).
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {[['active', `Active (${members.length})`], ['removed', `Removed (${removed.length})`]].map(([k, l]) => (
            <button key={k} onClick={() => setShowTab(k)} style={{
              padding: '0.4rem 1.1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 700,
              background: showTab === k ? 'var(--primary)' : 'var(--bg-card)',
              color: showTab === k ? '#fff' : 'var(--text-muted)',
              border: showTab === k ? 'none' : '1px solid var(--border)',
            }}>{l}</button>
          ))}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Student</th><th>Hostel ID</th><th>Dept / Year</th><th>Role</th><th>Joined</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {display.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    {showTab === 'active' ? 'No active members' : 'No removed members'}
                  </td></tr>
                ) : display.map(m => (
                  <tr key={m.id} style={{ opacity: m.is_deleted ? 0.6 : 1 }}>
                    <td style={{ fontWeight: 700 }}>{m.student_name}</td>
                    <td style={{ color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>{m.student_hostel_id}</td>
                    <td style={{ fontSize: '0.8rem' }}>{m.student_department} · Yr {m.student_year}</td>
                    <td>
                      <span className={`badge badge-${ROLE_COLOR[m.role] || 'info'}`}>{m.role_display || m.role}</span>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{m.joined_at ? new Date(m.joined_at).toLocaleDateString('en-IN') : '—'}</td>
                    <td>
                      {!m.is_deleted ? (
                        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                          <select style={{ fontSize: '0.72rem', padding: '0.2rem 0.4rem', borderRadius: 4, border: '1px solid var(--border)', fontFamily: 'var(--font-body)' }}
                            value={m.role} onChange={e => changeRole(m.id, e.target.value, m.student_name)}>
                            {ROLES.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
                          </select>
                          <button className="btn btn-danger" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }} onClick={() => handleRemove(m.id, m.student_name)}>
                            <FiUserMinus size={11} /> Remove
                          </button>
                        </div>
                      ) : (
                        <button className="btn btn-primary" style={{ padding: '0.25rem 0.7rem', fontSize: '0.72rem' }} onClick={() => handleRevive(m.id, m.student_name)}>
                          <FiRefreshCw size={11} /> Revive
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Mess Committee Member</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Committee *</label>
                <select className="form-control" value={form.committee} onChange={e => setForm({ ...form, committee: e.target.value })}>
                  <option value="">Select committee</option>
                  {committees.map(c => <option key={c.id} value={c.id}>{c.name} — {c.academic_year}</option>)}
                </select>
              </div>
              {committees.length === 0 && (
                <div style={{ fontSize: '0.8rem', color: 'var(--warning)', marginBottom: '0.75rem' }}>
                  ⚠ No committees found. Create one via API: POST /api/mess-committee/ first.
                </div>
              )}
              <div className="form-group"><label>Student *</label>
                <select className="form-control" value={form.student} onChange={e => setForm({ ...form, student: e.target.value })}>
                  <option value="">Select student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.hostel_id}) — Yr {s.year}</option>)}
                </select>
              </div>
              <div className="form-group"><label>Role</label>
                <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                  {ROLES.map(r => <option key={r.v} value={r.v}>{r.l}</option>)}
                </select>
              </div>
              <div style={{ background: 'rgba(45,122,79,0.08)', border: '1px solid rgba(45,122,79,0.2)', borderRadius: 'var(--radius)', padding: '0.75rem', fontSize: '0.8rem', color: 'var(--success)' }}>
                ✅ Adding this student will <strong>automatically grant</strong> mess committee permissions (view inventory, give suggestions, monitor mess).
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowAddModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd}>Add Member</button>
            </div>
          </div>
        </div>
      )}

      {confirmModal.show && (
        <div className="modal-overlay" onClick={() => setConfirmModal({ show: false, id: null, name: '' })}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ background: 'var(--danger)' }}>
              <h3>Confirm Removal</h3>
              <button onClick={() => setConfirmModal({ show: false, id: null, name: '' })} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(176,48,48,0.1)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <FiUserMinus size={30} />
              </div>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Remove {confirmModal.name}?</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Are you sure you want to remove this member from the committee? Their special permissions will be revoked immediately.
              </p>
            </div>
            <div className="modal-footer" style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-outline" onClick={() => setConfirmModal({ show: false, id: null, name: '' })}>Cancel</button>
              <button className="btn btn-danger" onClick={executeRemove}>Yes, Remove Member</button>
            </div>
          </div>
        </div>
      )}

      {roleConfirm.show && (
        <div className="modal-overlay" onClick={() => setRoleConfirm({ show: false, id: null, name: '', role: '' })}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ background: 'var(--primary)' }}>
              <h3>Confirm Role Change</h3>
              <button onClick={() => setRoleConfirm({ show: false, id: null, name: '', role: '' })} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(26,58,92,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <FiEdit2 size={30} />
              </div>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Update {roleConfirm.name}'s Role?</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Are you sure you want to change this member's role to <strong>{roleConfirm.role}</strong>?
              </p>
            </div>
            <div className="modal-footer" style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-outline" onClick={() => setRoleConfirm({ show: false, id: null, name: '', role: '' })}>Cancel</button>
              <button className="btn btn-primary" onClick={executeRoleChange}>Yes, Update Role</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
