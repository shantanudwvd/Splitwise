import type { FormEvent } from 'react'

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'

export const AuthPage = ({
  authMode,
  setAuthMode,
  authForm,
  setAuthForm,
  onAuthSubmit,
  note,
}: {
  authMode: 'signin' | 'signup'
  setAuthMode: (mode: 'signin' | 'signup') => void
  authForm: { name: string; email: string; password: string }
  setAuthForm: React.Dispatch<
    React.SetStateAction<{ name: string; email: string; password: string }>
  >
  onAuthSubmit: (event: FormEvent<HTMLFormElement>) => void
  note: string
}) => (
  <div className="auth-page">
    <div className="auth-card">
      <p className="hero__eyebrow">Shared expenses</p>
      <h1>Sign in to start splitting.</h1>
      <p className="hero__lede">
        Create an account to keep your expenses and balances in sync via your MongoDB-backed API at{' '}
        <code>{API_URL}</code>.
      </p>
      {note ? <div className="note">{note}</div> : null}
      <div className="auth-grid">
        <div className="pill-switch" role="group" aria-label="Auth mode">
          <button
            type="button"
            className={authMode === 'signin' ? 'active' : ''}
            onClick={() => setAuthMode('signin')}
          >
            Sign in
          </button>
          <button
            type="button"
            className={authMode === 'signup' ? 'active' : ''}
            onClick={() => setAuthMode('signup')}
          >
            Sign up
          </button>
        </div>
        <form className="stacked auth-form" onSubmit={onAuthSubmit}>
          {authMode === 'signup' ? (
            <div className="field">
              <label htmlFor="auth-name">Name</label>
              <input
                id="auth-name"
                name="name"
                placeholder="Your name"
                value={authForm.name}
                onChange={(event) =>
                  setAuthForm({ ...authForm, name: event.target.value })
                }
              />
            </div>
          ) : null}
          <div className="field">
            <label htmlFor="auth-email">Email</label>
            <input
              id="auth-email"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={authForm.email}
              onChange={(event) =>
                setAuthForm({ ...authForm, email: event.target.value })
              }
            />
          </div>
          <div className="field">
            <label htmlFor="auth-password">Password</label>
            <input
              id="auth-password"
              type="password"
              name="password"
              placeholder="At least 6 characters"
              autoComplete={authMode === 'signin' ? 'current-password' : 'new-password'}
              value={authForm.password}
              onChange={(event) =>
                setAuthForm({ ...authForm, password: event.target.value })
              }
            />
          </div>
          <button type="submit" className="primary wide">
            {authMode === 'signup' ? 'Create account' : 'Sign in'}
          </button>
          <p className="helper small">
            Backed by your own Express + MongoDB API ({API_URL}).
          </p>
        </form>
      </div>
    </div>
  </div>
)
