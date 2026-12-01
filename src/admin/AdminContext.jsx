import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, ADMIN_TOKEN_KEY } from '../api/client';

const AdminContext = createContext(null);

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
};

export function AdminProvider({ children }) {
  const navigate = useNavigate();
  const [adminToken, setAdminToken] = useState(
    () => localStorage.getItem(ADMIN_TOKEN_KEY) || null
  );
  const [adminUser, setAdminUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(Boolean(adminToken));
  const [adminToast, setAdminToast] = useState(null);
  const verifiedTokenRef = useRef(null);

  useEffect(() => {
    if (!adminToast) return;
    const t = setTimeout(() => setAdminToast(null), 3200);
    return () => clearTimeout(t);
  }, [adminToast]);

  const adminNotify = useCallback((msg) => setAdminToast(msg), []);

  const verifySession = useCallback(async (tok) => {
    if (!tok) {
      verifiedTokenRef.current = null;
      setAdminUser(null);
      setCheckingAuth(false);
      return;
    }
    if (verifiedTokenRef.current === tok) {
      setCheckingAuth(false);
      return;
    }
    try {
      const res = await api.me(tok);
      if (res.user?.role !== 'admin') {
        throw new Error('Not admin');
      }
      verifiedTokenRef.current = tok;
      setAdminUser(res.user);
    } catch {
      verifiedTokenRef.current = null;
      localStorage.removeItem(ADMIN_TOKEN_KEY);
      setAdminToken(null);
      setAdminUser(null);
    } finally {
      setCheckingAuth(false);
    }
  }, []);

  useEffect(() => {
    if (adminToken) {
      verifySession(adminToken);
    } else {
      setCheckingAuth(false);
    }
  }, [adminToken, verifySession]);

  const adminLogin = async ({ email, password }) => {
    const res = await api.adminLogin({ email, password });
    localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
    verifiedTokenRef.current = res.token;
    setAdminToken(res.token);
    setAdminUser(res.admin);
    setCheckingAuth(false);
    adminNotify(`Signed in as ${res.admin.name}`);
    return res.admin;
  };

  const adminSetup = async ({ name, email, password, confirmPassword }) => {
    const res = await api.adminSetup({ name, email, password, confirmPassword });
    localStorage.setItem(ADMIN_TOKEN_KEY, res.token);
    verifiedTokenRef.current = res.token;
    setAdminToken(res.token);
    setAdminUser(res.admin);
    setCheckingAuth(false);
    adminNotify(`Administrator account created for ${res.admin.name}`);
    return res.admin;
  };

  const adminLogout = () => {
    verifiedTokenRef.current = null;
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setAdminToken(null);
    setAdminUser(null);
    navigate('/admin/login', { replace: true });
  };

  const get = (path) => api.adminGet(path, adminToken);
  const post = (path, body) => api.adminPost(path, body, adminToken);
  const put = (path, body) => api.adminPut(path, body, adminToken);
  const del = (path) => api.adminDelete(path, adminToken);

  return (
    <AdminContext.Provider
      value={{
        adminToken,
        adminUser,
        setAdminUser,
        checkingAuth,
        adminToast,
        adminNotify,
        adminLogin,
        adminSetup,
        adminLogout,
        get,
        post,
        put,
        del,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
}
