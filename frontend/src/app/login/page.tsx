'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { FormEvent, Suspense, useEffect, useState } from 'react';
import { LogoMark } from '@/components/Icons';
import { apiRequest } from '@/lib/client-api';
import { siteConfig } from '@/lib/site-config';

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [googleEnabled, setGoogleEnabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<{ google: boolean }>('/auth/providers')
      .then((res) => setGoogleEnabled(res.google))
      .catch(() => {});
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      router.push(nextPath.startsWith('/') ? nextPath : '/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card mx-auto max-w-md p-6 sm:p-8">
      <div className="mb-5 flex flex-col items-center text-center">
        <LogoMark className="h-10 w-10" />
        <h1 className="mt-3 text-2xl font-bold text-ink">Sign in to {siteConfig.name}</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Only needed to add or manage listings. Searching for free food never requires an account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-ink">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
          />
        </div>
        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>

      {googleEnabled ? (
        <div className="mt-4 border-t border-border pt-4">
          <a
            href={`${siteConfig.apiPublicBase}/auth/google`}
            className="btn-secondary w-full"
          >
            Continue with Google
          </a>
        </div>
      ) : null}

      <p className="mt-5 text-center text-sm text-ink-muted">
        New to {siteConfig.name}?{' '}
        <Link href="/register" className="font-semibold text-brand hover:underline">
          Create a free account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <Suspense fallback={<div className="text-center text-sm text-ink-muted">Loading...</div>}>
        <LoginFormInner />
      </Suspense>
    </div>
  );
}
