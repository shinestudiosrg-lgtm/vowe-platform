'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import VoweInvitationView from '@/components/VoweInvitationView';
import { callVoweApi, VoweEvent, VoweGuest, VoweInvitation, VoweMedia, VoweTheme } from '@/lib/vowe-api';
import { VOWE_THEME_PRESETS } from '@/lib/vowe-themes';

interface DetailPayload {
  invitation: VoweInvitation;
  events: VoweEvent[];
  guests: VoweGuest[];
  media: VoweMedia[];
}

export default function InvitationEditorPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || '');

  const [inv, setInv] = useState<VoweInvitation | null>(null);
  const [events, setEvents] = useState<VoweEvent[]>([]);
  const [guests, setGuests] = useState<VoweGuest[]>([]);
  const [media, setMedia] = useState<VoweMedia[]>([]);
  const [themes, setThemes] = useState<VoweTheme[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [activeTab, setActiveTab] = useState<'couple' | 'events' | 'media' | 'guests' | 'preview'>('couple');

  const [guestNameInput, setGuestNameInput] = useState('');
  const [guestPhoneInput, setGuestPhoneInput] = useState('');

  useEffect(() => {
    Promise.all([
      callVoweApi<DetailPayload>('getInvitationDetail', { id }),
      callVoweApi<{ themes: VoweTheme[] }>('publicCatalog'),
    ]).then(([det, cat]) => {
      if (!det.ok || !det.data) {
        if (String(det.error || '').startsWith('AUTH_REQUIRED')) {
          router.push('/login');
          return;
        }
        setMsg({ type: 'err', text: det.error || 'Gagal memuat detail undangan.' });
        setLoading(false);
        return;
      }
      setInv(det.data.invitation);
      setEvents(det.data.events || []);
      setGuests(det.data.guests || []);
      setMedia(det.data.media || []);
      if (cat.ok && cat.data?.themes) setThemes(cat.data.themes);
      setLoading(false);
    });
  }, [id, router]);

  const handleSave = async (publishNow?: boolean) => {
    if (!inv) return;
    setSaving(true);
    setMsg(null);
    const res = await callVoweApi<VoweInvitation>('updateInvitation', {
      ...inv,
      status: publishNow === true ? 'published' : inv.status,
      events,
    });
    setSaving(false);
    if (!res.ok || !res.data) {
      setMsg({ type: 'err', text: res.error || 'Gagal menyimpan perubahan.' });
      return;
    }
    setInv(res.data);
    setMsg({
      type: 'ok',
      text: publishNow ? 'Undangan berhasil disimpan dan dipublikasikan!' : 'Perubahan berhasil disimpan ke Google Sheets.',
    });
  };

  const handleUpload = async (file: File | undefined, category: 'COVER' | 'GALLERY' | 'MUSIC') => {
    if (!file || !inv) return;
    const maxBytes = category === 'MUSIC' ? 10 * 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      setMsg({ type: 'err', text: `Ukuran file terlalu besar (maks ${category === 'MUSIC' ? '10MB' : '5MB'}).` });
      return;
    }

    setUploading(true);
    setMsg(null);
    const reader = new FileReader();
    reader.onload = async () => {
      const base64Data = String(reader.result || '');
      const res = await callVoweApi<VoweMedia>('uploadMedia', {
        invitationId: inv.id,
        category,
        fileName: file.name,
        mimeType: file.type,
        base64Data,
      });
      setUploading(false);
      if (!res.ok || !res.data) {
        setMsg({ type: 'err', text: res.error || 'Gagal mengunggah file ke Google Drive.' });
        return;
      }
      setMedia((prev) => [res.data!, ...prev]);
      if (category === 'COVER') setInv((prev) => (prev ? { ...prev, cover_image: res.data!.drive_url } : prev));
      if (category === 'MUSIC') setInv((prev) => (prev ? { ...prev, music_url: res.data!.drive_url } : prev));
      setMsg({ type: 'ok', text: `File ${category} berhasil diunggah ke Google Drive.` });
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteMedia = async (mediaId: string) => {
    const res = await callVoweApi('deleteMedia', { id: mediaId });
    if (res.ok) {
      setMedia((prev) => prev.filter((m) => m.id !== mediaId));
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inv || !guestNameInput.trim()) return;
    const res = await callVoweApi<VoweGuest>('addGuest', {
      invitation_id: inv.id,
      guest_name: guestNameInput.trim(),
      phone: guestPhoneInput.trim(),
    });
    if (res.ok && res.data) {
      setGuests((prev) => [res.data!, ...prev]);
      setGuestNameInput('');
      setGuestPhoneInput('');
    }
  };

  const handleDeleteGuest = async (guestId: string) => {
    const res = await callVoweApi('deleteGuest', { id: guestId });
    if (res.ok) {
      setGuests((prev) => prev.filter((g) => g.id !== guestId));
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef' }}>
        <p style={{ fontSize: 13, color: '#81796e' }}>Memuat editor undangan...</p>
      </main>
    );
  }

  if (!inv) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef', padding: 24 }}>
        <div className="card" style={{ padding: 30, textAlign: 'center' }}>
          <p style={{ color: '#b42318', fontSize: 13 }}>{msg?.text || 'Undangan tidak ditemukan.'}</p>
          <Link href="/dashboard" className="btn" style={{ marginTop: 14 }}>Kembali ke Dashboard</Link>
        </div>
      </main>
    );
  }

  const gallery = media.filter((m) => m.file_type.startsWith('GALLERY:')).map((m) => ({ id: m.id, url: m.drive_url, name: m.file_name }));

  return (
    <main style={{ minHeight: '100vh', background: '#f8f5ef' }}>
      {/* TOP BAR */}
      <header style={{ background: '#fffdfa', borderBottom: '1px solid #e9e1d5', padding: '14px 20px', position: 'sticky', top: 0, zIndex: 30, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <Link href="/dashboard" className="eyebrow">← DASHBOARD</Link>
          <span className="serif" style={{ fontSize: 20 }}>{inv.title}</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" onClick={() => handleSave(false)} disabled={saving} className="btn btn-outline" style={{ padding: '9px 14px', cursor: 'pointer' }}>
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
          <button type="button" onClick={() => handleSave(true)} disabled={saving} className="btn" style={{ padding: '9px 14px', border: 0, cursor: 'pointer' }}>
            Publikasikan
          </button>
          <Link href={`/i/${inv.slug}`} target="_blank" className="btn btn-outline" style={{ padding: '9px 14px' }}>
            Preview ↗
          </Link>
          <button
            type="button"
            onClick={() => {
              const u = `${window.location.origin}/i/${inv.slug}`;
              navigator.clipboard.writeText(u).catch(() => {});
              setMsg({ type: 'ok', text: `Link undangan disalin: ${u}` });
            }}
            className="btn btn-outline"
            style={{ padding: '9px 14px', cursor: 'pointer' }}
          >
            Salin Link
          </button>
        </div>
      </header>

      {msg && (
        <div style={{ background: msg.type === 'ok' ? '#ecfdf3' : '#fef3f2', color: msg.type === 'ok' ? '#067647' : '#b42318', padding: '10px 20px', fontSize: 13, borderBottom: '1px solid #e9e1d5' }}>
          {msg.text}
        </div>
      )}

      <div className="vowe-editor-split" style={{ display: 'grid', gridTemplateColumns: '1fr 440px', minHeight: 'calc(100vh - 65px)' }}>
        {/* LEFT PANEL: FORM EDITOR */}
        <div style={{ padding: 24 }}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
            {[
              ['couple', 'Mempelai & Teks'],
              ['events', 'Acara & Maps'],
              ['media', 'Tema & Media Drive'],
              ['guests', 'Daftar Tamu'],
              ['preview', 'Live Preview (HP)'],
            ].map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setActiveTab(k as typeof activeTab)}
                className={activeTab === k ? 'btn' : 'btn btn-outline'}
                style={{ padding: '8px 14px', border: activeTab === k ? 0 : '1px solid #cfc3b1', cursor: 'pointer' }}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'couple' && (
            <div className="card" style={{ padding: 24, display: 'grid', gap: 14 }}>
              <label style={{ fontSize: 12 }}>Judul Undangan</label>
              <input className="input" value={inv.title} onChange={(e) => setInv({ ...inv, title: e.target.value })} />
              <label style={{ fontSize: 12 }}>Slug URL (/i/{inv.slug})</label>
              <input className="input" value={inv.slug} onChange={(e) => setInv({ ...inv, slug: e.target.value })} />

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12 }}>Panggilan Pria</label>
                  <input className="input" value={inv.groom_name} onChange={(e) => setInv({ ...inv, groom_name: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 12 }}>Panggilan Wanita</label>
                  <input className="input" value={inv.bride_name} onChange={(e) => setInv({ ...inv, bride_name: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 12 }}>Nama Lengkap Pria</label>
                  <input className="input" value={inv.groom_full_name} onChange={(e) => setInv({ ...inv, groom_full_name: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 12 }}>Nama Lengkap Wanita</label>
                  <input className="input" value={inv.bride_full_name} onChange={(e) => setInv({ ...inv, bride_full_name: e.target.value })} />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <input className="input" placeholder="Ayah Mempelai Pria" value={inv.groom_father} onChange={(e) => setInv({ ...inv, groom_father: e.target.value })} />
                <input className="input" placeholder="Ibu Mempelai Pria" value={inv.groom_mother} onChange={(e) => setInv({ ...inv, groom_mother: e.target.value })} />
                <input className="input" placeholder="Ayah Mempelai Wanita" value={inv.bride_father} onChange={(e) => setInv({ ...inv, bride_father: e.target.value })} />
                <input className="input" placeholder="Ibu Mempelai Wanita" value={inv.bride_mother} onChange={(e) => setInv({ ...inv, bride_mother: e.target.value })} />
              </div>

              <label style={{ fontSize: 12 }}>Kata Pembuka</label>
              <textarea className="input" rows={3} value={inv.opening_text} onChange={(e) => setInv({ ...inv, opening_text: e.target.value })} />

              <label style={{ fontSize: 12 }}>Cerita Pasangan</label>
              <textarea className="input" rows={3} value={inv.story_text || ''} onChange={(e) => setInv({ ...inv, story_text: e.target.value })} />

              <label style={{ fontSize: 12 }}>Kata Penutup</label>
              <textarea className="input" rows={3} value={inv.closing_text} onChange={(e) => setInv({ ...inv, closing_text: e.target.value })} />
            </div>
          )}

          {activeTab === 'events' && (
            <div className="card" style={{ padding: 24, display: 'grid', gap: 16 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                <div>
                  <label style={{ fontSize: 12 }}>Tanggal Utama</label>
                  <input className="input" type="date" value={inv.event_date} onChange={(e) => setInv({ ...inv, event_date: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 12 }}>Waktu</label>
                  <input className="input" value={inv.event_time} onChange={(e) => setInv({ ...inv, event_time: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: 12 }}>Zona Waktu</label>
                  <input className="input" value={inv.timezone} onChange={(e) => setInv({ ...inv, timezone: e.target.value })} />
                </div>
              </div>

              {events.map((ev, idx) => (
                <div key={ev.id || idx} style={{ padding: 16, border: '1px solid #e9e1d5', borderRadius: 4, display: 'grid', gap: 10 }}>
                  <div className="eyebrow">ACARA {idx + 1}</div>
                  <input
                    className="input"
                    placeholder="Nama Acara (Akad / Resepsi)"
                    value={ev.event_name}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, event_name: e.target.value };
                      setEvents(next);
                    }}
                  />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                    <input
                      className="input"
                      type="date"
                      value={ev.event_date}
                      onChange={(e) => {
                        const next = [...events];
                        next[idx] = { ...ev, event_date: e.target.value };
                        setEvents(next);
                      }}
                    />
                    <input
                      className="input"
                      placeholder="Mulai"
                      value={ev.start_time}
                      onChange={(e) => {
                        const next = [...events];
                        next[idx] = { ...ev, start_time: e.target.value };
                        setEvents(next);
                      }}
                    />
                    <input
                      className="input"
                      placeholder="Selesai"
                      value={ev.end_time}
                      onChange={(e) => {
                        const next = [...events];
                        next[idx] = { ...ev, end_time: e.target.value };
                        setEvents(next);
                      }}
                    />
                  </div>
                  <input
                    className="input"
                    placeholder="Nama Gedung / Venue"
                    value={ev.venue_name}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, venue_name: e.target.value };
                      setEvents(next);
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Alamat Lengkap"
                    value={ev.address}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, address: e.target.value };
                      setEvents(next);
                    }}
                  />
                  <input
                    className="input"
                    placeholder="Link Google Maps (https://maps.google.com/...)"
                    value={ev.maps_url}
                    onChange={(e) => {
                      const next = [...events];
                      next[idx] = { ...ev, maps_url: e.target.value };
                      setEvents(next);
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                className="btn btn-outline"
                style={{ cursor: 'pointer' }}
                onClick={() =>
                  setEvents((prev) => [
                    ...prev,
                    { id: `evt_${Date.now()}`, invitation_id: inv.id, event_type: 'resepsi', event_name: 'Resepsi Pernikahan', event_date: inv.event_date, start_time: '11:00', end_time: '14:00', venue_name: '', address: '', maps_url: '' },
                  ])
                }
              >
                + Tambah Rangkaian Acara
              </button>
            </div>
          )}

          {activeTab === 'media' && (
            <div className="card" style={{ padding: 24, display: 'grid', gap: 18 }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <label style={{ fontSize: 12 }}>Tema Undangan (24 Pilihan)</label>
                  <Link href={`/demo/${inv.theme_id}`} target="_blank" style={{ fontSize: 11, color: '#9b7b4c' }}>
                    Lihat Demo Tema ↗
                  </Link>
                </div>
                <select className="input" value={inv.theme_id} onChange={(e) => setInv({ ...inv, theme_id: e.target.value })}>
                  {VOWE_THEME_PRESETS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.category}){t.isPremium ? ' — Premium' : ''}
                    </option>
                  ))}
                  {themes
                    .filter((t) => !VOWE_THEME_PRESETS.some((p) => p.id === t.id))
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.theme_name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>Upload Foto Cover (Google Drive · maks 5MB)</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'COVER')} />
              </div>

              <div>
                <label style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>Upload Foto Galeri (Google Drive · maks 5MB)</label>
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'GALLERY')} />
              </div>

              <div>
                <label style={{ fontSize: 12, display: 'block', marginBottom: 6 }}>Upload Musik MP3 (Google Drive · maks 10MB)</label>
                <input type="file" accept="audio/mpeg,audio/mp3,audio/wav,audio/ogg" disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], 'MUSIC')} />
              </div>

              {uploading && <p style={{ fontSize: 12, color: '#9b7b4c' }}>Mengunggah file ke Google Drive...</p>}

              {media.length > 0 && (
                <div>
                  <div className="eyebrow" style={{ marginBottom: 8 }}>FILE DI GOOGLE DRIVE ({media.length})</div>
                  <div style={{ display: 'grid', gap: 8 }}>
                    {media.map((m) => (
                      <div key={m.id} style={{ padding: 10, border: '1px solid #e9e1d5', fontSize: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.file_name}</span>
                        <button type="button" onClick={() => handleDeleteMedia(m.id)} style={{ color: '#b42318', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 12 }}>
                          Hapus
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'guests' && (
            <div className="card" style={{ padding: 24, display: 'grid', gap: 16 }}>
              <form onSubmit={handleAddGuest} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: 8 }}>
                <input className="input" required placeholder="Nama Tamu" value={guestNameInput} onChange={(e) => setGuestNameInput(e.target.value)} />
                <input className="input" placeholder="No. WhatsApp" value={guestPhoneInput} onChange={(e) => setGuestPhoneInput(e.target.value)} />
                <button className="btn" style={{ border: 0, cursor: 'pointer' }}>+ Tambah</button>
              </form>
              {guests.map((g) => (
                <div key={g.id} style={{ padding: 12, border: '1px solid #e9e1d5', borderRadius: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <div>
                    <strong style={{ fontSize: 13 }}>{g.guest_name}</strong>
                    <div style={{ fontSize: 11, color: '#81796e' }}>Token: {g.guest_token} · Status: {g.attendance_status}</div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ padding: '6px 12px', fontSize: 11, cursor: 'pointer' }}
                      onClick={() => {
                        const u = `${window.location.origin}/i/${inv.slug}?t=${g.guest_token}`;
                        navigator.clipboard.writeText(u).catch(() => {});
                        setMsg({ type: 'ok', text: `Link personal ${g.guest_name} disalin!` });
                      }}
                    >
                      Salin Link Personal
                    </button>
                    <button type="button" onClick={() => handleDeleteGuest(g.id)} style={{ color: '#b42318', border: 0, background: 'transparent', cursor: 'pointer', fontSize: 12 }}>
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'preview' && (
            <div className="card" style={{ overflow: 'hidden' }}>
              <VoweInvitationView invitation={inv} events={events} gallery={gallery} wishes={[]} isPreview />
            </div>
          )}
        </div>

        {/* RIGHT PANEL: LIVE PREVIEW (DESKTOP) */}
        <aside className="vowe-desktop-preview" style={{ borderLeft: '1px solid #e9e1d5', background: '#efe9df', padding: 18, height: 'calc(100vh - 65px)', position: 'sticky', top: 65, overflowY: 'auto' }}>
          <div className="eyebrow" style={{ textAlign: 'center', marginBottom: 10 }}>LIVE PREVIEW</div>
          <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #d5cab8', boxShadow: '0 18px 40px rgba(0,0,0,0.08)' }}>
            <VoweInvitationView invitation={inv} events={events} gallery={gallery} wishes={[]} isPreview />
          </div>
        </aside>
      </div>
      <style>{`@media(max-width:1024px){.vowe-editor-split{grid-template-columns:1fr!important}.vowe-desktop-preview{display:none!important}}`}</style>
    </main>
  );
}
