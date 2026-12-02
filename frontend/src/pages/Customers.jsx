import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import CustomerForm from '../components/CustomerForm';
import { CustomersIcon, PlusIcon, SearchIcon, TrashIcon } from '../components/Icons';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Customers({ toast }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCustomers = useCallback(() => {
    api
      .get('/api/customers')
      .then((r) => setCustomers(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load customers', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSave = async (data) => {
    await api.post('/api/customers', data);
    toast('Customer added');
    setShowForm(false);
    fetchCustomers();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer? Their orders will also be removed.')) return;
    try {
      await api.delete(`/api/customers/${id}`);
      toast('Customer deleted');
      fetchCustomers();
    } catch (err) {
      toast(err.response?.data?.detail || 'Delete failed', 'error');
    }
  };

  const filteredCustomers = customers.filter((c) => {
    const q = searchQuery.toLowerCase();
    return c.full_name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q);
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
          <h1>Customers</h1>
          <p>Customer directory and contact records</p>
        </div>
        <div className="page-actions">
          <button id="add-customer-btn" className="btn btn-primary" onClick={() => setShowForm(true)}>
            <PlusIcon size={14} />
            Add Customer
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="toolbar-left">
            <h2>Directory</h2>
            <span className="table-count">
              {filteredCustomers.length === customers.length
                ? `${customers.length} accounts`
                : `${filteredCustomers.length} of ${customers.length}`}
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
                placeholder="Search name or email…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search customers"
              />
            </div>
          </div>
        </div>

        {customers.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <CustomersIcon size={18} />
            </div>
            <h3>No customers yet</h3>
            <p>Add your first customer to start creating orders.</p>
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              <PlusIcon size={14} />
              Add Customer
            </button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="empty">
            <h3>No matching customers</h3>
            <p>Try searching by a different name or email address.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Joined</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCustomers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="customer-cell">
                        <span className="avatar-chip">{getInitials(c.full_name)}</span>
                        <span className="cell-primary">{c.full_name}</span>
                      </div>
                    </td>
                    <td className="cell-muted">{c.email}</td>
                    <td className="cell-muted">{c.phone || '—'}</td>
                    <td className="cell-muted">
                      {new Date(c.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </td>
                    <td className="num">
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>
                        <TrashIcon size={13} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <CustomerForm
          onClose={() => setShowForm(false)}
          onSave={handleSave}
        />
      )}
    </>
  );
}
