import React, { useState, useEffect } from 'react';
import Layout from '../../components/common/Layout';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiPlus, FiX, FiAlertTriangle, FiRefreshCw, FiTrash2 } from 'react-icons/fi';

const CATEGORIES = ['rice','vegetables','oil','milk','groceries','cleaning','bathroom','water','stationery','gas','other'];
const CAT_LABELS = { rice:'Rice & Grains', vegetables:'Vegetables', oil:'Oil & Fats', milk:'Milk & Dairy', groceries:'Groceries', cleaning:'Cleaning', bathroom:'Bathroom', water:'Water Cans', stationery:'Stationery', gas:'Gas Cylinders', other:'Other' };
const UNITS = ['kg','g','litre','ml','piece','box','can','cylinder','packet'];
const TX_TYPES = ['purchase','usage','wastage','adjustment'];
const TX_LABELS = { purchase:'Purchase (In)', usage:'Usage (Out)', wastage:'Wastage', adjustment:'Adjustment' };

export default function SupervisorInventory() {
  const [items, setItems] = useState([]);
  const [deleted, setDeleted] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [dashboard, setDashboard] = useState({});
  const [tab, setTab] = useState('items');
  const [showItemModal, setShowItemModal] = useState(false);
  const [showTxModal, setShowTxModal] = useState(false);
  const [itemForm, setItemForm] = useState({ name:'', category:'groceries', unit:'kg', minimum_stock:5, price_per_unit:0, supplier:'', description:'' });
  const [txForm, setTxForm] = useState({ item:'', transaction_type:'purchase', quantity:'', unit_price:'', notes:'', recorded_by:'Supervisor' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/inventory/items/'),
      api.get('/inventory/items/?include_deleted=1'),
      api.get('/inventory/transactions/'),
      api.get('/inventory/suppliers/'),
      api.get('/inventory/dashboard/'),
    ]).then(([it, all, tx, sup, dash]) => {
      setItems(it.data.results || it.data);
      const allArr = all.data.results || all.data;
      setDeleted(allArr.filter(i => i.is_deleted));
      setTransactions(tx.data.results || tx.data);
      setSuppliers(sup.data.results || sup.data);
      setDashboard(dash.data);
      setLoading(false);
    }).catch(() => { toast.error('Failed to load'); setLoading(false); });
  }, []);

  const addItem = async () => {
    if (!itemForm.name) { toast.error('Item name required'); return; }
    try {
      const res = await api.post('/inventory/items/', itemForm);
      setItems(prev => [...prev, res.data]);
      setShowItemModal(false);
      setItemForm({ name:'', category:'groceries', unit:'kg', minimum_stock:5, price_per_unit:0, supplier:'', description:'' });
      toast.success('Item added!');
    } catch { toast.error('Failed to add item'); }
  };

  const addTransaction = async () => {
    if (!txForm.item || !txForm.quantity) { toast.error('Item and quantity required'); return; }
    try {
      const res = await api.post('/inventory/transactions/', txForm);
      setTransactions(prev => [res.data, ...prev]);
      // Update local stock
      setItems(prev => prev.map(it => {
        if (it.id === parseInt(txForm.item)) {
          const qty = parseFloat(txForm.quantity);
          let stock = parseFloat(it.current_stock);
          if (['purchase','adjustment'].includes(txForm.transaction_type)) stock += qty;
          else stock = Math.max(0, stock - qty);
          return { ...it, current_stock: stock };
        }
        return it;
      }));
      setShowTxModal(false);
      toast.success('Transaction recorded! Stock updated.');
    } catch { toast.error('Failed to record transaction'); }
  };

  const softDeleteItem = async (id, name) => {
    try {
      await api.delete(`/inventory/items/${id}/delete/`);
      const item = items.find(i => i.id === id);
      setItems(prev => prev.filter(i => i.id !== id));
      if (item) setDeleted(prev => [...prev, { ...item, is_deleted: true }]);
      toast.success(`${name} deactivated.`);
    } catch { toast.error('Failed'); }
  };

  const reviveItem = async (id, name) => {
    try {
      await api.post(`/inventory/items/${id}/revive/`);
      const item = deleted.find(i => i.id === id);
      setDeleted(prev => prev.filter(i => i.id !== id));
      if (item) setItems(prev => [...prev, { ...item, is_deleted: false }]);
      toast.success(`${name} revived!`);
    } catch { toast.error('Revival failed'); }
  };

  return (
    <Layout>
      <div className="animate-fade-up">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', color: 'var(--primary)', fontSize: '1.6rem' }}>Inventory Management</h1>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-outline" onClick={() => setShowTxModal(true)}><FiPlus /> Record Transaction</button>
            <button className="btn btn-primary" onClick={() => setShowItemModal(true)}><FiPlus /> Add Item</button>
          </div>
        </div>

        {/* Dashboard stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1rem', marginBottom: '1.25rem' }}>
          {[
            { label: 'Total Items', value: dashboard.total_items || items.length, color: 'var(--primary)' },
            { label: 'Low Stock ⚠', value: dashboard.low_stock_count || items.filter(i => i.is_low_stock).length, color: 'var(--danger)' },
            { label: 'Total Value', value: `₹${parseFloat(dashboard.total_value || 0).toLocaleString()}`, color: 'var(--success)' },
            { label: 'Transactions', value: transactions.length, color: 'var(--accent)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>{s.label.toUpperCase()}</div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
          {[['items','Stock Items'], ['transactions','Transactions'], ['deleted','Deactivated']].map(([k, l]) => (
            <button key={k} onClick={() => setTab(k)} style={{
              padding: '0.4rem 1rem', borderRadius: 'var(--radius)', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--font-body)', fontSize: '0.82rem', fontWeight: 700,
              background: tab === k ? 'var(--primary)' : 'var(--bg-card)',
              color: tab === k ? '#fff' : 'var(--text-muted)',
              border: tab === k ? 'none' : '1px solid var(--border)',
            }}>{l}</button>
          ))}
        </div>

        {loading ? <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}><div className="spinner" /></div> : (
          <>
            {tab === 'items' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Item Name</th><th>Category</th><th>Current Stock</th><th>Min Stock</th><th>Unit</th><th>Price/Unit</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {items.map(it => (
                      <tr key={it.id} style={{ background: it.is_low_stock ? 'rgba(176,48,48,0.03)' : undefined }}>
                        <td style={{ fontWeight: 700 }}>{it.name}{it.is_low_stock && <span style={{ marginLeft: 6, color: 'var(--danger)' }}>⚠</span>}</td>
                        <td style={{ fontSize: '0.8rem' }}>{it.category_display || CAT_LABELS[it.category]}</td>
                        <td style={{ fontWeight: 700, color: it.is_low_stock ? 'var(--danger)' : 'var(--success)' }}>{parseFloat(it.current_stock)} {it.unit}</td>
                        <td>{it.minimum_stock} {it.unit}</td>
                        <td>{it.unit}</td>
                        <td>₹{parseFloat(it.price_per_unit || 0).toLocaleString()}</td>
                        <td><span className={`badge badge-${it.is_low_stock ? 'danger' : 'success'}`}>{it.is_low_stock ? 'Low Stock' : 'OK'}</span></td>
                        <td>
                          <button className="btn btn-danger" style={{ padding: '0.22rem 0.55rem', fontSize: '0.7rem' }} onClick={() => softDeleteItem(it.id, it.name)}>
                            <FiTrash2 size={11} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'transactions' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Item</th><th>Type</th><th>Quantity</th><th>Unit Price</th><th>Total</th><th>Date</th><th>Recorded By</th></tr></thead>
                  <tbody>
                    {transactions.map(tx => (
                      <tr key={tx.id}>
                        <td style={{ fontWeight: 700 }}>{tx.item_name}</td>
                        <td><span className={`badge badge-${tx.transaction_type === 'purchase' ? 'success' : tx.transaction_type === 'wastage' ? 'danger' : 'info'}`}>{TX_LABELS[tx.transaction_type] || tx.transaction_type}</span></td>
                        <td>{tx.quantity} {tx.item_unit}</td>
                        <td>₹{parseFloat(tx.unit_price || 0).toLocaleString()}</td>
                        <td style={{ fontWeight: 700 }}>₹{parseFloat(tx.total_amount || 0).toLocaleString()}</td>
                        <td style={{ fontSize: '0.8rem' }}>{tx.transaction_date}</td>
                        <td style={{ fontSize: '0.8rem' }}>{tx.recorded_by}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {tab === 'deleted' && (
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Item Name</th><th>Category</th><th>Unit</th><th>Action</th></tr></thead>
                  <tbody>
                    {deleted.length === 0 ? <tr><td colSpan={4} style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No deactivated items</td></tr>
                      : deleted.map(it => (
                        <tr key={it.id} style={{ opacity: 0.6 }}>
                          <td>{it.name}</td>
                          <td>{CAT_LABELS[it.category]}</td>
                          <td>{it.unit}</td>
                          <td><button className="btn btn-primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.72rem' }} onClick={() => reviveItem(it.id, it.name)}><FiRefreshCw size={11} /> Revive</button></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>

      {/* Add Item Modal */}
      {showItemModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Add Stock Item</h3>
              <button onClick={() => setShowItemModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Item Name *</label><input className="form-control" value={itemForm.name} onChange={e => setItemForm({ ...itemForm, name: e.target.value })} /></div>
                <div className="form-group"><label>Category</label>
                  <select className="form-control" value={itemForm.category} onChange={e => setItemForm({ ...itemForm, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Unit</label>
                  <select className="form-control" value={itemForm.unit} onChange={e => setItemForm({ ...itemForm, unit: e.target.value })}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Min Stock Alert Level</label><input type="number" className="form-control" value={itemForm.minimum_stock} onChange={e => setItemForm({ ...itemForm, minimum_stock: e.target.value })} /></div>
                <div className="form-group"><label>Price per Unit (₹)</label><input type="number" className="form-control" value={itemForm.price_per_unit} onChange={e => setItemForm({ ...itemForm, price_per_unit: e.target.value })} /></div>
                <div className="form-group"><label>Supplier</label>
                  <select className="form-control" value={itemForm.supplier} onChange={e => setItemForm({ ...itemForm, supplier: e.target.value })}>
                    <option value="">No supplier</option>
                    {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowItemModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addItem}>Add Item</button>
            </div>
          </div>
        </div>
      )}

      {/* Record Transaction Modal */}
      {showTxModal && (
        <div className="modal-overlay">
          <div className="modal">
            <div className="modal-header">
              <h3>Record Stock Transaction</h3>
              <button onClick={() => setShowTxModal(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><FiX /></button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
                <div className="form-group"><label>Item *</label>
                  <select className="form-control" value={txForm.item} onChange={e => setTxForm({ ...txForm, item: e.target.value })}>
                    <option value="">Select item</option>
                    {items.map(i => <option key={i.id} value={i.id}>{i.name} (Stock: {i.current_stock} {i.unit})</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Type</label>
                  <select className="form-control" value={txForm.transaction_type} onChange={e => setTxForm({ ...txForm, transaction_type: e.target.value })}>
                    {TX_TYPES.map(t => <option key={t} value={t}>{TX_LABELS[t]}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Quantity *</label><input type="number" className="form-control" value={txForm.quantity} onChange={e => setTxForm({ ...txForm, quantity: e.target.value })} /></div>
                <div className="form-group"><label>Unit Price (₹)</label><input type="number" className="form-control" value={txForm.unit_price} onChange={e => setTxForm({ ...txForm, unit_price: e.target.value })} /></div>
              </div>
              <div className="form-group"><label>Notes</label><textarea className="form-control" rows={2} value={txForm.notes} onChange={e => setTxForm({ ...txForm, notes: e.target.value })} /></div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowTxModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={addTransaction}>Record Transaction</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
