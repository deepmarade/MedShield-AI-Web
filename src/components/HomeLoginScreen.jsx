import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ShieldAlert,
  ShieldCheck
} from 'lucide-react';
import { DEMO_ACCOUNT, loginUser, registerUser } from '../utils/auth.js';

export function HomeLoginScreen({ onAuthenticated, onBrowseGuest }) {
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function switchMode(nextMode) {
    setAuthMode(nextMode);
    setErrorMsg('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);
    try {
      const result =
        authMode === 'login'
          ? await loginUser({ email, password })
          : await registerUser({ name, email, password });

      if (!result.ok) {
        setErrorMsg(result.error);
      } else {
        onAuthenticated(result.session);
      }
    } catch {
      setErrorMsg('Something went wrong while signing in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDemoLogin() {
    setErrorMsg('');
    setSubmitting(true);
    try {
      setEmail(DEMO_ACCOUNT.email);
      setPassword(DEMO_ACCOUNT.password);
      const result = await loginUser({
        email: DEMO_ACCOUNT.email,
        password: DEMO_ACCOUNT.password
      });
      if (result.ok) {
        onAuthenticated(result.session);
      } else {
        setErrorMsg(result.error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_12%_18%,#e0ecff_0%,#f3f6fc_38%,#f8fafc_100%)] text-slate-900">
      <a href="#auth-main" className="skip-link">
        Skip to main content
      </a>

      {/* Top Navigation Bar — faithful to Figure 5.2.1.1 (Report p. 42 / PDF p. 60) */}
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/30"
              aria-hidden="true"
            >
              <Plus className="h-5 w-5 stroke-[2.75]" />
            </span>
            <div>
              <p className="text-sm font-bold leading-tight text-slate-900 sm:text-base">
                MedShield AI
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                Medicine Intelligence
              </p>
            </div>
          </div>

          <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-5">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`rounded-lg px-2.5 py-1.5 text-sm font-medium transition ${
                authMode === 'login'
                  ? 'text-blue-700'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={onBrowseGuest}
              className="hidden rounded-lg px-2.5 py-1.5 text-sm font-medium text-slate-600 transition hover:text-slate-900 sm:inline-flex"
            >
              Quick Scan
            </button>
            <button
              type="button"
              onClick={() => switchMode(authMode === 'login' ? 'register' : 'login')}
              className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
            >
              {authMode === 'login' ? 'Create account' : 'Log in'}
            </button>
          </nav>
        </div>
      </header>

      {/* Split 2-Column Home & Login Workspace */}
      <main
        id="auth-main"
        className="mx-auto flex min-h-[calc(100vh-65px)] max-w-6xl flex-col justify-center px-5 py-10 sm:px-8 lg:py-14"
      >
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Hero Column — mirrors Figure 5.2.1.1 */}
          <section aria-label="About MedShield AI" className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-600" aria-hidden="true" />
              Your Screening Workspace
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl">
                {authMode === 'login' ? (
                  <>
                    Welcome back to
                    <br />
                    <span className="text-blue-600">better verification.</span>
                  </>
                ) : (
                  <>
                    Start your
                    <br />
                    <span className="text-blue-600">medicine check.</span>
                  </>
                )}
              </h1>

              <p className="max-w-lg text-base leading-relaxed text-slate-600">
                Pick up where you left off. Bring clarity to medicine details with an OCR-assisted
                computer-vision workflow built for{' '}
                <strong className="font-semibold text-slate-800">
                  Medicine Detection Using Computer Vision and OCR Technology
                </strong>
                .
              </p>
            </div>

            {/* Two feature highlights matching reference layout */}
            <ul className="space-y-3.5 pt-1">
              <li className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                  <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">One focused workspace</p>
                  <p className="text-sm text-slate-600">
                    Keep medicine checks, OCR label readings, and review notes together.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Built around explainability</p>
                  <p className="text-sm text-slate-600">
                    Make extracted fields, date checks, and uncertainty easier to inspect and discuss.
                  </p>
                </div>
              </li>
            </ul>

            {/* Prominent safety notice */}
            <aside
              aria-label="Safety disclaimer"
              className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-xs leading-relaxed text-amber-950"
            >
              <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
              <p>
                <strong>Informational screening only.</strong> Visible label checks cannot verify
                chemical composition or certify authenticity. Always verify with a{' '}
                <strong>pharmacist or qualified healthcare professional</strong>. No treatment or
                dosage changes are recommended.
              </p>
            </aside>

            <p className="text-xs text-slate-600">
              Final-Year AI/ML Project · Sarangi Milind Patil, Dipiksha Mahendra Gole &amp; Siddhi
              Santosh Pagdhare · Guide: Assistant Professor (To be assigned)
            </p>
          </section>

          {/* Right Elevated Auth Card — mirrors Figure 5.2.1.1 */}
          <section
            aria-labelledby="auth-card-heading"
            className="lg:col-span-6 lg:pl-8"
          >
            <div className="mx-auto w-full max-w-md rounded-3xl border border-slate-200/90 bg-white p-7 shadow-[0_18px_50px_-18px_rgba(15,23,42,0.16)] sm:p-9">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-blue-600">
                {authMode === 'login' ? 'Member Access' : 'New Account'}
              </p>
              <h2
                id="auth-card-heading"
                className="mt-2 text-2xl font-bold tracking-tight text-slate-950"
              >
                {authMode === 'login' ? 'Log in to MedShield' : 'Create your account'}
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                {authMode === 'login'
                  ? 'Enter your account details to continue to the verification workspace.'
                  : 'Register locally in your browser to save scan history per user.'}
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
                {authMode === 'register' && (
                  <div>
                    <label
                      htmlFor="auth-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Full name
                    </label>
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder="e.g., Sarangi Milind Patil"
                      className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="auth-email"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Email address
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setErrorMsg('');
                    }}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password"
                    className="mb-1.5 block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                      required
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorMsg('');
                      }}
                      placeholder={
                        authMode === 'login' ? 'Enter your password' : 'Minimum 6 characters'
                      }
                      className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-4 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-600/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-slate-700"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                      ) : (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                  >
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 transition hover:bg-blue-700 active:scale-[0.99] disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? 'Please wait…'
                      : authMode === 'login'
                      ? 'Log in'
                      : 'Create account'}
                  </span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </form>

              {/* Quick Demo Sign-in Option */}
              <div className="mt-4">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleDemoLogin}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50/70 hover:text-blue-800"
                >
                  Continue with Demo Account ({DEMO_ACCOUNT.email})
                </button>
              </div>

              <div className="mt-5 text-center text-sm text-slate-600">
                {authMode === 'login' ? (
                  <>
                    New to MedShield?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-blue-600 hover:underline"
                    >
                      Log in
                    </button>
                  </>
                )}
              </div>

              {/* Guest link */}
              <div className="mt-2 text-center">
                <button
                  type="button"
                  onClick={onBrowseGuest}
                  className="text-xs font-medium text-slate-500 underline-offset-2 hover:text-slate-800 hover:underline"
                >
                  Preview screening workspace without signing in →
                </button>
              </div>

              {/* Honest local security note matching Figure 5.2.1.1 */}
              <div className="mt-6 flex items-center justify-center gap-1.5 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
                <Lock className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                <span>Demo passwords are stored locally as salted SHA-256 hashes.</span>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
