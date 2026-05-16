import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiCheckCircle, FiXCircle } from 'react-icons/fi';

export default function SupervisorNoDue() {
  const [certs, setCerts] = useState([]);
  const [students, setStudents] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    student: '', hostel_fee_cleared: false, mess_fee_cleared: false,
    damages_cleared: false, fine_cleared: false,
    hostel_fee_amount: 0, mess_fee_amount: 0, damages_amount: 0, fine_amount: 0,
    verified_by: 'Supervisor', notes: ''
  });

  useEffect(() => {
    Promise.all([api.get('/nodue/'), api.get('/students/')])
      .then(([c, s]) => {
        setCerts(c.data.results || c.data);
        setStudents(s.data.results || s.data);
        setLoading(false);
      }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    if (!form.student) { toast.error('Select a student'); return; }
    try {
      const res = await api.post('/nodue/', form);
      setCerts([res.data, ...certs]);
      setShowModal(false);
      toast.success(`No-Due certificate generated! #${res.data.certificate_number}`);
    } catch { toast.error('Failed to generate'); }
  };

  const CheckIcon = ({ val }) => val
    ? <FiCheckCircle color="var(--success)" size={18} />
    : <FiXCircle color="var(--danger)" size={18} />;

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>No-Due Certificates</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Generate Certificate</button>
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Cert. No.</th><th>Student</th><th>Hostel Fee</th><th>Mess Fee</th>
                  <th>Damages</th><th>Fines</th><th>Status</th><th>Date</th>
                </tr>
              </thead>
              <tbody>
                {certs.length === 0 ? (
                  <tr><td colSpan={8} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No certificates yet</td></tr>
                ) : certs.map(c => (
                  <tr key={c.id}>
                    <td style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700 }}>{c.certificate_number}</td>
                    <td>{c.student_name}</td>
                    <td style={{ textAlign: 'center' }}><CheckIcon val={c.hostel_fee_cleared} /></td>
                    <td style={{ textAlign: 'center' }}><CheckIcon val={c.mess_fee_cleared} /></td>
                    <td style={{ textAlign: 'center' }}><CheckIcon val={c.damages_cleared} /></td>
                    <td style={{ textAlign: 'center' }}><CheckIcon val={c.fine_cleared} /></td>
                    <td>
                      <span className={`badge badge-${c.overall_status === 'cleared' ? 'success' : c.overall_status === 'has_dues' ? 'danger' : 'warning'}`}>
                        {c.overall_status.replace('_', ' ')}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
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
              <h3>Generate No-Due Certificate</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div className="form-group"><label>Student *</label>
                <select className="form-control" value={form.student} onChange={e => setForm({ ...form, student: e.target.value })}>
                  <option value="">Select student</option>
                  {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.hostel_id})</option>)}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1.5rem' }}>
                {[
                  ['hostel_fee', 'Hostel Fee'], ['mess_fee', 'Mess Fee'],
                  ['damages', 'Damages'], ['fine', 'Fines']
                ].map(([key, label]) => (
                  <div key={key} className="card" style={{ padding: '1rem', marginBottom: '0.75rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.875rem' }}>{label}</span>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={form[`${key}_cleared`]}
                          onChange={e => setForm({ ...form, [`${key}_cleared`]: e.target.checked })} />
                        <span style={{ fontSize: '0.8rem', color: 'var(--success)', fontWeight: 700 }}>Cleared</span>
                      </label>
                    </div>
                    <input type="number" className="form-control" placeholder="Pending amount (₹)"
                      value={form[`${key}_amount`]}
                      onChange={e => setForm({ ...form, [`${key}_amount`]: e.target.value })} />
                  </div>
                ))}
              </div>

              <div className="form-group"><label>Notes</label>
                <textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Any additional notes..." />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Generate Certificate</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
