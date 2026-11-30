import React, { useState } from 'react';
import { Camera, LockKeyhole } from 'lucide-react';
import { api } from '../services/api.js';
import { Button, Input } from './ui/index.js';

interface LoginPageProps {
  onLogin: (user: { name: string; email: string; role: string }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const result = await api.login({ email: email.trim(), password });
      localStorage.setItem('fpv_token', result.token);
      onLogin(result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
        <div className="mb-7 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Camera className="h-6 w-6" />
          </span>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">FPV Manager</h1>
            <p className="text-sm text-slate-500">Sign in to your business workspace</p>
          </div>
        </div>

        <form onSubmit={submit} className="space-y-4">
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Email address
            <Input
              type="email"
              autoComplete="username"
              placeholder="owner@aeroshotsfpv.com"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="block space-y-1.5 text-sm font-medium text-slate-700">
            Password
            <Input
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error && <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>}

          <Button type="submit" disabled={submitting} icon={LockKeyhole} className="w-full">
            {submitting ? 'Signing in…' : 'Sign in'}
          </Button>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <div className="flex items-center justify-between font-medium text-slate-800">
              <span>Client / Owner Access</span>
              <button
                type="button"
                onClick={() => {
                  setEmail('owner@aeroshotsfpv.com');
                  setPassword('admin123');
                }}
                className="font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
              >
                Auto-fill
              </button>
            </div>
            <div className="mt-1 space-y-0.5 text-slate-500">
              <p>Email: <code className="rounded bg-white px-1 py-0.5 font-mono text-slate-700 border border-slate-200">owner@aeroshotsfpv.com</code></p>
              <p>Password: <code className="rounded bg-white px-1 py-0.5 font-mono text-slate-700 border border-slate-200">admin123</code></p>
            </div>
          </div>
        </form>
      </section>
    </main>
  );
};
