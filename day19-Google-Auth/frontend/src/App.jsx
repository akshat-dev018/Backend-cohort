import { useCallback, useEffect, useState } from 'react';
import {
  API_BASE_URL,
  GOOGLE_AUTH_URL,
  fetchCurrentUser,
  logoutUser,
} from './api/auth.js';

function getCurrentLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
  };
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function Avatar({ name, src }) {
  const [failed, setFailed] = useState(false);
  const initials = (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  if (src && !failed) {
    return (
      <img
        className="avatar-img"
        src={src}
        alt={name || 'User avatar'}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    );
  }

  return <div className="avatar-fallback">{initials || '?'}</div>;
}

export default function App() {
  const [location, setLocation] = useState(getCurrentLocation);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyAction, setBusyAction] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [networkError, setNetworkError] = useState(null);

  const navigate = useCallback((to) => {
    window.history.pushState({}, '', to);
    setLocation(getCurrentLocation());
  }, []);

  useEffect(() => {
    const onPopState = () => setLocation(getCurrentLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const checkSession = useCallback(async () => {
    setBusyAction('me');
    setNetworkError(null);
    try {
      const result = await fetchCurrentUser();
      setLastResult({ endpoint: 'GET /auth/me', ...result });
      if (result.ok && result.data?.user) {
        setUser(result.data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
      setLastResult(null);
      setNetworkError(
        err?.message || `Could not reach backend at ${API_BASE_URL}`
      );
    } finally {
      setLoading(false);
      setBusyAction(null);
    }
  }, []);

  useEffect(() => {
    checkSession();
  }, [checkSession]);

  const handleGoogleLogin = () => {
    // Full browser navigation is required for OAuth redirect + cookie flow
    window.location.href = GOOGLE_AUTH_URL;
  };

  const handleLogout = async () => {
    setBusyAction('logout');
    setNetworkError(null);
    try {
      const result = await logoutUser();
      setLastResult({ endpoint: 'POST /auth/logout', ...result });
      if (result.ok) {
        setUser(null);
        navigate('/login');
      }
    } catch (err) {
      setNetworkError(
        err?.message || `Could not reach backend at ${API_BASE_URL}`
      );
    } finally {
      setBusyAction(null);
    }
  };

  const searchParams = new URLSearchParams(location.search);
  const authError = searchParams.get('error');
  const isDashboard = location.pathname === '/dashboard';

  return (
    <div className="page">
      <header className="topbar">
        <div className="brand">
          <span className="brand-dot" />
          <span>Day 19 · Google OAuth Tester</span>
        </div>
        <nav className="nav-tabs" aria-label="Views">
          <button
            type="button"
            className={`nav-tab ${!isDashboard ? 'active' : ''}`}
            onClick={() => navigate('/login')}
          >
            Login
          </button>
          <button
            type="button"
            className={`nav-tab ${isDashboard ? 'active' : ''}`}
            onClick={() => navigate('/dashboard')}
          >
            Dashboard
          </button>
        </nav>
      </header>

      <main className="container">
        <section className="card">
          <div className="meta-row">
            <span className="pill">API: {API_BASE_URL}</span>
            <span className={`pill ${user ? 'pill-success' : 'pill-muted'}`}>
              {loading
                ? 'Checking session...'
                : user
                  ? 'Authenticated (cookie active)'
                  : 'Not signed in'}
            </span>
          </div>

          {authError && (
            <div className="alert alert-error" role="alert">
              <strong>Google authentication failed:</strong> Redirected with{' '}
              <code>?error={authError}</code>. Check your Google OAuth
              credentials, callback URL, and backend logs.
            </div>
          )}

          {networkError && (
            <div className="alert alert-warn" role="alert">
              <strong>Backend unreachable:</strong> {networkError}. Make sure
              the backend server is running on <code>{API_BASE_URL}</code> and
              CORS allows <code>{window.location.origin}</code>.
            </div>
          )}

          {!isDashboard ? (
            <div className="view-body">
              <h1>Test Google Sign-In</h1>
              <p className="subtitle">
                Starts the Passport Google OAuth 2.0 flow at{' '}
                <code>/auth/google</code>, receives the HTTP-only JWT cookie on
                callback, and redirects to <code>/dashboard</code>.
              </p>

              {user ? (
                <div className="signed-in-box">
                  <div className="user-summary">
                    <Avatar name={user.name} src={user.avatar} />
                    <div>
                      <div className="user-name">{user.name || 'No name'}</div>
                      <div className="user-email">{user.email}</div>
                    </div>
                  </div>
                  <div className="actions-row">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => navigate('/dashboard')}
                    >
                      Open Dashboard
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleLogout}
                      disabled={busyAction !== null}
                    >
                      {busyAction === 'logout' ? 'Logging out...' : 'Log Out'}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="actions-stack">
                  <button
                    type="button"
                    className="btn btn-google"
                    onClick={handleGoogleLogin}
                    disabled={busyAction === 'logout'}
                  >
                    <GoogleIcon />
                    <span>Continue with Google</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={checkSession}
                    disabled={busyAction !== null}
                  >
                    {busyAction === 'me'
                      ? 'Checking /auth/me...'
                      : 'Verify Session (GET /auth/me)'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="view-body">
              <h1>Dashboard</h1>
              <p className="subtitle">
                Protected view backed by <code>GET /auth/me</code> using the{' '}
                <code>token</code> HTTP-only cookie.
              </p>

              {loading ? (
                <div className="empty-state">Verifying session cookie...</div>
              ) : user ? (
                <>
                  <div className="profile-card">
                    <Avatar name={user.name} src={user.avatar} />
                    <div className="profile-fields">
                      <div className="user-name">{user.name || 'Unnamed User'}</div>
                      <div className="user-email">{user.email}</div>
                      <dl className="details-grid">
                        <div>
                          <dt>User ID</dt>
                          <dd>
                            <code>{user._id}</code>
                          </dd>
                        </div>
                        <div>
                          <dt>Google ID</dt>
                          <dd>
                            <code>{user.googleId || '—'}</code>
                          </dd>
                        </div>
                        <div>
                          <dt>Created</dt>
                          <dd>
                            {user.createdAt
                              ? new Date(user.createdAt).toLocaleString()
                              : '—'}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <div className="actions-row">
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={checkSession}
                      disabled={busyAction !== null}
                    >
                      {busyAction === 'me' ? 'Refreshing...' : 'Refresh /auth/me'}
                    </button>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={handleLogout}
                      disabled={busyAction !== null}
                    >
                      {busyAction === 'logout' ? 'Logging out...' : 'Log Out'}
                    </button>
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <p>
                    You are not authenticated. Sign in with Google to receive
                    your session cookie and view your profile.
                  </p>
                  <div className="actions-row">
                    <button
                      type="button"
                      className="btn btn-google"
                      onClick={handleGoogleLogin}
                    >
                      <GoogleIcon />
                      <span>Continue with Google</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => navigate('/login')}
                    >
                      Go to Login
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <section className="card debug-card">
          <div className="debug-header">
            <h2>Last API Response</h2>
            {lastResult && (
              <span
                className={`status-badge ${
                  lastResult.ok ? 'status-ok' : 'status-err'
                }`}
              >
                {lastResult.endpoint} → {lastResult.status}
              </span>
            )}
          </div>
          <pre className="json-box">
            {lastResult
              ? JSON.stringify(lastResult.data, null, 2)
              : 'No response recorded yet.'}
          </pre>
        </section>
      </main>
    </div>
  );
}
