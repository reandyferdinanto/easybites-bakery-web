'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import { apiRequest, ClientApiError } from '@/lib/client/api';

type LoginFormProps = {
  nextPath: string | null;
};

export function LoginForm({ nextPath }: LoginFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = event.currentTarget;
    const key = String(new FormData(form).get('key') ?? '');
    setPending(true);
    setError('');
    try {
      await apiRequest('/api/login', 'POST', { key });
      form.reset();
      if (nextPath) router.replace(nextPath);
      else router.refresh();
    } catch (caught) {
      setError(
        caught instanceof ClientApiError || caught instanceof Error
          ? caught.message
          : 'Kunci admin belum sesuai.'
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="login" aria-labelledby="login-title">
      <p className="eyebrow">Ruang pengelola</p>
      <h1 id="login-title">Masuk ke dapur</h1>
      <p className="login-lede">
        Gunakan kunci admin untuk mengelola katalog, tips, dan beranda EasyBites.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="key">Kunci admin</label>
          <input
            className="input"
            type="password"
            id="key"
            name="key"
            required
            autoComplete="current-password"
            autoFocus
          />
        </div>

        <p role="alert" className="error">
          {error}
        </p>

        <button className="button cherry login-submit" type="submit" disabled={pending} aria-busy={pending || undefined}>
          Masuk
        </button>
      </form>

      <p className="login-foot">
        Kunci tersimpan sebagai <code>data/admin-key.txt</code> di server. Minta pemilik server
        bila belum punya.
      </p>
    </section>
  );
}
