'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/', icon: '📊', label: 'Dashboard' },
  { href: '/pins', icon: '📌', label: 'Pinler' },
  { href: '/schedule', icon: '⏰', label: 'Zamanlama' },
  { href: '/settings', icon: '⚙️', label: 'Ayarlar' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    fetch('/api/auth/status')
      .then((r) => r.json())
      .then((d) => setConnected(d.connected))
      .catch(() => setConnected(false));
  }, []);

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">📌</div>
        <div className="logo-text">
          Pin<span>Flow</span>
        </div>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${pathname === item.href ? 'active' : ''}`}
          >
            <span className="nav-icon">{item.icon}</span>
            <span className="nav-label">{item.label}</span>
          </Link>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="connection-status">
          <div className={`status-dot ${connected ? '' : 'disconnected'}`} />
          <span className="status-text">
            {connected ? 'Pinterest Bağlı' : 'Bağlı Değil'}
          </span>
        </div>
      </div>
    </aside>
  );
}
