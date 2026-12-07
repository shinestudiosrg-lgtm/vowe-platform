'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { callVoweApi, VoweUser } from '@/lib/vowe-api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await callVoweApi<{ user: VoweUser }>('login', { email, password });
    if (!res.ok || !res.data?.user) {
      setError(res.error || 'Gagal masuk. Periksa email dan password Anda.');
      setLoading(false);
      return;
    }
    if (res.data.user.role === 'admin' || res.data.user.role === 'super_admin') {
      router.push('/admin');
    } else {
      router.push('/dashboard');
    }
    router.refresh();
  }

  return (
    <main className="vowe-auth-grid" style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
      <div style={{ background: '#f3eee5', display: 'grid', placeItems: 'center', padding: 30 }}>
        <div style={{ textAlign: 'center' }}>
          <Link href="/" className="serif" style={{ fontSize: 42 }}>
            Vowé<span style={{ color: '#b89a68' }}>.</span>
          </Link>
          <p className="serif" style={{ fontSize: 26, color: '#75634a', marginTop: 10 }}>
            Your story, beautifully told.
          </p>
        </div>
      </div>
      <div style={{ display: 'grid', placeItems: 'center', padding: 25 }}>
        <form onSubmit={submit} style={{ width: 'min(100%, 390px)' }}>
          <Link href="/" className="eyebrow">
            ← KEMBALI KE BERANDA
          </Link>
          <h1 className="serif" style={{ fontSize: 38, fontWeight: 400, margin: '12px 0 8px' }}>
            Selamat datang
          </h1>
          <p style={{ color: '#81796e', fontSize: 13, marginBottom: 28 }}>
            Masuk untuk mengelola undangan digitalmu.
          </p>

          <label style={{ fontSize: 12 }}>Email</label>
          <input
            className="input"
            type="email"
            required
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ margin: '8px 0 18px' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label style={{ fontSize: 12 }}>Password</label>
            <Link href="/forgot-password" style={{ fontSize: 11, color: '#9b7b4c' }}>
              Lupa password?
            </Link>
          </div>
          <input
            className="input"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ margin: '8px 0 18px' }}
          />

          {error && <p style={{ color: '#b42318', fontSize: 12, marginBottom: 14 }}>{error}</p>}
          <button className="btn" disabled={loading} style={{ width: '100%', border: 0, cursor: 'pointer' }}>
            {loading ? 'Memproses...' : 'Masuk'}
          </button>

          <p style={{ fontSize: 12, color: '#81796e', textAlign: 'center', marginTop: 22 }}>
            Belum punya akun?{' '}
            <Link href="/register" style={{ color: '#9b7b4c', fontWeight: 600 }}>
              Daftar sekarang
            </Link>
          </p>
        </form>
      </div>
      <style>{`@media(max-width:700px){.vowe-auth-grid{grid-template-columns:1fr!important}.vowe-auth-grid>div:first-child{min-height:170px}.vowe-auth-grid>div:last-child{padding-top:36px!important;align-items:start!important}}`}</style>
    </main>
  );
}
