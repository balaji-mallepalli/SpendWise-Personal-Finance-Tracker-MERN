import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import Modal from './components/Modal';
import { fillMissingDays } from './lib/date';

describe('fillMissingDays', () => {
  it('returns every day up to today, with zero where nothing was spent', () => {
    const rows = [{ date: '2026-12-31', amount: 250 }];
    expect(fillMissingDays(rows, 2, new Date('2027-01-01T10:00:00Z'))).toEqual([
      { date: '2026-12-30', amount: 0 },
      { date: '2026-12-31', amount: 250 },
      { date: '2027-01-01', amount: 0 },
    ]);
  });
});

describe('Modal', () => {
  it('closes on Escape and returns focus to the button that opened it', () => {
    const onClose = vi.fn();
    const opener = document.createElement('button');
    document.body.appendChild(opener);
    opener.focus();

    const { unmount } = render(<Modal title="Add budget" onClose={onClose}><input /></Modal>);
    expect(screen.getByRole('dialog', { name: 'Add budget' })).toHaveFocus();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledOnce();

    unmount();
    expect(opener).toHaveFocus();
    opener.remove();
  });
});
