import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import api from './services/api';
import Login from './pages/Login';
import Register from './pages/Register';
import Settings from './pages/Settings';

// Replace Google's button with a plain one that returns a token
vi.mock('@react-oauth/google', () => ({
  GoogleOAuthProvider: ({ children }) => children,
  GoogleLogin: ({ onSuccess }) => (
    <button onClick={() => onSuccess({ credential: 'google-token' })}>Google</button>
  ),
}));
vi.mock('./services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), defaults: { headers: { common: {} } } },
}));

const user = { id: 'u1', name: 'Jane Doe', email: 'jane@gmail.com', created_at: '2026-01-01T00:00:00Z' };

function open(path) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/dashboard" element={<p>Dashboard page</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client-id');
  api.get.mockImplementation((url) =>
    Promise.resolve({ data: url === '/auth/me' ? { ...user, google_connected: false } : [] })
  );
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

test.each(['/login', '/register'])('Google sign-in on %s opens the dashboard', async (path) => {
  api.post.mockResolvedValue({ data: { access_token: 'jwt', user } });
  open(path);
  fireEvent.click(screen.getByRole('button', { name: 'Google' }));
  expect(await screen.findByText('Dashboard page')).toBeInTheDocument();
  expect(api.post).toHaveBeenCalledWith('/auth/google', { credential: 'google-token' });
  expect(localStorage.getItem('token')).toBe('jwt');
});

test('a refused Google sign-in shows the reason', async () => {
  api.post.mockRejectedValue({ response: { data: { detail: 'You already have an account' } } });
  open('/login');
  fireEvent.click(screen.getByRole('button', { name: 'Google' }));
  expect(await screen.findByText('You already have an account')).toBeInTheDocument();
});

test('the Google button is hidden without a client ID', () => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', '');
  open('/login');
  expect(screen.queryByRole('button', { name: 'Google' })).not.toBeInTheDocument();
  expect(screen.queryByText('or sign in with email')).not.toBeInTheDocument();
});

test('Google can be connected from Settings', async () => {
  localStorage.setItem('token', 'jwt');
  api.post.mockResolvedValue({ data: { ...user, google_connected: true } });
  open('/settings');
  fireEvent.click(await screen.findByRole('button', { name: 'Google' }));
  expect(await screen.findByText('Google account connected')).toBeInTheDocument();
  expect(api.post).toHaveBeenCalledWith('/auth/google/connect', { credential: 'google-token' });
});
