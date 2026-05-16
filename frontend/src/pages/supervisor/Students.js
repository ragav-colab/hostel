import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiSearch, FiX } from 'react-icons/fi';

const emptyForm = {
  name: '', email: '', phone: '', gender: 'M',
  department: '', year: 1, roll_number: '',
  address: '', parent_name: '', parent_phone: '', parent_relation: 'Father'
};

export default function SupervisorStudents() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get('/students/').then(r => { setStudents(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const filtered = students.filter(s =>
    !search || s.name?.toLowerCase().includes(search.toLowerCase()) ||
    s.hostel_id?.includes(search) || s.roll_number?.includes(search)
  );

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.roll_number) {
      toast.error('Name, email and roll number are required'); return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/students/', form);
      setStudents([res.data, ...students]);
      setShowModal(false); setForm(emptyForm);
      toast.success(`Student added! Hostel ID: ${res.data.hostel_id}`);
    } catch (e) {
      toast.error(e.response?.data?.email?.[0] || e.response?.data?.roll_number?.[0] || 'Failed to add student');
    } finally { setSubmitting(false); }
  };

  const f = (field, label, type = 'text', opts) => (
    <div className="form-group">
      <label>{label}</label>
      {opts ? (
        <select className="form-control" value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}>
          {opts.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
        </select>
      ) : (
        <input type={type} className="form-control" value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })} />
      )}
    </div>
  );

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Students</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{students.length} registered</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Add Student</button>
        </div>

        <div className="card" style={{ marginBottom: '1rem' }}>
          <div style={{ position: 'relative' }}>
            <FiSearch style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="form-control" style={{ paddingLeft: 38 }} placeholder="Search name, hostel ID, roll number..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Hostel ID</th><th>Name</th><th>Dept</th><th>Year</th><th>Roll No.</th><th>Phone</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.length === 0 ? <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No students found</td></tr>
                  : filtered.map(s => (
                    <tr key={s.id}>
                      <td style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)' }}>{s.hostel_id}</td>
                      <td>{s.name}</td>
                      <td>{s.department}</td>
                      <td>Year {s.year}</td>
                      <td>{s.roll_number}</td>
                      <td>{s.phone}</td>
                      <td><span className={`badge badge-${s.status === 'active' ? 'success' : 'danger'}`}>{s.status}</span></td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 700 }}>
            <div className="modal-header">
              <h3>Add New Student</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX size={20} /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                {f('name', 'Full Name *')}
                {f('email', 'Email *', 'email')}
                {f('phone', 'Phone')}
                {f('roll_number', 'Roll Number *')}
                {f('department', 'Department')}
                {f('year', 'Year', 'number', [1,2,3,4,5].map(v => ({ v, l: `Year ${v}` })))}
                {f('gender', 'Gender', 'text', [{ v: 'M', l: 'Male' }, { v: 'F', l: 'Female' }, { v: 'O', l: 'Other' }])}
                {f('parent_name', 'Parent Name')}
                {f('parent_phone', 'Parent Phone')}
                {f('parent_relation', 'Relation', 'text', ['Father','Mother','Guardian'].map(v => ({ v, l: v })))}
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea className="form-control" rows={2} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit} disabled={submitting}>{submitting ? 'Saving…' : 'Add Student'}</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
