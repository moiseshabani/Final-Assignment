const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export class ApiError extends Error {
  constructor(message, status = 0, fieldErrors = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors; // e.g. { email: 'Already in use' }
  }
}

/**
 * Thin fetch wrapper. Sends cookies (credentials: 'include') so the backend can
 * use an httpOnly session/JWT cookie. Tokens never touch JS or localStorage.
 */
export async function request(path, { method = 'GET', body } = {}) {
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method.toUpperCase());
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      credentials: 'include',
      headers: {
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(isMutation ? { 'X-Requested-With': 'skills-for-hope' } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.');
  }

  const data = res.status === 204 ? null : await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      data?.message ?? `The server returned HTTP ${res.status}. Check that the API server is running and review its logs.`,
      res.status,
      data?.errors ?? {}
    );
  }
  if (res.status !== 204 && data === null) {
    throw new ApiError('The server returned an invalid response. Please try again.', res.status);
  }
  return data;
}
