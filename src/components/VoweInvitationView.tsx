'use client';

import React, { useState, useEffect, useRef } from 'react';
import { callVoweApi, VoweEvent, VoweInvitation, VoweWish } from '@/lib/vowe-api';

interface GalleryItem {
  id: string;
  url: string;
  name?: string;
}

interface Props {
  invitation: VoweInvitation;
  events: VoweEvent[];
  gallery: GalleryItem[];
  wishes: VoweWish[];
  guestName?: string;
  guestToken?: string;
  isPreview?: boolean;
}

const THEME_PALETTES: Record<
  string,
  { bg: string; alt: string; card: string; ink: string; muted: string; accent: string; border: string; isDark?: boolean }
> = {
  theme_heirloom: { bg: '#fffdfa', alt: '#f6f1e8', card: '#ffffff', ink: '#302b25', muted: '#7a7165', accent: '#b89a68', border: '#e9e1d5' },
  theme_golden_hour: { bg: '#fffaf3', alt: '#f6ead9', card: '#ffffff', ink: '#3c2b1e', muted: '#8a6d54', accent: '#c48f4d', border: '#ebd8be' },
  theme_quiet_garden: { bg: '#f8faf7', alt: '#ebf0e8', card: '#ffffff', ink: '#293529', muted: '#647364', accent: '#7b9475', border: '#d9e3d5' },
  theme_velvet_noir: { bg: '#161412', alt: '#211d1a', card: '#28231f', ink: '#f5efe6', muted: '#b5aa99', accent: '#d2b483', border: 'rgba(210,180,131,0.28)', isDark: true },
  theme_ivory_atelier: { bg: '#fcfbf9', alt: '#f3efe9', card: '#ffffff', ink: '#1f1d1a', muted: '#756e65', accent: '#9e8356', border: '#e3ddd3' },
};

export default function VoweInvitationView({
  invitation,
  events,
  gallery,
  wishes: initialWishes,
  guestName = '',
  guestToken = '',
  isPreview = false,
}: Props) {
  const pal = THEME_PALETTES[invitation.theme_id] || THEME_PALETTES.theme_heirloom;
  const [opened, setOpened] = useState(isPreview);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [wishes, setWishes] = useState<VoweWish[]>(initialWishes);
  const [rsvpName, setRsvpName] = useState(guestName);
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [attendance, setAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    setWishes(initialWishes);
  }, [initialWishes]);

  useEffect(() => {
    if (guestName) setRsvpName(guestName);
  }, [guestName]);

  useEffect(() => {
    if (!invitation.event_date) return;
    const update = () => {
      const target = new Date(invitation.event_date).getTime();
      const diff = target - Date.now();
      if (isNaN(diff) || diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff / 3600000) % 24),
        minutes: Math.floor((diff / 60000) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [invitation.event_date]);

  const handleOpen = () => {
    setOpened(true);
    if (invitation.music_url && audioRef.current) {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (musicPlaying) {
      audioRef.current.pause();
      setMusicPlaying(false);
    } else {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
  };

  const formatDate = (d: string) => {
    if (!d) return 'Tanggal Menyusul';
    try {
      return new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return d;
    }
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPreview) {
      setFeedback({ type: 'ok', text: 'Mode Preview: Form RSVP berfungsi saat undangan dipublikasikan.' });
      return;
    }
    if (!rsvpName.trim()) return;
    setSubmitting(true);
    setFeedback(null);

    const res = await callVoweApi<{ id: string }>('publicRsvp', {
      slug: invitation.slug,
      guest_name: rsvpName.trim(),
      phone: rsvpPhone.trim(),
      attendance_status: attendance,
      guest_count: guestCount,
      message: message.trim(),
      guest_token: guestToken,
    });

    setSubmitting(false);
    if (!res.ok) {
      setFeedback({ type: 'err', text: res.error || 'Gagal mengirim konfirmasi.' });
      return;
    }

    if (message.trim()) {
      setWishes((prev) => [
        {
          id: res.data?.id || String(Date.now()),
          invitation_id: invitation.id,
          guest_name: rsvpName.trim(),
          message: message.trim(),
          created_at: new Date().toISOString(),
          status: 'visible',
        },
        ...prev,
      ]);
    }
    setMessage('');
    setFeedback({ type: 'ok', text: 'Terima kasih! Konfirmasi kehadiran dan ucapan Anda telah tersimpan.' });
  };

  return (
    <div style={{ background: pal.bg, color: pal.ink, minHeight: isPreview ? '100%' : '100vh', position: 'relative' }}>
      {invitation.music_url && <audio ref={audioRef} src={invitation.music_url} loop preload="none" />}

      {/* COVER PEMBUKA */}
      {!opened && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: invitation.cover_image
              ? `linear-gradient(rgba(20,17,14,0.55), rgba(20,17,14,0.72)), url(${invitation.cover_image}) center/cover no-repeat`
              : pal.alt,
            color: invitation.cover_image ? '#ffffff' : pal.ink,
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            textAlign: 'center',
          }}
        >
          <div style={{ maxWidth: 440, width: '100%', padding: '44px 28px', border: `1px solid ${pal.accent}`, background: invitation.cover_image ? 'rgba(20,17,14,0.45)' : pal.card, backdropFilter: 'blur(8px)' }}>
            <div className="eyebrow" style={{ color: pal.accent }}>THE WEDDING OF</div>
            <h1 className="serif" style={{ fontSize: 'clamp(38px,7vw,54px)', fontWeight: 400, margin: '18px 0', lineHeight: 1.15 }}>
              {invitation.groom_name} <br />
              <i style={{ color: pal.accent, fontSize: '0.7em' }}>&amp;</i> <br />
              {invitation.bride_name}
            </h1>
            <p style={{ fontSize: 12, letterSpacing: '.18em', textTransform: 'uppercase', opacity: 0.85 }}>
              {formatDate(invitation.event_date)}
            </p>
            {guestName && (
              <div style={{ marginTop: 22, padding: '10px 16px', border: `1px solid ${pal.border}`, fontSize: 13 }}>
                <span style={{ fontSize: 11, opacity: 0.75, display: 'block' }}>Kepada Yth.</span>
                <strong>{guestName}</strong>
              </div>
            )}
            <button
              type="button"
              onClick={handleOpen}
              style={{
                marginTop: 26,
                padding: '13px 28px',
                background: pal.accent,
                color: '#ffffff',
                border: 0,
                borderRadius: 3,
                fontSize: 12,
                letterSpacing: '.18em',
                textTransform: 'uppercase',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Buka Undangan
            </button>
          </div>
        </div>
      )}

      {/* TOMBOL MUSIK MENGAMBANG */}
      {opened && invitation.music_url && !isPreview && (
        <button
          type="button"
          onClick={toggleMusic}
          style={{
            position: 'fixed',
            bottom: 20,
            right: 20,
            zIndex: 40,
            padding: '10px 16px',
            borderRadius: 999,
            border: `1px solid ${pal.accent}`,
            background: pal.card,
            color: pal.ink,
            fontSize: 12,
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          }}
        >
          {musicPlaying ? '♫ Musik Aktif' : '▶ Putar Musik'}
        </button>
      )}

      {/* KONTEN UNDANGAN */}
      <div style={{ maxWidth: 760, margin: '0 auto', padding: '56px 22px 84px' }}>
        {/* HERO */}
        <section style={{ textAlign: 'center', paddingBottom: 48, borderBottom: `1px solid ${pal.border}` }}>
          <div className="eyebrow" style={{ color: pal.accent }}>{invitation.title || 'UNDANGAN PERNIKAHAN'}</div>
          {invitation.cover_image && (
            <div style={{ width: 'min(100%, 340px)', aspectRatio: '3 / 4', margin: '26px auto', overflow: 'hidden', border: `1px solid ${pal.border}`, padding: 8, background: pal.card }}>
              <img src={invitation.cover_image} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
          )}
          <h2 className="serif" style={{ fontSize: 'clamp(36px,6vw,54px)', fontWeight: 400, margin: '18px 0 10px' }}>
            {invitation.groom_name} <i style={{ color: pal.accent }}>&amp;</i> {invitation.bride_name}
          </h2>
          <p style={{ fontSize: 13, color: pal.muted, letterSpacing: '.14em', textTransform: 'uppercase' }}>
            {formatDate(invitation.event_date)} {invitation.event_time ? `· ${invitation.event_time} ${invitation.timezone || 'WIB'}` : ''}
          </p>

          {/* COUNTDOWN */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, maxWidth: 420, margin: '30px auto 0' }}>
            {[
              ['Hari', timeLeft.days],
              ['Jam', timeLeft.hours],
              ['Menit', timeLeft.minutes],
              ['Detik', timeLeft.seconds],
            ].map(([label, val]) => (
              <div key={String(label)} style={{ background: pal.alt, border: `1px solid ${pal.border}`, padding: '14px 8px', borderRadius: 4 }}>
                <div className="serif" style={{ fontSize: 28, color: pal.accent }}>{String(val).padStart(2, '0')}</div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.16em', color: pal.muted }}>{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* PEMBUKA & MEMPELAI */}
        <section style={{ padding: '48px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <p style={{ fontSize: 14, color: pal.muted, lineHeight: 1.9, maxWidth: 560, margin: '0 auto 36px' }}>
            {invitation.opening_text}
          </p>
          <div className="vowe-couple-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
            <div style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 28, borderRadius: 4 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>MEMPELAI PRIA</div>
              <h3 className="serif" style={{ fontSize: 28, fontWeight: 400, margin: '10px 0 8px' }}>
                {invitation.groom_full_name || invitation.groom_name}
              </h3>
              {(invitation.groom_father || invitation.groom_mother) && (
                <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.7 }}>
                  Putra dari {invitation.groom_father || 'Bapak'} &amp; {invitation.groom_mother || 'Ibu'}
                </p>
              )}
            </div>
            <div style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 28, borderRadius: 4 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>MEMPELAI WANITA</div>
              <h3 className="serif" style={{ fontSize: 28, fontWeight: 400, margin: '10px 0 8px' }}>
                {invitation.bride_full_name || invitation.bride_name}
              </h3>
              {(invitation.bride_father || invitation.bride_mother) && (
                <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.7 }}>
                  Putri dari {invitation.bride_father || 'Bapak'} &amp; {invitation.bride_mother || 'Ibu'}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* DETAIL ACARA & MAPS */}
        <section style={{ padding: '48px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>RANGKAIAN ACARA</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Waktu &amp; Lokasi</h3>
          </div>
          <div style={{ display: 'grid', gap: 18 }}>
            {(events.length > 0
              ? events
              : [{ id: 'default', invitation_id: invitation.id, event_type: 'akad', event_name: 'Akad & Resepsi', event_date: invitation.event_date, start_time: invitation.event_time || '09:00', end_time: 'Selesai', venue_name: 'Lokasi Acara', address: '', maps_url: '' }]
            ).map((ev) => (
              <div key={ev.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 28, borderRadius: 4, textAlign: 'center' }}>
                <div className="eyebrow" style={{ color: pal.accent }}>{ev.event_type}</div>
                <h4 className="serif" style={{ fontSize: 26, fontWeight: 400, margin: '8px 0 12px' }}>{ev.event_name}</h4>
                <p style={{ fontSize: 14, fontWeight: 600, margin: '4px 0' }}>{formatDate(ev.event_date || invitation.event_date)}</p>
                <p style={{ fontSize: 13, color: pal.muted, margin: '4px 0 12px' }}>
                  {ev.start_time} – {ev.end_time} {invitation.timezone || 'WIB'}
                </p>
                <p style={{ fontSize: 14, fontWeight: 600, margin: '6px 0 4px' }}>{ev.venue_name}</p>
                {ev.address && <p style={{ fontSize: 13, color: pal.muted, maxWidth: 460, margin: '0 auto 14px' }}>{ev.address}</p>}
                {ev.maps_url && (
                  <a
                    href={ev.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-block', marginTop: 8, padding: '10px 22px', border: `1px solid ${pal.accent}`, color: pal.accent, fontSize: 12, letterSpacing: '.12em', textTransform: 'uppercase' }}
                  >
                    Buka Google Maps ↗
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* CERITA PASANGAN */}
        {invitation.story_text && (
          <section style={{ padding: '48px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
            <div className="eyebrow" style={{ color: pal.accent }}>OUR STORY</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0 18px' }}>Kisah Kami</h3>
            <p style={{ fontSize: 14, color: pal.muted, lineHeight: 1.95, maxWidth: 580, margin: '0 auto', whiteSpace: 'pre-line' }}>
              {invitation.story_text}
            </p>
          </section>
        )}

        {/* GALERI FOTO */}
        {gallery.length > 0 && (
          <section style={{ padding: '48px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>MOMENTS</div>
              <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Galeri Foto</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
              {gallery.map((g) => (
                <div key={g.id} style={{ aspectRatio: '3 / 4', overflow: 'hidden', border: `1px solid ${pal.border}`, background: pal.alt }}>
                  <img src={g.url} alt={g.name || 'Galeri'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* RSVP & UCAPAN */}
        <section style={{ padding: '48px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 26 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>KEHADIRAN &amp; DOA</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>RSVP &amp; Ucapan</h3>
          </div>

          <form onSubmit={handleRsvpSubmit} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 26, borderRadius: 4, display: 'grid', gap: 14 }}>
            <input
              className="input"
              required
              placeholder="Nama Anda"
              value={rsvpName}
              onChange={(e) => setRsvpName(e.target.value)}
              style={{ background: pal.bg, color: pal.ink, borderColor: pal.border }}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <select
                className="input"
                value={attendance}
                onChange={(e) => setAttendance(e.target.value as 'hadir' | 'tidak_hadir' | 'ragu')}
                style={{ background: pal.bg, color: pal.ink, borderColor: pal.border }}
              >
                <option value="hadir">Hadir</option>
                <option value="tidak_hadir">Tidak Hadir</option>
                <option value="ragu">Masih Ragu</option>
              </select>
              <input
                className="input"
                type="number"
                min={1}
                max={20}
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                placeholder="Jumlah tamu"
                style={{ background: pal.bg, color: pal.ink, borderColor: pal.border }}
              />
            </div>
            <input
              className="input"
              placeholder="No. WhatsApp (opsional)"
              value={rsvpPhone}
              onChange={(e) => setRsvpPhone(e.target.value)}
              style={{ background: pal.bg, color: pal.ink, borderColor: pal.border }}
            />
            <textarea
              className="input"
              rows={3}
              placeholder="Tuliskan ucapan & doa restu..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              style={{ background: pal.bg, color: pal.ink, borderColor: pal.border }}
            />
            {feedback && (
              <p style={{ fontSize: 12, color: feedback.type === 'ok' ? '#287a48' : '#b42318', margin: 0 }}>{feedback.text}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '13px 20px', background: pal.accent, color: '#ffffff', border: 0, borderRadius: 3, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
            >
              {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>

          {wishes.length > 0 && (
            <div style={{ marginTop: 24, display: 'grid', gap: 10, maxHeight: 320, overflowY: 'auto' }}>
              {wishes.map((w) => (
                <div key={w.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 16, borderRadius: 4 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{w.guest_name}</div>
                  <p style={{ fontSize: 13, color: pal.muted, margin: 0, lineHeight: 1.7 }}>{w.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* PENUTUP */}
        <section style={{ paddingTop: 48, textAlign: 'center' }}>
          <p style={{ fontSize: 13.5, color: pal.muted, lineHeight: 1.9, maxWidth: 520, margin: '0 auto 18px' }}>
            {invitation.closing_text}
          </p>
          <div className="serif" style={{ fontSize: 28, color: pal.accent }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </div>
          <p style={{ fontSize: 11, color: pal.muted, marginTop: 22 }}>Vowé Digital Invitation</p>
        </section>
      </div>
      <style>{`@media(max-width:640px){.vowe-couple-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
