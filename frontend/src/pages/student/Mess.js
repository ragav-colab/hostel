import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiStar } from 'react-icons/fi';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MEALS = ['breakfast','lunch','snacks','dinner'];
const MEAL_TIMES = { breakfast: '7:00 AM – 8:30 AM', lunch: '12:00 PM – 1:30 PM', snacks: '4:30 PM – 5:30 PM', dinner: '7:30 PM – 9:00 PM' };

export default function StudentMess() {
  const [menu, setMenu] = useState([]);
  const [bills, setBills] = useState([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackMeal, setFeedbackMeal] = useState('lunch');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const today = DAYS[new Date().getDay() === 0 ? 6 : new Date().getDay() - 1];

  useEffect(() => {
    Promise.allSettled([api.get('/mess/menu/'), api.get('/mess/bills/')]).then(([m, b]) => {
      if (m.status === 'fulfilled') setMenu(m.value.data.results || m.value.data);
      if (b.status === 'fulfilled') setBills(b.value.data.results || b.value.data);
    });
  }, []);

  const getMenuItem = (day, meal) => menu.find(m => m.day === day && m.meal === meal)?.items || '—';

  const submitFeedback = async () => {
    if (!rating) { toast.error('Please select a rating'); return; }
    setSubmittingFeedback(true);
    try {
      const profileRes = await api.get('/students/my-profile/');
      await api.post('/mess/feedback/', {
        student: profileRes.data.id, date: new Date().toISOString().split('T')[0],
        meal: feedbackMeal, rating, comment: feedbackComment,
      });
      toast.success('Feedback submitted! Thank you 🙏');
      setRating(0); setFeedbackComment('');
    } catch { toast.error('Failed to submit feedback'); }
    finally { setSubmittingFeedback(false); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>Mess</h1>

        {/* Today's Menu */}
        <div className="card" style={{ marginBottom: '1.5rem' }}>
          <div className="section-title">Today's Menu — {today}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem' }}>
            {MEALS.map(meal => (
              <div key={meal} style={{ background: 'var(--bg)', borderRadius: 'var(--radius)', padding: '1rem', border: '1px solid var(--border)' }}>
                <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600, textTransform: 'capitalize', marginBottom: 6 }}>{meal}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--accent)', marginBottom: 8 }}>{MEAL_TIMES[meal]}</div>
                <div style={{ fontSize: '0.82rem', color: 'var(--text)', lineHeight: 1.5 }}>{getMenuItem(today, meal)}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Weekly Menu */}
          <div className="card">
            <div className="section-title">Weekly Menu</div>
            <div style={{ overflowX: 'auto' }}>
              <table>
                <thead>
                  <tr>
                    <th style={{ fontSize: '0.75rem' }}>Day</th>
                    {MEALS.map(m => <th key={m} style={{ fontSize: '0.75rem', textTransform: 'capitalize' }}>{m}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {DAYS.map(day => (
                    <tr key={day} style={{ background: day === today ? 'rgba(200,152,42,0.06)' : undefined }}>
                      <td style={{ fontWeight: day === today ? 700 : 400, color: day === today ? 'var(--accent)' : 'var(--text)', fontSize: '0.8rem', whiteSpace: 'nowrap' }}>{day.slice(0,3)}</td>
                      {MEALS.map(meal => <td key={meal} style={{ fontSize: '0.75rem', maxWidth: 80, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{getMenuItem(day, meal)}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Feedback + Bills */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card">
              <div className="section-title">Rate Today's Food</div>
              <div className="form-group"><label>Meal</label>
                <select className="form-control" value={feedbackMeal} onChange={e => setFeedbackMeal(e.target.value)}>
                  {MEALS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '0.75rem' }}>
                {[1,2,3,4,5].map(s => (
                  <FiStar key={s} size={28} fill={(hoverRating || rating) >= s ? 'var(--accent)' : 'none'}
                    color={(hoverRating || rating) >= s ? 'var(--accent)' : 'var(--border)'}
                    style={{ cursor: 'pointer', transition: 'all 0.15s' }}
                    onClick={() => setRating(s)}
                    onMouseEnter={() => setHoverRating(s)}
                    onMouseLeave={() => setHoverRating(0)}
                  />
                ))}
              </div>
              <div className="form-group"><label>Comment (optional)</label>
                <textarea className="form-control" rows={2} value={feedbackComment} onChange={e => setFeedbackComment(e.target.value)} placeholder="Any feedback about the food..." />
              </div>
              <button className="btn btn-primary" onClick={submitFeedback} disabled={submittingFeedback}>{submittingFeedback ? 'Submitting…' : 'Submit Feedback'}</button>
            </div>

            <div className="card">
              <div className="section-title">Mess Bills</div>
              {bills.length === 0 ? <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No bills generated yet.</div>
                : bills.slice(0,3).map(b => (
                  <div key={b.id} style={{ padding: '0.6rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 700 }}>{b.month}/{b.year}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{b.total_days} days</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: parseFloat(b.balance) > 0 ? 'var(--danger)' : 'var(--success)', fontSize: '0.9rem' }}>₹{parseFloat(b.total_amount).toLocaleString()}</div>
                      <span className={`badge badge-${b.status === 'paid' ? 'success' : 'warning'}`}>{b.status}</span>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
