import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const ROLE_LABELS = { cooking:'Cooking Staff', mess_worker:'Mess Worker', housekeeping:'Housekeeping', bathroom:'Bathroom Cleaning', security:'Security', maintenance:'Maintenance', admin:'Admin' };
const ROLE_COLOR  = { cooking:'success', mess_worker:'info', housekeeping:'warning', bathroom:'pending', security:'danger', maintenance:'info', admin:'success' };

export default function WardenEmployees() {
  const [employees, setEmployees] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const m = new Date().getMonth() + 1;
    const y = new Date().getFullYear();
    Promise.all([
      api.get('/employees/'),
      api.get(`/employees/attendance/summary/?month=${m}&year=${y}`),
    ]).then(([e, s]) => {
      setEmployees(e.data.results || e.data);
      setSummary(s.data.results || s.data);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const byRole = Object.keys(ROLE_LABELS).map(r => ({
    role: ROLE_LABELS[r],
    count: employees.filter(e => e.role === r).length,
  })).filter(r => r.count > 0);

  const totalSalary = employees.reduce((s, e) => s + parseFloat(e.salary || 0), 0);

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Employee Overview
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Employees', value: employees.length, color: 'var(--primary)' },
            { label: 'Active', value: employees.filter(e => e.status === 'active').length, color: 'var(--success)' },
            { label: 'Monthly Salary Cost', value: `₹${totalSalary.toLocaleString()}`, color: 'var(--accent)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="card">
            <div className="section-title">Staff by Role</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={byRole}>
                <XAxis dataKey="role" tick={{ fontSize: 10 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div className="section-title">This Month — Attendance Summary</div>
            {summary.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No attendance records yet.</div>
            ) : (
              <div className="table-wrapper" style={{ maxHeight: 200, overflowY: 'auto' }}>
                <table>
                  <thead><tr><th>Employee</th><th>Present</th><th>Absent</th></tr></thead>
                  <tbody>
                    {summary.map(s => (
                      <tr key={s.employee_id}>
                        <td style={{ fontSize: '0.8rem' }}>{s.name}</td>
                        <td><span className="badge badge-success">{s.present}</span></td>
                        <td><span className="badge badge-danger">{s.absent}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Emp ID</th><th>Name</th><th>Role</th><th>Shift</th><th>Phone</th><th>Salary</th><th>Status</th></tr></thead>
              <tbody>
                {employees.map(e => (
                  <tr key={e.id}>
                    <td style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontWeight: 700 }}>{e.emp_id}</td>
                    <td style={{ fontWeight: 700 }}>{e.name}</td>
                    <td><span className={`badge badge-${ROLE_COLOR[e.role] || 'info'}`}>{ROLE_LABELS[e.role] || e.role}</span></td>
                    <td style={{ fontSize: '0.8rem' }}>{e.shift_display || e.shift}</td>
                    <td>{e.phone}</td>
                    <td>₹{parseFloat(e.salary || 0).toLocaleString()}</td>
                    <td><span className={`badge badge-${e.status === 'active' ? 'success' : 'danger'}`}>{e.status}</span></td>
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
