import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';

const CAT_LABELS = { rice:'Rice & Grains', vegetables:'Vegetables', oil:'Oil & Fats', milk:'Milk & Dairy', groceries:'Groceries', cleaning:'Cleaning', bathroom:'Bathroom', water:'Water Cans', stationery:'Stationery', gas:'Gas Cylinders', other:'Other' };

export default function MessCommitteeInventory() {
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/inventory/items/'), api.get('/inventory/transactions/')])
      .then(([it, tx]) => {
        setItems(it.data.results || it.data);
        setTransactions(tx.data.results || tx.data);
        setLoading(false);
      }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const filtered = filter === 'low' ? items.filter(i => i.is_low_stock)
    : filter === 'all' ? items
    : items.filter(i => i.category === filter);

  return (
    <Layout>
      <div className="animate-fade-up">
        <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem', marginBottom: '1.5rem' }}>
          Mess Stock & Inventory
        </h1>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}>
          {[['all','All Items'], ['low','⚠ Low Stock'], ...Object.entries(CAT_LABELS).map(([k,v]) => [k, v])].map(([k,l]) => (
            <button key={k} onClick={() => setFilter(k)} style={{
              padding: '0.35rem 0.85rem', borderRadius: 99, border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 700,
              background: filter === k ? 'var(--primary)' : 'var(--bg)',
              color: filter === k ? '#fff' : 'var(--text-muted)',
              border: filter === k ? 'none' : '1px solid var(--border)',
            }}>{l}</button>
          ))}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <>
            <div className="table-wrapper" style={{ marginBottom: '1.5rem' }}>
              <table>
                <thead><tr><th>Item Name</th><th>Category</th><th>Current Stock</th><th>Min Stock</th><th>Unit</th><th>Price/Unit</th><th>Status</th></tr></thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr><td colSpan={7} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No items found.</td></tr>
                  ) : filtered.map(it => (
                    <tr key={it.id} style={{ background: it.is_low_stock ? 'rgba(176,48,48,0.03)' : undefined }}>
                      <td style={{ fontWeight: 700 }}>{it.name}{it.is_low_stock && <span style={{ marginLeft: 6, color: 'var(--danger)', fontSize: '0.75rem' }}>⚠ Low!</span>}</td>
                      <td style={{ fontSize: '0.8rem' }}>{CAT_LABELS[it.category] || it.category}</td>
                      <td style={{ fontWeight: 700, color: it.is_low_stock ? 'var(--danger)' : 'var(--success)' }}>{parseFloat(it.current_stock)} {it.unit}</td>
                      <td style={{ color: 'var(--text-muted)' }}>{it.minimum_stock} {it.unit}</td>
                      <td>{it.unit}</td>
                      <td>₹{parseFloat(it.price_per_unit || 0)}</td>
                      <td><span className={`badge badge-${it.is_low_stock ? 'danger' : 'success'}`}>{it.is_low_stock ? 'Low Stock' : 'OK'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card">
              <div className="section-title">Recent Stock Transactions</div>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Item</th><th>Type</th><th>Quantity</th><th>Date</th><th>Recorded By</th></tr></thead>
                  <tbody>
                    {transactions.slice(0, 15).map(tx => (
                      <tr key={tx.id}>
                        <td style={{ fontWeight: 700 }}>{tx.item_name}</td>
                        <td><span className={`badge badge-${tx.transaction_type === 'purchase' ? 'success' : tx.transaction_type === 'wastage' ? 'danger' : 'info'}`} style={{ fontSize: '0.7rem' }}>{tx.transaction_type}</span></td>
                        <td>{tx.quantity} {tx.item_unit}</td>
                        <td style={{ fontSize: '0.8rem' }}>{tx.transaction_date}</td>
                        <td style={{ fontSize: '0.8rem' }}>{tx.recorded_by}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
