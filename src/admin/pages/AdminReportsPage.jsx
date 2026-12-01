import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { useAdmin } from '../AdminContext';
import { formatPrice } from '../../context/StoreContext';

export function AdminReportsPage() {
  const { get } = useAdmin();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [report, setReport] = useState(null);

  const loadReports = async () => {
    const qs = new URLSearchParams({ from, to }).toString();
    const res = await get(`/reports?${qs}`);
    setReport(res);
  };

  useEffect(() => {
    loadReports();
  }, [from, to]);

  if (!report) {
    return (
      <div className="admin-page container">
        <p className="admin-loading-text">Generating analytics from database...</p>
      </div>
    );
  }

  return (
    <div className="admin-page container">
      <div className="admin-page-header">
        <div>
          <span className="eyebrow-dark">Database Intelligence</span>
          <h1>Reports &amp; Analytics</h1>
        </div>
        <div className="admin-date-filters">
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
          <button
            type="button"
            className="btn btn-beige btn-sm"
            onClick={() => {
              setFrom('');
              setTo('');
            }}
          >
            <RefreshCw size={14} /> Reset
          </button>
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="admin-kpi-grid">
        <div className="admin-kpi-card">
          <div>
            <small>Total Orders (Filtered)</small>
            <strong>{report.summary.totalOrders}</strong>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div>
            <small>Total Revenue (Filtered)</small>
            <strong>{formatPrice(report.summary.totalRevenue)}</strong>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div>
            <small>Average Order Value</small>
            <strong>{formatPrice(Math.round(report.summary.avgOrderValue || 0))}</strong>
          </div>
        </div>
        <div className="admin-kpi-card">
          <div>
            <small>Units In Stock</small>
            <strong>{report.inventoryStatus.totalUnitsInStock}</strong>
          </div>
        </div>
      </div>

      {/* Daily, Weekly, Monthly Sales */}
      <div className="admin-two-col-grid">
        <div className="admin-card table-scroll">
          <h3>Daily Sales</h3>
          {report.dailySales.length === 0 ? (
            <p className="admin-empty-note">No daily sales in this date range.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Date</th><th>Orders</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {report.dailySales.map((d) => (
                  <tr key={d.period}>
                    <td>{d.period}</td><td>{d.orders}</td><td>{formatPrice(d.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-card table-scroll">
          <h3>Monthly &amp; Weekly Sales</h3>
          {report.monthlySales.length === 0 ? (
            <p className="admin-empty-note">No monthly sales recorded yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Month</th><th>Orders</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {report.monthlySales.map((m) => (
                  <tr key={m.period}>
                    <td>{m.period}</td><td>{m.orders}</td><td>{formatPrice(m.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {report.weeklySales.length > 0 && (
            <table className="admin-table" style={{ marginTop: '16px' }}>
              <thead>
                <tr><th>Week</th><th>Orders</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {report.weeklySales.map((w) => (
                  <tr key={w.period}>
                    <td>{w.period}</td><td>{w.orders}</td><td>{formatPrice(w.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Product Sales & Customer Growth */}
      <div className="admin-two-col-grid">
        <div className="admin-card table-scroll">
          <h3>Product &amp; Combo Sales Breakdown</h3>
          {report.productSales.length === 0 ? (
            <p className="admin-empty-note">No product sales yet.</p>
          ) : (
            <table className="admin-table">
              <thead>
                <tr><th>Item</th><th>Type</th><th>Units</th><th>Revenue</th></tr>
              </thead>
              <tbody>
                {report.productSales.map((ps, idx) => (
                  <tr key={idx}>
                    <td><strong>{ps.productName}</strong></td>
                    <td>{ps.itemType}</td>
                    <td>{ps.unitsSold}</td>
                    <td>{formatPrice(ps.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="admin-card">
          <h3>Customer Growth, Order Status &amp; Inventory</h3>
          <div style={{ marginBottom: '16px' }}>
            <strong className="admin-subhead">Customer Registrations by Month</strong>
            {report.customerGrowth.length === 0 ? (
              <p className="admin-empty-note">No registered customers yet.</p>
            ) : (
              <ul className="admin-alert-list">
                {report.customerGrowth.map((cg) => (
                  <li key={cg.month}><span>{cg.month}</span><strong>{cg.newCustomers} customers</strong></li>
                ))}
              </ul>
            )}
          </div>

          <div style={{ marginBottom: '16px' }}>
            <strong className="admin-subhead">Order Status Breakdown</strong>
            {report.orderStatusBreakdown.length === 0 ? (
              <p className="admin-empty-note">No orders yet.</p>
            ) : (
              <ul className="admin-alert-list">
                {report.orderStatusBreakdown.map((os) => (
                  <li key={os.status}><span>{os.status}</span><strong>{os.count}</strong></li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <strong className="admin-subhead">Inventory Health</strong>
            <ul className="admin-alert-list">
              <li><span>Total SKUs</span><strong>{report.inventoryStatus.totalSkus}</strong></li>
              <li><span>Low Stock SKUs</span><strong>{report.inventoryStatus.lowStockCount}</strong></li>
              <li><span>Out of Stock SKUs</span><strong>{report.inventoryStatus.outOfStockCount}</strong></li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
