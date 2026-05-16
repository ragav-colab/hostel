import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';

const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const MEALS = ['breakfast','lunch','snacks','dinner'];

export default function SupervisorMess() {
  const [menu, setMenu] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ day: 'Monday', meal: 'breakfast', items: '' });

  useEffect(() => {
    api.get('/mess/menu/').then(r => setMenu(r.data.results || r.data)).catch(() => toast.error('Failed to load menu'));
  }, []);

  const handleSubmit = async () => {
    try {
      const res = await api.post('/mess/menu/', form);
      setMenu(prev => [...prev.filter(m => !(m.day === form.day && m.meal === form.meal)), res.data]);
      setShowModal(false);
      toast.success('Menu updated!');
    } catch { toast.error('Failed to update menu'); }
  };

  const getMenu = (day, meal) => menu.find(m => m.day === day && m.meal === meal)?.items || '—';

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Mess Management</h1>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <a href="/mess-committee/suggestions" className="btn btn-outline" style={{ textDecoration: 'none' }}>View Suggestions</a>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Update Menu</button>
          </div>
        </div>

        <div className="card">
          <div className="section-title">Weekly Menu</div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Day</th>
                  {MEALS.map(m => <th key={m} style={{ textTransform: 'capitalize' }}>{m}</th>)}
                </tr>
              </thead>
              <tbody>
                {DAYS.map(day => (
                  <tr key={day}>
                    <td style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'var(--font-display)', whiteSpace: 'nowrap' }}>{day}</td>
                    {MEALS.map(meal => (
                      <td key={meal} style={{ fontSize: '0.8rem', maxWidth: 150 }}>{getMenu(day, meal)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Update Mess Menu</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Day</label>
                  <select className="form-control" value={form.day} onChange={e => setForm({ ...form, day: e.target.value })}>
                    {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Meal</label>
                  <select className="form-control" value={form.meal} onChange={e => setForm({ ...form, meal: e.target.value })}>
                    {MEALS.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group"><label>Menu Items</label>
                <textarea className="form-control" rows={3} placeholder="e.g. Idli, Sambar, Chutney, Tea" value={form.items} onChange={e => setForm({ ...form, items: e.target.value })} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Update</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
