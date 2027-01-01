import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import AlertBanner from '../components/AlertBanner';
import BudgetProgressBar from '../components/BudgetProgressBar';
import EmptyState from '../components/EmptyState';
import Modal from '../components/Modal';
import Page from '../components/Page';
import { Button } from '../components/ui/button';
import { getBudgetStatus, createBudget, deleteBudget } from '../services/budgetService';
import { getCategories } from '../services/categoryService';

export default function Budgets() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const [categoryId, setCategoryId] = useState('');
  const [limit, setLimit] = useState('');
  const [error, setError] = useState('');
  const [pageError, setPageError] = useState('');

  const fetchData = async () => {
    try {
      const [budRes, catRes] = await Promise.all([getBudgetStatus(), getCategories()]);
      setBudgets(budRes.data);
      setCategories(catRes.data);
      if (catRes.data.length > 0) setCategoryId(catRes.data[0].id);
    } catch (err) {
      console.error('Failed to load budgets', err);
      setPageError('Could not load your budgets. Refresh the page to try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!categoryId || !limit) return setError('Choose a category and enter a limit');
    
    try {
      await createBudget({
        category_id: categoryId,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        limit_amount: parseFloat(limit)
      });
      setIsModalOpen(false);
      setLimit('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not create the budget');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try {
      await deleteBudget(id);
      fetchData();
    } catch (err) {
      setPageError(err.response?.data?.detail || 'Could not delete the budget');
    }
  };

  const addButton = (
    <Button type="button" onClick={() => { setError(''); setIsModalOpen(true); }}>
      <Plus size={16} strokeWidth={1.5} /> Add budget
    </Button>
  );
  const month = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

  return (
    <Page title="Budgets" description={`Spending limits for ${month}`} actions={budgets.length > 0 && addButton}>
      {pageError && <AlertBanner message={pageError} type="danger" onClose={() => setPageError('')} />}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading</p>
      ) : budgets.length === 0 ? (
        <EmptyState title="No budgets for this month yet">{addButton}</EmptyState>
      ) : (
        <div className="divide-y rounded-xl border bg-card">
          {budgets.map((budget) => (
            <BudgetProgressBar key={budget.id} budget={budget} onDelete={() => handleDelete(budget.id)} />
          ))}
        </div>
      )}

      {isModalOpen && (
        <Modal title="Add budget" onClose={() => setIsModalOpen(false)}>
          {error && <AlertBanner message={error} type="danger" />}
          <form onSubmit={handleSave} className="space-y-5">
            <div>
              <label htmlFor="budget-category">Category</label>
              <select id="budget-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="budget-limit">Monthly limit (₹)</label>
              <input id="budget-limit" type="number" inputMode="numeric" min="1" step="1" required value={limit} onChange={(e) => setLimit(e.target.value)} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
              <Button type="submit">Add budget</Button>
            </div>
          </form>
        </Modal>
      )}
    </Page>
  );
}
