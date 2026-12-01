import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ChevronDown,
  Settings,
  User,
  LogOut,
  Menu,
  X,
  BarChart3,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useAdmin } from './AdminContext';

const CATALOG_DROPDOWN = [
  { label: 'Products', to: '/admin/products' },
  { label: 'Collections', to: '/admin/collections' },
  { label: 'Combo Packages', to: '/admin/combos' },
  { label: 'Inventory', to: '/admin/inventory' },
];

const OPERATIONS_DROPDOWN = [
  { label: 'Orders', to: '/admin/orders' },
  { label: 'Customers', to: '/admin/customers' },
  { label: 'Customization Requests', to: '/admin/customizations' },
];

const MARKETING_DROPDOWN = [
  { label: 'Campus Memory Week', to: '/admin/campaigns' },
  { label: 'Promotions', to: '/admin/promotions' },
  { label: 'Reviews', to: '/admin/reviews' },
];

export function AdminNavbar() {
  const navigate = useNavigate();
  const { adminUser, adminLogout } = useAdmin();
  const [openMenu, setOpenMenu] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleGroup = (name) => setOpenMenu((prev) => (prev === name ? null : name));
  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <header className="admin-navbar-root">
      <div className="admin-navbar-inner container">
        <div className="admin-brand-wrap">
          <BrandLogo compact onClick={() => { navigate('/admin/dashboard'); closeAll(); }} />
          <span className="admin-pill-badge">Admin Portal</span>
        </div>

        <nav className="admin-top-nav" aria-label="Admin Top Navigation">
          <NavLink
            to="/admin/dashboard"
            onClick={closeAll}
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <LayoutDashboard size={15} />
            <span>Dashboard</span>
          </NavLink>

          {/* Catalog Dropdown */}
          <div className="admin-dropdown-anchor">
            <button
              type="button"
              className="admin-nav-item"
              onClick={() => toggleGroup('catalog')}
            >
              <span>Catalog</span>
              <ChevronDown size={14} />
            </button>
            {openMenu === 'catalog' && (
              <div className="admin-dropdown-menu" onMouseLeave={() => setOpenMenu(null)}>
                {CATALOG_DROPDOWN.map((item) => (
                  <NavLink key={item.to} to={item.to} onClick={closeAll}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Orders & Customers Dropdown */}
          <div className="admin-dropdown-anchor">
            <button
              type="button"
              className="admin-nav-item"
              onClick={() => toggleGroup('operations')}
            >
              <span>Orders &amp; Studio</span>
              <ChevronDown size={14} />
            </button>
            {openMenu === 'operations' && (
              <div className="admin-dropdown-menu" onMouseLeave={() => setOpenMenu(null)}>
                {OPERATIONS_DROPDOWN.map((item) => (
                  <NavLink key={item.to} to={item.to} onClick={closeAll}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* Marketing Dropdown */}
          <div className="admin-dropdown-anchor">
            <button
              type="button"
              className="admin-nav-item"
              onClick={() => toggleGroup('marketing')}
            >
              <span>Marketing</span>
              <ChevronDown size={14} />
            </button>
            {openMenu === 'marketing' && (
              <div className="admin-dropdown-menu" onMouseLeave={() => setOpenMenu(null)}>
                {MARKETING_DROPDOWN.map((item) => (
                  <NavLink key={item.to} to={item.to} onClick={closeAll}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to="/admin/reports"
            onClick={closeAll}
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <BarChart3 size={15} />
            <span>Reports &amp; Analytics</span>
          </NavLink>

          <NavLink
            to="/admin/settings"
            onClick={closeAll}
            className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
          >
            <Settings size={15} />
            <span>Settings</span>
          </NavLink>
        </nav>

        <div className="admin-nav-right">
          <button
            type="button"
            className="btn btn-outline-beige btn-sm admin-profile-btn"
            onClick={() => {
              navigate('/admin/settings#profile');
              closeAll();
            }}
          >
            <User size={14} />
            <span>{adminUser?.name || 'Admin Profile'}</span>
          </button>

          <button
            type="button"
            className="btn btn-cream btn-sm admin-logout-btn"
            onClick={adminLogout}
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>

          <button
            type="button"
            className="btn-icon-light mobile-hamburger-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle admin menu"
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="customer-mobile-drawer">
          <div className="customer-mobile-links">
            <NavLink to="/admin/dashboard" onClick={closeAll}>Dashboard</NavLink>
            {CATALOG_DROPDOWN.map((i) => (
              <NavLink key={i.to} to={i.to} onClick={closeAll}>{i.label}</NavLink>
            ))}
            {OPERATIONS_DROPDOWN.map((i) => (
              <NavLink key={i.to} to={i.to} onClick={closeAll}>{i.label}</NavLink>
            ))}
            {MARKETING_DROPDOWN.map((i) => (
              <NavLink key={i.to} to={i.to} onClick={closeAll}>{i.label}</NavLink>
            ))}
            <NavLink to="/admin/reports" onClick={closeAll}>Reports &amp; Analytics</NavLink>
            <NavLink to="/admin/settings" onClick={closeAll}>Settings &amp; Admin Profile</NavLink>
            <button type="button" onClick={adminLogout}>Logout</button>
          </div>
        </div>
      )}
    </header>
  );
}
