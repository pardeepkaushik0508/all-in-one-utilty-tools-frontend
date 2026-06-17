import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import AuthShell from '../components/auth/AuthShell';
import { registerUser } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const data = await registerUser({ name, email, password });
      setSuccess(data.message);
      toast.success('Account created — check your email');
      setTimeout(() => router.push('/login'), 2500);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Create account" description="Create your UtilityTools account" canonical="/register" noindex>
      <AuthShell
        title="Create account"
        subtitle="Sign up to save tool history and access your dashboard."
        footer={
          <p className="text-sm text-muted">
            Already have an account? <Link href="/login" className="text-accent underline">Sign in</Link>
          </p>
        }
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <div className="alert-error">{error}</div>}
          {success && <div className="alert-success">{success}</div>}
          <label className="block">
            <span className="label-text">Name</span>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </label>
          <label className="block">
            <span className="label-text">Email</span>
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label className="block">
            <span className="label-text">Password</span>
            <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
          </label>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
      </AuthShell>
    </Layout>
  );
}
