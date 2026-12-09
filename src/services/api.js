const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL || '').replace(/\/+$/, '');

export function isApiConfigured() {
  return Boolean(API_BASE_URL);
}

export async function apiRequest(path, { token, method = 'GET', body } = {}) {
  if (!API_BASE_URL) {
    throw new Error('Set EXPO_PUBLIC_API_URL in the project .env file, then restart Expo. See README_MONGODB.md.');
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('Could not reach the API. Check that the server is running and your phone and computer share Wi-Fi.');
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'The request could not be completed.');
  return payload;
}
