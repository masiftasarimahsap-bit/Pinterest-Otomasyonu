'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import { ToastContainer, useToast } from '@/components/Toast';

export default function SchedulePage() {
  const [config, setConfig] = useState(null);
  const [pins, setPins] = useState([]);
  const [scheduleInfo, setScheduleInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [schedRes, pinsRes] = await Promise.all([
        fetch('/api/scheduler').then((r) => r.json()),
        fetch('/api/pins').then((r) => r.json()),
      ]);
      setConfig(schedRes.config);
      setScheduleInfo(schedRes);
      setPins(pinsRes.pins || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function saveConfig(updates) {
    const updated = { ...config, ...updates };
    setConfig(updated);

    try {
      await fetch('/api/scheduler', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      addToast('Ayarlar kaydedildi ✅');
    } catch (err) {
      addToast('Kaydetme hatası', 'error');
    }
  }

  async function handleManualPost() {
    try {
      const res = await fetch('/api/scheduler', { method: 'PUT' });
      const data = await res.json();
      if (data.success) {
        addToast('Pin paylaşıldı! 🎉');
        loadData();
      } else {
        addToast(data.error || 'Paylaşım başarısız', 'error');
      }
    } catch (err) {
      addToast('Hata oluştu', 'error');
    }
  }

  const queuedPins = pins.filter((p) => p.status === 'queued');

  if (loading || !config) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <div className="spinner" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Zamanlama</h1>
          <p>Otomatik paylaşım ayarlarını yapılandırın</p>
        </div>

        {/* Ana Toggle */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div>
              <div className="section-title" style={{ marginBottom: 4 }}>
                <span className="section-icon">⚡</span> Otomatik Paylaşım
              </div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Kuyruktaki pinleri belirli aralıklarla otomatik olarak paylaş
              </p>
            </div>
            <label className="toggle">
              <input
                type="checkbox"
                checked={config.enabled}
                onChange={(e) => saveConfig({ enabled: e.target.checked })}
              />
              <span className="toggle-slider" />
            </label>
          </div>

          {scheduleInfo?.can_post && (
            <div style={{ marginTop: 16, padding: '12px 16px', background: 'var(--bg-glass)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
              <span style={{ fontSize: '0.85rem', color: scheduleInfo.can_post.allowed ? 'var(--accent-green)' : 'var(--text-secondary)' }}>
                {scheduleInfo.can_post.allowed ? '🟢 Paylaşıma hazır' : `🔴 ${scheduleInfo.can_post.reason}`}
              </span>
            </div>
          )}
        </div>

        {/* Zamanlama Ayarları */}
        <div className="schedule-grid" style={{ marginBottom: 32 }}>
          <div className="schedule-card">
            <div className="schedule-label">Paylaşım Aralığı</div>
            <div className="schedule-value">
              <input
                type="number"
                min="1"
                max="24"
                value={config.interval_hours}
                onChange={(e) => saveConfig({ interval_hours: parseInt(e.target.value) || 1 })}
              />
              <span className="unit">saat aralıklarla</span>
            </div>
          </div>

          <div className="schedule-card">
            <div className="schedule-label">Günlük Limit</div>
            <div className="schedule-value">
              <input
                type="number"
                min="1"
                max="25"
                value={config.daily_limit}
                onChange={(e) => saveConfig({ daily_limit: parseInt(e.target.value) || 1 })}
              />
              <span className="unit">pin / gün</span>
            </div>
          </div>

          <div className="schedule-card">
            <div className="schedule-label">Aktif Saatler (Başlangıç)</div>
            <div className="schedule-value">
              <input
                type="number"
                min="0"
                max="23"
                value={config.active_hours?.start || 9}
                onChange={(e) => saveConfig({ active_hours: { ...config.active_hours, start: parseInt(e.target.value) || 0 } })}
              />
              <span className="unit">:00'dan itibaren</span>
            </div>
          </div>

          <div className="schedule-card">
            <div className="schedule-label">Aktif Saatler (Bitiş)</div>
            <div className="schedule-value">
              <input
                type="number"
                min="0"
                max="23"
                value={config.active_hours?.end || 21}
                onChange={(e) => saveConfig({ active_hours: { ...config.active_hours, end: parseInt(e.target.value) || 23 } })}
              />
              <span className="unit">:00'a kadar</span>
            </div>
          </div>
        </div>

        {/* Bugünkü Durum */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="section-title">
            <span className="section-icon">📊</span> Bugünkü Durum
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginTop: 16 }}>
            <div style={{ padding: '16px', background: 'var(--bg-glass)', borderRadius: 10, border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{config.posts_today || 0}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>Bugün Paylaşılan</div>
            </div>
            <div style={{ padding: '16px', background: 'var(--bg-glass)', borderRadius: 10, border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{config.daily_limit - (config.posts_today || 0)}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>Kalan Hak</div>
            </div>
            <div style={{ padding: '16px', background: 'var(--bg-glass)', borderRadius: 10, border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{queuedPins.length}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>Sırada Bekleyen</div>
            </div>
          </div>
        </div>

        {/* Paylaşım Kuyruğu */}
        <div className="section" style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div className="section-title" style={{ marginBottom: 0 }}>
              <span className="section-icon">📋</span> Paylaşım Kuyruğu
            </div>
            <button
              className="btn btn-primary btn-sm"
              onClick={handleManualPost}
              disabled={queuedPins.length === 0}
            >
              🚀 Şimdi Paylaş
            </button>
          </div>

          {queuedPins.length === 0 ? (
            <div className="empty-state" style={{ padding: '32px 16px' }}>
              <div className="empty-icon">📭</div>
              <div className="empty-title">Kuyruk boş</div>
              <div className="empty-desc">
                Pinler sayfasından fotoğraf yükleyerek kuyruğa pin ekleyin.
              </div>
              <a href="/pins" className="btn btn-secondary" style={{ marginTop: 8 }}>📸 Pin Ekle</a>
            </div>
          ) : (
            <div className="queue-list">
              {queuedPins.map((pin, idx) => (
                <div key={pin.id} className="queue-item">
                  <div className="queue-number">{idx + 1}</div>
                  {pin.image_url && (
                    <img
                      src={pin.image_url}
                      alt={pin.title}
                      className="queue-image"
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  )}
                  <div className="queue-info">
                    <div className="queue-title">{pin.title}</div>
                    {pin.link && <div className="queue-link">🔗 {pin.link}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
