import React, { useEffect, useState } from 'react';
import { Upload, Check } from 'lucide-react';
import { api } from '../../api/client';
import { useAdmin } from '../AdminContext';
import { useStore } from '../../context/StoreContext';

export function AdminCampaignsPage() {
  const { get, put, adminNotify } = useAdmin();
  const { combos, refreshStorefront } = useStore();

  const [form, setForm] = useState(null);
  const [offersText, setOffersText] = useState('');

  useEffect(() => {
    get('/campaigns').then((res) => {
      if (res.campaign) {
        setForm(res.campaign);
        setOffersText((res.campaign.offers || []).join('\n'));
      }
    });
  }, []);

  if (!form) {
    return (
      <div className="admin-page container">
        <p className="admin-loading-text">Loading campaign configuration...</p>
      </div>
    );
  }

  const handleBannerUpload = async (e) => {
    const files = e.target.files;
    if (!files?.length) return;
    try {
      const res = await api.uploadPhotos(files);
      setForm((prev) => ({ ...prev, bannerImage: res.files[0].url }));
      adminNotify('Campaign banner uploaded');
    } catch (err) {
      adminNotify(err.message);
    }
  };

  const toggleFeaturedCombo = (cid) => {
    setForm((prev) => ({
      ...prev,
      featuredComboIds: (prev.featuredComboIds || []).includes(cid)
        ? prev.featuredComboIds.filter((x) => x !== cid)
        : [...(prev.featuredComboIds || []), cid],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const offers = offersText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    await put('/campaigns', { ...form, offers });
    adminNotify('Campus Memory Week campaign updated & synced');
    await refreshStorefront();
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Featured Campaign</span>
          <h1>Campus Memory Week Management</h1>
        </div>
        <button
          type="button"
          className={`admin-toggle-btn ${form.active ? 'on' : 'off'}`}
          onClick={() => setForm({ ...form, active: !form.active })}
        >
          {form.active ? 'Campaign Enabled' : 'Campaign Disabled'}
        </button>
      </div>

      <form className="admin-card admin-modal-form" onSubmit={handleSave}>
        <div className="control-two-col">
          <div>
            <label className="field-label">Campaign Title</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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

        <div className="control-two-col">
          <div>
            <label className="field-label">Campaign Slogan</label>
            <input
              type="text"
              value={form.slogan}
              onChange={(e) => setForm({ ...form, slogan: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">Headline</label>
            <input
              type="text"
              value={form.headline}
              onChange={(e) => setForm({ ...form, headline: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="field-label">Campaign Description</label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        <div className="control-two-col">
          <div>
            <label className="field-label">Start Date</label>
            <input
              type="date"
              value={form.startDate || ''}
              onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">End Date</label>
            <input
              type="date"
              value={form.endDate || ''}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>
        </div>

        <div className="control-two-col">
          <div>
            <label className="field-label">CTA Button Text</label>
            <input
              type="text"
              value={form.ctaText}
              onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
            />
          </div>
          <div>
            <label className="field-label">Campaign Banner Image</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                value={form.bannerImage}
                onChange={(e) => setForm({ ...form, bannerImage: e.target.value })}
              />
              <label className="btn btn-beige btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={14} />
                <input type="file" accept="image/*" onChange={handleBannerUpload} hidden />
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="field-label">Campaign Highlights / Offers (one per line)</label>
          <textarea
            rows={4}
            value={offersText}
            onChange={(e) => setOffersText(e.target.value)}
          />
        </div>

        <div>
          <label className="field-label">Featured Campus Combos</label>
          <div className="assign-products-box">
            {combos.map((c) => (
              <label key={c.id} className="assign-check-item">
                <input
                  type="checkbox"
                  checked={(form.featuredComboIds || []).includes(c.id)}
                  onChange={() => toggleFeaturedCombo(c.id)}
                />
                <span>{c.collection} · {c.comboLabel}</span>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="btn btn-dark-caviar">
          <Check size={16} />
          <span>Save Campaign Updates</span>
        </button>
      </form>
    </div>
  );
}
