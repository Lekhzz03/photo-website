import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Upload, X, Check } from 'lucide-react';
import { api } from '../../api/client';
import { useAdmin } from '../AdminContext';
import { useStore, formatPrice } from '../../context/StoreContext';

const EMPTY_COMBO = {
  id: null,
  collection: '',
  comboLabel: '',
  subtitle: '',
  itemsText: '12 × 8 Frame\n3-Page Calendar',
  price: '',
  priceNote: '',
  upgradeLabel: '',
  upgradeExtraPrice: '',
  image: '/images/combo-starter.jpg',
  active: true,
};

export function AdminCombosPage() {
  const { get, post, put, del, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();

  const [combos, setCombos] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_COMBO);

  const loadCombos = async () => {
    const res = await get('/combos');
    setCombos(res.combos || []);
  };

  useEffect(() => {
    loadCombos();
  }, []);

  const openNew = () => {
    setForm(EMPTY_COMBO);
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setForm({
      id: c.id,
      collection: c.collection,
      comboLabel: c.comboLabel,
      subtitle: c.subtitle,
      itemsText: (c.items || []).join('\n'),
      price: c.price ?? '',
      priceNote: c.priceNote || '',
      upgradeLabel: c.upgradeOption?.label || '',
      upgradeExtraPrice: c.upgradeOption?.extraPrice || '',
      image: c.image,
      active: c.active,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    try {
      const res = await api.uploadPhotos(files);
      setForm((prev) => ({ ...prev, image: res.files[0].url }));
      adminNotify('Combo image uploaded');
    } catch (err) {
      adminNotify(err.message);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const items = form.itemsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      collection: form.collection,
      comboLabel: form.comboLabel,
      subtitle: form.subtitle,
      items,
      price: form.price === '' ? null : Number(form.price),
      priceNote: form.priceNote || null,
      upgradeOption:
        form.upgradeLabel.trim() && form.upgradeExtraPrice
          ? { label: form.upgradeLabel.trim(), extraPrice: Number(form.upgradeExtraPrice) }
          : null,
      image: form.image,
      tags: [form.collection],
      active: form.active,
    };

    try {
      if (form.id) {
        await put(`/combos/${form.id}`, payload);
        adminNotify('Combo updated');
      } else {
        await post('/combos', payload);
        adminNotify('Combo created');
      }
      setModalOpen(false);
      await Promise.all([loadCombos(), refreshStorefront()]);
    } catch (err) {
      adminNotify(err.message);
    }
  };

  const handleToggle = async (c) => {
    await put(`/combos/${c.id}`, { active: !c.active });
    adminNotify(`${c.collection} ${c.comboLabel} updated`);
    await Promise.all([loadCombos(), refreshStorefront()]);
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Delete ${c.collection} — ${c.comboLabel}?`)) return;
    await del(`/combos/${c.id}`);
    adminNotify('Combo deleted');
    await Promise.all([loadCombos(), refreshStorefront()]);
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Studio Gift Bundles</span>
          <h1>Combo Package Management</h1>
        </div>
        <button type="button" className="btn btn-dark-caviar" onClick={openNew}>
          <Plus size={16} />
          <span>Create Combo Package</span>
        </button>
      </div>

      <div className="admin-card table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Combo</th>
              <th>Included Items</th>
              <th>Price</th>
              <th>Upgrade Offer</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {combos.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="admin-product-cell">
                    <img src={c.image} alt={c.collection} />
                    <div>
                      <strong>{c.collection}</strong>
                      <small>{c.comboLabel}</small>
                    </div>
                  </div>
                </td>
                <td>{(c.items || []).join(' · ')}</td>
                <td>{c.price !== null ? formatPrice(c.price) : 'Price on Request'}</td>
                <td>
                  {c.upgradeOption
                    ? `+₹${c.upgradeOption.extraPrice} (${c.upgradeOption.label})`
                    : '—'}
                </td>
                <td>
                  <button
                    type="button"
                    className={`admin-toggle-btn ${c.active ? 'on' : 'off'}`}
                    onClick={() => handleToggle(c)}
                  >
                    {c.active ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button type="button" className="btn-icon-dark" onClick={() => openEdit(c)}>
                      <Edit2 size={14} />
                    </button>
                    <button type="button" className="btn-icon-dark" onClick={() => handleDelete(c)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card admin-modal-wide light-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{form.id ? 'Edit Combo Package' : 'Create Combo Package'}</h3>
              <button type="button" className="btn-icon-dark" onClick={() => setModalOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleSave}>
              <div className="control-two-col">
                <div>
                  <label className="field-label">Collection / Package Name *</label>
                  <input
                    type="text"
                    required
                    value={form.collection}
                    onChange={(e) => setForm({ ...form, collection: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Combo Tier Label *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Combo 1 / Budget Combo"
                    value={form.comboLabel}
                    onChange={(e) => setForm({ ...form, comboLabel: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Subtitle / Description</label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                />
              </div>

              <div>
                <label className="field-label">Included Products (one item per line)</label>
                <textarea
                  rows={4}
                  value={form.itemsText}
                  onChange={(e) => setForm({ ...form, itemsText: e.target.value })}
                />
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Combo Price (₹, blank for Request)</label>
                  <input
                    type="number"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Price Note</label>
                  <input
                    type="text"
                    value={form.priceNote}
                    onChange={(e) => setForm({ ...form, priceNote: e.target.value })}
                  />
                </div>
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Upgrade Offer Label (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. Upgrade to Premium Album"
                    value={form.upgradeLabel}
                    onChange={(e) => setForm({ ...form, upgradeLabel: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Upgrade Extra Price (₹)</label>
                  <input
                    type="number"
                    value={form.upgradeExtraPrice}
                    onChange={(e) => setForm({ ...form, upgradeExtraPrice: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Combo Image</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                  />
                  <label className="btn btn-beige btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <input type="file" accept="image/*" onChange={handleUpload} hidden />
                  </label>
                </div>
              </div>

              <div className="admin-checkboxes-row">
                <label>
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <span>Combo Enabled</span>
                </label>
              </div>

              <button type="submit" className="btn btn-dark-caviar full-width">
                <Check size={16} />
                <span>{form.id ? 'Save Combo' : 'Create Combo'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
