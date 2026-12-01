import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, CUSTOMER_TOKEN_KEY } from '../api/client';
import {
  BRAND,
  PRODUCTS as FALLBACK_PRODUCTS,
  RELATIONSHIP_COLLECTIONS as FALLBACK_COLLECTIONS,
  COMBO_COLLECTIONS as FALLBACK_COMBOS,
} from '../data/catalogue';

const StoreContext = createContext(null);

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};

export const formatPrice = (price, fallback = 'Price on Request') => {
  if (price === null || price === undefined || Number.isNaN(price)) return fallback;
  return `₹${Number(price).toLocaleString('en-IN')}`;
};

const GUEST_CART_KEY = 'mm_guest_cart';
const GUEST_WISHLIST_KEY = 'mm_guest_wishlist';
const CUSTOM_COLLECTION_KEY = 'mm_selected_collection';

const SECTION_TO_ROUTE = {
  home: '/',
  products: '/shop',
  shop: '/shop',
  'personalized-gifts': '/shop',
  collections: '/collections',
  'happy-memories': '/collections',
  'campus-week': '/campus-memory-week',
  customize: '/customize',
  combos: '/combos',
  wishlist: '/wishlist',
  cart: '/cart',
  checkout: '/checkout',
  orders: '/profile?tab=orders',
  profile: '/profile',
  'trust-highlights': '/about',
  about: '/about',
  testimonials: '/about',
  contact: '/contact',
  login: '/login',
  'how-it-works': '/customize',
  gifts: '/combos',
  'best-sellers': '/shop',
};

export function StoreProvider({ children }) {
  const navigate = useNavigate();

  // Storefront data from SQLite backend
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [collections, setCollections] = useState(FALLBACK_COLLECTIONS);
  const [combos, setCombos] = useState(FALLBACK_COMBOS);
  const [campaign, setCampaign] = useState({
    name: BRAND.campaign.name,
    badge: BRAND.campaign.badge,
    slogan: BRAND.campaign.slogan,
    headline: BRAND.campaign.headline,
    cta: BRAND.campaign.cta,
    description:
      'Turn college friendships, fest nights, and department milestones into tangible keepsakes.',
    bannerImage: '/images/gift-set-campus-wall.jpg',
    offers: [],
    featuredComboIds: [],
    active: true,
  });
  const [promotions, setPromotions] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [settings, setSettings] = useState({});
  const [storeLoading, setStoreLoading] = useState(true);

  // Customer Auth & Account State (no auto-demo login!)
  const [token, setToken] = useState(() => localStorage.getItem(CUSTOMER_TOKEN_KEY) || null);
  const [user, setUser] = useState(null);
  const [authChecking, setAuthChecking] = useState(() =>
    Boolean(localStorage.getItem(CUSTOMER_TOKEN_KEY))
  );
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [orders, setOrders] = useState([]);
  const activeAuthTokenRef = useRef(null);

  // Guest-friendly Cart & Wishlist (persisted in sessionStorage for guest, synced to DB on login)
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(GUEST_CART_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [activeComboFilter, setActiveComboFilter] = useState('All Combos');
  const [selectedCustomizerProductId, setSelectedCustomizerProductId] = useState('prod-frames');
  const [selectedCollectionId, setSelectedCollectionId] = useState(
    () => sessionStorage.getItem(CUSTOM_COLLECTION_KEY) || ''
  );
  const [appliedPromo, setAppliedPromo] = useState(null);

  // UI Modal / Drawer states
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickViewItem, setQuickViewItem] = useState(null);
  const [infoModal, setInfoModal] = useState(null);
  const [toast, setToast] = useState(null);

  const [accountSettings, setAccountSettings] = useState({
    orderUpdates: true,
    campusOffers: true,
    printProofAlerts: true,
  });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const notify = useCallback((message) => setToast(message), []);

  // Fetch live storefront catalog from Express + SQLite
  const refreshStorefront = useCallback(async () => {
    try {
      const data = await api.getStorefront();
      if (data.products) setProducts(data.products);
      if (data.collections) setCollections(data.collections);
      if (data.combos) setCombos(data.combos);
      if (data.campaign) setCampaign(data.campaign);
      if (data.promotions) setPromotions(data.promotions);
      if (data.reviews) setReviews(data.reviews);
      if (data.settings) setSettings(data.settings);
    } catch {
      // Keep fallback only if API unreachable during startup
    } finally {
      setStoreLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  // Load authenticated user session & DB cart/wishlist/addresses/orders
  const loadCustomerAccount = useCallback(async (authToken, knownUser = null) => {
    if (!authToken) {
      activeAuthTokenRef.current = null;
      setUser(null);
      setSavedAddresses([]);
      setOrders([]);
      setAuthChecking(false);
      return null;
    }

    if (activeAuthTokenRef.current === authToken) {
      return null;
    }
    activeAuthTokenRef.current = authToken;
    setAuthChecking(true);

    try {
      const meRes = knownUser ? { user: knownUser } : await api.me(authToken);
      const me = meRes.user;
      if (!me) {
        throw new Error('Invalid customer session');
      }
      setUser(me);

      const [addrRes, ordRes, dbCartRes, dbWishRes] = await Promise.all([
        api.getAddresses(authToken).catch(() => ({ addresses: [] })),
        api.getOrders(authToken).catch(() => ({ orders: [] })),
        api.getCart(authToken).catch(() => ({ cart: [] })),
        api.getWishlist(authToken).catch(() => ({ wishlist: [] })),
      ]);

      setSavedAddresses(addrRes.addresses || []);
      setOrders(ordRes.orders || []);

      // Merge any guest cart items into DB cart without losing them
      let guestCart = [];
      try {
        guestCart = JSON.parse(sessionStorage.getItem(GUEST_CART_KEY) || '[]');
      } catch {
        guestCart = [];
      }
      const dbCart = dbCartRes.cart || [];
      if (guestCart.length > 0) {
        const merged = [...dbCart];
        for (const g of guestCart) {
          const exists = merged.find((d) => d.cartKey === g.cartKey && !g.customization);
          if (exists) exists.quantity += g.quantity;
          else merged.push(g);
        }
        await api.syncCart(merged, authToken).catch(() => {});
        setCart(merged);
        sessionStorage.removeItem(GUEST_CART_KEY);
      } else {
        setCart(dbCart);
      }

      let guestWish = [];
      try {
        guestWish = JSON.parse(sessionStorage.getItem(GUEST_WISHLIST_KEY) || '[]');
      } catch {
        guestWish = [];
      }
      const dbWish = dbWishRes.wishlist || [];
      const mergedWish = Array.from(new Set([...dbWish, ...guestWish]));
      for (const wid of guestWish) {
        if (!dbWish.includes(wid)) {
          await api.addWishlist(wid, authToken).catch(() => {});
        }
      }
      setWishlist(mergedWish);
      sessionStorage.removeItem(GUEST_WISHLIST_KEY);
      return me;
    } catch {
      activeAuthTokenRef.current = null;
      localStorage.removeItem(CUSTOMER_TOKEN_KEY);
      setToken(null);
      setUser(null);
      return null;
    } finally {
      setAuthChecking(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      loadCustomerAccount(token);
    } else {
      setAuthChecking(false);
    }
  }, [token, loadCustomerAccount]);

  useEffect(() => {
    if (selectedCollectionId) {
      sessionStorage.setItem(CUSTOM_COLLECTION_KEY, selectedCollectionId);
    } else {
      sessionStorage.removeItem(CUSTOM_COLLECTION_KEY);
    }
  }, [selectedCollectionId]);

  // Persist guest cart/wishlist locally until user signs in
  useEffect(() => {
    if (!token) {
      sessionStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
    }
  }, [cart, token]);

  useEffect(() => {
    if (!token) {
      sessionStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(wishlist));
    }
  }, [wishlist, token]);

  const goToRoute = (route) => {
    navigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToSection = (sectionId) => {
    goToRoute(SECTION_TO_ROUTE[sectionId] || '/');
  };

  // Customer Login & Signup
  const login = async ({ email, password }) => {
    const data = await api.login({ email, password });
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
    activeAuthTokenRef.current = null;
    setToken(data.token);
    await loadCustomerAccount(data.token, data.user);
    notify(`Welcome back, ${data.user.name}`);
    return data.user;
  };

  const register = async ({ name, email, phone, password }) => {
    const data = await api.register({ name, email, phone, password });
    localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
    activeAuthTokenRef.current = null;
    setToken(data.token);
    await loadCustomerAccount(data.token, data.user);
    notify(`Account created for ${data.user.name}`);
    return data.user;
  };

  const logout = () => {
    activeAuthTokenRef.current = null;
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setToken(null);
    setUser(null);
    setSavedAddresses([]);
    setOrders([]);
    setCart([]);
    setWishlist([]);
    setAppliedPromo(null);
    notify('Signed out of Mindful Memories');
    navigate('/', { replace: true });
  };

  const addToCart = async ({
    id,
    itemType,
    variantId = '',
    name,
    variantLabel = 'Standard',
    price,
    image,
    quantity = 1,
    customization = null,
    isUpgraded = false,
  }) => {
    if (price === null || price === undefined) {
      setInfoModal({
        title: `Custom Quote — ${name}`,
        body: `This bespoke item (${variantLabel}) is priced on request based on photo count, mixing sheets, and finish preferences. Visit Contact / Support or Customize Your Memory to confirm details.`,
        itemName: name,
      });
      return;
    }

    const customHash = customization ? `::custom-${Date.now()}` : '';
    const cartKey = `${id}::${variantId || variantLabel}${isUpgraded ? '::upg' : ''}${customHash}`;

    const existing = cart.find((item) => item.cartKey === cartKey && !customization);
    const nextCart = existing
      ? cart.map((item) =>
          item.cartKey === cartKey ? { ...item, quantity: item.quantity + quantity } : item
        )
      : [
          ...cart,
          {
            cartKey,
            itemType: itemType || (String(id).startsWith('combo-') ? 'combo' : 'product'),
            id,
            variantId,
            name,
            variantLabel,
            price,
            image,
            quantity,
            customization,
            isUpgraded,
          },
        ];

    setCart(nextCart);
    if (token) {
      api.syncCart(nextCart, token).catch(() => {});
    }
    notify(`Added "${name}" to Cart`);
  };

  const updateCartQty = (cartKey, delta) => {
    const nextCart = cart
      .map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: item.quantity + delta } : item
      )
      .filter((item) => item.quantity > 0);
    setCart(nextCart);
    if (token) {
      api.syncCart(nextCart, token).catch(() => {});
    }
  };

  const removeFromCart = (cartKey) => {
    const nextCart = cart.filter((item) => item.cartKey !== cartKey);
    setCart(nextCart);
    if (token) {
      api.syncCart(nextCart, token).catch(() => {});
    }
  };

  const toggleWishlist = async (id, label) => {
    const exists = wishlist.includes(id);
    setWishlist((prev) => (exists ? prev.filter((x) => x !== id) : [...prev, id]));
    if (token) {
      try {
        if (exists) await api.removeWishlist(id, token);
        else await api.addWishlist(id, token);
      } catch {
        // Ignore transient sync error
      }
    }
    notify(exists ? `Removed ${label || 'item'} from Wishlist` : `Saved ${label || 'item'} to Wishlist`);
  };

  const getAllItemsLookup = () => [
    ...products.map((p) => ({
      ...p,
      type: 'product',
      displayPrice: p.basePrice,
      subtitle: p.priceNote,
    })),
    ...combos.map((c) => ({
      ...c,
      type: 'combo',
      name: `${c.collection} — ${c.comboLabel}`,
      displayPrice: c.price,
    })),
  ];

  const openCustomizerFor = (productId, collectionId = '') => {
    if (productId) setSelectedCustomizerProductId(productId);
    if (collectionId) setSelectedCollectionId(collectionId);
    const query = collectionId ? `?collection=${encodeURIComponent(collectionId)}` : '';
    goToRoute(`/customize${query}`);
  };

  const openCustomizerWithCollection = (collectionOrId, productId = '') => {
    const colId = typeof collectionOrId === 'string' ? collectionOrId : collectionOrId?.id || '';
    if (colId) {
      setSelectedCollectionId(colId);
    }
    if (productId) {
      setSelectedCustomizerProductId(productId);
    }
    const query = colId ? `?collection=${encodeURIComponent(colId)}` : '';
    goToRoute(`/customize${query}`);
  };

  const exploreComboCollection = (filterName) => {
    setActiveComboFilter(filterName);
    goToRoute('/combos');
  };

  const applyPromoCode = async (code, subtotal) => {
    const res = await api.validatePromo(code, subtotal);
    setAppliedPromo(res.promotion);
    notify(`Applied offer ${res.promotion.code} (-${formatPrice(res.promotion.discountAmount)})`);
    return res.promotion;
  };

  const clearPromoCode = () => setAppliedPromo(null);

  const placeOrder = async (customerDetails) => {
    if (!token || !user) {
      throw new Error('Please sign in to complete your order.');
    }
    const payload = {
      ...customerDetails,
      promotionCode: appliedPromo?.code || '',
      items: cart,
    };
    const res = await api.placeOrder(payload, token);
    setCart([]);
    setAppliedPromo(null);
    // Refresh orders and storefront stock immediately
    const [ordRes] = await Promise.all([api.getOrders(token), refreshStorefront()]);
    setOrders(ordRes.orders || []);
    notify(`Order ${res.order.orderId} confirmed!`);
    return res.order;
  };

  const updateProfile = async (patch) => {
    if (!token) return;
    const res = await api.updateProfile(patch, token);
    setUser(res.user);
    notify('Profile details updated');
  };

  const addAddress = async (addr) => {
    if (!token) return;
    const res = await api.addAddress(addr, token);
    setSavedAddresses((prev) => [...prev, res.address]);
    notify('Delivery address saved');
  };

  const removeAddress = async (id) => {
    if (!token) return;
    await api.removeAddress(id, token);
    setSavedAddresses((prev) => prev.filter((a) => a.id !== id));
    notify('Address removed');
  };

  const setDefaultAddress = async (id) => {
    if (!token) return;
    await api.setDefaultAddress(id, token);
    setSavedAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    notify('Default address updated');
  };

  const toggleSetting = (key) => {
    setAccountSettings((prev) => ({ ...prev, [key]: !prev[key] }));
    notify('Preference saved');
  };

  const refreshCustomerOrders = async () => {
    if (!token) return;
    const ordRes = await api.getOrders(token);
    setOrders(ordRes.orders || []);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        products,
        collections,
        combos,
        campaign,
        promotions,
        reviews,
        settings,
        storeLoading,
        refreshStorefront,
        cart,
        wishlist,
        cartCount,
        cartSubtotal,
        appliedPromo,
        applyPromoCode,
        clearPromoCode,
        activeComboFilter,
        setActiveComboFilter,
        selectedCustomizerProductId,
        setSelectedCustomizerProductId,
        selectedCollectionId,
        setSelectedCollectionId,
        authChecking,
        searchOpen,
        setSearchOpen,
        quickViewItem,
        setQuickViewItem,
        infoModal,
        setInfoModal,
        toast,
        token,
        user,
        login,
        register,
        logout,
        savedAddresses,
        accountSettings,
        orders,
        refreshCustomerOrders,
        notify,
        goToRoute,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        getAllItemsLookup,
        scrollToSection,
        openCustomizerFor,
        openCustomizerWithCollection,
        exploreComboCollection,
        placeOrder,
        updateProfile,
        addAddress,
        removeAddress,
        setDefaultAddress,
        toggleSetting,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}
