import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import api from '../api/client';
import {
  AlertIcon,
  ArrowRightIcon,
  CustomersIcon,
  DollarIcon,
  OrdersIcon,
  ProductsIcon,
} from '../components/Icons';

const tooltipStyle = {
  background: '#ffffff',
  border: '1px solid #e4e4df',
  borderRadius: '8px',
  boxShadow: '0 4px 12px rgba(17, 18, 20, 0.08)',
  fontSize: '12px',
  color: '#111214',
};

function formatShortDate(dateStr) {
  const parts = String(dateStr).split('-');
  if (parts.length !== 3) return dateStr;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function Dashboard({ toast }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/dashboard')
      .then((r) => setStats(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load dashboard', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="table-card">
        <div className="empty">
          <div className="empty-icon">
            <AlertIcon size={18} />
          </div>
          <h3>Unable to load dashboard</h3>
          <p>Check that the backend API is running and reachable.</p>
        </div>
      </div>
    );
  }

  const lowStockCount = stats.low_stock_products.length;

  return (
    <>
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Dashboard</h1>
          <p>Inventory health, sales velocity, and fulfillment activity</p>
        </div>
        <div className="page-actions">
          <Link to="/products" className="btn btn-ghost">
            Products
          </Link>
          <Link to="/orders" className="btn btn-primary">
            View Orders
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Products</span>
            <span className="kpi-icon">
              <ProductsIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{stats.total_products}</div>
          <div className={`kpi-meta ${lowStockCount > 0 ? 'is-warn' : ''}`}>
            {lowStockCount > 0 ? `${lowStockCount} low or out of stock` : 'All items stocked'}
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Customers</span>
            <span className="kpi-icon">
              <CustomersIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{stats.total_customers}</div>
          <div className="kpi-meta">Registered accounts</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Orders</span>
            <span className="kpi-icon">
              <OrdersIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">{stats.total_orders}</div>
          <div className="kpi-meta">All-time order volume</div>
        </div>

        <div className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Revenue</span>
            <span className="kpi-icon">
              <DollarIcon size={16} />
            </span>
          </div>
          <div className="kpi-value">
            ${stats.total_revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="kpi-meta">Gross order total</div>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="panel-card">
          <div className="panel-head">
            <h3>Top Selling Products</h3>
            <span className="panel-sub">Units sold</span>
          </div>
          <div className="chart-body">
            {stats.top_products.length === 0 ? (
              <div className="chart-empty">No product sales recorded yet</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.top_products} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ecece7" />
                  <XAxis
                    dataKey="name"
                    stroke="#858994"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#e4e4df' }}
                  />
                  <YAxis
                    stroke="#858994"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    cursor={{ fill: 'rgba(15, 118, 110, 0.06)' }}
                    formatter={(value) => [value, 'Units sold']}
                  />
                  <Bar
                    dataKey="total_quantity_sold"
                    fill="#0f766e"
                    barSize={32}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="panel-card">
          <div className="panel-head">
            <h3>Orders Per Day</h3>
            <span className="panel-sub">Last 7 days</span>
          </div>
          <div className="chart-body">
            {stats.total_orders === 0 ? (
              <div className="chart-empty">No orders placed in the last 7 days</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.orders_per_day} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ecece7" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={formatShortDate}
                    stroke="#858994"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#e4e4df' }}
                  />
                  <YAxis
                    stroke="#858994"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={formatShortDate}
                    formatter={(value) => [value, 'Orders']}
                  />
                  <Line
                    type="monotone"
                    dataKey="count"
                    stroke="#0f766e"
                    strokeWidth={2}
                    dot={{ fill: '#ffffff', stroke: '#0f766e', strokeWidth: 2, r: 3.5 }}
                    activeDot={{ fill: '#0f766e', stroke: '#ffffff', strokeWidth: 2, r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Alerts */}
      <div className="table-card">
        <div className="table-toolbar">
          <div className="toolbar-left">
            <h2>
              <AlertIcon size={15} />
              Low Stock Alerts
            </h2>
            <span className="badge badge-warning">
              <span className="badge-dot" />
              Stock &le; 5
            </span>
          </div>
          <div className="toolbar-right">
            <Link to="/products" className="toolbar-link">
              Manage catalog
              <ArrowRightIcon size={13} />
            </Link>
          </div>
        </div>

        {lowStockCount === 0 ? (
          <div className="empty">
            <h3>All items are sufficiently stocked</h3>
            <p>Products with 5 or fewer units remaining will appear here.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Status</th>
                  <th className="num">Remaining</th>
                </tr>
              </thead>
              <tbody>
                {stats.low_stock_products.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-primary">{p.name}</td>
                    <td>
                      <span className="sku-pill">{p.sku}</span>
                    </td>
                    <td>
                      {p.quantity_in_stock === 0 ? (
                        <span className="badge badge-danger">
                          <span className="badge-dot" />
                          Out of Stock
                        </span>
                      ) : (
                        <span className="badge badge-warning">
                          <span className="badge-dot" />
                          Low Stock
                        </span>
                      )}
                    </td>
                    <td className="num cell-primary">{p.quantity_in_stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
