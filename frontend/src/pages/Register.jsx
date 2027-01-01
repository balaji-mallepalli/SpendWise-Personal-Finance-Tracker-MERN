import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AlertBanner from '../components/AlertBanner';
import AuthLayout from '../components/AuthLayout';
import GoogleSignIn from '../components/GoogleSignIn';
import PasswordInput from '../components/PasswordInput';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';

export default function Register() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const signUp = async (attempt, fallbackMessage) => {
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
    if (password.length < 6) {
      return setError('Password must be at least 6 characters');
    }
    signUp(
      () => register(`${firstName} ${lastName}`.trim(), email, password),
      'Could not create the account. Try again in a moment.'
    );
  };
  const handleGoogle = (credential) => signUp(() => loginWithGoogle(credential), 'Google sign-in failed');

  return (
    <AuthLayout title="Create your account" description="Start recording what you earn and spend">
      {error && <AlertBanner message={error} type="danger" />}

      <div className="space-y-6">
        <GoogleSignIn text="signup_with" onCredential={handleGoogle} onError={setError} divider="or sign up with email" />

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="firstName">First name</label>
              <Input id="firstName" autoComplete="given-name" required value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            </div>
            <div>
              <label htmlFor="lastName">Last name</label>
              <Input id="lastName" autoComplete="family-name" required value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
          </div>
          <div>
            <label htmlFor="email">Email</label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label htmlFor="password">Password</label>
            <PasswordInput id="password" autoComplete="new-password" aria-describedby="password-hint" required value={password} onChange={(e) => setPassword(e.target.value)} />
            <p id="password-hint" className="mt-2 text-[13px] text-muted-foreground">At least 6 characters</p>
          </div>
          <Button type="submit" disabled={loading} className="w-full">
            {loading ? 'Creating account' : 'Create free account'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">Sign in</Link>
        </p>
      </div>
    </AuthLayout>
  );
}
