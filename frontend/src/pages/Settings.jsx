import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import AlertBanner from '../components/AlertBanner';
import CategoryIcon from '../components/CategoryIcon';
import GoogleSignIn from '../components/GoogleSignIn';
import Page from '../components/Page';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../lib/format';
import { getCategories, createCategory, deleteCategory } from '../services/categoryService';

export default function Settings() {
  const { user, connectGoogle } = useAuth();
  const [categories, setCategories] = useState([]);
  
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('');
  const [error, setError] = useState('');
  const [googleError, setGoogleError] = useState('');

  const fetchCategories = async () => {
    try {
      const res = await getCategories();
      setCategories(res.data);
    } catch (err) {
      console.error('Failed to load categories', err);
      setError('Could not load your categories. Refresh the page to try again.');
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleConnectGoogle = async (credential) => {
    setGoogleError('');
    try {
      await connectGoogle(credential);
    } catch (err) {
      setGoogleError(err.response?.data?.detail || 'Failed to connect Google');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await createCategory({ name, icon });
      setName('');
      setIcon('');
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not add the category');
    }
  };

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    setError('');
    try {
      await deleteCategory(id);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.detail || 'Could not delete the category');
    }
  };

  return (
    <Page title="Settings" description="Your profile and spending categories">
      <section className="rounded-xl border bg-card p-5">
        <h2 className="text-sm font-medium">Profile</h2>
        <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Name</dt><dd className="mt-1">{user?.name}</dd></div>
          <div className="min-w-0"><dt className="text-muted-foreground">Email</dt><dd className="mt-1 truncate">{user?.email}</dd></div>
          <div><dt className="text-muted-foreground">Joined</dt><dd className="mt-1">{user && formatDate(user.created_at)}</dd></div>
        </dl>
        <div className="mt-6 flex flex-col items-start gap-3">
          {googleError && <AlertBanner message={googleError} type="danger" />}
          {user?.google_connected ? (
            <p className="text-sm text-muted-foreground">Google account connected</p>
          ) : (
            <GoogleSignIn text="continue_with" hint="Connect Google to sign in without your password" onCredential={handleConnectGoogle} onError={setGoogleError} />
          )}
        </div>
      </section>

      <section className="mt-4 rounded-xl border bg-card p-5">
        <h2 className="text-sm font-medium">Categories</h2>
        <form onSubmit={handleCreateCategory} className="mb-6 mt-4 flex flex-wrap items-end gap-3">
          <div className="min-w-48 flex-1">
            <label htmlFor="category-name">New category</label>
            <input id="category-name" type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Subscriptions" />
          </div>
          <div className="w-24">
            <label htmlFor="category-icon">Symbol</label>
            <input id="category-icon" type="text" placeholder="Optional" value={icon} onChange={(e) => setIcon(e.target.value)} />
          </div>
          <Button type="submit">Add</Button>
        </form>
        {error && <AlertBanner message={error} type="danger" />}

        <ul className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <li key={cat.id} className="flex h-14 items-center gap-3 border-t">
              <CategoryIcon name={cat.name} icon={cat.icon} />
              <span className="flex-1 truncate text-sm">{cat.name}</span>
              {cat.user_id ? (
                <Button type="button" variant="ghost" size="icon" aria-label={`Delete ${cat.name}`} onClick={() => handleDeleteCategory(cat.id)}>
                  <X size={16} strokeWidth={1.5} />
                </Button>
              ) : (
                <span className="text-[13px] text-muted-foreground">Built in</span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
