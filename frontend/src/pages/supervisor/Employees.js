import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiRefreshCw, FiUserMinus, FiEdit2 } from 'react-icons/fi';

const ROLES = ['cooking','mess_worker','housekeeping','bathroom','security','maintenance','admin'];
const ROLE_LABELS = { cooking:'Cooking Staff', mess_worker:'Mess Worker', housekeeping:'Housekeeping', bathroom:'Bathroom Cleaning', security:'Security', maintenance:'Maintenance', admin:'Admin' };
const SHIFTS = ['morning','afternoon','night','full'];
const SHIFT_LABELS = { morning:'Morning (6AM–2PM)', afternoon:'Afternoon (2PM–10PM)', night:'Night (10PM–6AM)', full:'Full Day' };
const ROLE_COLOR = { cooking:'success', mess_worker:'info', housekeeping:'warning', bathroom:'pending', security:'danger', maintenance:'info', admin:'success' };

const emptyForm = { name:'', phone:'', email:'', role:'cooking', shift:'morning', salary:'', address:'', aadhar_number:'' };

export default function SupervisorEmployees() {
  const [employees, setEmployees] = useState([]);
  const [deleted, setDeleted] = useState([]);
  const [showTab, setShowTab] = useState('active');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState({ show: false, id: null, name: '' });

  useEffect(() => {
    Promise.all([api.get('/employees/'), api.get('/employees/?include_deleted=1')])
      .then(([a, all]) => {
        setEmployees(a.data.results || a.data);
        const allArr = all.data.results || all.data;
        setDeleted(allArr.filter(e => e.is_deleted));
        setLoading(false);
      }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleAdd = async () => {
    if (!form.name || !form.phone || !form.role) { toast.error('Name, phone and role are required'); return; }
    try {
      const res = await api.post('/employees/', form);
      setEmployees(prev => [res.data, ...prev]);
      setShowModal(false); setForm(emptyForm);
      toast.success(`Employee added! ID: ${res.data.emp_id}`);
    } catch { toast.error('Failed to add'); }
  };

  const softDelete = async (id, name) => {
    setConfirmModal({ show: true, id, name });
  };

  const executeDelete = async () => {
    const { id, name } = confirmModal;
    setConfirmModal({ show: false, id: null, name: '' });
    try {
      await api.delete(`/employees/${id}/delete/`);
      const emp = employees.find(e => e.id === id);
      setEmployees(prev => prev.filter(e => e.id !== id));
      if (emp) setDeleted(prev => [...prev, { ...emp, is_deleted: true }]);
      toast.success(`${name} deactivated (soft deleted).`);
    } catch { toast.error('Failed to deactivate'); }
  };

  const revive = async (id, name) => {
    try {
      await api.post(`/employees/${id}/revive/`);
      const emp = deleted.find(e => e.id === id);
      setDeleted(prev => prev.filter(e => e.id !== id));
      if (emp) setEmployees(prev => [...prev, { ...emp, is_deleted: false, status: 'active' }]);
      toast.success(`${name} revived successfully!`);
    } catch { toast.error('Revival failed'); }
  };

  const display = showTab === 'active' ? employees : deleted;

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Employee Management</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{employees.length} active · {deleted.length} deactivated</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Add Employee</button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '0.75rem', marginBottom: '1.25rem' }}>
          {ROLES.map(r => {
            const count = employees.filter(e => e.role === r).length;
            return (
              <div key={r} className="stat-card" style={{ padding: '0.75rem 1rem' }}>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>{ROLE_LABELS[r].toUpperCase()}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: 'var(--primary)' }}>{count}</div>
              </div>
            );
          })}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {[['active', `Active (${employees.length})`], ['deleted', `Deactivated (${deleted.length})`]].map(([k, l]) => (
            <button key={k} onClick={() => setShowTab(k)} style={{
              padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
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
              <thead><tr><th>Emp ID</th><th>Name</th><th>Role</th><th>Shift</th><th>Phone</th><th>Salary</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {display.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No employees found</td></tr>
                ) : display.map(e => (
                  <tr key={e.id} style={{ opacity: e.is_deleted ? 0.55 : 1 }}>
                    <td style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700 }}>{e.emp_id}</td>
                    <td style={{ fontWeight: 700 }}>{e.name}</td>
                    <td><span className={`badge badge-${ROLE_COLOR[e.role] || 'info'}`}>{ROLE_LABELS[e.role]}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{SHIFT_LABELS[e.shift]}</td>
                    <td>{e.phone}</td>
                    <td>₹{parseFloat(e.salary || 0).toLocaleString()}</td>
                    <td><span className={`badge badge-${e.status === 'active' ? 'success' : 'danger'}`}>{e.status}</span></td>
                    <td>
                      {!e.is_deleted ? (
                        <button className="btn btn-danger" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }} onClick={() => softDelete(e.id, e.name)}>
                          <FiUserMinus size={11} /> Deactivate
                        </button>
                      ) : (
                        <button className="btn btn-primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }} onClick={() => revive(e.id, e.name)}>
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

      {showModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 650 }}>
            <div className="modal-header">
              <h3>Add New Employee</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Full Name *</label><input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></div>
                <div className="form-group"><label>Phone *</label><input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></div>
                <div className="form-group"><label>Email</label><input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div className="form-group"><label>Aadhar Number</label><input className="form-control" value={form.aadhar_number} onChange={e => setForm({ ...form, aadhar_number: e.target.value })} /></div>
                <div className="form-group"><label>Role *</label>
                  <select className="form-control" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                    {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Shift</label>
                  <select className="form-control" value={form.shift} onChange={e => setForm({ ...form, shift: e.target.value })}>
                    {SHIFTS.map(s => <option key={s} value={s}>{SHIFT_LABELS[s]}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Monthly Salary (₹)</label><input type="number" className="form-control" value={form.salary} onChange={e => setForm({ ...form, salary: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Address</label><textarea className="form-control" rows={2} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd}>Add Employee</button>
            </div>
          </div>
        </div>
      )}

      {confirmModal.show && (
        <div className="modal-overlay" onClick={() => setConfirmModal({ show: false, id: null, name: '' })}>
          <div className="modal" style={{ maxWidth: '400px' }} onClick={e => e.stopPropagation()}>
            <div className="modal-header" style={{ background: 'var(--danger)' }}>
              <h3>Confirm Deactivation</h3>
              <button onClick={() => setConfirmModal({ show: false, id: null, name: '' })} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
              <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(176,48,48,0.1)', color: 'var(--danger)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                <FiUserMinus size={30} />
              </div>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)', marginBottom: '0.5rem' }}>Deactivate {confirmModal.name}?</p>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Are you sure you want to deactivate this employee? They will no longer be listed as active, but can be revived later.
              </p>
            </div>
            <div className="modal-footer" style={{ background: 'var(--bg)', borderTop: '1px solid var(--border)' }}>
              <button className="btn btn-outline" onClick={() => setConfirmModal({ show: false, id: null, name: '' })}>Cancel</button>
              <button className="btn btn-danger" onClick={executeDelete}>Yes, Deactivate</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
