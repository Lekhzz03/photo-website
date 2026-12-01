export const CUSTOMER_TOKEN_KEY = 'mm_customer_token';
export const ADMIN_TOKEN_KEY = 'mm_admin_token';

async function request(path, { method = 'GET', body, token, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getStorefront: () => request('/storefront'),
  getProduct: (id) => request(`/products/${id}`),
  validatePromo: (code, subtotal) =>
    request('/promotions/validate', { method: 'POST', body: { code, subtotal } }),
  uploadPhotos: async (files) => {
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('photos', f));
    return request('/uploads', { method: 'POST', body: fd, isFormData: true });
  },
  submitReview: (payload, token) =>
    request('/reviews', { method: 'POST', body: payload, token }),

  // Customer Auth
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  me: (token) => request('/auth/me', { token }),
  updateProfile: (payload, token) =>
    request('/auth/profile', { method: 'PUT', body: payload, token }),
  updatePassword: (payload, token) =>
    request('/auth/password', { method: 'PUT', body: payload, token }),

  // Customer Data
  getCart: (token) => request('/customer/cart', { token }),
  syncCart: (items, token) =>
    request('/customer/cart', { method: 'PUT', body: { items }, token }),
  getWishlist: (token) => request('/customer/wishlist', { token }),
  addWishlist: (itemId, token) =>
    request('/customer/wishlist', { method: 'POST', body: { itemId }, token }),
  removeWishlist: (itemId, token) =>
    request(`/customer/wishlist/${encodeURIComponent(itemId)}`, { method: 'DELETE', token }),
  getAddresses: (token) => request('/customer/addresses', { token }),
  addAddress: (payload, token) =>
    request('/customer/addresses', { method: 'POST', body: payload, token }),
  setDefaultAddress: (id, token) =>
    request(`/customer/addresses/${id}/default`, { method: 'PUT', token }),
  removeAddress: (id, token) =>
    request(`/customer/addresses/${id}`, { method: 'DELETE', token }),
  getOrders: (token) => request('/customer/orders', { token }),
  placeOrder: (payload, token) =>
    request('/orders', { method: 'POST', body: payload, token }),

  // Admin Auth & Endpoints
  adminSetupStatus: () => request('/admin/setup-status'),
  adminSetup: (payload) => request('/admin/setup', { method: 'POST', body: payload }),
  adminLogin: (payload) => request('/admin/login', { method: 'POST', body: payload }),
  adminGet: (path, token) => request(`/admin${path}`, { token }),
  adminPost: (path, body, token) =>
    request(`/admin${path}`, { method: 'POST', body, token }),
  adminPut: (path, body, token) =>
    request(`/admin${path}`, { method: 'PUT', body, token }),
  adminDelete: (path, token) =>
    request(`/admin${path}`, { method: 'DELETE', token }),
};
