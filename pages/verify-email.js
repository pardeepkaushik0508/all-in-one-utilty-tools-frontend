import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../components/Layout';
import AuthShell from '../components/auth/AuthShell';
import { useAuth } from '../context/AuthContext';
import { verifyEmail } from '../utils/userApi';
import toast from 'react-hot-toast';

export default function VerifyEmailPage() {
  const router = useRouter();
  const { setSession } = useAuth();
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = typeof router.query.token === 'string' ? router.query.token : '';
    if (!router.isReady) return;
    if (!token) {
      setStatus('error');
      setMessage('Missing verification token.');
      return;
    }

    verifyEmail(token)
      .then((data) => {
        setSession(data.token, data.user);
        setStatus('success');
        setMessage(data.message);
        toast.success('Email verified!');
        setTimeout(() => router.push('/dashboard'), 2000);
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err.message || 'Verification failed.');
      });
  }, [router.isReady, router.query.token, router, setSession]);

  return (
    <Layout title="Verify email" description="Verify your UtilityTools email" canonical="/verify-email" noindex>
      <AuthShell title="Email verification" footer={<Link href="/login" className="text-sm text-accent underline">Sign in</Link>}>
        {status === 'loading' && <p className="text-sm text-muted">Verifying your email...</p>}
        {status === 'success' && <div className="alert-success">{message}</div>}
        {status === 'error' && <div className="alert-error">{message}</div>}
      </AuthShell>
    </Layout>
  );
}
