'use client';

import Link from 'next/link';
import { useState } from 'react';
import { callVoweApi } from '@/lib/vowe-api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ message: string; emailConfigured?: boolean } | null>(null);
  const [error, setError] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    const res = await callVoweApi<{ message: string; emailConfigured: boolean }>('forgotPassword', { email });
    setLoading(false);
    if (!res.ok || !res.data) {
      setError(res.error || 'Gagal memproses permintaan reset password.');
      return;
    }
    setResult(res.data);
  }

  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef', padding: 20 }}>
      <div className="card" style={{ width: 'min(100%, 440px)', padding: 34 }}>
        <Link href="/login" className="eyebrow">
          ← KEMBALI KE LOGIN
        </Link>
        <h1 className="serif" style={{ fontSize: 34, fontWeight: 400, margin: '12px 0 8px' }}>
          Lupa Password
        </h1>
        <p style={{ fontSize: 13, color: '#81796e', lineHeight: 1.7, marginBottom: 24 }}>
          Masukkan email terdaftar Anda untuk membuat token reset password yang berlaku selama 30 menit.
        </p>

        <form onSubmit={submit}>
          <label style={{ fontSize: 12 }}>Email Terdaftar</label>
          <input
            className="input"
            type="email"
            required
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ margin: '8px 0 18px' }}
          />
          {error && <p style={{ color: '#b42318', fontSize: 12, marginBottom: 12 }}>{error}</p>}
          {result && (
            <div
              style={{
                padding: 14,
                borderRadius: 4,
                background: result.emailConfigured ? '#ecfdf3' : '#fff8eb',
                border: `1px solid ${result.emailConfigured ? '#abefc6' : '#f3d19e'}`,
                fontSize: 12,
                lineHeight: 1.6,
                marginBottom: 16,
              }}
            >
              {result.message}
            </div>
          )}
          <button className="btn" disabled={loading} style={{ width: '100%', border: 0, cursor: 'pointer' }}>
            {loading ? 'Memproses...' : 'Kirim Instruksi Reset'}
          </button>
        </form>
      </div>
    </main>
  );
}
