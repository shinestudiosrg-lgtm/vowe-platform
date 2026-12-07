'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  callVoweApi,
  VoweGuest,
  VoweInvitation,
  VowePackage,
  VowePayment,
  VoweRsvp,
  VoweUser,
  VoweWish,
} from '@/lib/vowe-api';

interface DashboardData {
  user: VoweUser;
  customer: { full_name: string; phone: string } | null;
  invitations: VoweInvitation[];
  rsvps: VoweRsvp[];
  wishes: VoweWish[];
  guests: VoweGuest[];
  payments: VowePayment[];
  packageInfo: {
    subscription: { id: string; start_date: string; end_date: string; status: string } | null;
    package: VowePackage;
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'invitations' | 'rsvp' | 'package' | 'account'>('invitations');

  const [newTitle, setNewTitle] = useState('');
  const [newGroom, setNewGroom] = useState('');
  const [newBride, setNewBride] = useState('');
  const [creating, setCreating] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');

  const loadDashboard = async () => {
    setLoading(true);
    setError('');
    const res = await callVoweApi<DashboardData>('customerDashboard');
    if (!res.ok || !res.data) {
      if (String(res.error || '').startsWith('AUTH_REQUIRED')) {
        router.push('/login');
        return;
      }
      setError(res.error || 'Gagal memuat dashboard.');
      setLoading(false);
      return;
    }
    setData(res.data);
    setProfileName(res.data.user.name || '');
    setProfilePhone(res.data.customer?.phone || '');
    setLoading(false);
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroom.trim() || !newBride.trim()) return;
    setCreating(true);
    setActionMsg('');
    const res = await callVoweApi<VoweInvitation>('createInvitation', {
      title: newTitle.trim() || `Pernikahan ${newGroom.trim()} & ${newBride.trim()}`,
      groom_name: newGroom.trim(),
      bride_name: newBride.trim(),
    });
    setCreating(false);
    if (!res.ok || !res.data) {
      setActionMsg(res.error || 'Gagal membuat undangan.');
      return;
    }
    router.push(`/dashboard/editor/${res.data.id}`);
  };

  const handleToggleStatus = async (inv: VoweInvitation) => {
    const next = inv.status === 'published' ? 'draft' : 'published';
    const res = await callVoweApi('updateInvitation', { id: inv.id, status: next });
    if (res.ok) {
      setActionMsg(next === 'published' ? 'Undangan berhasil dipublikasikan.' : 'Undangan dinonaktifkan (draft).');
      loadDashboard();
    } else {
      setActionMsg(res.error || 'Gagal mengubah status.');
    }
  };

  const handleDuplicate = async (id: string) => {
    const res = await callVoweApi('duplicateInvitation', { id });
    if (res.ok) {
      setActionMsg('Undangan berhasil diduplikasi.');
      loadDashboard();
    } else {
      setActionMsg(res.error || 'Gagal menduplikasi undangan.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Yakin ingin menghapus undangan ini beserta RSVP & tamunya?')) return;
    const res = await callVoweApi('deleteInvitation', { id });
    if (res.ok) {
      setActionMsg('Undangan dihapus.');
      loadDashboard();
    } else {
      setActionMsg(res.error || 'Gagal menghapus undangan.');
    }
  };

  const handleCopyLink = (slug: string) => {
    const url = `${window.location.origin}/i/${slug}`;
    navigator.clipboard.writeText(url).catch(() => {});
    setActionMsg(`Link disalin: ${url}`);
  };

  const handleUpgradeRequest = async () => {
    const res = await callVoweApi('requestUpgrade', { package_id: 'pkg_premium', payment_method: 'manual_transfer' });
    if (res.ok) {
      setActionMsg('Permintaan upgrade PREMIUM (status: pending) telah dicatat. Silakan tunggu konfirmasi Admin.');
      loadDashboard();
    } else {
      setActionMsg(res.error || 'Gagal mengajukan upgrade.');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await callVoweApi('updateProfile', { name: profileName, phone: profilePhone });
    if (res.ok) {
      setActionMsg('Profil akun berhasil diperbarui.');
      loadDashboard();
    } else {
      setActionMsg(res.error || 'Gagal memperbarui profil.');
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef' }}>
        <p style={{ fontSize: 13, color: '#81796e' }}>Memuat dashboard Vowé...</p>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef', padding: 24 }}>
        <div className="card" style={{ padding: 30, maxWidth: 440, textAlign: 'center' }}>
          <h2 className="serif" style={{ fontSize: 28, fontWeight: 400 }}>Terjadi Kesalahan</h2>
          <p style={{ fontSize: 13, color: '#b42318', margin: '12px 0 20px' }}>{error}</p>
          <button onClick={loadDashboard} className="btn" style={{ border: 0, cursor: 'pointer' }}>Coba Lagi</button>
        </div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: '100vh', background: '#f8f5ef' }}>
      <header style={{ background: '#fffdfa', borderBottom: '1px solid #e9e1d5', padding: '16px 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <Link href="/" className="serif" style={{ fontSize: 28 }}>
            Vowé<span style={{ color: '#b89a68' }}>.</span>
          </Link>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            {(data.user.role === 'admin' || data.user.role === 'super_admin') && (
              <Link href="/admin" className="btn" style={{ padding: '9px 16px' }}>
                Admin Panel
              </Link>
            )}
            <form action="/auth/signout" method="post">
              <button className="btn btn-outline" style={{ padding: '9px 16px', cursor: 'pointer' }}>
                Keluar
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="container" style={{ paddingTop: 36, paddingBottom: 64 }}>
        <div className="eyebrow">DASHBOARD PELANGGAN</div>
        <h1 className="serif" style={{ fontSize: 'clamp(30px,5vw,42px)', fontWeight: 400, margin: '8px 0' }}>
          Halo, {data.user.name}
        </h1>
        <p style={{ color: '#81796e', fontSize: 13 }}>
          Paket Aktif: <strong>{data.packageInfo.package.package_name}</strong> · Maksimal {data.packageInfo.package.invitation_limit} undangan
        </p>

        {/* RINGKASAN */}
        <div className="vowe-dash-stats" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginTop: 24 }}>
          {[
            ['Undangan', String(data.invitations.length)],
            ['Aktif / Publish', String(data.invitations.filter((i) => i.status === 'published').length)],
            ['Total RSVP', String(data.rsvps.length)],
            ['Ucapan Tamu', String(data.wishes.length)],
          ].map(([label, val]) => (
            <div key={label} className="card" style={{ padding: 20 }}>
              <div className="eyebrow">{label}</div>
              <div className="serif" style={{ fontSize: 34, marginTop: 8 }}>{val}</div>
            </div>
          ))}
        </div>

        {/* NAV TABS */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 26, marginBottom: 20 }}>
          {[
            ['invitations', 'Daftar Undangan'],
            ['rsvp', 'RSVP & Ucapan'],
            ['package', 'Informasi Paket'],
            ['account', 'Pengaturan Akun'],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key as typeof tab)}
              className={tab === key ? 'btn' : 'btn btn-outline'}
              style={{ padding: '10px 16px', border: tab === key ? 0 : '1px solid #cfc3b1', cursor: 'pointer' }}
            >
              {label}
            </button>
          ))}
        </div>

        {actionMsg && (
          <div className="card" style={{ padding: '12px 16px', marginBottom: 18, borderColor: '#b89a68', background: '#fffaf1', fontSize: 13 }}>
            {actionMsg}
          </div>
        )}

        {/* TAB: INVITATIONS */}
        {tab === 'invitations' && (
          <div style={{ display: 'grid', gap: 22 }}>
            <form onSubmit={handleCreate} className="card" style={{ padding: 24 }}>
              <div className="eyebrow" style={{ marginBottom: 10 }}>BUAT UNDANGAN BARU</div>
              <div className="vowe-form-row" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr auto', gap: 10 }}>
                <input
                  className="input"
                  placeholder="Judul (mis. Pernikahan Alya & Rafael)"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                />
                <input
                  className="input"
                  required
                  placeholder="Nama Mempelai Pria"
                  value={newGroom}
                  onChange={(e) => setNewGroom(e.target.value)}
                />
                <input
                  className="input"
                  required
                  placeholder="Nama Mempelai Wanita"
                  value={newBride}
                  onChange={(e) => setNewBride(e.target.value)}
                />
                <button className="btn" disabled={creating} style={{ border: 0, cursor: 'pointer', whiteSpace: 'nowrap' }}>
                  {creating ? 'Membuat...' : '+ Buat Undangan'}
                </button>
              </div>
            </form>

            {data.invitations.length === 0 ? (
              <div className="card" style={{ padding: 36, textAlign: 'center', color: '#81796e' }}>
                Belum ada undangan. Gunakan formulir di atas untuk membuat undangan pertamamu.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {data.invitations.map((inv) => (
                  <div key={inv.id} className="card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span className="eyebrow">{inv.status === 'published' ? 'TERPUBLIKASI' : 'DRAFT'}</span>
                        <span style={{ fontSize: 11, color: '#81796e' }}>· {Number(inv.view_count || 0)} kunjungan</span>
                      </div>
                      <h3 className="serif" style={{ fontSize: 24, fontWeight: 400, margin: '6px 0 4px' }}>
                        {inv.title}
                      </h3>
                      <p style={{ fontSize: 12, color: '#81796e', margin: 0 }}>
                        /i/{inv.slug} · {inv.groom_name} &amp; {inv.bride_name}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <Link href={`/dashboard/editor/${inv.id}`} className="btn" style={{ padding: '9px 14px' }}>
                        Edit &amp; Preview
                      </Link>
                      <button type="button" onClick={() => handleToggleStatus(inv)} className="btn btn-outline" style={{ padding: '9px 14px', cursor: 'pointer' }}>
                        {inv.status === 'published' ? 'Nonaktifkan' : 'Publikasikan'}
                      </button>
                      {inv.status === 'published' && (
                        <>
                          <Link href={`/i/${inv.slug}`} target="_blank" className="btn btn-outline" style={{ padding: '9px 14px' }}>
                            Buka ↗
                          </Link>
                          <button type="button" onClick={() => handleCopyLink(inv.slug)} className="btn btn-outline" style={{ padding: '9px 14px', cursor: 'pointer' }}>
                            Salin Link
                          </button>
                        </>
                      )}
                      <button type="button" onClick={() => handleDuplicate(inv.id)} className="btn btn-outline" style={{ padding: '9px 14px', cursor: 'pointer' }}>
                        Duplikasi
                      </button>
                      <button type="button" onClick={() => handleDelete(inv.id)} className="btn btn-outline" style={{ padding: '9px 14px', cursor: 'pointer', color: '#b42318', borderColor: '#f3c1bc' }}>
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB: RSVP & WISHES */}
        {tab === 'rsvp' && (
          <div className="vowe-2col-dash" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card" style={{ padding: 24 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>DATA RSVP ({data.rsvps.length})</div>
              {data.rsvps.length === 0 ? (
                <p style={{ fontSize: 13, color: '#81796e' }}>Belum ada konfirmasi kehadiran tamu.</p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {data.rsvps.map((r) => (
                    <div key={r.id} style={{ padding: 12, border: '1px solid #e9e1d5', borderRadius: 4, fontSize: 13 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 600 }}>
                        <span>{r.guest_name} ({r.guest_count} org)</span>
                        <span style={{ color: '#9b7b4c' }}>{r.attendance_status}</span>
                      </div>
                      {r.message && <p style={{ fontSize: 12, color: '#655e54', margin: '4px 0 0' }}>{r.message}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="card" style={{ padding: 24 }}>
              <div className="eyebrow" style={{ marginBottom: 12 }}>UCAPAN TAMU ({data.wishes.length})</div>
              {data.wishes.length === 0 ? (
                <p style={{ fontSize: 13, color: '#81796e' }}>Belum ada ucapan tamu.</p>
              ) : (
                <div style={{ display: 'grid', gap: 10 }}>
                  {data.wishes.map((w) => (
                    <div key={w.id} style={{ padding: 12, border: '1px solid #e9e1d5', borderRadius: 4, fontSize: 13 }}>
                      <div style={{ fontWeight: 600 }}>{w.guest_name}</div>
                      <p style={{ fontSize: 12, color: '#655e54', margin: '4px 0 0' }}>{w.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: PACKAGE */}
        {tab === 'package' && (
          <div className="card" style={{ padding: 28 }}>
            <div className="eyebrow">PAKET &amp; LANGGANAN</div>
            <h2 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '8px 0' }}>
              Paket {data.packageInfo.package.package_name}
            </h2>
            <p style={{ fontSize: 13, color: '#655e54', lineHeight: 1.8 }}>
              Batas undangan: <strong>{data.packageInfo.package.invitation_limit}</strong> undangan.
              {data.packageInfo.subscription?.end_date && (
                <> · Berlaku hingga {new Date(data.packageInfo.subscription.end_date).toLocaleDateString('id-ID')}</>
              )}
            </p>
            {data.packageInfo.package.id === 'pkg_free' && (
              <button type="button" onClick={handleUpgradeRequest} className="btn" style={{ marginTop: 14, border: 0, cursor: 'pointer' }}>
                Ajukan Upgrade ke PREMIUM
              </button>
            )}
            {data.payments.length > 0 && (
              <div style={{ marginTop: 24 }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>RIWAYAT PEMBAYARAN</div>
                <div style={{ display: 'grid', gap: 8 }}>
                  {data.payments.map((p) => (
                    <div key={p.id} style={{ padding: 12, border: '1px solid #e9e1d5', fontSize: 12, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{p.transaction_reference} · Rp {Number(p.amount).toLocaleString('id-ID')}</span>
                      <strong>{p.payment_status.toUpperCase()}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: ACCOUNT */}
        {tab === 'account' && (
          <form onSubmit={handleSaveProfile} className="card" style={{ padding: 28, maxWidth: 480 }}>
            <div className="eyebrow" style={{ marginBottom: 14 }}>PENGATURAN AKUN</div>
            <label style={{ fontSize: 12 }}>Nama Lengkap</label>
            <input className="input" required value={profileName} onChange={(e) => setProfileName(e.target.value)} style={{ margin: '6px 0 14px' }} />
            <label style={{ fontSize: 12 }}>Email</label>
            <input className="input" disabled value={data.user.email} style={{ margin: '6px 0 14px', opacity: 0.7 }} />
            <label style={{ fontSize: 12 }}>No. WhatsApp</label>
            <input className="input" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} style={{ margin: '6px 0 18px' }} />
            <button className="btn" style={{ border: 0, cursor: 'pointer' }}>Simpan Profil</button>
          </form>
        )}
      </div>
      <style>{`@media(max-width:780px){.vowe-dash-stats,.vowe-form-row,.vowe-2col-dash{grid-template-columns:1fr!important}}`}</style>
    </main>
  );
}
