import { useState } from 'react';
import Link from 'next/link';
import Layout from '../components/Layout';
import AuthShell from '../components/auth/AuthShell';
import { forgotPassword } from '../utils/userApi';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);
    try {
      const data = await forgotPassword(email);
      setMessage(data.message);
    } catch (err) {
      setError(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Forgot password" description="Reset your UtilityTools password" canonical="/forgot-password" noindex>
      <AuthShell
        title="Forgot password"
        subtitle="Enter your email and we'll send a reset link."
        footer={<Link href="/login" className="text-sm text-accent underline">Back to sign in</Link>}
      >
        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && <div className="alert-error">{error}</div>}
          {message && <div className="alert-success">{message}</div>}
          <label className="block">
            <span className="label-text">Email</span>
            <input type="email" className="input-field" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      </AuthShell>
    </Layout>
  );
}
