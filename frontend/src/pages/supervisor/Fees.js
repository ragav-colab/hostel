// ─── Supervisor Fees ───────────────────────────────────────
import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function SupervisorFees() {
  const [fees, setFees] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/fees/'), api.get('/fees/summary/')])
      .then(([f, s]) => { setFees(f.data.results || f.data); setSummary(s.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>Fee Management</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Billed', value: `₹${(summary.total_billed || 0).toLocaleString()}`, color: 'var(--primary)' },
            { label: 'Collected', value: `₹${(summary.total_collected || 0).toLocaleString()}`, color: 'var(--success)' },
            { label: 'Pending Count', value: summary.pending_count || 0, color: 'var(--danger)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Student</th><th>Hostel ID</th><th>Year/Sem</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due Date</th><th>Status</th></tr></thead>
              <tbody>
                {fees.map(f => (
                  <tr key={f.id}>
                    <td>{f.student_name}</td>
                    <td style={{ fontWeight: 700 }}>{f.student_hostel_id}</td>
                    <td>{f.academic_year} / Sem {f.semester}</td>
                    <td>₹{parseFloat(f.amount).toLocaleString()}</td>
                    <td>₹{parseFloat(f.amount_paid).toLocaleString()}</td>
                    <td style={{ color: parseFloat(f.balance) > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700 }}>₹{parseFloat(f.balance || 0).toLocaleString()}</td>
                    <td>{f.due_date}</td>
                    <td><span className={`badge badge-${f.status === 'paid' ? 'success' : f.status === 'pending' ? 'warning' : 'info'}`}>{f.status}</span></td>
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
