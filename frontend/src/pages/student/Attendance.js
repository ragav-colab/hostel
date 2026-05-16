import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_COLOR = { present:'success', absent:'danger', late:'warning', on_leave:'pending' };
const WARDEN_COLOR = { available:'success', out:'danger', busy:'warning', on_leave:'pending' };
const WARDEN_ICON  = { available:'🟢', out:'🔴', busy:'🟡', on_leave:'⚪' };

export default function StudentAttendance() {
  const [records, setRecords] = useState([]);
  const [wardenStatus, setWardenStatus] = useState(null);
  const [summary, setSummary] = useState({ present: 0, absent: 0, late: 0, on_leave: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const m = new Date().getMonth() + 1;
    const y = new Date().getFullYear();
    Promise.allSettled([
      api.get('/attendance/students/?student=1'),  // my records
      api.get('/attendance/warden-status/'),
    ]).then(([att, ws]) => {
      const recs = att.status === 'fulfilled' ? (att.value.data.results || att.value.data) : [];
      setRecords(recs.slice(0, 30));
      const s = { present: 0, absent: 0, late: 0, on_leave: 0 };
      recs.forEach(r => { s[r.status] = (s[r.status] || 0) + 1; });
      setSummary(s);
      if (ws.status === 'fulfilled') {
        const arr = ws.value.data.results || ws.value.data;
        setWardenStatus(arr[0] || null);
      }
      setLoading(false);
    });
  }, []);

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          My Attendance
        </h1>

        {/* Warden Status */}
        {wardenStatus && (
          <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: `4px solid var(--${WARDEN_COLOR[wardenStatus.status]})` }}>
            <div style={{ fontSize: '2rem' }}>{WARDEN_ICON[wardenStatus.status]}</div>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '0.95rem' }}>Warden Status</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text)' }}>
                {wardenStatus.warden_name} is currently <strong>{wardenStatus.status_display || wardenStatus.status}</strong>
              </div>
              {wardenStatus.message && (
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 2, fontStyle: 'italic' }}>
                  "{wardenStatus.message}"
                </div>
              )}
              <div style={{ fontSize: '0.72rem', color: 'var(--text-light)', marginTop: 2 }}>
                Updated: {new Date(wardenStatus.updated_at).toLocaleString('en-IN')}
              </div>
            </div>
            <span className={`badge badge-${WARDEN_COLOR[wardenStatus.status]}`} style={{ marginLeft: 'auto' }}>
              {wardenStatus.status}
            </span>
          </div>
        )}

        {/* Summary */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Present', value: summary.present, color: 'var(--success)' },
            { label: 'Absent',  value: summary.absent,  color: 'var(--danger)'  },
            { label: 'Late',    value: summary.late,     color: 'var(--warning)' },
            { label: 'On Leave',value: summary.on_leave, color: 'var(--accent)'  },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Percentage */}
        {records.length > 0 && (
          <div className="card" style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: 700, color: 'var(--primary)' }}>Attendance Percentage</span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--success)', fontWeight: 700 }}>
                {Math.round((summary.present / records.length) * 100)}%
              </span>
            </div>
            <div style={{ background: 'var(--border)', borderRadius: 99, height: 10, overflow: 'hidden' }}>
              <div style={{
                width: `${Math.round((summary.present / records.length) * 100)}%`,
                height: '100%', background: 'var(--success)', borderRadius: 99, transition: 'width 0.6s ease',
              }} />
            </div>
          </div>
        )}

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Date</th><th>Status</th><th>Check In</th><th>Check Out</th><th>Late</th><th>QR</th></tr></thead>
              <tbody>
                {records.length === 0 ? (
                  <tr><td colSpan={6} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No attendance records found.</td></tr>
                ) : records.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 700 }}>{r.date}</td>
                    <td><span className={`badge badge-${STATUS_COLOR[r.status]}`}>{r.status}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{r.check_in || '—'}</td>
                    <td style={{ fontSize: '0.8rem' }}>{r.check_out || '—'}</td>
                    <td>{r.is_late ? <span className="badge badge-warning">+{r.late_minutes}m</span> : '—'}</td>
                    <td>{r.qr_marked ? <span className="badge badge-success">QR</span> : <span className="badge badge-pending">Manual</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
