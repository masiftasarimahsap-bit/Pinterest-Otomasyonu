import { NextResponse } from 'next/server';
import { getAccessToken, getUserInfo } from '@/lib/pinterest';
import { saveAuth, saveSettings, getSettings } from '@/lib/storage';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const error = searchParams.get('error');

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/settings?error=${encodeURIComponent(error)}`
    );
  }

  if (!code) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/settings?error=no_code`
    );
  }

  try {
    const tokenData = await getAccessToken(code);
    saveAuth(tokenData);

    // Kullanıcı bilgilerini kaydet
    try {
      const userInfo = await getUserInfo(tokenData.access_token);
      const settings = getSettings();
      saveSettings({
        ...settings,
        pinterest_username: userInfo.username || '',
      });
    } catch (e) {
      console.log('Could not fetch user info:', e.message);
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/settings?success=connected`
    );
  } catch (error) {
    console.error('Pinterest OAuth error:', error.response?.data || error.message);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/settings?error=${encodeURIComponent(error.message)}`
    );
  }
}
