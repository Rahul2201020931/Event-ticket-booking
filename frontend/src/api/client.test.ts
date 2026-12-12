import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { saveSession, clearSession } from '../lib/session';
import { testUser } from '../test/utils';
import { api, getErrorMessage, setUnauthorizedHandler } from './client';

// Replace the network with a fake adapter so the real interceptors run.
function respondWith(status: number, data: unknown = {}) {
  const seen: InternalAxiosRequestConfig[] = [];
  api.defaults.adapter = async (config) => {
    seen.push(config);
    const response = { status, statusText: '', headers: {}, config, data };
    if (status >= 400) throw new AxiosError('fail', 'ERR', config, undefined, response);
    return response;
  };
  return seen;
}

afterEach(() => {
  setUnauthorizedHandler(null);
  clearSession();
});

describe('api client', () => {
  it('attaches the stored JWT as a Bearer token', async () => {
    saveSession({ token: 'abc.def.ghi', user: testUser });
    const seen = respondWith(200, []);

    await api.get('/events');

    expect(AxiosHeaders.from(seen[0].headers).get('Authorization')).toBe('Bearer abc.def.ghi');
  });

  it('reports a 401 on a normal request to the unauthorized handler', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    respondWith(401, { error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token' } });

    await expect(api.get('/bookings/me')).rejects.toBeInstanceOf(AxiosError);
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('does not treat a failed login (401) as an expired session', async () => {
    const handler = vi.fn();
    setUnauthorizedHandler(handler);
    respondWith(401, { error: { message: 'Invalid email or password' } });

    await expect(api.post('/auth/login', {})).rejects.toBeInstanceOf(AxiosError);
    expect(handler).not.toHaveBeenCalled();
  });

  it("extracts the API's error message", async () => {
    respondWith(409, {
      error: { code: 'DUPLICATE_EVENT_CODE', message: 'Event code X already exists' },
    });

    const error = await api.post('/events', {}).catch((e: unknown) => e);

    expect(getErrorMessage(error)).toBe('Event code X already exists');
  });
});
