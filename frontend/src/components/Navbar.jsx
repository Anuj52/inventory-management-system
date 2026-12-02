import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  CustomersIcon,
  DashboardIcon,
  LogoMark,
  OrdersIcon,
  ProductsIcon,
} from './Icons';

const links = [
  { to: '/', label: 'Dashboard', icon: DashboardIcon, end: true },
  { to: '/products', label: 'Products', icon: ProductsIcon },
  { to: '/customers', label: 'Customers', icon: CustomersIcon },
  { to: '/orders', label: 'Orders', icon: OrdersIcon },
];

export default function Navbar({ open, onClose }) {
  return (
    <nav className={`navbar ${open ? 'open' : ''}`} aria-label="Primary navigation">
      <div className="navbar-brand">
        <div className="brand-mark">
          <LogoMark size={16} />
        </div>
        <div className="brand-text">
          <h1>InvenTrack</h1>
          <small>Operations</small>
        </div>
      </div>

      <div className="nav-section-label">Workspace</div>
      <ul className="navbar-links">
        {links.map(({ to, label, icon: Icon, end }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={onClose}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      <div className="navbar-footer">Inventory &amp; Order Console</div>
    </nav>
  );
}
