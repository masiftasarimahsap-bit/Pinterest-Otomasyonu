import { createPin } from './pinterest';
import { getPins, updatePin, getScheduleConfig, saveScheduleConfig, getAuth, getSettings, addToHistory } from './storage';

/**
 * Paylaşım kuyruğundaki bir sonraki pin'i bul
 */
export function getNextPinToPost() {
  const pins = getPins();
  return pins.find((p) => p.status === 'queued');
}

/**
 * Bugünkü paylaşım limitini kontrol et
 */
export function canPostNow() {
  const config = getScheduleConfig();

  if (!config.enabled) return { allowed: false, reason: 'Zamanlama devre dışı' };

  const now = new Date();
  const currentHour = now.getHours();

  // Aktif saat kontrolü
  if (currentHour < config.active_hours.start || currentHour >= config.active_hours.end) {
    return { allowed: false, reason: `Aktif saatler dışında (${config.active_hours.start}:00 - ${config.active_hours.end}:00)` };
  }

  // Günlük limit kontrolü
  const today = now.toISOString().split('T')[0];
  if (config.posts_today_date === today && config.posts_today >= config.daily_limit) {
    return { allowed: false, reason: `Günlük limit doldu (${config.daily_limit})` };
  }

  // Son paylaşımdan beri geçen süre
  if (config.last_post_at) {
    const lastPost = new Date(config.last_post_at);
    const hoursSinceLastPost = (now - lastPost) / (1000 * 60 * 60);
    if (hoursSinceLastPost < config.interval_hours) {
      const remaining = Math.ceil((config.interval_hours - hoursSinceLastPost) * 60);
      return { allowed: false, reason: `Sonraki paylaşıma ${remaining} dakika kaldı` };
    }
  }

  return { allowed: true };
}

/**
 * Bir pin'i Pinterest'e paylaş
 */
export async function postNextPin() {
  const auth = getAuth();
  if (!auth || !auth.access_token) {
    return { success: false, error: 'Pinterest hesabı bağlı değil' };
  }

  const settings = getSettings();
  if (!settings.default_board_id) {
    return { success: false, error: 'Varsayılan board seçilmemiş' };
  }

  const pin = getNextPinToPost();
  if (!pin) {
    return { success: false, error: 'Paylaşılacak pin yok' };
  }

  try {
    const result = await createPin(auth.access_token, {
      title: pin.title,
      description: pin.description,
      link: pin.link || settings.etsy_store_url,
      imageUrl: pin.image_url,
      boardId: settings.default_board_id,
      altText: pin.title,
    });

    // Pin durumunu güncelle
    updatePin(pin.id, {
      status: 'posted',
      pinterest_pin_id: result.id,
      posted_at: new Date().toISOString(),
    });

    // Zamanlama config güncelle
    const config = getScheduleConfig();
    const today = new Date().toISOString().split('T')[0];
    saveScheduleConfig({
      ...config,
      last_post_at: new Date().toISOString(),
      posts_today: config.posts_today_date === today ? config.posts_today + 1 : 1,
      posts_today_date: today,
    });

    // Geçmişe ekle
    addToHistory({
      pin_id: pin.id,
      pinterest_pin_id: result.id,
      title: pin.title,
      image_url: pin.image_url,
      link: pin.link || settings.etsy_store_url,
    });

    return { success: true, pin: result };
  } catch (error) {
    updatePin(pin.id, { status: 'failed', error: error.message });
    return { success: false, error: error.message };
  }
}
