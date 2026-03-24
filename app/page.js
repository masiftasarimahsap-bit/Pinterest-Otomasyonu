'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import StatsCard from '@/components/StatsCard';
import { ToastContainer, useToast } from '@/components/Toast';

export default function Dashboard() {
  const [pins, setPins] = useState([]);
  const [history, setHistory] = useState([]);
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const [pinsRes, historyRes, scheduleRes] = await Promise.all([
        fetch('/api/pins').then((r) => r.json()),
        fetch('/api/history').then((r) => r.json()),
        fetch('/api/scheduler').then((r) => r.json()),
      ]);
      setPins(pinsRes.pins || []);
      setHistory(historyRes.history || []);
      setSchedule(scheduleRes);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const queuedCount = pins.filter((p) => p.status === 'queued').length;
  const postedCount = pins.filter((p) => p.status === 'posted').length;
  const failedCount = pins.filter((p) => p.status === 'failed').length;

  async function handleManualPost() {
    try {
      const res = await fetch('/api/scheduler', { method: 'PUT' });
      const data = await res.json();
      if (data.success) {
        addToast('Pin başarıyla paylaşıldı! 🎉');
        loadData();
      } else {
        addToast(data.error || 'Paylaşım başarısız', 'error');
      }
    } catch (err) {
      addToast('Bir hata oluştu', 'error');
    }
  }

  function formatTime(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Az önce';
    if (minutes < 60) return `${minutes} dakika önce`;
    if (hours < 24) return `${hours} saat önce`;
    return `${days} gün önce`;
  }

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Dashboard</h1>
          <p>Pinterest paylaşım durumunuza genel bakış</p>
        </div>

        <div className="stats-grid">
          <StatsCard icon="📌" value={pins.length} label="Toplam Pin" color="red" />
          <StatsCard icon="🕐" value={queuedCount} label="Sırada Bekleyen" color="blue" />
          <StatsCard icon="✅" value={postedCount} label="Paylaşılan" color="green" />
          <StatsCard icon="📈" value={history.length} label="Toplam Paylaşım" color="purple" />
        </div>

        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {/* Hızlı İşlemler */}
          <div className="card" style={{ flex: '1 1 320px' }}>
            <div className="section-title">
              <span className="section-icon">⚡</span> Hızlı İşlemler
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 16 }}>
              <button
                className="btn btn-primary"
                onClick={handleManualPost}
                disabled={queuedCount === 0}
                style={{ width: '100%' }}
              >
                🚀 Şimdi Paylaş
              </button>
              <a href="/pins" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center' }}>
                📸 Yeni Pin Ekle
              </a>
              <a href="/schedule" className="btn btn-secondary" style={{ width: '100%', textAlign: 'center' }}>
                ⏰ Zamanlama Ayarları
              </a>
            </div>

            {schedule?.can_post && (
              <div style={{ marginTop: 20, padding: '12px 16px', background: 'var(--bg-glass)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 4 }}>Zamanlama Durumu</div>
                <div style={{ fontSize: '0.85rem', color: schedule.can_post.allowed ? 'var(--accent-green)' : 'var(--text-secondary)' }}>
                  {schedule.can_post.allowed ? '🟢 Paylaşıma hazır' : `🔴 ${schedule.can_post.reason}`}
                </div>
              </div>
            )}
          </div>

          {/* Son Paylaşımlar */}
          <div className="card" style={{ flex: '2 1 400px' }}>
            <div className="section-title">
              <span className="section-icon">📜</span> Son Paylaşımlar
            </div>
            {history.length === 0 ? (
              <div className="empty-state" style={{ padding: '32px 16px' }}>
                <div className="empty-icon">📭</div>
                <div className="empty-title">Henüz paylaşım yok</div>
                <div className="empty-desc">
                  Pin ekleyip zamanlama ayarladığınızda paylaşım geçmişi burada görünecek.
                </div>
              </div>
            ) : (
              <div className="history-list" style={{ marginTop: 16 }}>
                {history.slice(0, 5).map((item, idx) => (
                  <div key={idx} className="history-item">
                    {item.image_url && (
                      <img
                        src={item.image_url}
                        alt={item.title}
                        className="history-image"
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    )}
                    <div className="history-info">
                      <div className="history-title">{item.title}</div>
                      <div className="history-time">{formatTime(item.posted_at)}</div>
                    </div>
                    <span className="pin-status posted">✅ Paylaşıldı</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
