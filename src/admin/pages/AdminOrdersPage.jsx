import React, { useEffect, useState } from 'react';
import { Search, Eye, X, Check } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { formatPrice } from '../../context/StoreContext';

const ORDER_STATUSES = [
  'Pending',
  'Confirmed',
  'Processing',
  'Customization',
  'Ready to Ship',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed', 'Refunded'];
const REFUND_STATUSES = ['None', 'Requested', 'Approved', 'Processed'];

export function AdminOrdersPage() {
  const { get, put, adminNotify } = useAdmin();

  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [editState, setEditState] = useState({
    status: 'Pending',
    paymentStatus: 'Paid',
    refundStatus: 'None',
    trackingCode: '',
    trackingCarrier: '',
    internalNotes: '',
  });

  const loadOrders = async () => {
    const qs = new URLSearchParams({
      search,
      status: statusFilter,
      paymentStatus: paymentFilter,
      date: dateFilter,
    }).toString();
    const res = await get(`/orders?${qs}`);
    setOrders(res.orders || []);
  };

  useEffect(() => {
    loadOrders();
  }, [search, statusFilter, paymentFilter, dateFilter]);

  const openOrder = (order) => {
    setSelectedOrder(order);
    setEditState({
      status: order.status,
      paymentStatus: order.paymentStatus,
      refundStatus: order.refundStatus,
      trackingCode: order.trackingCode || '',
      trackingCarrier: order.trackingCarrier || '',
      internalNotes: order.internalNotes || '',
    });
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    try {
      await put(`/orders/${selectedOrder.id}`, editState);
      adminNotify(`Order ${selectedOrder.orderCode} updated (${editState.status})`);
      setSelectedOrder(null);
      loadOrders();
    } catch (err) {
      adminNotify(err.message);
    }
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Fulfillment &amp; Tracking</span>
          <h1>Order Management</h1>
        </div>
      </div>

      <div className="admin-toolbar-card">
        <div className="admin-search-input">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search by Order ID, customer name, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)}>
          <option value="All">All Payments</option>
          {PAYMENT_STATUSES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          aria-label="Filter by date"
        />
      </div>

      <div className="admin-card table-scroll">
        {orders.length === 0 ? (
          <p className="admin-empty-note">No orders match the current filters.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Payment</th>
                <th>Date</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.orderCode}</strong></td>
                  <td>
                    <div>
                      <strong>{o.customerName}</strong>
                      <small style={{ display: 'block' }}>{o.customerPhone}</small>
                    </div>
                  </td>
                  <td>{o.items.map((i) => `${i.name} × ${i.quantity}`).join(', ')}</td>
                  <td><strong>{formatPrice(o.total)}</strong></td>
                  <td><span className="admin-badge">{o.status}</span></td>
                  <td>{o.paymentStatus}</td>
                  <td>{o.createdAt.slice(0, 10)}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-beige btn-sm"
                      onClick={() => openOrder(o)}
                    >
                      <Eye size={14} /> Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="modal-card admin-modal-wide light-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>Order #{selectedOrder.orderCode}</h3>
              <button type="button" className="btn-icon-dark" onClick={() => setSelectedOrder(null)}>
                <X size={17} />
              </button>
            </div>

            <div className="admin-modal-form">
              <div className="admin-detail-split">
                <div>
                  <strong className="admin-subhead">Customer &amp; Shipping</strong>
                  <p><strong>{selectedOrder.customerName}</strong></p>
                  <p>{selectedOrder.customerEmail} · {selectedOrder.customerPhone}</p>
                  <p>{selectedOrder.shippingAddress}</p>
                  {selectedOrder.notes && <p><small>Customer Note: {selectedOrder.notes}</small></p>}
                </div>

                <div>
                  <strong className="admin-subhead">Ordered Items</strong>
                  {selectedOrder.items.map((it) => (
                    <div key={it.id} className="admin-order-line">
                      <span>{it.name} ({it.variantLabel}) × {it.quantity}</span>
                      <strong>{formatPrice(it.lineTotal)}</strong>
                    </div>
                  ))}
                  <div className="admin-order-line" style={{ borderTop: '1px solid #DCCFC2', paddingTop: '6px' }}>
                    <strong>Total</strong>
                    <strong>{formatPrice(selectedOrder.total)}</strong>
                  </div>
                </div>
              </div>

              {selectedOrder.customizations?.length > 0 && (
                <div>
                  <strong className="admin-subhead">Customer Uploaded Photos &amp; Customization</strong>
                  {selectedOrder.customizations.map((c) => (
                    <div key={c.id} className="admin-custom-box">
                      <p>
                        <strong>{c.productName}</strong> — {c.layout} · {c.finishStyle} ({c.photoCount} photos)
                      </p>
                      <p>
                        Title: <strong>{c.recipientName || '—'}</strong> · Caption: {c.caption} · Date: {c.memoryDate || '—'}
                      </p>
                      {c.notes && <p>Instructions: {c.notes}</p>}
                      <div className="admin-upload-thumbs">
                        {(c.uploadedImages || []).map((url, idx) => (
                          <a key={idx} href={url} target="_blank" rel="noreferrer">
                            <img src={url} alt={`Customer upload ${idx + 1}`} />
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleUpdateOrder} className="admin-modal-form" style={{ padding: 0 }}>
                <div className="control-two-col">
                  <div>
                    <label className="field-label">Order Status</label>
                    <select
                      value={editState.status}
                      onChange={(e) => setEditState({ ...editState, status: e.target.value })}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Payment Status</label>
                    <select
                      value={editState.paymentStatus}
                      onChange={(e) => setEditState({ ...editState, paymentStatus: e.target.value })}
                    >
                      {PAYMENT_STATUSES.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="control-two-col">
                  <div>
                    <label className="field-label">Refund Status</label>
                    <select
                      value={editState.refundStatus}
                      onChange={(e) => setEditState({ ...editState, refundStatus: e.target.value })}
                    >
                      {REFUND_STATUSES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Tracking Carrier</label>
                    <input
                      type="text"
                      placeholder="e.g. BlueDart / Studio Express"
                      value={editState.trackingCarrier}
                      onChange={(e) => setEditState({ ...editState, trackingCarrier: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Tracking ID / Number</label>
                  <input
                    type="text"
                    placeholder="Enter tracking reference"
                    value={editState.trackingCode}
                    onChange={(e) => setEditState({ ...editState, trackingCode: e.target.value })}
                  />
                </div>

                <div>
                  <label className="field-label">Internal Staff Notes</label>
                  <textarea
                    rows={2}
                    value={editState.internalNotes}
                    onChange={(e) => setEditState({ ...editState, internalNotes: e.target.value })}
                  />
                </div>

                <button type="submit" className="btn btn-dark-caviar full-width">
                  <Check size={16} />
                  <span>Update Order &amp; Sync to Customer Profile</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
