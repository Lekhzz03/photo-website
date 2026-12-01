import React, { useEffect, useState } from 'react';
import { Check, Lock, Store } from 'lucide-react';
import { api } from '../../api/client';
import { useAdmin } from '../AdminContext';
import { useStore } from '../../context/StoreContext';

export function AdminSettingsPage() {
  const { adminUser, setAdminUser, adminToken, get, put, adminNotify } = useAdmin();
  const { refreshStorefront } = useStore();

  const [settings, setSettings] = useState({
    brandName: '',
    tagline: '',
    contactEmail: '',
    contactPhone: '',
    studioAddress: '',
    shippingEta: '',
    shippingFee: '0',
    freeShippingMin: '0',
    defaultLowStockThreshold: '10',
  });

  const [profile, setProfile] = useState({
    name: adminUser?.name || '',
    email: adminUser?.email || '',
    phone: adminUser?.phone || '',
  });

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    get('/settings').then((res) => {
      if (res.settings) setSettings((prev) => ({ ...prev, ...res.settings }));
    });
  }, []);

  useEffect(() => {
    if (adminUser) {
      setProfile({
        name: adminUser.name || '',
        email: adminUser.email || '',
        phone: adminUser.phone || '',
      });
    }
  }, [adminUser]);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    await put('/settings', settings);
    adminNotify('Store settings saved');
    await refreshStorefront();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.updateProfile(profile, adminToken);
      setAdminUser(res.user);
      adminNotify('Administrator profile updated');
    } catch (err) {
      adminNotify(err.message);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      adminNotify('New passwords do not match');
      return;
    }
    try {
      await api.updatePassword(
        {
          currentPassword: pwForm.currentPassword,
          newPassword: pwForm.newPassword,
        },
        adminToken
      );
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      adminNotify('Administrator password updated');
    } catch (err) {
      adminNotify(err.message);
    }
  };

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Configuration &amp; Security</span>
          <h1>Admin Settings</h1>
        </div>
      </div>

      <div className="admin-two-col-grid">
        <form className="admin-card admin-modal-form" onSubmit={handleSaveSettings}>
          <h3><Store size={18} /> Store, Shipping &amp; Inventory Settings</h3>

          <div className="control-two-col">
            <div>
              <label className="field-label">Brand Name</label>
              <input
                type="text"
                value={settings.brandName}
                onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Tagline</label>
              <input
                type="text"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
              />
            </div>
          </div>

          <div className="control-two-col">
            <div>
              <label className="field-label">Contact Email</label>
              <input
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Contact Phone</label>
              <input
                type="text"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="field-label">Studio Address</label>
            <input
              type="text"
              value={settings.studioAddress}
              onChange={(e) => setSettings({ ...settings, studioAddress: e.target.value })}
            />
          </div>

          <div className="control-two-col">
            <div>
              <label className="field-label">Delivery ETA Label</label>
              <input
                type="text"
                value={settings.shippingEta}
                onChange={(e) => setSettings({ ...settings, shippingEta: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Standard Shipping Fee (₹)</label>
              <input
                type="number"
                value={settings.shippingFee}
                onChange={(e) => setSettings({ ...settings, shippingFee: e.target.value })}
              />
            </div>
          </div>

          <div className="control-two-col">
            <div>
              <label className="field-label">Free Shipping Minimum (₹)</label>
              <input
                type="number"
                value={settings.freeShippingMin}
                onChange={(e) => setSettings({ ...settings, freeShippingMin: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Default Low Stock Threshold</label>
              <input
                type="number"
                value={settings.defaultLowStockThreshold}
                onChange={(e) =>
                  setSettings({ ...settings, defaultLowStockThreshold: e.target.value })
                }
              />
            </div>
          </div>

          <button type="submit" className="btn btn-dark-caviar">
            <Check size={16} /> Save Store Settings
          </button>
        </form>

        <div id="profile" style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
          <form className="admin-card admin-modal-form" onSubmit={handleSaveProfile}>
            <h3>Administrator Profile</h3>
            <div>
              <label className="field-label">Admin Name</label>
              <input
                type="text"
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Admin Email</label>
              <input
                type="email"
                required
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Phone</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-beige">
              Update Admin Profile
            </button>
          </form>

          <form className="admin-card admin-modal-form" onSubmit={handleChangePassword}>
            <h3><Lock size={17} /> Security &amp; Change Password</h3>
            <div>
              <label className="field-label">Current Password</label>
              <input
                type="password"
                required
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">New Password (min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
              />
            </div>
            <div>
              <label className="field-label">Confirm New Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-dark-caviar">
              Change Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
