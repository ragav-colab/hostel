import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiCheck, FiX, FiSave } from 'react-icons/fi';

const STATUS_OPTS = ['present','absent','half_day','on_leave'];
const STATUS_COLOR = { present:'success', absent:'danger', half_day:'warning', on_leave:'pending' };

export default function SupervisorAttendance() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState({});  // { emp_id: status }
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [tab, setTab] = useState('employee');
  const [studentAttendance, setStudentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/employees/'), api.get(`/attendance/students/?date=${date}`)])
      .then(([e, sa]) => {
        const emps = e.data.results || e.data;
        setEmployees(emps);
        const init = {};
        emps.forEach(emp => { init[emp.id] = 'present'; });
        setAttendance(init);
        setStudentAttendance(sa.data.results || sa.data);
        setLoading(false);
      }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, [date]);

  const saveEmployeeAttendance = async () => {
    setSaving(true);
    try {
      const records = employees.map(emp => ({
        employee: emp.id, date,
        status: attendance[emp.id] || 'present',
      }));
      await api.post('/employees/attendance/bulk/', { records });
      toast.success(`Attendance saved for ${records.length} employees!`);
    } catch { toast.error('Failed to save'); }
    finally { setSaving(false); }
  };

  const markAllPresent = () => {
    const updated = {};
    employees.forEach(e => { updated[e.id] = 'present'; });
    setAttendance(updated);
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Attendance Management
        </h1>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {[['employee','Employee Attendance'], ['student','Student Attendance']].map(([k,l]) => (
            <button key={k} onClick={() => setTab(k)} style={{
              padding: '0.4rem 1.1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 700,
              background: tab === k ? 'var(--primary)' : 'var(--bg-card)',
              color: tab === k ? '#fff' : 'var(--text-muted)',
              border: tab === k ? 'none' : '1px solid var(--border)',
            }}>{l}</button>
          ))}
        </div>

        {/* Date picker + controls */}
        <div className="card" style={{ marginBottom: '1.25rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div className="form-group" style={{ margin: 0 }}>
            <label style={{ marginBottom: 4 }}>Date</label>
            <input type="date" className="form-control" value={date} onChange={e => setDate(e.target.value)} style={{ width: 180 }} />
          </div>
          {tab === 'employee' && (
            <>
              <button className="btn btn-outline" style={{ marginTop: '1.2rem' }} onClick={markAllPresent}>
                <FiCheck size={14} /> Mark All Present
              </button>
              <button className="btn btn-primary" style={{ marginTop: '1.2rem' }} onClick={saveEmployeeAttendance} disabled={saving}>
                <FiSave size={14} /> {saving ? 'Saving…' : 'Save Attendance'}
              </button>
            </>
          )}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <>
            {tab === 'employee' && (
              <>
                {/* Summary */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
                  {STATUS_OPTS.map(s => {
                    const count = Object.values(attendance).filter(v => v === s).length;
                    return (
                      <div key={s} className="stat-card" style={{ padding: '0.75rem 1rem' }}>
                        <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.replace('_',' ').toUpperCase()}</div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: `var(--${STATUS_COLOR[s] === 'pending' ? 'accent' : STATUS_COLOR[s]})` }}>{count}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead><tr><th>Emp ID</th><th>Name</th><th>Role</th><th>Shift</th><th>Attendance</th></tr></thead>
                    <tbody>
                      {employees.map(emp => (
                        <tr key={emp.id}>
                          <td style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700 }}>{emp.emp_id}</td>
                          <td style={{ fontWeight: 700 }}>{emp.name}</td>
                          <td style={{ fontSize: '0.8rem' }}>{emp.role_display || emp.role}</td>
                          <td style={{ fontSize: '0.8rem' }}>{emp.shift_display || emp.shift}</td>
                          <td>
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              {STATUS_OPTS.map(s => (
                                <button key={s} onClick={() => setAttendance(prev => ({ ...prev, [emp.id]: s }))}
                                  style={{
                                    padding: '0.22rem 0.6rem', borderRadius: 99, border: 'none', cursor: 'pointer',
                                    fontSize: '0.7rem', fontWeight: 700, fontFamily: 'var(--font-body)',
                                    background: attendance[emp.id] === s
                                      ? (s === 'present' ? '#d4edda' : s === 'absent' ? '#f8d7da' : s === 'half_day' ? '#fff3cd' : '#e2d5b0')
                                      : 'var(--bg)',
                                    color: attendance[emp.id] === s
                                      ? (s === 'present' ? 'var(--success)' : s === 'absent' ? 'var(--danger)' : s === 'half_day' ? 'var(--warning)' : '#7a5f1a')
                                      : 'var(--text-muted)',
                                    border: `1px solid ${attendance[emp.id] === s ? 'transparent' : 'var(--border)'}`,
                                    transition: 'all 0.15s',
                                  }}
                                >{s.replace('_',' ')}</button>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {tab === 'student' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Hostel ID</th><th>Student</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Late</th><th>QR Marked</th></tr></thead>
                  <tbody>
                    {studentAttendance.length === 0 ? (
                      <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No attendance records for {date}</td></tr>
                    ) : studentAttendance.map(a => (
                      <tr key={a.id}>
                        <td style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700 }}>{a.student_hostel_id}</td>
                        <td>{a.student_name}</td>
                        <td><span className={`badge badge-${STATUS_COLOR[a.status]}`}>{a.status}</span></td>
                        <td style={{ fontSize: '0.8rem' }}>{a.check_in || '—'}</td>
                        <td style={{ fontSize: '0.8rem' }}>{a.check_out || '—'}</td>
                        <td>{a.is_late ? <span className="badge badge-warning">Late {a.late_minutes}m</span> : '—'}</td>
                        <td>{a.qr_marked ? <span className="badge badge-success">QR</span> : <span className="badge badge-pending">Manual</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </Layout>
  );
}
