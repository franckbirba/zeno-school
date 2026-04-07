import { OAuth2Client } from 'google-auth-library';

// Create Google OAuth client
let googleOAuthClient = null;

export function getGoogleClient() {
  if (!googleOAuthClient) {
    if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
      console.warn('   Google OAuth is not configured. Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env');
      return null;
    }

    const redirectUri = process.env.GOOGLE_REDIRECT_URI || 'http://localhost:3001/api/auth/google/callback';

    googleOAuthClient = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      redirectUri
    );

    console.log(' Google OAuth client initialized');
  }
  return googleOAuthClient;
}

// Generate authorization URL for OAuth flow
export function getGoogleAuthUrl(redirectUri, state) {
  const client = getGoogleClient();
  if (!client) {
    throw new Error('Google OAuth is not configured');
  }

  const authUrl = client.generateAuthUrl({
    access_type: 'offline',
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
    ],
    state,
    redirect_uri: redirectUri,
  });

  return authUrl;
}

// Exchange authorization code for tokens
export async function getGoogleTokens(code, redirectUri) {
  const client = getGoogleClient();
  if (!client) {
    throw new Error('Google OAuth is not configured');
  }

  const { tokens } = await client.getToken({
    code,
    redirect_uri: redirectUri,
  });

  return tokens;
}

// Get user info from Google
export async function getGoogleUserInfo(accessToken) {
  const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user info from Google');
  }

  return await response.json();
}

export default {
  getGoogleClient,
  getGoogleAuthUrl,
  getGoogleTokens,
  getGoogleUserInfo,
};
