'use client';

import Link from 'next/link';
import { Suspense, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { callVoweApi } from '@/lib/vowe-api';

function ResetForm() {
  const params = useSearchParams();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await callVoweApi('resetPassword', { resetToken: token, newPassword: password });
    setLoading(false);
    if (!res.ok) {
      setError(res.error || 'Token tidak valid atau kedaluwarsa.');
      return;
    }
    setDone(true);
  }

  return (
    <div className="card" style={{ width: 'min(100%, 440px)', padding: 34 }}>
      <Link href="/login" className="eyebrow">
        ← KEMBALI KE LOGIN
      </Link>
      <h1 className="serif" style={{ fontSize: 34, fontWeight: 400, margin: '12px 0 8px' }}>
        Atur Ulang Password
      </h1>
      {done ? (
        <div style={{ marginTop: 18 }}>
          <p style={{ fontSize: 14, color: '#287a48', lineHeight: 1.7 }}>
            Password Anda berhasil diperbarui. Silakan masuk menggunakan password baru.
          </p>
          <Link href="/login" className="btn" style={{ width: '100%', marginTop: 16 }}>
            Masuk Sekarang
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} style={{ marginTop: 18 }}>
          <label style={{ fontSize: 12 }}>Token Reset</label>
          <input
            className="input"
            required
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="rst_..."
            style={{ margin: '8px 0 16px' }}
          />
          <label style={{ fontSize: 12 }}>Password Baru (minimal 8 karakter)</label>
          <input
            className="input"
            type="password"
            minLength={8}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ margin: '8px 0 18px' }}
          />
          {error && <p style={{ color: '#b42318', fontSize: 12, marginBottom: 12 }}>{error}</p>}
          <button className="btn" disabled={loading} style={{ width: '100%', border: 0, cursor: 'pointer' }}>
            {loading ? 'Menyimpan...' : 'Simpan Password Baru'}
          </button>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef', padding: 20 }}>
      <Suspense fallback={<div className="card" style={{ padding: 30 }}>Memuat...</div>}>
        <ResetForm />
      </Suspense>
    </main>
  );
}
