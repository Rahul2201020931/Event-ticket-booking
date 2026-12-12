import axios from 'axios';
import { getToken } from '../lib/session';

/** The one axios instance: attaches the JWT and reports 401s to the auth layer. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api',
  timeout: 15000,
});

let onUnauthorized: (() => void) | null = null;

/** Registered by AuthProvider: clears the session and sends the user to /login. */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

// Login/register return 401 for bad credentials: that is a form error, not an expired session.
const isAuthRequest = (url?: string) => Boolean(url && /\/auth\/(login|register)$/.test(url));

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !isAuthRequest(error.config?.url)
    ) {
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

/** The API's { error: { message } }, or a readable fallback for network failures. */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const apiMessage = (error.response?.data as { error?: { message?: string } } | undefined)?.error
      ?.message;
    if (apiMessage) return apiMessage;
    if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
  }
  return 'Something went wrong. Please try again.';
}

export const isUnauthorized = (error: unknown) =>
  axios.isAxiosError(error) && error.response?.status === 401;
