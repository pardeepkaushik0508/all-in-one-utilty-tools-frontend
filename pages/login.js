import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import AuthShell from '../components/auth/AuthShell';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Welcome back!');
      router.push('/dashboard');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Sign in" description="Sign in to your UtilityTools account" canonical="/login" noindex>
      <AuthShell
        title="Sign in"
        subtitle="Access your dashboard and saved tool history."
        footer={
          <p className="text-sm text-muted">
            No account? <Link href="/register" className="text-accent underline">Create one</Link>
          </p>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <div className="alert-error">{error}</div>}
          <label className="block">
            <span className="label-text">Email</span>
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="block">
            <span className="label-text">Password</span>
            <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </label>
          <div className="text-right">
            <Link href="/forgot-password" className="text-sm text-accent underline">Forgot password?</Link>
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </AuthShell>
    </Layout>
  );
}
