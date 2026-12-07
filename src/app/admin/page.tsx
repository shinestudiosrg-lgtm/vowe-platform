'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  callVoweApi,
  VoweInvitation,
  VowePackage,
  VowePayment,
  VoweTheme,
  VoweUser,
} from '@/lib/vowe-api';

interface AdminOverview {
  admin: VoweUser;
  stats: {
    totalUsers: number;
    totalInvitations: number;
    activeInvitations: number;
    totalRsvps: number;
    totalWishes: number;
  };
  users: VoweUser[];
  invitations: VoweInvitation[];
  themes: VoweTheme[];
  packages: VowePackage[];
  payments: VowePayment[];
  settings: { setting_key: string; setting_value: string }[];
  logs: { id: string; user_id: string; activity: string; description: string; created_at: string }[];
}

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState<'overview' | 'users' | 'invitations' | 'themes' | 'packages' | 'payments' | 'logs'>('overview');

  const [themeName, setThemeName] = useState('');
  const [themeCat, setThemeCat] = useState('Classic Elegance');
  const [themeDesc, setThemeDesc] = useState('');
  const [themePrem, setThemePrem] = useState(false);

  const loadAdmin = async () => {
    setLoading(true);
    setError('');
    const res = await callVoweApi<AdminOverview>('adminOverview');
    if (!res.ok || !res.data) {
      if (String(res.error || '').startsWith('AUTH_REQUIRED')) {
        router.push('/login');
        return;
      }
      if (String(res.error || '').startsWith('FORBIDDEN')) {
        router.push('/dashboard');
        return;
      }
      setError(res.error || 'Gagal memuat Admin Dashboard.');
      setLoading(false);
      return;
    }
    setData(res.data);
    setLoading(false);
  };

  useEffect(() => {
    loadAdmin();
  }, []);

  const handleToggleUserStatus = async (u: VoweUser) => {
    const next = u.status === 'active' ? 'suspended' : 'active';
    const res = await callVoweApi('adminUpdateUser', { id: u.id, status: next });
    if (res.ok) {
      setMsg(`Status pengguna ${u.email} diubah ke ${next}.`);
      loadAdmin();
    }
  };

  const handleDeleteInv = async (id: string) => {
    if (!confirm('Hapus undangan ini secara permanen?')) return;
    const res = await callVoweApi('adminModerateInvitation', { id, delete: true });
    if (res.ok) {
      setMsg('Undangan dihapus oleh admin.');
      loadAdmin();
    }
  };

  const handleAddTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callVoweApi('adminSaveTheme', {
      theme_name: themeName,
      category: themeCat,
      description: themeDesc,
      is_premium: themePrem,
      status: 'active',
    });
    if (res.ok) {
      setThemeName('');
      setThemeDesc('');
      setMsg('Tema baru berhasil ditambahkan.');
      loadAdmin();
    }
  };

  const handleDeleteTheme = async (id: string) => {
    const res = await callVoweApi('adminDeleteTheme', { id });
    if (res.ok) {
      setMsg('Tema dihapus.');
      loadAdmin();
    }
  };

  const handleUpdatePackage = async (pkg: VowePackage, patch: Partial<VowePackage>) => {
    const res = await callVoweApi('adminSavePackage', { ...pkg, ...patch });
    if (res.ok) {
      setMsg(`Paket ${pkg.package_name} diperbarui.`);
      loadAdmin();
    }
  };

  const handleUpdatePayment = async (payId: string, payment_status: VowePayment['payment_status']) => {
    const res = await callVoweApi('adminUpdatePayment', { id: payId, payment_status });
    if (res.ok) {
      setMsg(`Pembayaran ${payId} diperbarui ke ${payment_status}.`);
      loadAdmin();
    }
  };

  const handleBackup = async () => {
    const res = await callVoweApi<{ name: string }>('adminBackup');
    if (res.ok && res.data) {
      setMsg(`Backup berhasil dibuat di Google Drive: ${res.data.name}`);
    } else {
      setMsg(res.error || 'Gagal membuat backup.');
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef' }}>
        <p style={{ fontSize: 13, color: '#81796e' }}>Memuat Control Center Admin...</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef', padding: 24 }}>
        <div className="card" style={{ padding: 30, textAlign: 'center', maxWidth: 440 }}>
          <p style={{ color: '#b42318', fontSize: 13 }}>{error}</p>
          <button onClick={loadAdmin} className="btn" style={{ marginTop: 14, border: 0, cursor: 'pointer' }}>Muat Ulang</button>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: '#f8f5ef' }}>
      <header style={{ background: '#302b25', color: '#fff', padding: '18px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/" className="serif" style={{ fontSize: 26 }}>
            Vowé. <span style={{ fontSize: 11, fontFamily: 'sans-serif', color: '#c5ad85', letterSpacing: '.15em' }}>ADMIN</span>
          </Link>
          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
            <Link href="/dashboard" style={{ fontSize: 13, color: '#e6d3b1' }}>Dashboard Pelanggan →</Link>
            <form action="/auth/signout" method="post">
              <button style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.25)', color: '#fff', padding: '7px 14px', borderRadius: 3, fontSize: 12, cursor: 'pointer' }}>
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 36, paddingBottom: 60 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="eyebrow">CONTROL CENTER</div>
            <h1 className="serif" style={{ fontSize: 38, fontWeight: 400, margin: '6px 0 0' }}>Admin Dashboard</h1>
          </div>
          <button type="button" onClick={handleBackup} className="btn" style={{ border: 0, cursor: 'pointer' }}>
            Backup Database ke Drive
          </button>
        </div>

        {/* STATS */}
        <div className="vowe-admin-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginTop: 24 }}>
          {[
            ['Pengguna', data.stats.totalUsers],
            ['Total Undangan', data.stats.totalInvitations],
            ['Undangan Aktif', data.stats.activeInvitations],
            ['Total RSVP', data.stats.totalRsvps],
            ['Total Ucapan', data.stats.totalWishes],
          ].map(([label, val]) => (
            <div className="card" key={String(label)} style={{ padding: 18 }}>
              <div className="eyebrow">{label}</div>
              <div className="serif" style={{ fontSize: 30, marginTop: 8 }}>{val}</div>
            </div>
          ))}
        </div>

        {/* TABS */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 24, marginBottom: 18 }}>
          {[
            ['overview', 'Ringkasan'],
            ['users', 'Pengguna'],
            ['invitations', 'Undangan'],
            ['themes', 'Tema'],
            ['packages', 'Paket'],
            ['payments', 'Pembayaran'],
            ['logs', 'Activity Logs'],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k as typeof tab)}
              className={tab === k ? 'btn' : 'btn btn-outline'}
              style={{ padding: '8px 14px', border: tab === k ? 0 : '1px solid #cfc3b1', cursor: 'pointer' }}
            >
              {l}
            </button>
          ))}
        </div>

        {msg && <div className="card" style={{ padding: '12px 16px', marginBottom: 16, background: '#fffaf1', borderColor: '#b89a68', fontSize: 13 }}>{msg}</div>}

        {tab === 'overview' && (
          <div className="card" style={{ padding: 24 }}>
            <h2 className="serif" style={{ fontWeight: 400, marginTop: 0 }}>Status Platform</h2>
            <p style={{ fontSize: 13, color: '#655e54', lineHeight: 1.8 }}>
              Login sebagai <strong>{data.admin.name}</strong> ({data.admin.role}). Seluruh data terhubung langsung ke Google Sheets <code>VOWE_DATABASE</code> dan Google Drive <code>VOWE_STORAGE</code>.
            </p>
          </div>
        )}

        {tab === 'users' && (
          <div className="card" style={{ padding: 24, display: 'grid', gap: 10 }}>
            {data.users.map((u) => (
              <div key={u.id} style={{ padding: 12, border: '1px solid #e9e1d5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 13 }}>{u.name}</strong> <span style={{ fontSize: 12, color: '#81796e' }}>({u.email})</span>
                  <div style={{ fontSize: 11, color: '#9b7b4c' }}>Role: {u.role} · Status: {u.status}</div>
                </div>
                {u.role === 'customer' && (
                  <button type="button" onClick={() => handleToggleUserStatus(u)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12, cursor: 'pointer' }}>
                    {u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'invitations' && (
          <div className="card" style={{ padding: 24, display: 'grid', gap: 10 }}>
            {data.invitations.map((inv) => (
              <div key={inv.id} style={{ padding: 12, border: '1px solid #e9e1d5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 13 }}>{inv.title}</strong>
                  <div style={{ fontSize: 11, color: '#81796e' }}>/i/{inv.slug} · Status: {inv.status}</div>
                </div>
                <button type="button" onClick={() => handleDeleteInv(inv.id)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: 12, color: '#b42318', cursor: 'pointer' }}>
                  Hapus Konten
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'themes' && (
          <div style={{ display: 'grid', gap: 18 }}>
            <form onSubmit={handleAddTheme} className="card" style={{ padding: 22, display: 'grid', gap: 10 }}>
              <div className="eyebrow">TAMBAH TEMA BARU</div>
              <input className="input" required placeholder="Nama Tema" value={themeName} onChange={(e) => setThemeName(e.target.value)} />
              <input className="input" required placeholder="Kategori (mis. Classic Elegance)" value={themeCat} onChange={(e) => setThemeCat(e.target.value)} />
              <input className="input" required placeholder="Deskripsi singkat" value={themeDesc} onChange={(e) => setThemeDesc(e.target.value)} />
              <label style={{ fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <input type="checkbox" checked={themePrem} onChange={(e) => setThemePrem(e.target.checked)} /> Khusus Paket Premium
              </label>
              <button className="btn" style={{ border: 0, cursor: 'pointer', width: 'fit-content' }}>+ Simpan Tema</button>
            </form>
            <div className="card" style={{ padding: 22, display: 'grid', gap: 10 }}>
              {data.themes.map((t) => (
                <div key={t.id} style={{ padding: 12, border: '1px solid #e9e1d5', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ fontSize: 13 }}>{t.theme_name}</strong>{' '}
                    <span style={{ fontSize: 11, color: '#9b7b4c' }}>({t.category})</span>
                  </div>
                  <button type="button" onClick={() => handleDeleteTheme(t.id)} style={{ color: '#b42318', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 12 }}>
                    Hapus
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'packages' && (
          <div className="card" style={{ padding: 24, display: 'grid', gap: 14 }}>
            {data.packages.map((pkg) => (
              <div key={pkg.id} style={{ padding: 16, border: '1px solid #e9e1d5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <strong style={{ fontSize: 15 }}>{pkg.package_name}</strong>
                  <div style={{ fontSize: 12, color: '#81796e' }}>
                    Harga: Rp {Number(pkg.price).toLocaleString('id-ID')} · Masa aktif: {pkg.duration_days} hari · Maks undangan: {pkg.invitation_limit}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleUpdatePackage(pkg, { price: Number(pkg.price) === 0 ? 0 : Number(pkg.price) + 10000 })}
                  className="btn btn-outline"
                  style={{ padding: '6px 12px', fontSize: 12, cursor: 'pointer' }}
                >
                  +Rp 10.000
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'payments' && (
          <div className="card" style={{ padding: 24, display: 'grid', gap: 12 }}>
            {data.payments.length === 0 ? (
              <p style={{ fontSize: 13, color: '#81796e' }}>Belum ada transaksi pembayaran.</p>
            ) : (
              data.payments.map((p) => (
                <div key={p.id} style={{ padding: 14, border: '1px solid #e9e1d5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <strong style={{ fontSize: 13 }}>{p.transaction_reference}</strong>
                    <div style={{ fontSize: 12, color: '#81796e' }}>
                      User: {p.user_id} · Paket: {p.package_id} · Rp {Number(p.amount).toLocaleString('id-ID')} · Status: <strong>{p.payment_status}</strong>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {(['paid', 'failed', 'cancelled', 'expired'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleUpdatePayment(p.id, st)}
                        className="btn btn-outline"
                        style={{ padding: '6px 10px', fontSize: 11, cursor: 'pointer' }}
                      >
                        Set {st}
                      </button>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'logs' && (
          <div className="card" style={{ padding: 24, display: 'grid', gap: 8 }}>
            {data.logs.map((l) => (
              <div key={l.id} style={{ padding: 10, borderBottom: '1px solid #f0ebe3', fontSize: 12 }}>
                <strong>{l.activity}</strong> — {l.description}{' '}
                <span style={{ color: '#81796e' }}>({new Date(l.created_at).toLocaleString('id-ID')})</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <style>{`@media(max-width:860px){.vowe-admin-stats{grid-template-columns:repeat(2,1fr)!important}}`}</style>
    </main>
  );
}
