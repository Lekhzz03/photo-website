import React, { useEffect, useState } from 'react';
import { Search, Eye, X } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { formatPrice } from '../../context/StoreContext';

export function AdminCustomersPage() {
  const { get, put, adminNotify } = useAdmin();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const loadCustomers = async () => {
    const res = await get(`/customers?search=${encodeURIComponent(search)}`);
    setCustomers(res.customers || []);
  };

  useEffect(() => {
    loadCustomers();
  }, [search]);

  const toggleStatus = async (c) => {
    const next = c.status === 'active' ? 'suspended' : 'active';
    await put(`/customers/${c.id}/status`, { status: next });
    adminNotify(`${c.name} account ${next}`);
    loadCustomers();
    if (selected?.id === c.id) setSelected({ ...selected, status: next });
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Registered Accounts</span>
          <h1>Customer Management</h1>
        </div>
      </div>

      <div className="admin-toolbar-card">
        <div className="admin-search-input">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search customers by name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-card table-scroll">
        {customers.length === 0 ? (
          <p className="admin-empty-note">No registered customers yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Orders</th>
                <th>Total Spend</th>
                <th>Joined</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div>
                      <strong>{c.name}</strong>
                      <small style={{ display: 'block' }}>{c.email}</small>
                    </div>
                  </td>
                  <td>{c.phone || '—'}</td>
                  <td>{c.orderCount}</td>
                  <td><strong>{formatPrice(c.totalSpent)}</strong></td>
                  <td>{c.createdAt.slice(0, 10)}</td>
                  <td>
                    <button
                      type="button"
                      className={`admin-toggle-btn ${c.status === 'active' ? 'on' : 'off'}`}
                      onClick={() => toggleStatus(c)}
                    >
                      {c.status}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-beige btn-sm"
                      onClick={() => setSelected(c)}
                    >
                      <Eye size={14} /> Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-card admin-modal-wide light-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{selected.name}</h3>
              <button type="button" className="btn-icon-dark" onClick={() => setSelected(null)}>
                <X size={17} />
              </button>
            </div>
            <div className="admin-modal-form">
              <p><strong>Email:</strong> {selected.email}</p>
              <p><strong>Phone:</strong> {selected.phone || '—'}</p>
              <p><strong>Joined:</strong> {selected.createdAt}</p>
              <p><strong>Status:</strong> {selected.status}</p>

              <strong className="admin-subhead">Saved Addresses ({selected.addresses?.length || 0})</strong>
              {(selected.addresses || []).length === 0 ? (
                <p className="admin-empty-note">No saved addresses.</p>
              ) : (
                selected.addresses.map((a) => (
                  <div key={a.id} className="admin-order-line">
                    <span><strong>{a.label}:</strong> {a.line}, {a.city}</span>
                  </div>
                ))
              )}

              <strong className="admin-subhead">Order History ({selected.orders?.length || 0})</strong>
              {(selected.orders || []).length === 0 ? (
                <p className="admin-empty-note">No orders yet.</p>
              ) : (
                selected.orders.map((o) => (
                  <div key={o.id} className="admin-order-line">
                    <span>#{o.orderCode} ({o.createdAt.slice(0, 10)}) — {o.status}</span>
                    <strong>{formatPrice(o.total)}</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
