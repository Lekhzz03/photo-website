import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import { useScrollReveal } from './hooks/useScrollReveal';
import { CustomerNavbar } from './components/CustomerNavbar';
import { Footer } from './components/Footer';
import { DrawersAndModals } from './components/DrawersAndModals';

import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { CampusWeekPage } from './pages/CampusWeekPage';
import { CustomizePage } from './pages/CustomizePage';
import { CombosPage } from './pages/CombosPage';
import { ComboDetailPage } from './pages/ComboDetailPage';
import { WishlistPage } from './pages/WishlistPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ProfilePage } from './pages/ProfilePage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { LoginPage } from './pages/LoginPage';

import { AdminApp } from './admin/AdminShell';

function CustomerLayout() {
  useScrollReveal();
  const location = useLocation();

  return (
    <div className="customer-site-shell">
      <CustomerNavbar />
      <main className="customer-main" key={location.pathname}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/campus-memory-week" element={<CampusWeekPage />} />
          <Route path="/customize" element={<CustomizePage />} />
          <Route path="/combos" element={<CombosPage />} />
          <Route path="/combo/:id" element={<ComboDetailPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
      <DrawersAndModals />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Routes>
        <Route path="/admin/*" element={<AdminApp />} />
        <Route path="/*" element={<CustomerLayout />} />
      </Routes>
    </StoreProvider>
  );
}
