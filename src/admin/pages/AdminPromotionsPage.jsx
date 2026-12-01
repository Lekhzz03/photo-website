import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, X, Check } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { useStore } from '../../context/StoreContext';

const EMPTY_PROMO = {
  id: null,
  code: '',
  title: '',
  description: '',
  discount_type: 'percentage',
  discount_value: 10,
  min_order_amount: 0,
  start_date: '',
  end_date: '',
  active: true,
};

export function AdminPromotionsPage() {
  const { get, post, put, del, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();
  const [promotions, setPromotions] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_PROMO);

  const loadPromos = async () => {
    const res = await get('/promotions');
    setPromotions(res.promotions || []);
  };

  useEffect(() => {
    loadPromos();
  }, []);

  const openNew = () => {
    setForm(EMPTY_PROMO);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setForm({ ...p });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await put(`/promotions/${form.id}`, form);
        adminNotify('Promotion updated');
      } else {
        await post('/promotions', form);
        adminNotify('Promotion created');
      }
      setModalOpen(false);
      await Promise.all([loadPromos(), refreshStorefront()]);
    } catch (err) {
      adminNotify(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this promotion?')) return;
    await del(`/promotions/${id}`);
    adminNotify('Promotion deleted');
    await Promise.all([loadPromos(), refreshStorefront()]);
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Offers &amp; Discount Rules</span>
          <h1>Promotions Management</h1>
        </div>
        <button type="button" className="btn btn-dark-caviar" onClick={openNew}>
          <Plus size={16} />
          <span>Create Promotion</span>
        </button>
      </div>

      <div className="admin-card table-scroll">
        {promotions.length === 0 ? (
          <p className="admin-empty-note">
            No promotions configured yet. Create a percentage or fixed-amount offer for Campus
            Memory Week or festive combos.
          </p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Title</th>
                <th>Discount</th>
                <th>Min Order</th>
                <th>Active Window</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {promotions.map((p) => (
                <tr key={p.id}>
                  <td><strong>{p.code}</strong></td>
                  <td>{p.title}</td>
                  <td>
                    {p.discount_type === 'percentage'
                      ? `${p.discount_value}%`
                      : `₹${p.discount_value}`}
                  </td>
                  <td>₹{p.min_order_amount}</td>
                  <td>{p.start_date || 'Any'} → {p.end_date || 'Any'}</td>
                  <td>
                    <button
                      type="button"
                      className={`admin-toggle-btn ${p.active ? 'on' : 'off'}`}
                      onClick={async () => {
                        await put(`/promotions/${p.id}`, { active: !p.active });
                        await Promise.all([loadPromos(), refreshStorefront()]);
                      }}
                    >
                      {p.active ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td>
                    <div className="admin-row-actions">
                      <button type="button" className="btn-icon-dark" onClick={() => openEdit(p)}>
                        <Edit2 size={14} />
                      </button>
                      <button type="button" className="btn-icon-dark" onClick={() => handleDelete(p.id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card light-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{form.id ? `Edit ${form.code}` : 'Create Promotion'}</h3>
              <button type="button" className="btn-icon-dark" onClick={() => setModalOpen(false)}>
                <X size={17} />
              </button>
            </div>
            <form className="admin-modal-form" onSubmit={handleSave}>
              <div className="control-two-col">
                <div>
                  <label className="field-label">Promo Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CAMPUS10"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  />
                </div>
                <div>
                  <label className="field-label">Offer Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Discount Type</label>
                  <select
                    value={form.discount_type}
                    onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Discount Value *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.discount_value}
                    onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Minimum Order Amount (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={form.min_order_amount}
                    onChange={(e) => setForm({ ...form, min_order_amount: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="field-label">Start / End Dates</label>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="date"
                      value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    />
                    <input
                      type="date"
                      value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="admin-checkboxes-row">
                <label>
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <span>Promotion Enabled</span>
                </label>
              </div>

              <button type="submit" className="btn btn-dark-caviar full-width">
                <Check size={16} /> Save Promotion
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
