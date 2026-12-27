import { afterAll, beforeAll, expect, test, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import TransactionForm from './components/TransactionForm';
import Register from './pages/Register';
import { toDateTimeLocal } from './lib/date';

const register = vi.fn();
vi.mock('./context/AuthContext', () => ({ useAuth: () => ({ register }) }));
vi.mock('./services/accountService', () => ({
  getAccounts: () => Promise.resolve({ data: [{ id: 'a1', name: 'Bank', balance: 100 }] }),
}));
vi.mock('./services/categoryService', () => ({
  getCategories: () => Promise.resolve({ data: [{ id: 'c1', name: 'Shopping', icon: '🛍️' }] }),
}));

// Run in Indian time so a UTC/local mix-up shows up on any machine
beforeAll(() => { vi.stubEnv('TZ', 'Asia/Kolkata'); });
afterAll(() => { vi.unstubAllEnvs(); });

test('toDateTimeLocal returns local time', () => {
  expect(new Date().getTimezoneOffset()).toBe(-330);
  expect(toDateTimeLocal('2026-12-31T20:00:00.000Z')).toBe('2027-01-01T01:30');
});

test('saving an unchanged transaction keeps its date', async () => {
  const onSubmit = vi.fn().mockResolvedValue();
  const txn = {
    id: 't1', type: 'expense', amount: 50, account_id: 'a1', category_id: 'c1',
    date: '2026-12-27T10:00:00.000Z', description: '',
  };
  render(<TransactionForm initialData={txn} onSubmit={onSubmit} onCancel={() => {}} />);
  fireEvent.click(await screen.findByRole('button', { name: /Update Transaction/i }));
  await waitFor(() => expect(onSubmit).toHaveBeenCalled());
  expect(onSubmit.mock.calls[0][0].date).toBe(txn.date);
});

test('the Register button works again after a failed attempt', async () => {
  register.mockRejectedValueOnce({ response: { data: { detail: 'Email already registered' } } });
  render(<MemoryRouter><Register /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText(/First name/i), { target: { value: 'Jane' } });
  fireEvent.change(screen.getByLabelText(/Last name/i), { target: { value: 'Doe' } });
  fireEvent.change(screen.getByLabelText(/Email/i), { target: { value: 'jane@example.com' } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } });
  fireEvent.click(screen.getByRole('button', { name: /Create free account/i }));

  expect(await screen.findByText('Email already registered')).toBeInTheDocument();
  await waitFor(() =>
    expect(screen.getByRole('button', { name: /Create free account/i })).toBeEnabled()
  );
});
