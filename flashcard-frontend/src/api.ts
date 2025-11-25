const API_URL = '/api';

// Global logout handler - set by AuthContext
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

export async function apiRequest(path: string, options: RequestInit = {}, token?: string) {
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  const text = await res.text();

  // Handle error responses
  if (!res.ok) {
    // If 401 Unauthorized, trigger logout
    if (res.status === 401 && onUnauthorized) {
      onUnauthorized();
    }
    
    let message = res.statusText;
    if (text.length > 0) {
      try {
        const data = JSON.parse(text);
        message = data.message || JSON.stringify(data);
      } catch {
        message = text;
      }
    }
    throw new Error(message);
  }

  // Safely parse JSON if body is not empty
  if (text.length > 0) {
    try {
      return JSON.parse(text);
    } catch {
      return text; // fallback to raw text
    }
  }

  return null; // empty response
}
