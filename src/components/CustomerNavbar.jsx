import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';

const CUSTOMER_NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop / Products', to: '/shop' },
  { label: 'Collections', to: '/collections' },
  { label: 'Customize Your Memory', to: '/customize' },
  { label: 'Campus Memory Week', to: '/campus-memory-week' },
  { label: 'Combo Packages', to: '/combos' },
];

export function CustomerNavbar() {
  const navigate = useNavigate();
  const { cartCount, wishlist, user, campaign, setSearchOpen } = useStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = () => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className={`customer-navbar-root ${scrolled ? 'navbar-scrolled' : ''}`}>
      {campaign?.active && (
        <div className="campaign-topbar">
          <span>
            <strong>{campaign.name}</strong> — {campaign.slogan}
          </span>
          <button
            type="button"
            className="topbar-link"
            onClick={() => navigate('/campus-memory-week')}
          >
            {campaign.cta || 'Explore Campus Collections'} →
          </button>
        </div>
      )}

      <nav className="customer-navbar-inner container" aria-label="Customer Navigation">
        <BrandLogo
          compact
          onClick={() => {
            navigate('/');
            handleLinkClick();
          }}
        />

        <ul className="customer-nav-links">
          {CUSTOMER_NAV_LINKS.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `customer-nav-link ${isActive ? 'active' : ''}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="customer-nav-actions">
          <button
            type="button"
            className="btn-icon-light"
            onClick={() => setSearchOpen(true)}
            aria-label="Search products"
            title="Search"
          >
            <Search size={17} />
          </button>

          <button
            type="button"
            className="btn-icon-light badge-anchor"
            onClick={() => {
              navigate('/wishlist');
              handleLinkClick();
            }}
            aria-label="Wishlist"
            title="Wishlist"
          >
            <Heart size={17} />
            {wishlist.length > 0 && <span className="nav-badge">{wishlist.length}</span>}
          </button>

          <button
            type="button"
            className="btn-icon-light badge-anchor"
            onClick={() => {
              navigate('/cart');
              handleLinkClick();
            }}
            aria-label="Cart"
            title="Cart"
          >
            <ShoppingBag size={17} />
            {cartCount > 0 && <span className="nav-badge">{cartCount}</span>}
          </button>

          <button
            type="button"
            className="btn btn-beige btn-sm nav-account-btn"
            onClick={() => {
              navigate(user ? '/profile' : '/login');
              handleLinkClick();
            }}
          >
            <User size={15} />
            <span>{user ? 'Profile' : 'Login'}</span>
          </button>

          <button
            type="button"
            className="btn-icon-light mobile-hamburger-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="customer-mobile-drawer">
          <div className="customer-mobile-links">
            {CUSTOMER_NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={handleLinkClick}
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/wishlist" onClick={handleLinkClick}>
              Wishlist ({wishlist.length})
            </NavLink>
            <NavLink to="/cart" onClick={handleLinkClick}>
              Cart ({cartCount})
            </NavLink>
            <NavLink to="/profile" onClick={handleLinkClick}>
              Profile &amp; My Orders
            </NavLink>
            {!user && (
              <NavLink to="/login" onClick={handleLinkClick}>
                Login / Create Account
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
