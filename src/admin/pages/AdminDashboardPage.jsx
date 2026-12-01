import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  IndianRupee,
  ShoppingBag,
  Package,
  Users,
  Clock,
  Cog,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { formatPrice } from '../../context/StoreContext';

export function AdminDashboardPage() {
  const navigate = useNavigate();
  const { get, adminNotify } = useAdmin();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const res = await get('/dashboard');
      setData(res);
    } catch (err) {
      adminNotify(err.message || 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading || !data) {
    return (
      <div className="admin-page container">
        <p className="admin-loading-text">Loading live database metrics...</p>
      </div>
    );
  }

  const m = data.metrics;
  const maxMonthlyRev = Math.max(1, ...data.monthlySales.map((x) => x.revenue || 0));
  const maxDailyRev = Math.max(1, ...data.dailySales.map((x) => x.revenue || 0));

  const kpis = [
    { label: 'Total Revenue', value: formatPrice(m.totalRevenue), icon: IndianRupee, route: '/admin/reports' },
    { label: 'Total Orders', value: m.totalOrders, icon: ShoppingBag, route: '/admin/orders' },
    { label: 'Total Products', value: m.totalProducts, icon: Package, route: '/admin/products' },
    { label: 'Total Customers', value: m.totalCustomers, icon: Users, route: '/admin/customers' },
    { label: 'Pending Orders', value: m.pendingOrders, icon: Clock, route: '/admin/orders' },
    { label: 'Processing Orders', value: m.processingOrders, icon: Cog, route: '/admin/orders' },
    { label: 'Delivered Orders', value: m.deliveredOrders, icon: CheckCircle2, route: '/admin/orders' },
    { label: 'Low Stock Products', value: m.lowStockProducts, icon: AlertTriangle, route: '/admin/inventory' },
  ];

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Real-Time Database Overview</span>
          <h1>Admin Dashboard</h1>
        </div>
        <button type="button" className="btn btn-dark-caviar btn-sm" onClick={loadDashboard}>
          <RefreshCw size={14} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* 8 Real Metric Cards */}
      <div className="admin-kpi-grid">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <button
              key={kpi.label}
              type="button"
              className="admin-kpi-card"
              onClick={() => navigate(kpi.route)}
            >
              <div className="admin-kpi-icon">
                <Icon size={20} />
              </div>
              <div>
                <small>{kpi.label}</small>
                <strong>{kpi.value}</strong>
              </div>
            </button>
          );
        })}
      </div>

      {/* Revenue & Monthly Sales Charts (Live DB) */}
      <div className="admin-two-col-grid">
        <div className="admin-card">
          <div className="admin-card-head">
            <h3>Monthly Sales &amp; Revenue</h3>
            <small>Grouped by month from orders</small>
          </div>
          {data.monthlySales.length === 0 ? (
            <p className="admin-empty-note">No orders recorded yet. Revenue bars will appear as orders arrive.</p>
          ) : (
            <div className="admin-bar-chart">
              {data.monthlySales.map((row) => (
                <div key={row.month} className="admin-bar-row">
                  <span className="bar-label">{row.month}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.max(4, Math.round((row.revenue / maxMonthlyRev) * 100))}%` }}
                    />
                  </div>
                  <span className="bar-value">
                    {formatPrice(row.revenue)} ({row.orderCount})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="admin-card">
          <div className="admin-card-head">
            <h3>Sales Overview (Recent Days)</h3>
            <small>Daily revenue breakdown</small>
          </div>
          {data.dailySales.length === 0 ? (
            <p className="admin-empty-note">No daily sales recorded yet.</p>
          ) : (
            <div className="admin-bar-chart">
              {data.dailySales.map((row) => (
                <div key={row.day} className="admin-bar-row">
                  <span className="bar-label">{row.day}</span>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${Math.max(4, Math.round((row.revenue / maxDailyRev) * 100))}%` }}
                    />
                  </div>
                  <span className="bar-value">
                    {formatPrice(row.revenue)} ({row.orderCount})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Best Selling Products & Order Status Overview */}
      <div className="admin-two-col-grid">
        <div className="admin-card">
          <div className="admin-card-head">
            <h3>Best Selling Products</h3>
            <button type="button" className="btn btn-beige btn-sm" onClick={() => navigate('/admin/reports')}>
              Reports <ArrowRight size={13} />
            </button>
          </div>
          {data.bestSellingProducts.length === 0 ? (
            <p className="admin-empty-note">No product sales recorded yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Product / Combo</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                {data.bestSellingProducts.map((p) => (
                  <tr key={p.itemId}>
                    <td><strong>{p.name}</strong></td>
                    <td>{p.unitsSold}</td>
                    <td>{formatPrice(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-card">
          <div className="admin-card-head">
            <h3>Order Status Overview</h3>
            <button type="button" className="btn btn-beige btn-sm" onClick={() => navigate('/admin/orders')}>
              Manage Orders <ArrowRight size={13} />
            </button>
          </div>
          {data.orderStatusOverview.length === 0 ? (
            <p className="admin-empty-note">No orders placed yet.</p>
          ) : (
            <div className="status-pills-grid">
              {data.orderStatusOverview.map((s) => (
                <div key={s.status} className="status-summary-box">
                  <small>{s.status}</small>
                  <strong>{s.count}</strong>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders, Low Stock Alerts & Recent Customer Activity */}
      <div className="admin-two-col-grid">
        <div className="admin-card">
          <div className="admin-card-head">
            <h3>Recent Orders</h3>
            <button type="button" className="btn btn-beige btn-sm" onClick={() => navigate('/admin/orders')}>
              View All <ArrowRight size={13} />
            </button>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="admin-empty-note">No orders in database yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {data.recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.orderCode}</strong></td>
                    <td>{o.customerName}</td>
                    <td><span className="admin-badge">{o.status}</span></td>
                    <td>{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-card">
          <div className="admin-card-head">
            <h3>Low Stock Alerts &amp; Recent Customers</h3>
            <button type="button" className="btn btn-beige btn-sm" onClick={() => navigate('/admin/inventory')}>
              Inventory <ArrowRight size={13} />
            </button>
          </div>

          {data.lowStockAlerts.length > 0 ? (
            <div style={{ marginBottom: '18px' }}>
              <strong className="admin-subhead">Low Stock Alerts</strong>
              <ul className="admin-alert-list">
                {data.lowStockAlerts.map((item) => (
                  <li key={item.id}>
                    <span>{item.name} ({item.category})</span>
                    <strong>{item.stock} left</strong>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="admin-empty-note" style={{ marginBottom: '16px' }}>
              All products are currently above low-stock thresholds.
            </p>
          )}

          <strong className="admin-subhead">Recent Customer Activity</strong>
          {data.recentCustomers.length === 0 ? (
            <p className="admin-empty-note">No registered customers yet.</p>
          ) : (
            <ul className="admin-alert-list">
              {data.recentCustomers.map((c) => (
                <li key={c.id}>
                  <span>{c.name} ({c.email})</span>
                  <small>{c.createdAt.slice(0, 10)}</small>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
