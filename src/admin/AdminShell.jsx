import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { AdminProvider, useAdmin } from './AdminContext';
import { AdminNavbar } from './AdminNavbar';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminProductsPage } from './pages/AdminProductsPage';
import { AdminCollectionsPage } from './pages/AdminCollectionsPage';
import { AdminCombosPage } from './pages/AdminCombosPage';
import { AdminOrdersPage } from './pages/AdminOrdersPage';
import { AdminCustomersPage } from './pages/AdminCustomersPage';
import { AdminCustomizationsPage } from './pages/AdminCustomizationsPage';
import { AdminInventoryPage } from './pages/AdminInventoryPage';
import { AdminReviewsPage } from './pages/AdminReviewsPage';
import { AdminCampaignsPage } from './pages/AdminCampaignsPage';
import { AdminPromotionsPage } from './pages/AdminPromotionsPage';
import { AdminReportsPage } from './pages/AdminReportsPage';
import { AdminSettingsPage } from './pages/AdminSettingsPage';

function AdminProtected({ children }) {
  const { adminUser, checkingAuth } = useAdmin();
  if (checkingAuth) {
    return (
      <div className="admin-login-shell">
        <p style={{ color: '#F5F2EA' }}>Verifying administrator session...</p>
      </div>
    );
  }
  if (!adminUser) {
    return <Navigate to="/admin/login" replace />;
  }
  return (
    <div className="admin-shell">
      <AdminNavbar />
      <main className="admin-main">{children}</main>
    </div>
  );
}

function AdminRoutes() {
  const { adminUser, adminToast } = useAdmin();

  return (
    <>
      {adminToast && (
        <div className="toast-pill" role="status">
          <CheckCircle2 size={16} />
          <span>{adminToast}</span>
        </div>
      )}
      <Routes>
        <Route
          path="/"
          element={
            <Navigate to={adminUser ? '/admin/dashboard' : '/admin/login'} replace />
          }
        />
        <Route path="/login" element={<AdminLoginPage />} />
        <Route path="/dashboard" element={<AdminProtected><AdminDashboardPage /></AdminProtected>} />
        <Route path="/products" element={<AdminProtected><AdminProductsPage /></AdminProtected>} />
        <Route path="/collections" element={<AdminProtected><AdminCollectionsPage /></AdminProtected>} />
        <Route path="/combos" element={<AdminProtected><AdminCombosPage /></AdminProtected>} />
        <Route path="/orders" element={<AdminProtected><AdminOrdersPage /></AdminProtected>} />
        <Route path="/customers" element={<AdminProtected><AdminCustomersPage /></AdminProtected>} />
        <Route path="/customizations" element={<AdminProtected><AdminCustomizationsPage /></AdminProtected>} />
        <Route path="/inventory" element={<AdminProtected><AdminInventoryPage /></AdminProtected>} />
        <Route path="/reviews" element={<AdminProtected><AdminReviewsPage /></AdminProtected>} />
        <Route path="/campaigns" element={<AdminProtected><AdminCampaignsPage /></AdminProtected>} />
        <Route path="/promotions" element={<AdminProtected><AdminPromotionsPage /></AdminProtected>} />
        <Route path="/reports" element={<AdminProtected><AdminReportsPage /></AdminProtected>} />
        <Route path="/settings" element={<AdminProtected><AdminSettingsPage /></AdminProtected>} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </>
  );
}

export function AdminApp() {
  return (
    <AdminProvider>
      <AdminRoutes />
    </AdminProvider>
  );
}
