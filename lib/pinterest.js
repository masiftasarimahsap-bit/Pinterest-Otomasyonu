import axios from 'axios';

const PINTEREST_API_BASE = 'https://api.pinterest.com/v5';
const PINTEREST_OAUTH_URL = 'https://www.pinterest.com/oauth/';

/**
 * Pinterest OAuth yetkilendirme URL'si oluştur
 */
export function getAuthorizationUrl() {
  const params = new URLSearchParams({
    client_id: process.env.PINTEREST_CLIENT_ID,
    redirect_uri: process.env.PINTEREST_REDIRECT_URI,
    response_type: 'code',
    scope: 'boards:read,boards:write,pins:read,pins:write,user_accounts:read',
    state: Math.random().toString(36).substring(7),
  });
  return `${PINTEREST_OAUTH_URL}?${params.toString()}`;
}

/**
 * Authorization code ile access token al
 */
export async function getAccessToken(code) {
  const credentials = Buffer.from(
    `${process.env.PINTEREST_CLIENT_ID}:${process.env.PINTEREST_CLIENT_SECRET}`
  ).toString('base64');

  const response = await axios.post(
    `${PINTEREST_API_BASE}/oauth/token`,
    new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: process.env.PINTEREST_REDIRECT_URI,
    }).toString(),
    {
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );

  return response.data;
}

/**
 * Access token yenile
 */
export async function refreshAccessToken(refreshToken) {
  const credentials = Buffer.from(
    `${process.env.PINTEREST_CLIENT_ID}:${process.env.PINTEREST_CLIENT_SECRET}`
  ).toString('base64');

  const response = await axios.post(
    `${PINTEREST_API_BASE}/oauth/token`,
    new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }).toString(),
    {
      headers: {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    }
  );

  return response.data;
}

/**
 * Kullanıcı bilgilerini al
 */
export async function getUserInfo(accessToken) {
  const response = await axios.get(`${PINTEREST_API_BASE}/user_account`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  return response.data;
}

/**
 * Kullanıcının board'larını listele
 */
export async function getBoards(accessToken) {
  const response = await axios.get(`${PINTEREST_API_BASE}/boards`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    params: { page_size: 50 },
  });
  return response.data.items || [];
}

/**
 * Yeni pin oluştur
 */
export async function createPin(accessToken, { title, description, link, imageUrl, boardId, altText }) {
  const pinData = {
    title: title || '',
    description: description || '',
    board_id: boardId,
    media_source: {
      source_type: 'image_url',
      url: imageUrl,
    },
  };

  if (link) pinData.link = link;
  if (altText) pinData.alt_text = altText;

  const response = await axios.post(`${PINTEREST_API_BASE}/pins`, pinData, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  return response.data;
}
