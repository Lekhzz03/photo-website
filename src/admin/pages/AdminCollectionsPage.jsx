import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Upload, X, Check } from 'lucide-react';
import { api } from '../../api/client';
import { useAdmin } from '../AdminContext';
import { useStore } from '../../context/StoreContext';

const EMPTY_COL = {
  id: null,
  title: '',
  shortDesc: '',
  badge: '',
  image: '/images/gift-set-family-memories.jpg',
  targetComboFilter: 'All Combos',
  active: true,
  displayOrder: 10,
  productIds: [],
};

export function AdminCollectionsPage() {
  const { get, post, put, del, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();

  const [collections, setCollections] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_COL);

  const loadData = async () => {
    const [colRes, prodRes] = await Promise.all([get('/collections'), get('/products')]);
    setCollections(colRes.collections || []);
    setProducts(prodRes.products || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const openNew = () => {
    setForm(EMPTY_COL);
    setModalOpen(true);
  };

  const openEdit = (col) => {
    setForm({
      id: col.id,
      title: col.title,
      shortDesc: col.shortDesc,
      badge: col.badge,
      image: col.image,
      targetComboFilter: col.targetComboFilter,
      active: col.active,
      displayOrder: col.displayOrder,
      productIds: col.productIds || [],
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    try {
      const res = await api.uploadPhotos(files);
      setForm((prev) => ({ ...prev, image: res.files[0].url }));
      adminNotify('Collection cover uploaded');
    } catch (err) {
      adminNotify(err.message);
    }
  };

  const toggleProductAssign = (pid) => {
    setForm((prev) => ({
      ...prev,
      productIds: prev.productIds.includes(pid)
        ? prev.productIds.filter((x) => x !== pid)
        : [...prev.productIds, pid],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (form.id) {
        await put(`/collections/${form.id}`, form);
        adminNotify('Collection updated');
      } else {
        await post('/collections', form);
        adminNotify('Collection created');
      }
      setModalOpen(false);
      await Promise.all([loadData(), refreshStorefront()]);
    } catch (err) {
      adminNotify(err.message || 'Save failed');
    }
  };

  const handleToggle = async (col) => {
    await put(`/collections/${col.id}`, { active: !col.active });
    adminNotify(`${col.title} ${col.active ? 'disabled' : 'enabled'}`);
    await Promise.all([loadData(), refreshStorefront()]);
  };

  const handleDelete = async (col) => {
    if (!window.confirm(`Delete collection "${col.title}"?`)) return;
    await del(`/collections/${col.id}`);
    adminNotify(`Deleted ${col.title}`);
    await Promise.all([loadData(), refreshStorefront()]);
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Dynamic Relationship Lines</span>
          <h1>Collection Management</h1>
        </div>
        <button type="button" className="btn btn-dark-caviar" onClick={openNew}>
          <Plus size={16} />
          <span>Create Collection</span>
        </button>
      </div>

      <div className="admin-cards-grid">
        {collections.map((col) => (
          <article key={col.id} className="admin-card admin-grid-card">
            <img src={col.image} alt={col.title} className="admin-card-cover" />
            <div className="admin-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="admin-badge">{col.badge || 'Collection'}</span>
                <button
                  type="button"
                  className={`admin-toggle-btn ${col.active ? 'on' : 'off'}`}
                  onClick={() => handleToggle(col)}
                >
                  {col.active ? 'Active' : 'Disabled'}
                </button>
              </div>
              <h3>{col.title}</h3>
              <p>{col.shortDesc}</p>
              <small>{col.productIds?.length || 0} linked products · Filter: {col.targetComboFilter}</small>

              <div className="admin-row-actions" style={{ marginTop: '12px' }}>
                <button type="button" className="btn btn-beige btn-sm" onClick={() => openEdit(col)}>
                  <Edit2 size={13} /> Edit
                </button>
                <button type="button" className="btn btn-outline-caviar btn-sm" onClick={() => handleDelete(col)}>
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card admin-modal-wide light-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{form.id ? `Edit ${form.title}` : 'Create Collection'}</h3>
              <button type="button" className="btn-icon-dark" onClick={() => setModalOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleSave}>
              <div className="control-two-col">
                <div>
                  <label className="field-label">Collection Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Badge Label</label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Description</label>
                <textarea
                  rows={2}
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                />
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Cover Image</label>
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
                <div>
                  <label className="field-label">Target Combo Filter</label>
                  <input
                    type="text"
                    value={form.targetComboFilter}
                    onChange={(e) => setForm({ ...form, targetComboFilter: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Assign Products to Collection</label>
                <div className="assign-products-box">
                  {products.map((p) => (
                    <label key={p.id} className="assign-check-item">
                      <input
                        type="checkbox"
                        checked={form.productIds.includes(p.id)}
                        onChange={() => toggleProductAssign(p.id)}
                      />
                      <span>{p.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="admin-checkboxes-row">
                <label>
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <span>Collection Enabled</span>
                </label>
              </div>

              <button type="submit" className="btn btn-dark-caviar full-width">
                <Check size={16} />
                <span>{form.id ? 'Save Collection' : 'Create Collection'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
