import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiDownload, FiCreditCard } from 'react-icons/fi';

export default function StudentFees() {
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/fees/my/').then(r => { setFees(r.data.results || r.data); setLoading(false); })
      .catch(() => { toast.error('Failed to load fees'); setLoading(false); });
  }, []);

  const handlePay = (fee) => {
    // Razorpay integration
    const options = {
      key: process.env.REACT_APP_RAZORPAY_KEY || 'rzp_test_XXXXXXXXXXXXXXXX',
      amount: Math.round(parseFloat(fee.balance) * 100),
      currency: 'INR',
      name: 'Elango Hostel — Bharathiar University',
      description: `Hostel Fee ${fee.academic_year} Sem ${fee.semester}`,
      handler: async (response) => {
        try {
          await api.patch(`/fees/${fee.id}/`, {
            razorpay_payment_id: response.razorpay_payment_id,
            amount_paid: fee.net_amount,
            status: 'paid',
          });
          setFees(prev => prev.map(f => f.id === fee.id ? { ...f, status: 'paid', amount_paid: f.net_amount, balance: 0 } : f));
          toast.success('Payment successful! 🎉');
        } catch { toast.error('Payment recorded but update failed. Contact office.'); }
      },
      prefill: { name: '', email: '', contact: '' },
      theme: { color: '#1a3a5c' },
    };
    if (window.Razorpay) {
      new window.Razorpay(options).open();
    } else {
      toast.error('Payment gateway loading... Please try again.');
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      document.body.appendChild(script);
    }
  };

  const totalBilled = fees.reduce((s, f) => s + parseFloat(f.net_amount || 0), 0);
  const totalPaid = fees.reduce((s, f) => s + parseFloat(f.amount_paid || 0), 0);
  const totalBalance = fees.reduce((s, f) => s + parseFloat(f.balance || 0), 0);

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          My Fees & Payments
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Billed', value: `₹${totalBilled.toLocaleString()}`, color: 'var(--primary)' },
            { label: 'Total Paid', value: `₹${totalPaid.toLocaleString()}`, color: 'var(--success)' },
            { label: 'Balance Due', value: `₹${totalBalance.toLocaleString()}`, color: totalBalance > 0 ? 'var(--danger)' : 'var(--success)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div style={{ display: 'grid', gap: '1rem' }}>
            {fees.length === 0 && <div className="card" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No fee records found.</div>}
            {fees.map(f => (
              <div key={f.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1rem', marginBottom: 4 }}>
                      Hostel Fee — {f.academic_year} &nbsp;|&nbsp; Semester {f.semester}
                    </div>
                    <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      <span>Billed: ₹{parseFloat(f.amount).toLocaleString()}</span>
                      {parseFloat(f.discount) > 0 && <span style={{ color: 'var(--success)' }}>Discount: -₹{parseFloat(f.discount).toLocaleString()}</span>}
                      {parseFloat(f.fine) > 0 && <span style={{ color: 'var(--danger)' }}>Fine: +₹{parseFloat(f.fine).toLocaleString()}</span>}
                      <span>Paid: ₹{parseFloat(f.amount_paid).toLocaleString()}</span>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>Due Date: {f.due_date}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: parseFloat(f.balance || 0) > 0 ? 'var(--danger)' : 'var(--success)', fontWeight: 700, marginBottom: '0.5rem' }}>
                      ₹{parseFloat(f.balance || 0).toLocaleString()}
                    </div>
                    <span className={`badge badge-${f.status === 'paid' ? 'success' : f.status === 'partial' ? 'info' : 'warning'}`}>{f.status}</span>
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      {parseFloat(f.balance || 0) > 0 && (
                        <button className="btn btn-primary" style={{ fontSize: '0.8rem', padding: '0.4rem 0.9rem' }} onClick={() => handlePay(f)}>
                          <FiCreditCard size={14} /> Pay ₹{parseFloat(f.balance).toLocaleString()}
                        </button>
                      )}
                      {f.status === 'paid' && (
                        <button className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.4rem 0.9rem' }}>
                          <FiDownload size={14} /> Receipt
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
