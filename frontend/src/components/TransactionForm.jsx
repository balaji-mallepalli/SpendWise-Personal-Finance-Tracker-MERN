import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAccounts } from '../services/accountService';
import { getCategories } from '../services/categoryService';
import AlertBanner from './AlertBanner';
import Modal from './Modal';
import { Button } from './ui/button';
import { formatMoney } from '../lib/format';
import { toDateTimeLocal } from '../lib/date';

export default function TransactionForm({ initialData = null, onSubmit, onCancel }) {
  const [type, setType] = useState(initialData?.type || 'expense');
  const [amount, setAmount] = useState(initialData?.amount || '');
  const [accountId, setAccountId] = useState(initialData?.account_id || '');
  const [categoryId, setCategoryId] = useState(initialData?.category_id || '');
  const [date, setDate] = useState(toDateTimeLocal(initialData?.date));
  const [description, setDescription] = useState(initialData?.description || '');

  const [accounts, setAccounts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const [accRes, catRes] = await Promise.all([getAccounts(), getCategories()]);
        setAccounts(accRes.data);
        setCategories(catRes.data);
        if (!initialData) {
          if (accRes.data.length > 0) setAccountId(accRes.data[0].id);
          if (catRes.data.length > 0) setCategoryId(catRes.data[0].id);
        }
      } catch {
        setError('Could not load your accounts and categories');
      } finally {
        setLoading(false);
      }
    };
    fetchOptions();
  }, [initialData]);

  // Income category names — used to filter the dropdown
  const incomeCategories = ['Salary', 'Freelance'];
  const sharedCategories = ['Other'];

  const filteredCategories = categories.filter(cat => {
    if (sharedCategories.includes(cat.name)) return true;
    if (type === 'income') {
      return incomeCategories.includes(cat.name);
    }
    return !incomeCategories.includes(cat.name);
  });

  // When type changes, reset category to first available in filtered list
  useEffect(() => {
    if (filteredCategories.length > 0 && !filteredCategories.find(c => c.id === categoryId)) {
      setCategoryId(filteredCategories[0].id);
    }
  }, [type, categories]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accountId || !categoryId) return setError('Account and Category are required');
    if (parseFloat(amount) <= 0) return setError('Amount must be positive');

    const data = {
      type,
      amount: parseFloat(amount),
      account_id: accountId,
      category_id: categoryId,
      date: new Date(date).toISOString(),
      description,
    };

    setSubmitting(true);
    try {
      await onSubmit(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not save the transaction');
      setSubmitting(false);
    }
  };

  const title = initialData ? 'Edit transaction' : 'Add transaction';

  if (!loading && !error && accounts.length === 0) {
    return (
      <Modal title={title} onClose={onCancel}>
        <p className="text-sm text-muted-foreground">
          Every transaction belongs to an account, like a bank account or cash. Add one first.
        </p>
        <Button asChild className="mt-6 w-full"><Link to="/accounts">Go to accounts</Link></Button>
      </Modal>
    );
  }

  return (
    <Modal title={title} onClose={onCancel}>
      {error && <AlertBanner message={error} type="danger" />}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div role="group" aria-label="Type" className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
            {['expense', 'income'].map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={type === option}
                onClick={() => setType(option)}
                className={`h-8 rounded-md text-sm capitalize transition-colors duration-150 ${
                  type === option ? 'bg-card font-medium' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {option}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="amount">Amount (₹)</label>
            <input id="amount" type="number" inputMode="decimal" min="0.01" step="0.01" required value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>

          <div>
            <label htmlFor="account">Account</label>
            <select id="account" required value={accountId} onChange={(e) => setAccountId(e.target.value)}>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>{acc.name} ({formatMoney(acc.balance)})</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="category">Category</label>
            <select id="category" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {filteredCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="date">Date and time</label>
            <input id="date" type="datetime-local" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div>
            <label htmlFor="description">Description (optional)</label>
            <input id="description" type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
            <Button type="submit" disabled={submitting}>{initialData ? 'Save changes' : 'Add transaction'}</Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
