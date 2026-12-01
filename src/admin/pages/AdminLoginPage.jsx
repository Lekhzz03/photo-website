import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Mail, Lock, ArrowRight, User, Eye, EyeOff, KeyRound } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { api } from '../../api/client';
import { useAdmin } from '../AdminContext';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { adminUser, adminLogin, adminSetup } = useAdmin();

  const [checkingSetup, setCheckingSetup] = useState(true);
  const [hasAdmin, setHasAdmin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (adminUser) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [adminUser, navigate]);

  useEffect(() => {
    let active = true;
    api
      .adminSetupStatus()
      .then((res) => {
        if (active) setHasAdmin(Boolean(res?.hasAdmin));
      })
      .catch(() => {
        if (active) setHasAdmin(true);
      })
      .finally(() => {
        if (active) setCheckingSetup(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Administrator email and password are required.');
      return;
    }
    setLoading(true);
    try {
      await adminLogin({ email: email.trim(), password });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Incorrect administrator email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setError('All administrator setup fields are required.');
      return;
    }
    if (password.length < 8) {
      setError('Administrator password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    setLoading(true);
    try {
      await adminSetup({
        name: name.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to initialize administrator account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-shell">
      <div className="admin-login-card">
        <div className="admin-login-head">
          <BrandLogo compact />
          <span className="admin-security-chip">
            <ShieldCheck size={14} />{' '}
            {!hasAdmin ? 'First-Time Administrator Setup' : 'Restricted Administrator Portal'}
          </span>
          <h1>{!hasAdmin ? 'Initialize Studio Administrator' : 'Studio Management Sign In'}</h1>
          <p>
            {!hasAdmin
              ? 'No administrator account exists in the database yet. Create the primary administrator account below. Setup locks permanently once complete.'
              : 'Authorized administrators only. Customer accounts cannot access the administration console.'}
          </p>
        </div>

        {error && <div className="auth-error-banner">{error}</div>}

        {checkingSetup ? (
          <div className="admin-loading">Verifying studio administrator status...</div>
        ) : !hasAdmin ? (
          <form className="auth-form" onSubmit={handleSetup}>
            <div className="auth-field">
              <label htmlFor="setup-admin-name">Administrator Name</label>
              <div className="auth-input-box">
                <User size={16} />
                <input
                  id="setup-admin-name"
                  type="text"
                  required
                  placeholder="Enter full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="setup-admin-email">Administrator Email</label>
              <div className="auth-input-box">
                <Mail size={16} />
                <input
                  id="setup-admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="Enter administrator email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="setup-admin-password">Password (Min. 8 chars)</label>
              <div className="auth-input-box">
                <KeyRound size={16} />
                <input
                  id="setup-admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Create strong password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-visibility-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="setup-admin-confirm">Confirm Password</label>
              <div className="auth-input-box">
                <Lock size={16} />
                <input
                  id="setup-admin-confirm"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Confirm administrator password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-cream full-width">
              <span>{loading ? 'Initializing...' : 'Create Administrator & Continue'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <form className="auth-form" onSubmit={handleLogin}>
            <div className="auth-field">
              <label htmlFor="admin-email">Administrator Email</label>
              <div className="auth-input-box">
                <Mail size={16} />
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="username"
                  placeholder="Enter administrator email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="admin-password">Password</label>
              <div className="auth-input-box">
                <Lock size={16} />
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="Enter administrator password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="auth-visibility-btn"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((prev) => !prev)}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn btn-cream full-width">
              <span>{loading ? 'Verifying...' : 'Sign In to Admin Panel'}</span>
              <ArrowRight size={16} />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
