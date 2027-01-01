import { useState, useEffect } from 'react';
import { CreditCard, Landmark, Plus, Smartphone, Trash2, Wallet } from 'lucide-react';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Page from '../components/Page';
import { Button } from '../components/ui/button';
import { formatMoney } from '../lib/format';
import { getAccounts, createAccount, deleteAccount } from '../services/accountService';

const accountTypes = {
  bank: { label: 'Bank', icon: Landmark },
  cash: { label: 'Cash', icon: Wallet },
  credit: { label: 'Credit card', icon: CreditCard },
  upi: { label: 'UPI or wallet', icon: Smartphone },
};

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [name, setName] = useState('');
  const [type, setType] = useState('bank');
  const [balance, setBalance] = useState('0');
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');

  const fetchAccounts = async () => {
    try {
      const res = await getAccounts();
      setAccounts(res.data);
    } catch (err) {
      console.error('Failed to load accounts', err);
      setPageError('Could not load your accounts. Refresh the page to try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name) return setError('Name is required');
    
    try {
      await createAccount({ name, type, balance: parseFloat(balance) || 0 });
      setIsModalOpen(false);
      setName('');
      setBalance('0');
      fetchAccounts();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not add the account');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this account?')) return;
    setPageError('');
    try {
      await deleteAccount(id);
      fetchAccounts();
    } catch (err) {
      setPageError(err.response?.data?.detail || 'Could not delete the account');
    }
  };

  const addButton = (
    <Button type="button" onClick={() => { setError(''); setIsModalOpen(true); }}>
      <Plus size={16} strokeWidth={1.5} /> Add account
    </Button>
  );
  const total = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <Page title="Accounts" description="Balances update as you record transactions" actions={accounts.length > 0 && addButton}>
      {pageError && <AlertBanner message={pageError} type="danger" onClose={() => setPageError('')} />}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading</p>
      ) : accounts.length === 0 ? (
        <EmptyState title="Add a bank account, card, wallet or cash to start">{addButton}</EmptyState>
      ) : (
        <div className="rounded-xl border bg-card">
          <ul className="divide-y">
            {accounts.map((acc) => {
              const { label, icon: Icon } = accountTypes[acc.type];
              return (
                <li key={acc.id} className="flex items-center gap-3 px-4 py-4 sm:px-5">
                  <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <Icon size={18} strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h2 className="truncate text-sm font-medium">{acc.name}</h2>
                    <p className="text-[13px] leading-5 text-muted-foreground">{label}</p>
                  </div>
                  <span className="text-base font-medium tabular-nums">{formatMoney(acc.balance)}</span>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${acc.name}`} onClick={() => handleDelete(acc.id)} className="-mr-2">
                    <Trash2 size={16} strokeWidth={1.5} />
                  </Button>
                </li>
              );
            })}
          </ul>
          <p className="flex justify-between border-t py-4 pl-4 pr-14 text-sm text-muted-foreground sm:pl-5 sm:pr-15">
            Total <span className="text-base font-medium tabular-nums text-foreground">{formatMoney(total)}</span>
          </p>
        </div>
      )}

      {isModalOpen && (
        <Modal title="Add account" onClose={() => setIsModalOpen(false)}>
          {error && <AlertBanner message={error} type="danger" />}
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label htmlFor="account-name">Account name</label>
              <input id="account-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="HDFC Savings" />
            </div>
            <div>
              <label htmlFor="account-type">Type</label>
              <select id="account-type" value={type} onChange={(e) => setType(e.target.value)} required>
                {Object.entries(accountTypes).map(([value, { label }]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="account-balance">Current balance (₹)</label>
              <input id="account-balance" type="number" inputMode="decimal" step="0.01" required value={balance} onChange={(e) => setBalance(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit">Add account</Button>
            </div>
          </form>
        </Modal>
      )}
    </Page>
  );
}
