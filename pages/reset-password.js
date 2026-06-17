import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import AuthShell from '../components/auth/AuthShell';
import { resetPassword } from '../utils/userApi';
import toast from 'react-hot-toast';

export default function ResetPasswordPage() {
  const router = useRouter();
  const token = typeof router.query.token === 'string' ? router.query.token : '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const data = await resetPassword(token, password);
      setMessage(data.message);
      toast.success('Password updated');
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      setError(err.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Reset password" description="Choose a new password" canonical="/reset-password" noindex>
      <AuthShell title="Reset password" subtitle="Choose a new secure password." footer={<Link href="/login" className="text-sm text-accent underline">Back to sign in</Link>}>
        {!token ? (
          <div className="alert-error">Invalid reset link. Request a new one from the forgot password page.</div>
        ) : (
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && <div className="alert-error">{error}</div>}
            {message && <div className="alert-success">{message}</div>}
            <label className="block">
              <span className="label-text">New password</span>
              <input type="password" className="input-field" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} autoComplete="new-password" />
            </label>
            <label className="block">
              <span className="label-text">Confirm password</span>
              <input type="password" className="input-field" value={confirm} onChange={(e) => setConfirm(e.target.value)} required minLength={8} autoComplete="new-password" />
            </label>
            <button type="submit" className="btn-primary w-full" disabled={loading}>
              {loading ? 'Updating...' : 'Update password'}
            </button>
          </form>
        )}
      </AuthShell>
    </Layout>
  );
}
