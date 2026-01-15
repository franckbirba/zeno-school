import * as msal from '@azure/msal-node';

// Create MSAL client
let confidentialClientApplication = null;

export function getMsalClient() {
  if (!confidentialClientApplication) {
    if (!process.env.MICROSOFT_CLIENT_ID || !process.env.MICROSOFT_CLIENT_SECRET) {
      console.warn('⚠️  Microsoft OAuth is not configured. Set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET in .env');
      return null;
    }

    // Create config dynamically to ensure env vars are loaded
    const msalConfig = {
      auth: {
        clientId: process.env.MICROSOFT_CLIENT_ID,
        authority: process.env.MICROSOFT_AUTHORITY || 'https://login.microsoftonline.com/common',
        clientSecret: process.env.MICROSOFT_CLIENT_SECRET,
      },
      system: {
        loggerOptions: {
          loggerCallback(loglevel, message, containsPii) {
            if (process.env.NODE_ENV === 'development') {
              console.log('[MSAL]', message);
            }
          },
          piiLoggingEnabled: false,
          logLevel: process.env.NODE_ENV === 'development' ? msal.LogLevel.Verbose : msal.LogLevel.Warning,
        }
      }
    };

    confidentialClientApplication = new msal.ConfidentialClientApplication(msalConfig);
    console.log('✅ Microsoft OAuth client initialized');
  }
  return confidentialClientApplication;
}

// Generate authorization URL for OAuth flow
export function getAuthUrl(redirectUri, state) {
  const client = getMsalClient();
  if (!client) {
    throw new Error('Microsoft OAuth is not configured');
  }

  const authCodeUrlParameters = {
    scopes: ['user.read', 'email', 'profile', 'openid'],
    redirectUri,
    state,
  };

  return client.getAuthCodeUrl(authCodeUrlParameters);
}

// Exchange authorization code for tokens
export async function acquireTokenByCode(code, redirectUri) {
  const client = getMsalClient();
  if (!client) {
    throw new Error('Microsoft OAuth is not configured');
  }

  const tokenRequest = {
    code,
    scopes: ['user.read', 'email', 'profile', 'openid'],
    redirectUri,
  };

  return await client.acquireTokenByCode(tokenRequest);
}

// Get user info from Microsoft Graph
export async function getUserInfo(accessToken) {
  const response = await fetch('https://graph.microsoft.com/v1.0/me', {
    headers: {
      'Authorization': `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error('Failed to fetch user info from Microsoft Graph');
  }

  return await response.json();
}

export default {
  getMsalClient,
  getAuthUrl,
  acquireTokenByCode,
  getUserInfo,
};
