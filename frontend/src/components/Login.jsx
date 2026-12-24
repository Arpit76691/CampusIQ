import React, { useState, useContext } from 'react';
import axios from 'axios';
import {
  GraduationCap,
  Code2,
  Activity,
  Shield,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [authMode, setAuthMode] = useState('login');
  const [name, setName] = useState('');
  const [role, setRole] = useState('STUDENT');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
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
            : 'Unable to create account. Check password length (min 6 chars).');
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
          ? 'Invalid email or password. Please verify your credentials.'
          : 'Unable to connect to login service. Please try again.');
      setError(msg);
    } finally {
      setLoading(false);
    }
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
      const msg = err.response?.data?.message || 'Unable to reach authentication gateway.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-shell">
        <section className="login-showcase" aria-label="CampusIQ Platform Overview">
          <div>
            <div className="login-brand-row">
              <div className="login-logo-mark" aria-hidden="true">
                <GraduationCap size={18} />
              </div>
              <span className="login-brand-name">CampusIQ</span>
            </div>

            <div className="login-eyebrow">Competitive Coding &amp; Benchmarking</div>

            <h1 className="login-hero-title">
              Structured technical assessment for engineering cohorts.
            </h1>

            <p className="login-hero-desc">
              Author timed coding contests, evaluate multi-language submissions through Kafka pipelines,
              and track real-time standings backed by Redis Sorted Sets.
            </p>
          </div>

          <ul className="login-spec-list">
            <li className="login-spec-item">
              <Code2 size={17} className="login-spec-icon" aria-hidden="true" />
              <div>
                <h4>Integrated Monaco Workspace</h4>
                <p>Java 21, Python 3.12, C++ 20, and JavaScript with custom stdin execution.</p>
              </div>
            </li>

            <li className="login-spec-item">
              <Activity size={17} className="login-spec-icon" aria-hidden="true" />
              <div>
                <h4>Real-Time Rank Streaming</h4>
                <p>Live leaderboard snapshots synchronized over STOMP WebSockets.</p>
              </div>
            </li>

            <li className="login-spec-item">
              <Shield size={17} className="login-spec-icon" aria-hidden="true" />
              <div>
                <h4>Role-Scoped Views</h4>
                <p>Dedicated workflows for Administrators, Faculty authors, and Students.</p>
              </div>
            </li>
          </ul>

          <div className="login-metrics-bar">
            <div className="login-metric">
              <strong>7 Services</strong>
              <span>Spring Boot cluster</span>
            </div>
            <div className="login-metric">
              <strong>O(log N)</strong>
              <span>Redis ZSet ranking</span>
            </div>
            <div className="login-metric">
              <strong>4 Runtimes</strong>
              <span>IDE languages</span>
            </div>
          </div>
        </section>

        <section className="login-container">
          <div className="login-header-mobile">
            <div className="login-logo-mark" aria-hidden="true">
              <GraduationCap size={18} />
            </div>
            <span className="login-brand-name">CampusIQ</span>
          </div>

          <div className="auth-mode-tabs" role="tablist" aria-label="Authentication Mode">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              className={`auth-mode-tab ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('login');
                setError('');
              }}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              className={`auth-mode-tab ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('register');
                setError('');
              }}
            >
              Create Account
            </button>
          </div>

          <div className="login-form-head">
            <h2>{authMode === 'register' ? 'Create account' : 'Sign in'}</h2>
            <p className="login-subtitle">
              {authMode === 'register'
                ? 'Register as a Student or Faculty member to join campus contests.'
                : 'Use your institutional account or choose a demo persona below.'}
            </p>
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
                  <label htmlFor="register-name">Full Name</label>
                  <div className="input-with-icon">
                    <span className="input-leading-icon" aria-hidden="true">
                      <User size={15} />
                    </span>
                    <input
                      id="register-name"
                      type="text"
                      placeholder="Aarav Mehta"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="register-role">Account Role</label>
                  <select
                    id="register-role"
                    className="auth-select"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                  >
                    <option value="STUDENT">Student Competitor</option>
                    <option value="FACULTY">Faculty Instructor</option>
                  </select>
                </div>
              </>
            )}

            <div className="form-group">
              <label htmlFor="login-email">Email Address</label>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Mail size={15} />
                </span>
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@campusiq.com"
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
              <label htmlFor="login-password">Password</label>
              <div className="input-with-icon">
                <span className="input-leading-icon" aria-hidden="true">
                  <Lock size={15} />
                </span>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder={authMode === 'register' ? 'Minimum 6 characters' : 'Enter your password'}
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
              <div className="form-row">
                <label>
                  <input type="checkbox" defaultChecked /> Remember session
                </label>
                <button
                  type="button"
                  className="form-link-btn"
                  onClick={() => setError('Select a demo persona below or contact admin@campusiq.com to reset.')}
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button type="submit" className="btn-login" disabled={loading}>
              {loading
                ? authMode === 'register'
                  ? 'Creating Account…'
                  : 'Authenticating…'
                : authMode === 'register'
                ? 'Create Account'
                : 'Sign In'}
              {!loading && <ArrowRight size={15} aria-hidden="true" />}
            </button>
          </form>

          <div className="persona-selector">
            <div className="persona-title">Quick Demo Access</div>
            <div className="persona-grid">
              <button
                type="button"
                className="persona-btn admin"
                onClick={() => handleQuickLogin('admin@campusiq.com', 'admin123')}
                disabled={loading}
              >
                <span className="role-tag">
                  <ShieldCheck size={12} aria-hidden="true" /> ADMIN
                </span>
                <span className="name-tag">System Admin</span>
              </button>
              <button
                type="button"
                className="persona-btn faculty"
                onClick={() => handleQuickLogin('tester@campusiq.com', 'password123')}
                disabled={loading}
              >
                <span className="role-tag">
                  <BookOpen size={12} aria-hidden="true" /> FACULTY
                </span>
                <span className="name-tag">Prof. Sharma (DSA)</span>
              </button>
              <button
                type="button"
                className="persona-btn student"
                onClick={() => handleQuickLogin('arpit@campusiq.com', 'password123')}
                disabled={loading}
              >
                <span className="role-tag">
                  <GraduationCap size={12} aria-hidden="true" /> STUDENT
                </span>
                <span className="name-tag">Arpit Verma (#2)</span>
              </button>
              <button
                type="button"
                className="persona-btn student"
                onClick={() => handleQuickLogin('priya@campusiq.com', 'password123')}
                disabled={loading}
              >
                <span className="role-tag">
                  <GraduationCap size={12} aria-hidden="true" /> STUDENT
                </span>
                <span className="name-tag">Priya Sharma (#3)</span>
              </button>
            </div>
          </div>

          <p className="login-register">
            Account provisioning: <span>admin@campusiq.com</span>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
