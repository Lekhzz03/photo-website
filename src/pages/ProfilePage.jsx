import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  User,
  MapPin,
  PackageCheck,
  Settings,
  LogOut,
  Plus,
  Trash2,
  Check,
  Sparkles,
  Search,
  Clock,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useStore, formatPrice } from '../context/StoreContext';

const PROFILE_TABS = [
  { id: 'details', label: 'Personal Details', icon: User },
  { id: 'orders', label: 'My Orders', icon: PackageCheck },
  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { id: 'settings', label: 'Account Settings', icon: Settings },
];

export function ProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const {
    user,
    savedAddresses,
    orders,
    refreshCustomerOrders,
    accountSettings,
    updateProfile,
    addAddress,
    removeAddress,
    setDefaultAddress,
    toggleSetting,
    logout,
    goToRoute,
    notify,
  } = useStore();

  const initialTab = searchParams.get('tab') || 'details';
  const [activeTab, setActiveTab] = useState(
    PROFILE_TABS.some((t) => t.id === initialTab) ? initialTab : 'details'
  );

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab && PROFILE_TABS.some((t) => t.id === paramTab)) {
      setActiveTab(paramTab);
    }
  }, [searchParams]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams(tabId === 'details' ? {} : { tab: tabId });
  };

  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    campusRole: user?.campusRole || '',
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        campusRole: user.campusRole || '',
      });
    }
  }, [user]);

  const [newAddr, setNewAddr] = useState({ label: '', line: '', city: '' });
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [orderQuery, setOrderQuery] = useState('');

  if (!user) {
    return (
      <section className="section-cream-band page-transition">
        <div className="container">
          <div className="empty-page-card light-card">
            <User size={44} />
            <h3>Sign In to View Your Profile</h3>
            <p>
              Please sign in or create an account to manage your personal details, view your My
              Orders history, and save delivery addresses.
            </p>
            <button
              type="button"
              className="btn btn-dark-caviar"
              onClick={() => navigate('/login?redirect=/profile')}
            >
              <span>Go to Login / Sign In</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </section>
    );
  }

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await updateProfile(profileForm);
    } catch (err) {
      notify(err.message || 'Could not update profile');
    }
  };

  const handleAddAddr = async (e) => {
    e.preventDefault();
    if (!newAddr.label.trim() || !newAddr.line.trim()) return;
    try {
      await addAddress(newAddr);
      setNewAddr({ label: '', line: '', city: '' });
      setShowAddrForm(false);
    } catch (err) {
      notify(err.message || 'Could not add address');
    }
  };

  const filteredOrders = orderQuery.trim()
    ? orders.filter(
        (o) =>
          o.orderId.toLowerCase().includes(orderQuery.toLowerCase()) ||
          o.itemsSummary.toLowerCase().includes(orderQuery.toLowerCase()) ||
          o.status.toLowerCase().includes(orderQuery.toLowerCase())
      )
    : orders;

  return (
    <section className="section-cream-band page-transition">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow">
            <User size={14} /> Account &amp; Order Hub
          </span>
          <h1 className="section-title">Profile</h1>
          <div className="accent-divider">
            <span />
            <Sparkles size={15} />
            <span />
          </div>
          <p className="section-subtitle">
            Manage your personal details, view My Orders and live tracking status, save delivery
            addresses, and update account settings.
          </p>
        </div>

        <div className="profile-tabs-bar light-card" role="tablist" aria-label="Profile sections">
          <div className="profile-tabs-list">
            {PROFILE_TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  className={`profile-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                  onClick={() => selectTab(tab.id)}
                >
                  <Icon size={16} />
                  <span>{tab.label}</span>
                  {tab.id === 'orders' && orders.length > 0 && (
                    <span className="tab-count-pill">{orders.length}</span>
                  )}
                </button>
              );
            })}
          </div>

          <button type="button" className="btn btn-outline-caviar btn-sm" onClick={logout}>
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>

        {activeTab === 'details' && (
          <div className="profile-single-panel light-card">
            <div className="profile-panel-head">
              <h3>
                <User size={18} /> Personal Details
              </h3>
            </div>

            <form className="page-checkout-form light-inputs" onSubmit={handleProfileSave}>
              <div className="control-two-col">
                <div>
                  <label className="field-label">Full Name</label>
                  <input
                    type="text"
                    required
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Email Address</label>
                  <input
                    type="email"
                    required
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="control-two-col">
                <div>
                  <label className="field-label">Phone / WhatsApp</label>
                  <input
                    type="tel"
                    placeholder="Enter your phone number"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label">Campus / Occasion Note</label>
                  <input
                    type="text"
                    placeholder="e.g. Department / Family Gifting"
                    value={profileForm.campusRole}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, campusRole: e.target.value })
                    }
                  />
                </div>
              </div>

              <div style={{ marginTop: '8px' }}>
                <button type="submit" className="btn btn-dark-caviar">
                  Save Personal Details
                </button>
              </div>
            </form>
          </div>
        )}

        {activeTab === 'orders' && (
          <div className="profile-single-panel light-card">
            <div className="profile-panel-head">
              <h3>
                <PackageCheck size={18} /> My Orders &amp; Tracking
              </h3>
              <button
                type="button"
                className="btn btn-beige btn-sm"
                onClick={() => {
                  refreshCustomerOrders();
                  notify('Refreshed latest order statuses');
                }}
              >
                <RefreshCw size={14} />
                <span>Refresh Status</span>
              </button>
            </div>

            {orders.length > 0 && (
              <div className="orders-search-bar light-search" style={{ marginBottom: '22px' }}>
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Search by Order ID, product name, or status..."
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                />
              </div>
            )}

            {filteredOrders.length === 0 ? (
              <div className="empty-inline-box light-subcard">
                <PackageCheck size={36} />
                <h4>No Orders Yet</h4>
                <p>
                  Orders you place from Checkout will appear here with live studio status updates
                  and tracking details.
                </p>
                <button
                  type="button"
                  className="btn btn-dark-caviar btn-sm"
                  onClick={() => goToRoute('/shop')}
                >
                  <span>Browse Photo Gifts</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            ) : (
              <div className="orders-list-grid">
                {filteredOrders.map((order) => (
                  <article key={order.orderId} className="order-history-card light-subcard">
                    <div className="order-card-head">
                      <div>
                        <span className="eyebrow" style={{ marginBottom: '4px' }}>
                          Order #{order.orderId}
                        </span>
                        <h3>{order.itemsSummary}</h3>
                      </div>
                      <span className="order-status-pill">
                        {order.status === 'Delivered' ? (
                          <CheckCircle2 size={14} />
                        ) : (
                          <Clock size={14} />
                        )}
                        <span>{order.status}</span>
                      </span>
                    </div>

                    <div className="order-card-meta">
                      <div>
                        <small>Order Date</small>
                        <strong>{order.date}</strong>
                      </div>
                      <div>
                        <small>Payment Status</small>
                        <strong>{order.paymentStatus}</strong>
                      </div>
                      <div>
                        <small>Tracking Details</small>
                        <strong>
                          {order.trackingCode
                            ? `${order.trackingCarrier ? `${order.trackingCarrier}: ` : ''}${order.trackingCode}`
                            : 'Preparing Dispatch'}
                        </strong>
                      </div>
                      <div>
                        <small>Order Total</small>
                        <strong>{formatPrice(order.total)}</strong>
                      </div>
                    </div>

                    {order.address && (
                      <div className="order-address-line">
                        <span>Shipping Address: {order.address}</span>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'addresses' && (
          <div className="profile-single-panel light-card">
            <div className="profile-panel-head">
              <h3>
                <MapPin size={18} /> Saved Addresses
              </h3>
              <button
                type="button"
                className="btn btn-beige btn-sm"
                onClick={() => setShowAddrForm((v) => !v)}
              >
                <Plus size={14} />
                <span>Add Address</span>
              </button>
            </div>

            {showAddrForm && (
              <form
                className="page-checkout-form light-inputs"
                style={{ marginBottom: '20px' }}
                onSubmit={handleAddAddr}
              >
                <input
                  type="text"
                  required
                  placeholder="Label (e.g. Home, Campus Hostel, Office)"
                  value={newAddr.label}
                  onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                />
                <input
                  type="text"
                  required
                  placeholder="Street / Building / Room"
                  value={newAddr.line}
                  onChange={(e) => setNewAddr({ ...newAddr, line: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="City, State & PIN Code"
                  value={newAddr.city}
                  onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                />
                <button type="submit" className="btn btn-dark-caviar btn-sm">
                  Save Delivery Address
                </button>
              </form>
            )}

            {savedAddresses.length === 0 ? (
              <div className="empty-inline-box light-subcard">
                <MapPin size={34} />
                <h4>No Saved Addresses</h4>
                <p>Add a home or campus delivery address for faster checkout.</p>
              </div>
            ) : (
              <div className="address-cards-list">
                {savedAddresses.map((addr) => (
                  <div
                    key={addr.id}
                    className={`address-item-card light-subcard ${addr.isDefault ? 'default' : ''}`}
                  >
                    <div>
                      <div className="address-title-row">
                        <strong>{addr.label}</strong>
                        {addr.isDefault && <span className="default-pill">Default</span>}
                      </div>
                      <p>{addr.line}</p>
                      <small>{addr.city}</small>
                    </div>

                    <div className="address-actions">
                      {!addr.isDefault && (
                        <button
                          type="button"
                          className="btn btn-beige btn-sm"
                          onClick={() => setDefaultAddress(addr.id)}
                        >
                          <Check size={13} /> Set Default
                        </button>
                      )}
                      <button
                        type="button"
                        className="trash-btn"
                        onClick={() => removeAddress(addr.id)}
                        aria-label="Delete address"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="profile-single-panel light-card">
            <div className="profile-panel-head">
              <h3>
                <Settings size={18} /> Account Settings
              </h3>
            </div>

            <div className="settings-toggles-list">
              <label className="setting-toggle-row light-subcard">
                <div>
                  <strong>Print Proof &amp; Quality Verification Alerts</strong>
                  <small>Receive updates when your custom album or frame enters printing</small>
                </div>
                <input
                  type="checkbox"
                  checked={accountSettings.printProofAlerts}
                  onChange={() => toggleSetting('printProofAlerts')}
                />
              </label>

              <label className="setting-toggle-row light-subcard">
                <div>
                  <strong>Campus Memory Week Announcements</strong>
                  <small>Stay notified about Campus Memory Week combos and batch gifting</small>
                </div>
                <input
                  type="checkbox"
                  checked={accountSettings.campusOffers}
                  onChange={() => toggleSetting('campusOffers')}
                />
              </label>

              <label className="setting-toggle-row light-subcard">
                <div>
                  <strong>Order Dispatch Notifications</strong>
                  <small>Receive shipping updates within our 24–72 hour dispatch window</small>
                </div>
                <input
                  type="checkbox"
                  checked={accountSettings.orderUpdates}
                  onChange={() => toggleSetting('orderUpdates')}
                />
              </label>
            </div>

            <div style={{ marginTop: '24px' }}>
              <button type="button" className="btn btn-dark-caviar" onClick={logout}>
                <LogOut size={16} />
                <span>Logout of Mindful Memories</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
