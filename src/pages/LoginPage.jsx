import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  LogIn,
  UserPlus,
  Mail,
  Lock,
  User,
  Phone,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { BRAND } from '../data/catalogue';
import { useStore } from '../context/StoreContext';

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTarget = searchParams.get('redirect') || '/';
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';

  const { user, login, register, logout } = useStore();

  const [mode, setMode] = useState(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!loginForm.email.trim() || !loginForm.password.trim()) {
      setErrorMsg('Please enter both your email address and password.');
      return;
    }
    setLoading(true);
    try {
      await login({
        email: loginForm.email.trim(),
        password: loginForm.password,
      });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    if (!registerForm.name.trim() || !registerForm.email.trim() || !registerForm.password.trim()) {
      setErrorMsg('Please fill in your name, email, and password.');
      return;
    }
    if (registerForm.password.length < 6) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }
    if (registerForm.password !== registerForm.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await register({
        name: registerForm.name.trim(),
        email: registerForm.email.trim(),
        phone: registerForm.phone.trim(),
        password: registerForm.password,
      });
      navigate(redirectTarget, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || 'Could not create account.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page-shell light-auth-bg page-transition">
      <div className="auth-split-container">
        <div className="auth-brand-panel">
          <BrandLogo onClick={() => navigate('/')} />

          <div className="auth-brand-copy">
            <span className="eyebrow">
              <Sparkles size={14} /> {BRAND.campaign.name}
            </span>
            <h1>{BRAND.heroHeading}</h1>
            <p>{BRAND.tagline}</p>
          </div>

          <div className="auth-showcase-card">
            <img
              src="/images/hero-luxury.jpg"
              alt="Mindful Memories customized albums, frames, calendars, and Polaroids"
            />
            <div className="auth-showcase-caption">
              <span>Photo Albums · Frames · Polaroids · Gift Combos</span>
            </div>
          </div>

          <div className="auth-trust-line">
            <ShieldCheck size={16} />
            <span>15 Years of Legacy · Waterproof Prints · 24–72 Hr Delivery</span>
          </div>
        </div>

        <div className="auth-form-panel">
          {user ? (
            <div className="auth-signed-in-box">
              <span className="eyebrow">Active Session</span>
              <h2>Signed In as {user.name}</h2>
              <p className="auth-muted">{user.email}</p>
              <div className="auth-signed-actions">
                <button
                  type="button"
                  className="btn btn-cream full-width"
                  onClick={() => navigate(redirectTarget)}
                >
                  <span>Continue</span>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-outline-beige full-width"
                  onClick={logout}
                >
                  <span>Logout &amp; Switch Account</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="auth-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'login'}
                  className={`auth-tab-btn ${mode === 'login' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                  }}
                >
                  <LogIn size={16} />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'register'}
                  className={`auth-tab-btn ${mode === 'register' ? 'active' : ''}`}
                  onClick={() => {
                    setMode('register');
                    setErrorMsg('');
                  }}
                >
                  <UserPlus size={16} />
                  <span>Create Account</span>
                </button>
              </div>

              <div className="auth-form-header">
                <h2>
                  {mode === 'login'
                    ? redirectTarget === '/checkout'
                      ? 'Sign In to Complete Checkout'
                      : 'Sign In to Mindful Memories'
                    : 'Create Your Customer Account'}
                </h2>
                <p>
                  {redirectTarget === '/checkout'
                    ? 'Your cart and customizations are preserved. Sign in or create an account to place your order.'
                    : 'Sign in to view your saved addresses, order history, and studio customizations.'}
                </p>
              </div>

              {errorMsg && <div className="auth-error-banner">{errorMsg}</div>}

              {mode === 'login' ? (
                <form className="auth-form" onSubmit={handleLoginSubmit}>
                  <div className="auth-field">
                    <label htmlFor="login-email">Email Address</label>
                    <div className="auth-input-box">
                      <Mail size={16} />
                      <input
                        id="login-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={loginForm.email}
                        onChange={(e) =>
                          setLoginForm({ ...loginForm, email: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="login-password">Password</label>
                    <div className="auth-input-box">
                      <Lock size={16} />
                      <input
                        id="login-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        autoComplete="current-password"
                        placeholder="Enter your password"
                        value={loginForm.password}
                        onChange={(e) =>
                          setLoginForm({ ...loginForm, password: e.target.value })
                        }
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
                    <span>{loading ? 'Signing In...' : 'Sign In'}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              ) : (
                <form className="auth-form" onSubmit={handleRegisterSubmit}>
                  <div className="auth-field">
                    <label htmlFor="reg-name">Full Name</label>
                    <div className="auth-input-box">
                      <User size={16} />
                      <input
                        id="reg-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Enter your full name"
                        value={registerForm.name}
                        onChange={(e) =>
                          setRegisterForm({ ...registerForm, name: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="reg-email">Email Address</label>
                    <div className="auth-input-box">
                      <Mail size={16} />
                      <input
                        id="reg-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={registerForm.email}
                        onChange={(e) =>
                          setRegisterForm({ ...registerForm, email: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <label htmlFor="reg-phone">Phone / WhatsApp (Optional)</label>
                    <div className="auth-input-box">
                      <Phone size={16} />
                      <input
                        id="reg-phone"
                        type="tel"
                        autoComplete="tel"
                        placeholder="+91 ..."
                        value={registerForm.phone}
                        onChange={(e) =>
                          setRegisterForm({ ...registerForm, phone: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="auth-two-col">
                    <div className="auth-field">
                      <label htmlFor="reg-password">Password</label>
                      <div className="auth-input-box">
                        <Lock size={16} />
                        <input
                          id="reg-password"
                          type={showRegPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete="new-password"
                          placeholder="Min. 6 characters"
                          value={registerForm.password}
                          onChange={(e) =>
                            setRegisterForm({ ...registerForm, password: e.target.value })
                          }
                        />
                        <button
                          type="button"
                          className="auth-visibility-btn"
                          aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowRegPassword((prev) => !prev)}
                        >
                          {showRegPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div className="auth-field">
                      <label htmlFor="reg-confirm">Confirm Password</label>
                      <div className="auth-input-box">
                        <Lock size={16} />
                        <input
                          id="reg-confirm"
                          type={showRegPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          autoComplete="new-password"
                          placeholder="Repeat password"
                          value={registerForm.confirmPassword}
                          onChange={(e) =>
                            setRegisterForm({
                              ...registerForm,
                              confirmPassword: e.target.value,
                            })
                          }
                        />
                      </div>
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn btn-cream full-width">
                    <span>{loading ? 'Creating Account...' : 'Create Account & Continue'}</span>
                    <ArrowRight size={16} />
                  </button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
