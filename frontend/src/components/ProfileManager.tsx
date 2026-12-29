'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { apiRequest } from '@/lib/client-api';
import type { SafeUser } from '@/types';

export function ProfileManager({ user }: { user: SafeUser }) {
  const router = useRouter();
  const [name, setName] = useState(user.name);
  const [preferredLang, setPreferredLang] = useState(user.preferredLang);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    setError('');
    try {
      await apiRequest('/users/me', {
        method: 'PATCH',
        body: JSON.stringify({ name, preferredLang }),
      });
      document.cookie = `annamap_lang=${preferredLang}; path=/; max-age=31536000; SameSite=Lax`;
      setMsg('Profile updated.');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        'Permanently delete and anonymise your account? This action cannot be undone.',
      )
    ) {
      return;
    }
    await apiRequest('/users/me', { method: 'DELETE' });
    router.push('/');
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="card space-y-4 p-6">
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Email (private)</label>
          <input value={user.email} disabled className="input-field bg-surface-muted" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Display name</label>
          <input
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input-field"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-ink">Preferred language</label>
          <select
            value={preferredLang}
            onChange={(e) => setPreferredLang(e.target.value)}
            className="input-field"
          >
            <option value="en">English</option>
            <option value="hi">Hindi (हिन्दी)</option>
            <option value="ml">Malayalam (മലയാളം)</option>
          </select>
        </div>
        {msg ? <p className="text-xs text-brand">{msg}</p> : null}
        {error ? <p className="text-xs text-red-700">{error}</p> : null}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save changes'}
          </button>
          <button type="button" onClick={handleLogout} className="btn-secondary">
            Sign out
          </button>
        </div>
      </form>

      <div className="card border-red-200 p-6">
        <h2 className="text-base font-semibold text-red-800">Delete Account</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Deactivates your login and anonymises your personal information.
        </p>
        <button
          type="button"
          onClick={handleDeleteAccount}
          className="mt-3 rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
        >
          Delete my account
        </button>
      </div>
    </div>
  );
}
