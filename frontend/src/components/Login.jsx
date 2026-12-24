import React, { useState, useContext } from 'react';
import axios from 'axios';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  ChevronDown,
  Sun,
  Moon,
} from 'lucide-react';
import { AuthContext } from '../context/authStore';
import { useTheme } from '../context/themeStore';
import { useNavigate } from 'react-router-dom';
import BrandMark from './BrandMark';
import './Login.css';

const DEMO_ACCOUNTS = [
  { email: 'admin@campusiq.com', pass: 'admin123', role: 'Admin', label: 'System Admin' },
  { email: 'tester@campusiq.com', pass: 'password123', role: 'Faculty', label: 'Prof. Sharma' },
  { email: 'arpit@campusiq.com', pass: 'password123', role: 'Student', label: 'Arpit Verma' },
  { email: 'priya@campusiq.com', pass: 'password123', role: 'Student', label: 'Priya Sharma' },
];

const Login = () => {
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const buildOfflineToken = (userEmail, userName, userRole, userId = 99) => {
    const encodeB64Url = (obj) =>
      btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const header = encodeB64Url({ alg: 'HS256', typ: 'JWT' });
    const payload = encodeB64Url({
      sub: userEmail,
      email: userEmail,
      userId,
      name: userName,
      role: userRole,
    });
    return `${header}.${payload}.offline-demo-preview`;
  };

  const buildOfflineDemoToken = (demoEmail) => {
    const personas = {
      'admin@campusiq.com': { userId: 1, name: 'System Admin', role: 'ADMIN' },
      'tester@campusiq.com': { userId: 2, name: 'Prof. Sharma', role: 'FACULTY' },
      'arpit@campusiq.com': { userId: 3, name: 'Arpit Verma', role: 'STUDENT' },
      'priya@campusiq.com': { userId: 4, name: 'Priya Sharma', role: 'STUDENT' },
    };
    const p = personas[demoEmail] || { userId: 99, name: 'Demo User', role: 'STUDENT' };
    return buildOfflineToken(demoEmail, p.name, p.role, p.userId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const cleanPassword = password;

    if (authMode === 'register') {
      try {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/register`,
          {
            name: name.trim(),
            email: cleanEmail,
            password: cleanPassword,
            role,
          }
        );
        login(response.data.token, response.data.refreshToken);
        navigate('/');
      } catch (err) {
        const status = err.response?.status;
        if (!err.response || [404, 502, 503, 504].includes(status)) {
          login(buildOfflineToken(cleanEmail, name.trim() || 'New User', role), 'offline-demo-refresh');
          navigate('/');
          return;
        }
        const msg =
          err.response?.data?.message ||
          (err.response?.status === 409
            ? 'An account with this email already exists.'
            : 'Unable to create account. Password must be at least 6 characters.');
        setError(msg);
      } finally {
        setLoading(false);
      }
      return;
    }

    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/login`,
        { email: cleanEmail, password: cleanPassword }
      );
      login(response.data.token, response.data.refreshToken);
      navigate('/');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (err.response?.status === 401
          ? 'Invalid email or password. Please check your credentials.'
          : 'Unable to reach authentication service. Please try again.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = async (demoEmail, demoPassword) => {
    setAuthMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/auth/login`,
        { email: demoEmail, password: demoPassword }
      );
      login(response.data.token, response.data.refreshToken);
      navigate('/');
    } catch (err) {
      const status = err.response?.status;
      if (!err.response || [404, 502, 503, 504].includes(status)) {
        login(buildOfflineDemoToken(demoEmail), 'offline-demo-refresh');
        navigate('/');
        return;
      }
      const msg = err.response?.data?.message || 'Unable to sign in with selected account.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <header className="login-topbar">
        <div className="login-brand">
          <BrandMark size={24} />
          <span className="login-brand-name">CampusIQ</span>
          <span className="login-brand-sep" aria-hidden="true">/</span>
          <span className="login-term-label">CS Assessment Portal · 2026</span>
        </div>
        <button
          type="button"
          className="login-theme-btn"
          onClick={toggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Dark mode' : 'Light mode'}
        >
          {theme === 'light' ? <Moon size={15} aria-hidden="true" /> : <Sun size={15} aria-hidden="true" />}
          <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
        </button>
      </header>

      <main className="login-main">
        <div className="login-card">
          <div className="login-status-pill">
            <span className="login-status-dot" aria-hidden="true" />
            <span>Assessment window open · Round 2 active</span>
          </div>

          <div className="login-heading">
            <h1>{authMode === 'register' ? 'Create an account' : 'Sign in to CampusIQ'}</h1>
            <p>
              {authMode === 'register'
                ? 'Enroll with your institutional email to enter scheduled labs and contests.'
                : 'Enter your institutional email and password to open your workspace.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              className={`auth-tab ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('login');
                setError('');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              className={`auth-tab ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('register');
                setError('');
              }}
            >
              Create account
            </button>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            {error && (
              <div className="login-error" role="alert">
                <AlertCircle size={15} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {authMode === 'register' && (
              <>
                <div className="form-group">
                  <label htmlFor="register-name">Full name</label>
                  <div className="input-with-icon">
                    <span className="input-leading-icon" aria-hidden="true">
                      <User size={15} />
                    </span>
                    <input
                      id="register-name"
                      type="text"
                      placeholder="Aarav Mehta"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="register-role">Role</label>
                  <select
                    id="register-role"
                    className="auth-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="STUDENT">Student</option>
                    <option value="FACULTY">Faculty / Teaching Staff</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Mail size={15} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  placeholder="name@campusiq.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck="false"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <div className="form-label-row">
                <label htmlFor="login-password">Password</label>
                {authMode === 'login' && (
                  <button
                    type="button"
                    className="form-link-btn"
                    onClick={() => setError('Contact your course coordinator or open Sandbox accounts below to sign in.')}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Lock size={15} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={authMode === 'register' ? 'At least 6 characters' : '••••••••'}
                  autoComplete={authMode === 'register' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  minLength={authMode === 'register' ? 6 : undefined}
                  required
                />
                <button
                  type="button"
                  className="input-trailing-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {authMode === 'login' && (
              <label className="remember-check">
                <input type="checkbox" defaultChecked /> Keep me signed in on this browser
              </label>
            )}

            <button type="submit" className="btn-login" disabled={loading}>
              {loading
                ? authMode === 'register'
                  ? 'Creating account…'
                  : 'Signing in…'
                : authMode === 'register'
                ? 'Create account'
                : 'Continue'}
              {!loading && <ArrowRight size={15} aria-hidden="true" />}
            </button>
          </form>

          <div className="demo-disclosure">
            <button
              type="button"
              className="demo-disclosure-trigger"
              aria-expanded={demoOpen}
              onClick={() => setDemoOpen((prev) => !prev)}
            >
              <span>Sandbox &amp; evaluation accounts</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`demo-chevron ${demoOpen ? 'open' : ''}`}
              />
            </button>

            {demoOpen && (
              <div className="demo-account-list">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    className="demo-account-row"
                    onClick={() => handleQuickLogin(acc.email, acc.pass)}
                    disabled={loading}
                  >
                    <div className="demo-account-meta">
                      <span className="demo-account-name">{acc.label}</span>
                      <span className="demo-account-email">{acc.email}</span>
                    </div>
                    <span className="demo-account-role">{acc.role}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="login-footnote">
          Course enrollment or SSO issues? Reach out to{' '}
          <span className="login-footnote-code">admin@campusiq.com</span>
        </p>
      </main>
    </div>
  );
};

export default Login;
