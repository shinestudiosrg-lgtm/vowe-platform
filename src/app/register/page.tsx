'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { callVoweApi, VoweUser } from '@/lib/vowe-api';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await callVoweApi<{ user: VoweUser }>('register', { name, phone, email, password });
    if (!res.ok || !res.data?.user) {
      setError(res.error || 'Gagal mendaftar. Coba periksa data Anda.');
      setLoading(false);
      return;
    }
    router.push('/dashboard');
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
            A beautiful beginning starts here.
          </p>
        </div>
      </div>
      <div style={{ display: 'grid', placeItems: 'center', padding: 25 }}>
        <form onSubmit={submit} style={{ width: 'min(100%, 390px)' }}>
          <Link href="/" className="eyebrow">
            ← KEMBALI KE BERANDA
          </Link>
          <h1 className="serif" style={{ fontSize: 38, fontWeight: 400, margin: '12px 0 8px' }}>
            Buat akun
          </h1>
          <p style={{ color: '#81796e', fontSize: 13, marginBottom: 24 }}>
            Mulai buat undangan digital pertamamu secara gratis.
          </p>

          <label style={{ fontSize: 12 }}>Nama lengkap</label>
          <input
            className="input"
            required
            placeholder="Contoh: Alya Putri"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ margin: '8px 0 14px' }}
          />

          <label style={{ fontSize: 12 }}>No. WhatsApp (opsional)</label>
          <input
            className="input"
            type="tel"
            placeholder="08123456789"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            style={{ margin: '8px 0 14px' }}
          />

          <label style={{ fontSize: 12 }}>Email</label>
          <input
            className="input"
            type="email"
            required
            placeholder="nama@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={{ margin: '8px 0 14px' }}
          />

          <label style={{ fontSize: 12 }}>Password (minimal 8 karakter)</label>
          <input
            className="input"
            type="password"
            minLength={8}
            required
            placeholder="Minimal 8 karakter"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ margin: '8px 0 18px' }}
          />

          {error && <p style={{ color: '#b42318', fontSize: 12, marginBottom: 14 }}>{error}</p>}
          <button className="btn" disabled={loading} style={{ width: '100%', border: 0, cursor: 'pointer' }}>
            {loading ? 'Memproses...' : 'Daftar Gratis'}
          </button>

          <p style={{ fontSize: 12, color: '#81796e', textAlign: 'center', marginTop: 22 }}>
            Sudah punya akun?{' '}
            <Link href="/login" style={{ color: '#9b7b4c', fontWeight: 600 }}>
              Masuk
            </Link>
          </p>
        </form>
      </div>
      <style>{`@media(max-width:700px){.vowe-auth-grid{grid-template-columns:1fr!important}.vowe-auth-grid>div:first-child{min-height:170px}.vowe-auth-grid>div:last-child{padding-top:36px!important;align-items:start!important}}`}</style>
    </main>
  );
}
