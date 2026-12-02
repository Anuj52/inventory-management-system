import React, { useState, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import { AlertIcon, CheckIcon, MenuIcon } from './components/Icons';

function App() {
  const [toasts, setToasts] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /** Show a toast that auto-dismisses after 4 seconds. */
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Navbar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <button
          className="nav-toggle"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation menu"
        >
          <MenuIcon size={18} />
        </button>
        <div
          className={`nav-overlay ${sidebarOpen ? 'show' : ''}`}
          onClick={() => setSidebarOpen(false)}
        />

        <main className="main-content">
          <div className="content-inner">
            <Routes>
              <Route path="/" element={<Dashboard toast={toast} />} />
              <Route path="/products" element={<Products toast={toast} />} />
              <Route path="/customers" element={<Customers toast={toast} />} />
              <Route path="/orders" element={<Orders toast={toast} />} />
            </Routes>
          </div>
        </main>
      </div>

      {/* Toast layer */}
      <div className="toast-wrap" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`}>
            {t.type === 'success' ? <CheckIcon size={16} /> : <AlertIcon size={16} />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </BrowserRouter>
  );
}

export default App;
