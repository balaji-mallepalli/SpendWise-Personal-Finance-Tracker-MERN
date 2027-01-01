import { useState, useEffect } from 'react';
import { Download, Plus } from 'lucide-react';
import AlertBanner from '../components/AlertBanner';
import EmptyState from '../components/EmptyState';
import Ledger from '../components/Ledger';
import Page from '../components/Page';
import TransactionForm from '../components/TransactionForm';
import { Button } from '../components/ui/button';
import { getAccounts } from '../services/accountService';
import { getCategories } from '../services/categoryService';
import { getTransactions, createTransaction, updateTransaction, deleteTransaction, exportTransactions } from '../services/transactionService';

const byId = (items) => Object.fromEntries(items.map((item) => [item.id, item]));

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTxn, setEditingTxn] = useState(null);

  const fetchTransactions = async () => {
    try {
      const [txns, categories, accounts] = await Promise.all([getTransactions(), getCategories(), getAccounts()]);
      const categoryById = byId(categories.data);
      const accountById = byId(accounts.data);
      setTransactions(txns.data.map((txn) => ({
        ...txn,
        category: categoryById[txn.category_id],
        account: accountById[txn.account_id],
      })));
    } catch (err) {
      console.error('Failed to load transactions', err);
      setError('Could not load your transactions. Refresh the page to try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const handleExport = async () => {
    try {
      const res = await exportTransactions();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'transactions.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed', err);
      setError('Could not export your transactions');
    }
  };

  const openForm = (txn = null) => {
    setEditingTxn(txn);
    setIsModalOpen(true);
  };

  const handleSave = async (data) => {
    if (editingTxn) {
      await updateTransaction(editingTxn.id, data);
    } else {
      await createTransaction(data);
    }
    setIsModalOpen(false);
    fetchTransactions();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await deleteTransaction(id);
      fetchTransactions();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not delete the transaction');
    }
  };

  const addButton = (
    <Button type="button" onClick={() => openForm()}>
      <Plus size={16} strokeWidth={1.5} /> Add transaction
    </Button>
  );

  return (
    <Page
      title="Transactions"
      description="Everything you have earned and spent, by day"
      actions={transactions.length > 0 && (
        <>
          <Button type="button" variant="secondary" onClick={handleExport}>
            <Download size={16} strokeWidth={1.5} /> Export CSV
          </Button>
          {addButton}
        </>
      )}
    >
      {error && <AlertBanner message={error} type="danger" onClose={() => setError('')} />}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading</p>
      ) : transactions.length === 0 ? (
        <EmptyState title="No transactions yet">{addButton}</EmptyState>
      ) : (
        <Ledger transactions={transactions} onEdit={openForm} onDelete={handleDelete} />
      )}

      {isModalOpen && (
        <TransactionForm initialData={editingTxn} onSubmit={handleSave} onCancel={() => setIsModalOpen(false)} />
      )}
    </Page>
  );
}
