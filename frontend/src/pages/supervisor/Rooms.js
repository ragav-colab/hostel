import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX } from 'react-icons/fi';

export default function SupervisorRooms() {
  const [rooms, setRooms] = useState([]);
  const [stats, setStats] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ room_number: '', block: '', floor: 1, room_type: 'double', capacity: 2 });
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/rooms/'), api.get('/rooms/blocks/'), api.get('/rooms/stats/')])
      .then(([r, b, s]) => {
        setRooms(r.data.results || r.data);
        setBlocks(b.data.results || b.data);
        setStats(s.data);
        setLoading(false);
      }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const handleSubmit = async () => {
    try {
      const res = await api.post('/rooms/', form);
      setRooms([...rooms, res.data]);
      setShowModal(false);
      toast.success('Room created!');
    } catch { toast.error('Failed to create room'); }
  };

  const statusColor = { available: 'success', full: 'danger', maintenance: 'warning' };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Room Management</h1>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><FiPlus /> Add Room</button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Rooms', value: stats.total_rooms || 0, color: 'var(--primary)' },
            { label: 'Available', value: stats.available || 0, color: 'var(--success)' },
            { label: 'Full', value: stats.full || 0, color: 'var(--danger)' },
            { label: 'Maintenance', value: stats.maintenance || 0, color: 'var(--warning)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Block</th><th>Room No.</th><th>Floor</th><th>Type</th><th>Capacity</th><th>Occupied</th><th>Vacant</th><th>Status</th></tr></thead>
              <tbody>
                {rooms.map(r => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 700 }}>{r.block_name}</td>
                    <td style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)' }}>{r.room_number}</td>
                    <td>Floor {r.floor}</td>
                    <td style={{ textTransform: 'capitalize' }}>{r.room_type}</td>
                    <td>{r.capacity}</td>
                    <td>{r.occupied_beds}</td>
                    <td style={{ color: r.vacant_beds > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>{r.vacant_beds}</td>
                    <td><span className={`badge badge-${statusColor[r.status]}`}>{r.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add New Room</h3>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Block *</label>
                  <select className="form-control" value={form.block} onChange={e => setForm({ ...form, block: e.target.value })}>
                    <option value="">Select Block</option>
                    {blocks.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Room Number *</label><input className="form-control" value={form.room_number} onChange={e => setForm({ ...form, room_number: e.target.value })} /></div>
                <div className="form-group"><label>Floor</label><input type="number" className="form-control" value={form.floor} onChange={e => setForm({ ...form, floor: e.target.value })} /></div>
                <div className="form-group"><label>Capacity</label><input type="number" className="form-control" value={form.capacity} onChange={e => setForm({ ...form, capacity: e.target.value })} /></div>
                <div className="form-group"><label>Room Type</label>
                  <select className="form-control" value={form.room_type} onChange={e => setForm({ ...form, room_type: e.target.value })}>
                    {['single','double','triple','dormitory'].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSubmit}>Create Room</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
