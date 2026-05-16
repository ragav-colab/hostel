import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiEdit2 } from 'react-icons/fi';

const WARDEN_STATUSES = [
  { v: 'available', l: '🟢 Available in Hostel', color: 'success' },
  { v: 'out',       l: '🔴 Out of Hostel',       color: 'danger' },
  { v: 'busy',      l: '🟡 Busy',                color: 'warning' },
  { v: 'on_leave',  l: '⚪ On Leave',             color: 'pending' },
];

export default function WardenAttendance() {
  const [studentSummary, setStudentSummary] = useState([]);
  const [empSummary, setEmpSummary] = useState([]);
  const [wardenStatus, setWardenStatus] = useState('available');
  const [wardenMessage, setWardenMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const m = new Date().getMonth() + 1;
  const y = new Date().getFullYear();

  useEffect(() => {
    Promise.all([
      api.get(`/attendance/students/summary/?month=${m}&year=${y}`),
      api.get(`/employees/attendance/summary/?month=${m}&year=${y}`),
      api.get('/attendance/warden-status/'),
    ]).then(([ss, es, ws]) => {
      setStudentSummary(ss.data.results || ss.data);
      setEmpSummary(es.data.results || es.data);
      const myStatus = (ws.data.results || ws.data)[0];
      if (myStatus) { setWardenStatus(myStatus.status); setWardenMessage(myStatus.message || ''); }
      setLoading(false);
    }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const updateStatus = async () => {
    setSaving(true);
    try {
      await api.post('/attendance/warden-status/update/', { status: wardenStatus, message: wardenMessage });
      toast.success('Status updated! Students can now see your availability.');
    } catch { toast.error('Update failed'); }
    finally { setSaving(false); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Attendance Overview
        </h1>

        {/* Warden Status Widget */}
        <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--accent)' }}>
          <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700, marginBottom: '1rem', fontSize: '1rem' }}>
            🏠 My Availability Status (Visible to all students)
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            {WARDEN_STATUSES.map(s => (
              <button key={s.v} onClick={() => setWardenStatus(s.v)} style={{
                padding: '0.5rem 1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
                fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 700,
                background: wardenStatus === s.v ? 'var(--primary)' : 'var(--bg)',
                color: wardenStatus === s.v ? '#fff' : 'var(--text)',
                border: wardenStatus === s.v ? 'none' : '1px solid var(--border)',
              }}>{s.l}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <input className="form-control" placeholder='Optional message, e.g. "Back at 5 PM"'
              value={wardenMessage} onChange={e => setWardenMessage(e.target.value)}
              style={{ maxWidth: 340 }} />
            <button className="btn btn-primary" onClick={updateStatus} disabled={saving}>
              {saving ? 'Saving…' : 'Update Status'}
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Student Attendance Summary */}
          <div className="card">
            <div className="section-title">Student Attendance — {m}/{y}</div>
            {loading ? <div className="spinner" /> : studentSummary.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No data for this month.</div>
            ) : (
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ position: 'sticky', top: 0 }}>
                    <tr style={{ background: 'var(--primary)', color: '#fff' }}>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem', textAlign: 'left' }}>Student</th>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem' }}>Present</th>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem' }}>Absent</th>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem' }}>Late</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentSummary.map(s => (
                      <tr key={s.student_id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontSize: '0.8rem', fontWeight: 700 }}>{s.name}</td>
                        <td style={{ padding: '0.5rem 0.6rem', textAlign: 'center' }}><span className="badge badge-success">{s.present || 0}</span></td>
                        <td style={{ padding: '0.5rem 0.6rem', textAlign: 'center' }}><span className="badge badge-danger">{s.absent || 0}</span></td>
                        <td style={{ padding: '0.5rem 0.6rem', textAlign: 'center' }}><span className="badge badge-warning">{s.late || 0}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Employee Attendance Summary */}
          <div className="card">
            <div className="section-title">Employee Attendance — {m}/{y}</div>
            {loading ? <div className="spinner" /> : empSummary.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No data for this month.</div>
            ) : (
              <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead style={{ position: 'sticky', top: 0 }}>
                    <tr style={{ background: 'var(--primary)', color: '#fff' }}>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem', textAlign: 'left' }}>Employee</th>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem' }}>Present</th>
                      <th style={{ padding: '0.6rem', fontSize: '0.75rem' }}>Absent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {empSummary.map(s => (
                      <tr key={s.employee_id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.5rem 0.6rem', fontSize: '0.8rem', fontWeight: 700 }}>{s.name}<div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>{s.emp_id}</div></td>
                        <td style={{ padding: '0.5rem 0.6rem', textAlign: 'center' }}><span className="badge badge-success">{s.present || 0}</span></td>
                        <td style={{ padding: '0.5rem 0.6rem', textAlign: 'center' }}><span className="badge badge-danger">{s.absent || 0}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
