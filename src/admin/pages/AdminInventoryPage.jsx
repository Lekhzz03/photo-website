import React, { useEffect, useState } from 'react';
import { Search, AlertTriangle, Check } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { useStore } from '../../context/StoreContext';

export function AdminInventoryPage() {
  const { get, put, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();

  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const loadInventory = async () => {
    const res = await get('/inventory');
    setProducts(res.products || []);
    setLogs(res.logs || []);
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleAdjust = async (productId, stock, lowStockThreshold, reason) => {
    await put(`/inventory/${productId}`, { stock, lowStockThreshold, reason });
    adminNotify('Inventory updated');
    await Promise.all([loadInventory(), refreshStorefront()]);
  };

  const filtered = products.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (filter === 'low') return p.stock > 0 && p.stock <= p.lowStockThreshold;
    if (filter === 'out') return p.stock === 0;
    return true;
  });

  const lowCount = products.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold).length;
  const outCount = products.filter((p) => p.stock === 0).length;

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Stock &amp; Threshold Control</span>
          <h1>Inventory Management</h1>
        </div>
        <div className="flag-chips">
          <span className="admin-badge">Low Stock: {lowCount}</span>
          <span className="admin-badge">Out of Stock: {outCount}</span>
        </div>
      </div>

      <div className="admin-toolbar-card">
        <div className="admin-search-input">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search inventory by product or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All Stock Items</option>
          <option value="low">Low Stock Alerts ({lowCount})</option>
          <option value="out">Out of Stock ({outCount})</option>
        </select>
      </div>

      <div className="admin-card table-scroll" style={{ marginBottom: '28px' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Status</th>
              <th>Stock Qty</th>
              <th>Low Threshold</th>
              <th>Adjustment Reason</th>
              <th>Save</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <InventoryRow key={p.id} item={p} onSave={handleAdjust} />
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-card table-scroll">
        <div className="admin-card-head">
          <h3>Stock Adjustment History</h3>
          <small>Latest 100 inventory changes</small>
        </div>
        {logs.length === 0 ? (
          <p className="admin-empty-note">No stock movements recorded yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Product</th>
                <th>Change</th>
                <th>Before → After</th>
                <th>Reason</th>
                <th>Actor</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l) => (
                <tr key={l.id}>
                  <td>{l.created_at}</td>
                  <td><strong>{l.product_name}</strong></td>
                  <td>{l.delta > 0 ? `+${l.delta}` : l.delta}</td>
                  <td>{l.previous_stock} → {l.new_stock}</td>
                  <td>{l.reason}</td>
                  <td>{l.actor_email || 'System'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function InventoryRow({ item, onSave }) {
  const [stock, setStock] = useState(item.stock);
  const [threshold, setThreshold] = useState(item.lowStockThreshold);
  const [reason, setReason] = useState('Restock / Audit');

  const isOut = item.stock === 0;
  const isLow = item.stock > 0 && item.stock <= item.lowStockThreshold;

  return (
    <tr>
      <td>
        <strong>{item.name}</strong>
        <small style={{ display: 'block' }}>{item.category}</small>
      </td>
      <td>
        {isOut ? (
          <span className="stock-pill out"><AlertTriangle size={13} /> Out of Stock</span>
        ) : isLow ? (
          <span className="stock-pill low"><AlertTriangle size={13} /> Low Stock</span>
        ) : (
          <span className="stock-pill in">Healthy</span>
        )}
      </td>
      <td>
        <input
          type="number"
          className="mini-num-input"
          value={stock}
          onChange={(e) => setStock(Number(e.target.value))}
        />
      </td>
      <td>
        <input
          type="number"
          className="mini-num-input"
          value={threshold}
          onChange={(e) => setThreshold(Number(e.target.value))}
        />
      </td>
      <td>
        <input
          type="text"
          className="mini-text-input"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
      </td>
      <td>
        <button
          type="button"
          className="btn btn-dark-caviar btn-sm"
          onClick={() => onSave(item.id, stock, threshold, reason)}
        >
          <Check size={14} /> Update
        </button>
      </td>
    </tr>
  );
}
