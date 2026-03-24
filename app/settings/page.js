'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { ToastContainer, useToast } from '@/components/Toast';

function SettingsContent() {
  const searchParams = useSearchParams();
  const [settings, setSettings] = useState(null);
  const [authStatus, setAuthStatus] = useState({ connected: false });
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingBoards, setLoadingBoards] = useState(false);
  const [manualToken, setManualToken] = useState('');
  const [savingToken, setSavingToken] = useState(false);
  const { toasts, addToast, removeToast } = useToast();

  useEffect(() => {
    loadData();

    const success = searchParams.get('success');
    const error = searchParams.get('error');
    if (success === 'connected') {
      addToast('Pinterest hesabı başarıyla bağlandı! 🎉');
    }
    if (error) {
      addToast(`Pinterest bağlantı hatası: ${error}`, 'error');
    }
  }, []);

  async function loadData() {
    try {
      const [settingsRes, authRes] = await Promise.all([
        fetch('/api/settings').then((r) => r.json()),
        fetch('/api/auth/status').then((r) => r.json()),
      ]);
      setSettings(settingsRes.settings);
      setAuthStatus(authRes);

      if (authRes.connected) {
        loadBoards();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function loadBoards() {
    setLoadingBoards(true);
    try {
      const res = await fetch('/api/boards');
      const data = await res.json();
      setBoards(data.boards || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingBoards(false);
    }
  }

  async function saveSettings(updates) {
    const updated = { ...settings, ...updates };
    setSettings(updated);

    try {
      await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      addToast('Ayarlar kaydedildi ✅');
    } catch (err) {
      addToast('Kaydetme hatası', 'error');
    }
  }

  async function handleSaveToken() {
    if (!manualToken.trim()) {
      addToast('Lütfen access token girin', 'error');
      return;
    }

    setSavingToken(true);
    try {
      const res = await fetch('/api/auth/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ access_token: manualToken }),
      });
      const data = await res.json();

      if (data.success) {
        addToast('Pinterest token kaydedildi! ✅ Board\'lar yükleniyor...');
        setAuthStatus({ connected: true, saved_at: new Date().toISOString() });
        setManualToken('');
        loadBoards();
      } else {
        addToast(data.error || 'Token kaydedilemedi', 'error');
      }
    } catch (err) {
      addToast('Token kaydetme hatası: ' + err.message, 'error');
    } finally {
      setSavingToken(false);
    }
  }

  async function handleDisconnect() {
    try {
      await fetch('/api/auth/status', { method: 'DELETE' });
      setAuthStatus({ connected: false });
      setBoards([]);
      addToast('Pinterest bağlantısı kaldırıldı');
    } catch (err) {
      addToast('Bağlantı kaldırma hatası', 'error');
    }
  }

  if (loading) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', flexDirection: 'column', gap: '16px' }}>
            <div className="spinner" />
            <div style={{color: 'var(--text-muted)'}}>Yükleniyor...</div>
          </div>
        </main>
      </div>
    );
  }

  if (!settings) {
    return (
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh', flexDirection: 'column', gap: '16px' }}>
            <div style={{color: 'red', fontSize: '2rem'}}>⚠️</div>
            <h3>Ayarlar Yüklenemedi</h3>
            <p style={{color: 'var(--text-muted)'}}>Lütfen sayfayı yenilemeyi deneyin veya sunucunun çalıştığından emin olun.</p>
            <button className="btn btn-primary" onClick={() => window.location.reload()}>Sayfayı Yenile</button>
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
          <h1>Ayarlar</h1>
          <p>Pinterest hesap bağlantısı ve uygulama yapılandırması</p>
        </div>

        {/* Pinterest Bağlantısı */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="section-title">
            <span className="section-icon">📌</span> Pinterest Hesabı
          </div>

          {authStatus.connected ? (
            <div style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px', background: 'var(--bg-glass)', borderRadius: 12, border: '1px solid rgba(0, 200, 83, 0.2)', marginBottom: 16 }}>
                <div className="status-dot" />
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {settings.pinterest_username ? `@${settings.pinterest_username}` : 'Pinterest Bağlı'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Bağlanma: {authStatus.saved_at ? new Date(authStatus.saved_at).toLocaleDateString('tr-TR') : '-'}
                  </div>
                </div>
              </div>
              <button className="btn btn-danger btn-sm" onClick={handleDisconnect}>
                ❌ Bağlantıyı Kaldır
              </button>
            </div>
          ) : (
            <div style={{ marginTop: 16 }}>
              {/* Trial Mode Uyarısı */}
              <div style={{ padding: '14px 18px', background: 'rgba(255, 145, 0, 0.08)', border: '1px solid rgba(255, 145, 0, 0.25)', borderRadius: 12, marginBottom: 20, fontSize: '0.85rem', color: 'var(--accent-orange)', lineHeight: 1.6 }}>
                ⚠️ <strong>Trial Modu:</strong> Pinterest uygulamanız trial erişim modundaysa OAuth çalışmaz. 
                Aşağıdaki alana Pinterest Developer panelinden aldığınız <strong>Erişim Belirtecini (Access Token)</strong> yapıştırın.
              </div>

              {/* Manuel Token Girişi */}
              <div style={{ marginBottom: 20 }}>
                <div className="form-group">
                  <label>🔑 Access Token (Erişim Belirteci)</label>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 10, marginTop: -4 }}>
                    Pinterest Developer panelindeki "Erişim Belirteci Oluşturun" bölümünden "Belirteç oluştur" 
                    butonuna tıklayıp, oluşan token'ı buraya yapıştırın.
                  </p>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <input
                      type="password"
                      className="form-input"
                      value={manualToken}
                      onChange={(e) => setManualToken(e.target.value)}
                      placeholder="pina_XXXXXXXXXXXXXXXXXXXX..."
                      style={{ flex: 1 }}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={handleSaveToken}
                      disabled={savingToken || !manualToken.trim()}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {savingToken ? (
                        <>
                          <span className="spinner" style={{ width: 16, height: 16 }} /> Kaydediliyor...
                        </>
                      ) : (
                        '✅ Token Kaydet'
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* OAuth Alternatif (Standard Access için) */}
              <div style={{ padding: '14px 18px', background: 'var(--bg-glass)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  💡 Standard Access onayınız varsa OAuth ile de bağlanabilirsiniz:
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => window.location.href = '/api/auth/pinterest'}>
                  📌 OAuth ile Bağlan
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Board Seçimi */}
        {authStatus.connected && (
          <div className="card" style={{ marginBottom: 24 }}>
            <div className="section-title">
              <span className="section-icon">📋</span> Varsayılan Board
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
              Pinlerin paylaşılacağı default board'u seçin.
            </p>

            {loadingBoards ? (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div className="spinner" />
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Board'lar yükleniyor...</span>
              </div>
            ) : boards.length > 0 ? (
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <select
                  className="form-select"
                  value={settings.default_board_id}
                  onChange={(e) => {
                    const board = boards.find((b) => b.id === e.target.value);
                    saveSettings({
                      default_board_id: e.target.value,
                      default_board_name: board?.name || '',
                    });
                  }}
                  style={{ maxWidth: 400 }}
                >
                  <option value="">Board seçin...</option>
                  {boards.map((board) => (
                    <option key={board.id} value={board.id}>
                      {board.name}
                    </option>
                  ))}
                </select>
                <button className="btn btn-secondary btn-sm" onClick={loadBoards}>
                  🔄 Yenile
                </button>
              </div>
            ) : (
              <div>
                {/* Trial Mode Bilgisi */}
                <div style={{ padding: '14px 18px', background: 'rgba(255, 145, 0, 0.08)', border: '1px solid rgba(255, 145, 0, 0.25)', borderRadius: 12, marginBottom: 16, fontSize: '0.85rem', color: 'var(--accent-orange)', lineHeight: 1.7 }}>
                  ⚠️ <strong>Trial Modu:</strong> Pinterest uygulamanız trial erişimde olduğu için board'lar API'den yüklenemiyor. 
                  Board ID'sini aşağıdaki yöntemle manuel olarak girin.
                </div>

                {/* Board ID Bulma Rehberi */}
                <div style={{ padding: '14px 18px', background: 'var(--bg-glass)', borderRadius: 12, border: '1px solid var(--border-color)', marginBottom: 16, fontSize: '0.83rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                  <strong style={{ color: 'var(--text-primary)' }}>📌 Board ID Nasıl Bulunur?</strong>
                  <ol style={{ paddingLeft: 18, marginTop: 8, marginBottom: 0 }}>
                    <li><a href="https://www.pinterest.com" target="_blank" rel="noopener" style={{ color: 'var(--pinterest-red)' }}>pinterest.com</a>'a gidin ve board'unuzu açın</li>
                    <li>Board sayfasının URL'sine bakın:<br />
                      <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4, fontSize: '0.8rem' }}>
                        pinterest.com/kullaniciadi/<strong>board-adi</strong>/
                      </code>
                    </li>
                    <li>Aşağıya <strong>kullaniciadi/board-adi</strong> formatında girin (örn: <code style={{ background: 'rgba(255,255,255,0.05)', padding: '2px 6px', borderRadius: 4, fontSize: '0.8rem' }}>johndoe/my-board</code>)</li>
                  </ol>
                </div>

                {/* Manuel Board ID Girişi */}
                <div className="form-group" style={{ marginBottom: 8 }}>
                  <label style={{ fontSize: '0.85rem', marginBottom: 8, display: 'block' }}>Board ID veya Board Yolu</label>
                  <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={settings.default_board_id}
                      onChange={(e) => setSettings({ ...settings, default_board_id: e.target.value })}
                      onBlur={() => saveSettings({ default_board_id: settings.default_board_id })}
                      placeholder="kullaniciadi/board-adi veya Board ID"
                      style={{ flex: 1, maxWidth: 400 }}
                    />
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => saveSettings({ default_board_id: settings.default_board_id })}
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      💾 Kaydet
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={loadBoards}>
                      🔄 Board'ları Yükle
                    </button>
                  </div>
                </div>
                {settings.default_board_id && (
                  <div style={{ fontSize: '0.8rem', color: 'var(--accent-green, #00c853)', marginTop: 8 }}>
                    ✅ Mevcut Board: <strong>{settings.default_board_id}</strong>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Etsy Mağaza */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div className="section-title">
            <span className="section-icon">🛍️</span> Etsy Mağaza
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 16 }}>
            Pinlere otomatik olarak eklenecek varsayılan Etsy mağaza URL'sini ayarlayın.
          </p>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <input
              type="url"
              className="form-input"
              value={settings.etsy_store_url}
              onChange={(e) => setSettings({ ...settings, etsy_store_url: e.target.value })}
              onBlur={() => saveSettings({ etsy_store_url: settings.etsy_store_url })}
              placeholder="https://www.etsy.com/shop/MagazaAdiniz"
              style={{ maxWidth: 500 }}
            />
          </div>
        </div>

        {/* API Kurulum Rehberi */}
        <div className="card">
          <div className="section-title">
            <span className="section-icon">📖</span> Kurulum Rehberi
          </div>
          <div style={{ marginTop: 16, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
            <ol style={{ paddingLeft: 20 }}>
              <li>
                <a href="https://developers.pinterest.com/" target="_blank" rel="noopener" style={{ color: 'var(--pinterest-red)' }}>Pinterest Developers</a> sayfasına gidin ve hesap oluşturun
              </li>
              <li>Yeni bir uygulama oluşturun</li>
              <li>
                <strong>"Erişim Belirteci Oluşturun"</strong> bölümünden <strong>"Belirteç oluştur"</strong> butonuna tıklayın
              </li>
              <li>Oluşan token'ı kopyalayıp yukarıdaki alana yapıştırın</li>
              <li>
                <strong style={{ color: 'var(--accent-orange)' }}>⚠️ Önemli:</strong> Pin paylaşımı yapabilmek için Pinterest'ten <strong>"Standard Access"</strong> onayı almanız gerekir. 
                Trial modda sadece okuma (board listeleme) işlemleri yapılabilir.
              </li>
              <li>
                Standard Access başvurusu için <a href="https://developers.pinterest.com/" target="_blank" rel="noopener" style={{ color: 'var(--pinterest-red)' }}>Pinterest Developers</a> sayfasında 
                uygulamanızın ayarlarından başvuru yapın
              </li>
            </ol>
          </div>
        </div>
      </main>
      <ToastContainer toasts={toasts} removeToast={removeToast} />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
            <div className="spinner" />
          </div>
        </main>
      </div>
    }>
      <SettingsContent />
    </Suspense>
  );
}
