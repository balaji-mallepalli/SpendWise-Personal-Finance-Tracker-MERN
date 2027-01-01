import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';
import AuthLayout from '../components/AuthLayout';
import GoogleSignIn from '../components/GoogleSignIn';
import PasswordInput from '../components/PasswordInput';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const signIn = async (attempt, fallbackMessage) => {
    setError('');
    setLoading(true);
    try {
      await attempt();
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || fallbackMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    signIn(() => login(email, password), 'Could not sign in. Try again in a moment.');
  };
  const handleGoogle = (credential) => signIn(() => loginWithGoogle(credential), 'Google sign-in failed');

  return (
    <AuthLayout title="Sign in to SpendWise" description="See your accounts, transactions and budgets">
      {error && <AlertBanner message={error} type="danger" />}

      <div className="space-y-6">
        <GoogleSignIn onCredential={handleGoogle} onError={setError} divider="or sign in with email" />

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="email">Email</label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <PasswordInput id="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Signing in' : 'Sign in'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          New to SpendWise?{' '}
          <Link to="/register" className="font-medium text-foreground underline underline-offset-4">Create an account</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
