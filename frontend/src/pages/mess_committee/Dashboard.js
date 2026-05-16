import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPackage, FiAlertTriangle, FiMessageSquare, FiUsers, FiX } from 'react-icons/fi';

export default function MessCommitteeDashboard() {
  const [status, setStatus] = useState({ is_member: false, memberships: [] });
  const [items, setItems] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);

  useEffect(() => {
    Promise.allSettled([
      api.get('/mess-committee/members/my-status/'),
      api.get('/inventory/items/'),
      api.get('/inventory/low-stock/'),
      api.get('/mess-committee/suggestions/'),
    ]).then(([st, it, ls, sg]) => {
      if (st.status === 'fulfilled') setStatus(st.value.data);
      if (it.status === 'fulfilled') setItems(it.value.data.results || it.value.data);
      if (ls.status === 'fulfilled') setLowStock(ls.value.data.results || ls.value.data);
      if (sg.status === 'fulfilled') setSuggestions(sg.value.data.results || sg.value.data);
      setLoading(false);
    });
  }, []);

  if (!status.is_member && !loading) {
    return (
      <Layout>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '4rem', textAlign: 'center' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🍽</div>
          <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.4rem', marginBottom: '0.75rem' }}>
            Not a Mess Committee Member
          </div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', maxWidth: 400 }}>
            You are not currently a member of the Mess Committee. Contact your supervisor to be added. Once added, you'll get access to inventory, mess reports, and more.
          </div>
        </div>
      </Layout>
    );
  }

  const myRole = status.memberships[0]?.role || 'member';
  const ROLE_COLOR = { head: 'danger', secretary: 'info', member: 'success' };

  return (
    <Layout>
      <div className="animate-fade-up">
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))',
          borderRadius: 'var(--radius-lg)', padding: '1.25rem 1.5rem',
          marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.78rem' }}>Mess Committee Portal</div>
            <div style={{ fontFamily: 'var(--font-display)', color: '#fff', fontSize: '1.4rem', fontWeight: 700, marginTop: 2 }}>
              Welcome, Committee Member!
            </div>
            <div style={{ color: 'var(--accent)', fontSize: '0.82rem', marginTop: 4 }}>
              Role: <strong>{myRole === 'head' ? 'Head of Mess Committee' : myRole === 'secretary' ? 'Secretary' : 'Member'}</strong>
            </div>
          </div>
          <span className={`badge badge-${ROLE_COLOR[myRole]}`} style={{ fontSize: '0.85rem', padding: '0.4rem 1rem' }}>
            {myRole.toUpperCase()}
          </span>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Stock Items', value: items.length, icon: FiPackage, color: 'var(--primary)' },
            { label: 'Low Stock Alerts', value: lowStock.length, icon: FiAlertTriangle, color: 'var(--danger)' },
            { label: 'My Suggestions', value: suggestions.length, icon: FiMessageSquare, color: 'var(--success)' },
            { label: 'Committee Size', value: status.memberships.length, icon: FiUsers, color: 'var(--accent)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</span>
                <s.icon size={14} color={s.color} />
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Low Stock Alert */}
        {lowStock.length > 0 && (
          <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
            <div style={{ fontFamily: 'var(--font-display)', color: 'var(--danger)', fontWeight: 700, marginBottom: '0.75rem' }}>
              ⚠ Low Stock Alerts — {lowStock.length} items need restocking
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {lowStock.map(it => (
                <div key={it.id} style={{ padding: '0.4rem 0.85rem', background: '#fde8e8', border: '1px solid #f5c6c6', borderRadius: 99, fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 700 }}>
                  {it.name}: {it.current_stock} {it.unit}
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
          {/* Current Stock */}
          <div className="card">
            <div className="section-title">Current Stock Status</div>
            {loading ? <div className="spinner" /> : items.slice(0, 8).map(it => (
              <div key={it.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700 }}>{it.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{it.category_display || it.category}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem', color: it.is_low_stock ? 'var(--danger)' : 'var(--success)' }}>
                    {it.current_stock} {it.unit}
                  </span>
                  {it.is_low_stock && <span className="badge badge-danger" style={{ fontSize: '0.6rem' }}>Low</span>}
                </div>
              </div>
            ))}
            <a href="/mess-committee/inventory" style={{ display: 'block', textAlign: 'center', marginTop: '0.75rem', color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}>
              View Full Inventory →
            </a>
          </div>

          {/* Recent Suggestions */}
          <div className="card">
            <div className="section-title">Recent Suggestions</div>
            {suggestions.length === 0 ? <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No suggestions yet. Share your feedback!</div>
              : suggestions.slice(0, 5).map(s => (
                <div key={s.id} onClick={() => setSelectedSuggestion(s)} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', cursor: 'pointer' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{s.title}</div>
                  <div style={{ display: 'flex', gap: '0.4rem', marginTop: 2 }}>
                    <span className={`badge badge-${s.status === 'implemented' ? 'success' : s.status === 'reviewed' ? 'info' : 'warning'}`} style={{ fontSize: '0.65rem' }}>{s.status}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{new Date(s.created_at).toLocaleDateString('en-IN')}</span>
                  </div>
                </div>
              ))}
            <a href="/mess-committee/suggestions" style={{ display: 'block', textAlign: 'center', marginTop: '0.75rem', color: 'var(--primary)', fontSize: '0.82rem', fontWeight: 700, textDecoration: 'none' }}>
              Add Suggestion →
            </a>
          </div>
        </div>
      </div>

      {selectedSuggestion && (
        <div className="modal-overlay" onClick={() => setSelectedSuggestion(null)}>
          <div className="modal" style={{ maxWidth: 600 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Suggestion Details</h3>
              <button onClick={() => setSelectedSuggestion(null)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className={`badge badge-${selectedSuggestion.status === 'implemented' ? 'success' : selectedSuggestion.status === 'reviewed' ? 'info' : 'warning'}`}>{selectedSuggestion.status}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', background: 'var(--bg)', padding: '0.15rem 0.6rem', borderRadius: 99, border: '1px solid var(--border)' }}>
                  By: {selectedSuggestion.member_name}
                </span>
              </div>
              
              <div style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {selectedSuggestion.title}
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                Submitted on: {new Date(selectedSuggestion.created_at).toLocaleString('en-IN')}
              </div>
              
              <div style={{ fontSize: '0.95rem', color: 'var(--text)', lineHeight: 1.7, whiteSpace: 'pre-wrap', marginBottom: '1.5rem' }}>
                {selectedSuggestion.description}
              </div>

              {selectedSuggestion.supervisor_response && (
                <div style={{ marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '2px dashed var(--border)' }}>
                  <div style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <FiMessageSquare size={16} /> SUPERVISOR RESPONSE
                  </div>
                  <div style={{ padding: '1rem', background: 'rgba(26,58,92,0.06)', borderRadius: 'var(--radius)', borderLeft: '4px solid var(--primary)' }}>
                    <div style={{ fontSize: '0.9rem', color: 'var(--text)', lineHeight: 1.6 }}>{selectedSuggestion.supervisor_response}</div>
                  </div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setSelectedSuggestion(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
