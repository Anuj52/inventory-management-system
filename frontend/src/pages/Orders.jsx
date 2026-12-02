import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import OrderForm from '../components/OrderForm';
import {
  CloseIcon,
  EyeIcon,
  OrdersIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../components/Icons';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
];

const STATUS_BADGE_MAP = {
  pending: { cls: 'badge-warning', label: 'Pending' },
  processing: { cls: 'badge-info', label: 'Processing' },
  shipped: { cls: 'badge-accent', label: 'Shipped' },
  delivered: { cls: 'badge-success', label: 'Delivered' },
};

export default function Orders({ toast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchOrders = useCallback(() => {
    api
      .get('/api/orders')
      .then((r) => setOrders(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load orders', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    if (!viewOrder) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setViewOrder(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewOrder]);

  const handleCreateOrder = async (payload) => {
    await api.post('/api/orders', payload);
    toast('Order created');
    setShowCreate(false);
    fetchOrders();
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      toast('Order status updated');
      fetchOrders();
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to update status', 'error');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this order? Stock will be restored.')) return;
    try {
      await api.delete(`/api/orders/${id}`);
      toast('Order cancelled — stock restored');
      fetchOrders();
    } catch (err) {
      toast(err.response?.data?.detail || 'Cancel failed', 'error');
    }
  };

  const openDetail = async (id) => {
    try {
      const { data } = await api.get(`/api/orders/${id}`);
      setViewOrder(data);
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to load order', 'error');
    }
  };

  const renderStatusBadge = (status) => {
    const info = STATUS_BADGE_MAP[status] || { cls: 'badge-neutral', label: status };
    return (
      <span className={`badge ${info.cls}`}>
        <span className="badge-dot" />
        {info.label}
      </span>
    );
  };

  const filteredOrders = orders.filter((o) => {
    const q = searchQuery.toLowerCase();
    const customerName = (o.customer_name || '').toLowerCase();
    const orderIdStr = String(o.id);

    const matchesSearch = customerName.includes(q) || orderIdStr.includes(q);
    const matchesStatus = statusFilter === 'all' || o.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <>
      <div className="page-header">
        <div className="page-header-copy">
          <h1>Orders</h1>
          <p>Track fulfillment status and manage customer orders</p>
        </div>
        <div className="page-actions">
          <button id="create-order-btn" className="btn btn-primary" onClick={() => setShowCreate(true)}>
            <PlusIcon size={14} />
            Create Order
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="toolbar-left">
            <div className="filter-tabs" role="tablist" aria-label="Filter orders by status">
              {STATUS_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="tab"
                  aria-selected={statusFilter === opt.value}
                  className={`filter-tab ${statusFilter === opt.value ? 'active' : ''}`}
                  onClick={() => setStatusFilter(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <span className="table-count">
              {filteredOrders.length === orders.length
                ? `${orders.length} orders`
                : `${filteredOrders.length} of ${orders.length}`}
            </span>
          </div>
          <div className="toolbar-right">
            <div className="search-field">
              <span className="search-icon">
                <SearchIcon size={14} />
              </span>
              <input
                type="text"
                className="search-input"
                placeholder="Search ID or customer…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search orders"
              />
            </div>
          </div>
        </div>

        {orders.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <OrdersIcon size={18} />
            </div>
            <h3>No orders yet</h3>
            <p>Create your first order to deduct inventory and track fulfillment.</p>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
              <PlusIcon size={14} />
              Create Order
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty">
            <h3>No matching orders</h3>
            <p>Try adjusting your search query or status filter.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th className="num">Items</th>
                  <th className="num">Total</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <span className="id-pill">#{o.id}</span>
                    </td>
                    <td className="cell-primary">{o.customer_name || `#${o.customer_id}`}</td>
                    <td className="num cell-muted">{o.item_count}</td>
                    <td className="num cell-primary">${o.total_amount.toFixed(2)}</td>
                    <td>{renderStatusBadge(o.status)}</td>
                    <td className="cell-muted">
                      {new Date(o.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="num">
                      <div className="flex items-center gap-sm" style={{ justifyContent: 'flex-end' }}>
                        <select
                          aria-label={`Update status for order ${o.id}`}
                          className="inline-select"
                          value={o.status}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                        <button className="btn btn-ghost btn-sm" onClick={() => openDetail(o.id)}>
                          <EyeIcon size={13} />
                          View
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleCancel(o.id)}>
                          <TrashIcon size={13} />
                          Cancel
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order */}
      {showCreate && (
        <OrderForm
          onClose={() => setShowCreate(false)}
          onSave={handleCreateOrder}
        />
      )}

      {/* Order Detail Modal */}
      {viewOrder && (
        <div className="modal-backdrop" onClick={() => setViewOrder(null)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h2>Order #{viewOrder.id}</h2>
              <button
                type="button"
                className="modal-x"
                onClick={() => setViewOrder(null)}
                aria-label="Close modal"
              >
                <CloseIcon size={16} />
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div>
                  <div className="detail-label">Customer</div>
                  <div className="detail-value">{viewOrder.customer_name || `#${viewOrder.customer_id}`}</div>
                </div>
                <div>
                  <div className="detail-label">Placed</div>
                  <div className="detail-value">
                    {new Date(viewOrder.created_at).toLocaleString('en-US', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </div>
                </div>
                <div>
                  <div className="detail-label">Status</div>
                  <div className="detail-value">{renderStatusBadge(viewOrder.status)}</div>
                </div>
                <div>
                  <div className="detail-label">Total</div>
                  <div className="detail-value detail-total">
                    ${viewOrder.total_amount.toFixed(2)}
                  </div>
                </div>
              </div>

              <h3 className="detail-section-title">Line Items</h3>
              <div className="detail-table-wrap">
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th className="num">Unit Price</th>
                        <th className="num">Qty</th>
                        <th className="num">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewOrder.items.map((item) => (
                        <tr key={item.id}>
                          <td className="cell-primary">{item.product_name || `#${item.product_id}`}</td>
                          <td>
                            <span className="sku-pill">{item.product_sku || '—'}</span>
                          </td>
                          <td className="num cell-muted">${item.unit_price.toFixed(2)}</td>
                          <td className="num cell-muted">{item.quantity}</td>
                          <td className="num cell-primary">
                            ${(item.unit_price * item.quantity).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn btn-ghost" onClick={() => setViewOrder(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
