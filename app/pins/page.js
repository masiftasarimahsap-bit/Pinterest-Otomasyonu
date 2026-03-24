'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/Sidebar';
import PinCard from '@/components/PinCard';
import UploadZone from '@/components/UploadZone';
import { ToastContainer, useToast } from '@/components/Toast';

export default function PinsPage() {
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [newPin, setNewPin] = useState({ title: '', description: '', image_url: '', link: '' });
  const [previewUrl, setPreviewUrl] = useState('');
  const [filter, setFilter] = useState('all');
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    loadPins();
  }, []);

  async function loadPins() {
    try {
      const res = await fetch('/api/pins');
      const data = await res.json();
      setPins(data.pins || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpload(files) {
    setUploading(true);
    try {
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch('/api/upload', { method: 'POST', body: formData });
        const data = await res.json();

        if (data.url) {
          setPreviewUrl(data.url);
          setNewPin((prev) => ({
            ...prev,
            image_url: data.url,
            title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' '),
          }));
          setShowModal(true);
          if (data.warning) {
            addToast(data.warning, 'error');
          }
        } else {
          addToast(data.error || 'Yükleme başarısız', 'error');
        }
      }
    } catch (err) {
      addToast('Yükleme hatası: ' + err.message, 'error');
    } finally {
      setUploading(false);
    }
  }

  async function handleCreatePin(e) {
    e.preventDefault();
    if (!newPin.title || !newPin.image_url) {
      addToast('Başlık ve görsel gerekli', 'error');
      return;
    }

    try {
      const res = await fetch('/api/pins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newPin),
      });
      const data = await res.json();

      if (res.ok) {
        addToast('Pin kuyruğa eklendi! 📌');
        setShowModal(false);
        setNewPin({ title: '', description: '', image_url: '', link: '' });
        setPreviewUrl('');
        loadPins();
      } else {
        addToast(data.error || 'Pin eklenemedi', 'error');
      }
    } catch (err) {
      addToast('Hata: ' + err.message, 'error');
    }
  }

  async function handleDelete(pinId) {
    try {
      await fetch(`/api/pins?id=${pinId}`, { method: 'DELETE' });
      addToast('Pin silindi');
      loadPins();
    } catch (err) {
      addToast('Silme hatası', 'error');
    }
  }

  const filteredPins = filter === 'all' ? pins : pins.filter((p) => p.status === filter);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Pinler</h1>
          <p>Fotoğraflarınızı yükleyin ve Pinterest paylaşım kuyruğunuzu yönetin</p>
        </div>

        <UploadZone onUpload={handleUpload} uploading={uploading} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '32px 0 20px', position: 'relative', zIndex: 1 }}>
          <div className="section-title" style={{ marginBottom: 0 }}>
            <span className="section-icon">📋</span> Pin Kuyruğu ({filteredPins.length})
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {['all', 'queued', 'posted', 'failed'].map((f) => (
              <button
                key={f}
                className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setFilter(f)}
              >
                {f === 'all' && 'Tümü'}
                {f === 'queued' && '🕐 Sırada'}
                {f === 'posted' && '✅ Paylaşıldı'}
                {f === 'failed' && '❌ Başarısız'}
              </button>
            ))}
          </div>
        </div>

        {filteredPins.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📌</div>
            <div className="empty-title">Henüz pin yok</div>
            <div className="empty-desc">
              Yukarıdaki alana fotoğraf sürükleyerek veya tıklayarak pin eklemeye başlayın.
            </div>
          </div>
        ) : (
          <div className="pin-grid">
            {filteredPins.map((pin) => (
              <PinCard key={pin.id} pin={pin} onDelete={handleDelete} />
            ))}
          </div>
        )}

        {/* Yeni Pin Modal */}
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2>📌 Yeni Pin Ekle</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
              </div>

              <form onSubmit={handleCreatePin}>
                {previewUrl && (
                  <img src={previewUrl} alt="Önizleme" className="image-preview" />
                )}

                <div className="form-group">
                  <label>Başlık *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newPin.title}
                    onChange={(e) => setNewPin({ ...newPin, title: e.target.value })}
                    placeholder="Pinterest pin başlığı"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Açıklama</label>
                  <textarea
                    className="form-textarea"
                    value={newPin.description}
                    onChange={(e) => setNewPin({ ...newPin, description: e.target.value })}
                    placeholder="Pin açıklaması, hashtag'ler ekleyin..."
                  />
                </div>

                <div className="form-group">
                  <label>Etsy Ürün Linki</label>
                  <input
                    type="url"
                    className="form-input"
                    value={newPin.link}
                    onChange={(e) => setNewPin({ ...newPin, link: e.target.value })}
                    placeholder="https://www.etsy.com/listing/..."
                  />
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                    İptal
                  </button>
                  <button type="submit" className="btn btn-primary">
                    📌 Kuyruğa Ekle
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}
