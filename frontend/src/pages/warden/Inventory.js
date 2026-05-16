import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts';

const CAT_LABELS = { rice:'Rice & Grains', vegetables:'Vegetables', oil:'Oil & Fats', milk:'Milk & Dairy', groceries:'Groceries', cleaning:'Cleaning', bathroom:'Bathroom', water:'Water Cans', stationery:'Stationery', gas:'Gas Cylinders', other:'Other' };
const COLORS = ['#1a3a5c','#c8982a','#2d7a4f','#b03030','#7a4fa0','#1a6a6a','#a07820','#234e7a'];

export default function WardenInventory() {
  const [items, setItems] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/inventory/items/'),
      api.get('/inventory/dashboard/'),
      api.get('/inventory/transactions/'),
    ]).then(([it, dash, tx]) => {
      setItems(it.data.results || it.data);
      setDashboard(dash.data);
      setTransactions((tx.data.results || tx.data).slice(0, 10));
      setLoading(false);
    }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const lowStockItems = items.filter(i => i.is_low_stock);

  const catData = Object.keys(CAT_LABELS).map(cat => ({
    name: CAT_LABELS[cat],
    count: items.filter(i => i.category === cat).length,
  })).filter(d => d.count > 0);

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Inventory Overview
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
          {[
            { label: 'Total Items', value: dashboard.total_items || items.length, color: 'var(--primary)' },
            { label: 'Low Stock Alerts', value: dashboard.low_stock_count || lowStockItems.length, color: 'var(--danger)' },
            { label: 'Total Stock Value', value: `₹${parseFloat(dashboard.total_value || 0).toLocaleString()}`, color: 'var(--success)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.6rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Low Stock Alerts */}
        {lowStockItems.length > 0 && (
          <div className="card" style={{ marginBottom: '1.5rem', borderLeft: '4px solid var(--danger)' }}>
            <div style={{ fontFamily: 'var(--font-display)', color: 'var(--danger)', fontWeight: 700, marginBottom: '0.75rem' }}>
              ⚠ Low Stock Alerts ({lowStockItems.length} items)
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {lowStockItems.map(it => (
                <div key={it.id} style={{ padding: '0.4rem 0.85rem', background: '#fde8e8', border: '1px solid #f5c6c6', borderRadius: 99, fontSize: '0.78rem', color: 'var(--danger)', fontWeight: 700 }}>
                  {it.name}: {it.current_stock} {it.unit} (min: {it.minimum_stock})
                </div>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
          <div className="card">
            <div className="section-title">Stock by Category</div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={catData}>
                <XAxis dataKey="name" tick={{ fontSize: 9 }} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="var(--primary)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div className="section-title">Recent Transactions</div>
            {loading ? <div className="spinner" /> : transactions.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No transactions yet.</div>
            ) : transactions.map(tx => (
              <div key={tx.id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{tx.item_name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{tx.transaction_date}</div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                  <span className={`badge badge-${tx.transaction_type === 'purchase' ? 'success' : 'danger'}`} style={{ fontSize: '0.65rem' }}>{tx.transaction_type}</span>
                  <span style={{ fontWeight: 700, fontSize: '0.82rem' }}>{tx.quantity} {tx.item_unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>Item</th><th>Category</th><th>Stock</th><th>Min Stock</th><th>Unit</th><th>Value</th><th>Alert</th></tr></thead>
              <tbody>
                {items.map(it => (
                  <tr key={it.id} style={{ background: it.is_low_stock ? 'rgba(176,48,48,0.03)' : undefined }}>
                    <td style={{ fontWeight: 700 }}>{it.name}</td>
                    <td style={{ fontSize: '0.8rem' }}>{CAT_LABELS[it.category] || it.category}</td>
                    <td style={{ fontWeight: 700, color: it.is_low_stock ? 'var(--danger)' : 'var(--success)' }}>{it.current_stock} {it.unit}</td>
                    <td>{it.minimum_stock} {it.unit}</td>
                    <td>{it.unit}</td>
                    <td>₹{(parseFloat(it.current_stock) * parseFloat(it.price_per_unit || 0)).toLocaleString()}</td>
                    <td>{it.is_low_stock ? <span className="badge badge-danger">Low</span> : <span className="badge badge-success">OK</span>}</td>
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
