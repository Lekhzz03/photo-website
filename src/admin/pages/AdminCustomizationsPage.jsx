import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { useAdmin } from '../AdminContext';

const CUSTOM_STATUSES = ['Pending Review', 'In Design', 'Proof Ready', 'Approved', 'Completed'];

export function AdminCustomizationsPage() {
  const { get, put, adminNotify } = useAdmin();
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');

  const loadRequests = async () => {
    const res = await get(`/customizations?status=${encodeURIComponent(statusFilter)}`);
    setRequests(res.customizations || []);
  };

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  const handleUpdate = async (reqId, status, adminNotes) => {
    await put(`/customizations/${reqId}`, { status, adminNotes });
    adminNotify('Customization status updated');
    loadRequests();
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Studio Print Proofs</span>
          <h1>Customization Request Management</h1>
        </div>

        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="All">All Statuses</option>
          {CUSTOM_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      {requests.length === 0 ? (
        <div className="admin-card">
          <p className="admin-empty-note">
            No customization requests yet. Uploaded customer photos and designs will appear here when
            customized orders are placed.
          </p>
        </div>
      ) : (
        <div className="admin-cards-grid">
          {requests.map((r) => (
            <CustomizationCard key={r.id} item={r} onSave={handleUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}

function CustomizationCard({ item, onSave }) {
  const [status, setStatus] = useState(item.status);
  const [notes, setNotes] = useState(item.adminNotes || '');

  return (
    <article className="admin-card">
      <div className="admin-card-head">
        <div>
          <span className="admin-badge">{item.orderCode || `REQ-${item.id}`}</span>
          <h3 style={{ marginTop: '6px' }}>{item.productName}</h3>
          <small>{item.customerName} · {item.customerEmail}</small>
        </div>
      </div>

      <div style={{ fontSize: '0.88rem', marginBottom: '12px' }}>
        <p><strong>Template:</strong> {item.layout} · <strong>Finish:</strong> {item.finishStyle}</p>
        <p><strong>Photos Count:</strong> {item.photoCount}</p>
        <p><strong>Title Name:</strong> {item.recipientName || '—'}</p>
        <p><strong>Caption:</strong> {item.caption || '—'} · <strong>Date:</strong> {item.memoryDate || '—'}</p>
        {item.notes && <p><strong>Customer Notes:</strong> {item.notes}</p>}
      </div>

      <div className="admin-upload-thumbs" style={{ marginBottom: '14px' }}>
        {(item.uploadedImages || []).map((url, idx) => (
          <a key={idx} href={url} target="_blank" rel="noreferrer" title="Open full uploaded photo">
            <img src={url} alt={`Customer photo ${idx + 1}`} />
          </a>
        ))}
      </div>

      <div className="admin-modal-form" style={{ padding: 0 }}>
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {CUSTOM_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Admin designer notes..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <button
          type="button"
          className="btn btn-dark-caviar btn-sm"
          onClick={() => onSave(item.id, status, notes)}
        >
          <Check size={14} /> Update Request
        </button>
      </div>
    </article>
  );
}
