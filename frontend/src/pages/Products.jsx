import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import ProductForm from '../components/ProductForm';
import {
  CloseIcon,
  DownloadIcon,
  EditIcon,
  PlusIcon,
  ProductsIcon,
  SearchIcon,
  TrashIcon,
  UploadIcon,
} from '../components/Icons';

export default function Products({ toast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchProducts = useCallback(() => {
    api
      .get('/api/products')
      .then((r) => setProducts(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load products', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setBulkResult(null);

    try {
      const response = await api.post('/api/products/bulk', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setBulkResult(response.data);
      toast(response.data.message || 'CSV imported successfully');
      fetchProducts();
    } catch (err) {
      setBulkResult({
        error: err.response?.data?.detail || 'Upload failed',
        errors: err.response?.data?.errors || [],
      });
      toast(err.response?.data?.detail || 'CSV upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setShowForm(true);
  };

  const handleSave = async (data) => {
    if (editing) {
      await api.put(`/api/products/${editing.id}`, data);
      toast('Product updated');
    } else {
      await api.post('/api/products', data);
      toast('Product created');
    }
    setShowForm(false);
    fetchProducts();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/api/products/${id}`);
      toast('Product deleted');
      fetchProducts();
    } catch (err) {
      toast(err.response?.data?.detail || 'Delete failed', 'error');
    }
  };

  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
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
          <h1>Products</h1>
          <p>Manage SKUs, pricing, and stock levels</p>
        </div>
        <div className="page-actions">
          <a href="/products_template.csv" download className="btn btn-ghost">
            <DownloadIcon size={14} />
            CSV Template
          </a>
          <label
            htmlFor="csv-upload"
            className="btn btn-ghost"
            style={{ opacity: uploading ? 0.6 : 1, cursor: uploading ? 'not-allowed' : 'pointer' }}
          >
            <UploadIcon size={14} />
            {uploading ? 'Importing…' : 'Import CSV'}
          </label>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleBulkUpload}
            style={{ display: 'none' }}
            disabled={uploading}
          />
          <button id="add-product-btn" className="btn btn-primary" onClick={openCreate}>
            <PlusIcon size={14} />
            Add Product
          </button>
        </div>
      </div>

      <div className="table-card">
        <div className="table-toolbar">
          <div className="toolbar-left">
            <h2>Catalog</h2>
            <span className="table-count">
              {filteredProducts.length === products.length
                ? `${products.length} items`
                : `${filteredProducts.length} of ${products.length}`}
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
                placeholder="Search name or SKU…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
            </div>
          </div>
        </div>

        {bulkResult && (
          <div className={`bulk-banner ${bulkResult.error ? 'is-error' : 'is-success'}`}>
            <button
              type="button"
              className="bulk-banner-close"
              onClick={() => setBulkResult(null)}
              title="Dismiss"
              aria-label="Dismiss import result"
            >
              <CloseIcon size={14} />
            </button>
            {bulkResult.error ? (
              <div>
                <strong>Import Failed:</strong> {bulkResult.error}
              </div>
            ) : (
              <div>
                <strong>Import Complete:</strong> {bulkResult.message}
              </div>
            )}
            {bulkResult.errors && bulkResult.errors.length > 0 && (
              <ul className="bulk-banner-errors">
                {bulkResult.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        {products.length === 0 ? (
          <div className="empty">
            <div className="empty-icon">
              <ProductsIcon size={18} />
            </div>
            <h3>No products yet</h3>
            <p>Add your first product manually or import a CSV file.</p>
            <button className="btn btn-primary" onClick={openCreate}>
              <PlusIcon size={14} />
              Add Product
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty">
            <h3>No matching products</h3>
            <p>Try a different product name or SKU.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th className="num">Price</th>
                  <th className="num">Stock</th>
                  <th>Status</th>
                  <th className="num">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <td className="cell-primary">{p.name}</td>
                    <td>
                      <span className="sku-pill">{p.sku}</span>
                    </td>
                    <td className="num cell-primary">${p.price.toFixed(2)}</td>
                    <td className="num cell-muted">{p.quantity_in_stock}</td>
                    <td>
                      {p.quantity_in_stock === 0 ? (
                        <span className="badge badge-danger">
                          <span className="badge-dot" />
                          Out of Stock
                        </span>
                      ) : p.quantity_in_stock <= 5 ? (
                        <span className="badge badge-warning">
                          <span className="badge-dot" />
                          Low Stock
                        </span>
                      ) : (
                        <span className="badge badge-success">
                          <span className="badge-dot" />
                          In Stock
                        </span>
                      )}
                    </td>
                    <td className="num">
                      <div className="flex items-center gap-sm" style={{ justifyContent: 'flex-end' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}>
                          <EditIcon size={13} />
                          Edit
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p.id)}>
                          <TrashIcon size={13} />
                          Delete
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

      {showForm && (
        <ProductForm
          product={editing}
          onClose={() => setShowForm(false)}
          onSave={handleSave}
        />
      )}
    </>
  );
}
