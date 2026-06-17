import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '../../components/Layout';
import RetentionNotice from '../../components/auth/RetentionNotice';
import { DownloadLink } from '../../components/tools/shared';
import { useAuth } from '../../context/AuthContext';
import { getDashboardHistory } from '../../utils/userApi';

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString();
}

function formatSize(bytes) {
  if (!bytes && bytes !== 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DashboardPage() {
  const router = useRouter();
  const { authed, checking, user, token, logout } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (checking) return;
    if (!authed) {
      router.replace('/login');
      return;
    }
    setLoading(true);
    getDashboardHistory(token)
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, [authed, checking, token, router]);

  if (checking || (!authed && !error)) {
    return (
      <Layout title="Dashboard" noindex>
        <div className="card p-8 text-center text-muted">Loading...</div>
      </Layout>
    );
  }

  const toolGroups = data?.toolHistory || {};

  return (
    <Layout title="My Dashboard" description="Your UtilityTools activity history" canonical="/dashboard" noindex>
      <header className="mb-8 animate-fade-up">
        <span className="badge">Account</span>
        <h1 className="section-title mt-4">
          Welcome, <span className="gradient-text">{user?.name}</span>
        </h1>
        <p className="section-subtitle mt-2">{user?.email}</p>
      </header>

      <RetentionNotice className="mb-6" />

      <div className="mb-6 flex flex-wrap gap-3">
        <Link href="/" className="btn-secondary">Browse tools</Link>
        <button type="button" className="btn-secondary" onClick={logout}>Sign out</button>
      </div>

      {loading && <div className="card p-6 text-muted">Loading history...</div>}
      {error && <div className="alert-error">{error}</div>}

      {!loading && data && (
        <div className="space-y-8 animate-fade-in">
          <section className="card space-y-4">
            <h2 className="font-display text-xl font-semibold text-heading">Password Generator History</h2>
            {!data.passwordHistory?.length ? (
              <p className="text-sm text-muted">No saved passwords yet. Generate a password while signed in to see it here.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="history-table w-full text-sm">
                  <thead>
                    <tr>
                      <th>Password</th>
                      <th>Tool</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.passwordHistory.map((item) => (
                      <tr key={item.id}>
                        <td className="font-mono">{item.generatedPassword}</td>
                        <td>{item.toolName}</td>
                        <td>{formatDate(item.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-xl font-semibold text-heading">File Tool History</h2>
            {!Object.keys(toolGroups).length ? (
              <div className="card p-6 text-sm text-muted">No file processing history yet.</div>
            ) : (
              Object.entries(toolGroups).map(([toolName, items]) => (
                <div key={toolName} className="card space-y-3">
                  <h3 className="font-semibold text-heading">{toolName}</h3>
                  <div className="overflow-x-auto">
                    <table className="history-table w-full text-sm">
                      <thead>
                        <tr>
                          <th>File</th>
                          <th>Type</th>
                          <th>Size</th>
                          <th>Date</th>
                          <th>Expires</th>
                          <th>Download</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item) => (
                          <tr key={item.id}>
                            <td>{item.originalFileName || '—'}</td>
                            <td>{item.fileType || '—'}</td>
                            <td>{formatSize(item.fileSize)}</td>
                            <td>{formatDate(item.createdAt)}</td>
                            <td>{formatDate(item.expiryDate)}</td>
                            <td>
                              {item.downloadUrl ? (
                                <DownloadLink url={item.downloadUrl} label="Download" filename={item.originalFileName} />
                              ) : (
                                '—'
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </section>
        </div>
      )}
    </Layout>
  );
}
