import React, { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Search, Upload, Check, X } from 'lucide-react';
import { api } from '../../api/client';
import { useAdmin } from '../AdminContext';
import { useStore, formatPrice } from '../../context/StoreContext';

const CATEGORIES = [
  'Albums',
  'Frames',
  'Calendars',
  'Polaroids',
  'Books & Add-Ons',
  'Personalized Gifts',
];

const EMPTY_FORM = {
  id: null,
  name: '',
  category: 'Albums',
  shortDesc: '',
  description: '',
  image: '/images/product-albums.jpg',
  basePrice: '',
  priceNote: '',
  stock: 50,
  lowStockThreshold: 10,
  customizable: true,
  isFeatured: false,
  isBestSeller: false,
  active: true,
  displayOrder: 10,
  variants: [{ label: 'Standard', price: '', photos: 1 }],
};

export function AdminProductsPage() {
  const { get, post, put, del, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('order');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  const loadProducts = async () => {
    const qs = new URLSearchParams({
      search,
      category: categoryFilter,
      status: statusFilter,
      sort,
    }).toString();
    const res = await get(`/products?${qs}`);
    setProducts(res.products || []);
  };

  useEffect(() => {
    loadProducts();
  }, [search, categoryFilter, statusFilter, sort]);

  const totalPages = Math.max(1, Math.ceil(products.length / pageSize));
  const paged = products.slice((page - 1) * pageSize, page * pageSize);

  const openNew = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setForm({
      id: p.id,
      name: p.name,
      category: p.category,
      shortDesc: p.shortDesc,
      description: p.description,
      image: p.image,
      basePrice: p.basePrice ?? '',
      priceNote: p.priceNote,
      stock: p.stock,
      lowStockThreshold: p.lowStockThreshold,
      customizable: p.customizable,
      isFeatured: p.isFeatured,
      isBestSeller: p.isBestSeller,
      active: p.active,
      displayOrder: p.displayOrder,
      variants:
        p.variants?.length > 0
          ? p.variants.map((v) => ({
              id: v.id,
              label: v.label,
              price: v.price ?? '',
              photos: v.photos || 1,
            }))
          : [{ label: 'Standard', price: p.basePrice ?? '', photos: 1 }],
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    setUploading(true);
    try {
      const res = await api.uploadPhotos(files);
      setForm((prev) => ({ ...prev, image: res.files[0].url }));
      adminNotify('Product image uploaded');
    } catch (err) {
      adminNotify(err.message || 'Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        basePrice: form.basePrice === '' ? null : Number(form.basePrice),
        stock: Number(form.stock),
        lowStockThreshold: Number(form.lowStockThreshold),
        displayOrder: Number(form.displayOrder),
        variants: form.variants.map((v) => ({
          ...v,
          price: v.price === '' ? null : Number(v.price),
          photos: Number(v.photos || 1),
        })),
      };
      if (form.id) {
        await put(`/products/${form.id}`, payload);
        adminNotify('Product updated and synced to Shop');
      } else {
        await post('/products', payload);
        adminNotify('New product added to Shop');
      }
      setModalOpen(false);
      await Promise.all([loadProducts(), refreshStorefront()]);
    } catch (err) {
      adminNotify(err.message || 'Failed to save product');
    }
  };

  const handleToggleActive = async (p) => {
    await put(`/products/${p.id}`, { active: !p.active });
    adminNotify(`${p.name} ${p.active ? 'disabled' : 'enabled'}`);
    await Promise.all([loadProducts(), refreshStorefront()]);
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    await del(`/products/${p.id}`);
    adminNotify(`Deleted ${p.name}`);
    await Promise.all([loadProducts(), refreshStorefront()]);
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Catalog Control</span>
          <h1>Product Management</h1>
        </div>
        <button type="button" className="btn btn-dark-caviar" onClick={openNew}>
          <Plus size={16} />
          <span>Add Product</span>
        </button>
      </div>

      {/* Filters & Search */}
      <div className="admin-toolbar-card">
        <div className="admin-search-input">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="All">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Statuses</option>
          <option value="active">Enabled Only</option>
          <option value="inactive">Disabled Only</option>
          <option value="low-stock">Low Stock</option>
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="order">Sort: Display Order</option>
          <option value="name">Sort: Name A–Z</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="stock-asc">Stock: Lowest First</option>
        </select>
      </div>

      <div className="admin-card table-scroll">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Flags</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((p) => (
              <tr key={p.id}>
                <td>#{p.displayOrder}</td>
                <td>
                  <div className="admin-product-cell">
                    <img src={p.image} alt={p.name} />
                    <div>
                      <strong>{p.name}</strong>
                      <small>{p.variants?.length || 0} variants</small>
                    </div>
                  </div>
                </td>
                <td>{p.category}</td>
                <td>{p.basePrice !== null ? formatPrice(p.basePrice) : 'On Request'}</td>
                <td>
                  <span className={p.stock <= p.lowStockThreshold ? 'stock-warn' : ''}>
                    {p.stock}
                  </span>
                </td>
                <td>
                  <div className="flag-chips">
                    {p.isFeatured && <span className="admin-badge">Featured</span>}
                    {p.isBestSeller && <span className="admin-badge">Best Seller</span>}
                  </div>
                </td>
                <td>
                  <button
                    type="button"
                    className={`admin-toggle-btn ${p.active ? 'on' : 'off'}`}
                    onClick={() => handleToggleActive(p)}
                  >
                    {p.active ? 'Active' : 'Disabled'}
                  </button>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="btn-icon-dark"
                      onClick={() => openEdit(p)}
                      title="Edit product"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn-icon-dark"
                      onClick={() => handleDelete(p)}
                      title="Delete product"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <div className="admin-pagination">
          <span>
            Showing {paged.length} of {products.length} products (Page {page} of {totalPages})
          </span>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="btn btn-beige btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((x) => Math.max(1, x - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              className="btn btn-beige btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((x) => Math.min(totalPages, x + 1))}
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="modal-card admin-modal-wide light-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header-row">
              <h3>{form.id ? `Edit ${form.name}` : 'Add New Product'}</h3>
              <button type="button" className="btn-icon-dark" onClick={() => setModalOpen(false)}>
                <X size={17} />
              </button>
            </div>

            <form className="admin-modal-form" onSubmit={handleSave}>
              <div className="control-two-col">
                <div>
                  <label className="field-label">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Category *</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Base Price (₹, blank for Quote)</label>
                  <input
                    type="number"
                    value={form.basePrice}
                    onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Price Note</label>
                  <input
                    type="text"
                    placeholder="e.g. A4 from ₹2,199"
                    value={form.priceNote}
                    onChange={(e) => setForm({ ...form, priceNote: e.target.value })}
                  />
                </div>
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Stock Quantity</label>
                  <input
                    type="number"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Display Order</label>
                  <input
                    type="number"
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Product Image</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <input
                    type="text"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                  />
                  <label className="btn btn-beige btn-sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} />
                    <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageUpload}
                      hidden
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="field-label">Short Description</label>
                <input
                  type="text"
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                />
              </div>

              <div>
                <label className="field-label">Full Description</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="field-label">Sizes / Variants</label>
                  <button
                    type="button"
                    className="btn btn-beige btn-sm"
                    onClick={() =>
                      setForm({
                        ...form,
                        variants: [...form.variants, { label: '', price: '', photos: 1 }],
                      })
                    }
                  >
                    + Add Variant
                  </button>
                </div>
                {form.variants.map((v, idx) => (
                  <div key={idx} className="variant-edit-row">
                    <input
                      type="text"
                      placeholder="Label (e.g. 12 × 8 Frame)"
                      value={v.label}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].label = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <input
                      type="number"
                      placeholder="Price ₹"
                      value={v.price}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].price = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <input
                      type="number"
                      placeholder="Photos"
                      value={v.photos}
                      onChange={(e) => {
                        const next = [...form.variants];
                        next[idx].photos = e.target.value;
                        setForm({ ...form, variants: next });
                      }}
                    />
                    <button
                      type="button"
                      className="btn-icon-dark"
                      onClick={() =>
                        setForm({
                          ...form,
                          variants: form.variants.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="admin-checkboxes-row">
                <label>
                  <input
                    type="checkbox"
                    checked={form.customizable}
                    onChange={(e) => setForm({ ...form, customizable: e.target.checked })}
                  />
                  <span>Customizable</span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isFeatured}
                    onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  />
                  <span>Featured</span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.isBestSeller}
                    onChange={(e) => setForm({ ...form, isBestSeller: e.target.checked })}
                  />
                  <span>Best Seller</span>
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                  />
                  <span>Enabled</span>
                </label>
              </div>

              <button type="submit" className="btn btn-dark-caviar full-width">
                <Check size={16} />
                <span>{form.id ? 'Save Changes' : 'Create Product'}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
