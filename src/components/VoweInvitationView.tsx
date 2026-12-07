'use client';

import React, { useState, useEffect, useRef } from 'react';
import { callVoweApi, VoweEvent, VoweInvitation, VoweWish } from '@/lib/vowe-api';
import { getVoweThemePreset } from '@/lib/vowe-themes';

interface GalleryItem {
  id: string;
  url: string;
  name?: string;
}

interface GiftItem {
  bank: string;
  number: string;
  holder: string;
}

interface Props {
  invitation: VoweInvitation;
  events: VoweEvent[];
  gallery: GalleryItem[];
  wishes: VoweWish[];
  guestName?: string;
  guestToken?: string;
  isPreview?: boolean;
  demoGifts?: GiftItem[];
}

export default function VoweInvitationView({
  invitation,
  events,
  gallery,
  wishes: initialWishes,
  guestName = '',
  guestToken = '',
  isPreview = false,
  demoGifts,
}: Props) {
  const pal = getVoweThemePreset(invitation.theme_id);
  const [opened, setOpened] = useState(isPreview);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [copiedBank, setCopiedBank] = useState<string | null>(null);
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
    if (!d) return 'Minggu, 20 Juni 2027';
    try {
      return new Date(d).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    } catch {
      return d;
    }
  };

  const handleCopyBank = (num: string) => {
    navigator.clipboard.writeText(num).catch(() => {});
    setCopiedBank(num);
    setTimeout(() => setCopiedBank(null), 2000);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    if (isPreview) {
      if (message.trim()) {
        setWishes((prev) => [
          {
            id: String(Date.now()),
            invitation_id: invitation.id,
            guest_name: rsvpName.trim(),
            message: message.trim(),
            created_at: new Date().toISOString(),
            status: 'visible',
          },
          ...prev,
        ]);
        setMessage('');
      }
      setFeedback({ type: 'ok', text: 'Mode Demo/Preview: Ucapan ditampilkan sementara (tidak disimpan ke database).' });
      return;
    }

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

  const gifts: GiftItem[] = demoGifts || [
    { bank: 'BCA', number: '1234 5678 90', holder: invitation.groom_full_name || invitation.groom_name },
    { bank: 'DANA', number: '0812 3456 7890', holder: invitation.bride_full_name || invitation.bride_name },
  ];

  return (
    <div style={{ background: pal.bg, color: pal.ink, minHeight: isPreview ? '100%' : '100vh', position: 'relative', overflowX: 'hidden' }}>
      {invitation.music_url && <audio ref={audioRef} src={invitation.music_url} loop preload="none" />}

      {/* COVER PEMBUKA (UndanganPlus / WeddingPress Style) */}
      {!opened && (
        <div
          id="section-cover"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: !pal.isFaceless && invitation.cover_image
              ? `linear-gradient(rgba(15,12,10,0.55), rgba(15,12,10,0.78)), url(${invitation.cover_image}) center/cover no-repeat`
              : pal.coverGradient,
            color: '#ffffff',
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            textAlign: 'center',
          }}
        >
          {pal.hasStars && (
            <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.65, backgroundImage: 'radial-gradient(2px 2px at 20% 25%, #fff, transparent), radial-gradient(2px 2px at 78% 18%, #f8b66f, transparent), radial-gradient(1.5px 1.5px at 40% 70%, #fff, transparent), radial-gradient(2px 2px at 85% 65%, #fff, transparent)' }} />
          )}

          <div
            style={{
              maxWidth: 430,
              width: '100%',
              padding: '44px 28px',
              border: `1px solid ${pal.accent}`,
              borderRadius: pal.hasArch ? '180px 180px 16px 16px' : 14,
              background: 'rgba(15,12,10,0.35)',
              backdropFilter: 'blur(8px)',
              position: 'relative',
              zIndex: 2,
            }}
          >
            {pal.hasStars && <div style={{ fontSize: 24, color: pal.accent, marginBottom: 8 }}>☾ ✦</div>}
            <div className="eyebrow" style={{ color: pal.accent, letterSpacing: '.26em' }}>WEDDING INVITATION</div>
            <p style={{ fontSize: 12, opacity: 0.85, marginTop: 8 }}>We invited you to celebrate our wedding</p>
            <h1 className="serif" style={{ fontSize: 'clamp(38px,7vw,54px)', fontWeight: 400, margin: '18px 0', lineHeight: 1.15 }}>
              {invitation.groom_name}
              <span style={{ display: 'block', color: pal.accent, fontSize: '0.65em', margin: '4px 0' }}>&amp;</span>
              {invitation.bride_name}
            </h1>
            <p style={{ fontSize: 12, letterSpacing: '.18em', textTransform: 'uppercase', opacity: 0.9 }}>
              {formatDate(invitation.event_date)}
            </p>
            <div style={{ marginTop: 22, padding: '12px 16px', border: '1px solid rgba(255,255,255,0.22)', borderRadius: 10, fontSize: 13 }}>
              <span style={{ fontSize: 11, opacity: 0.78, display: 'block' }}>Kepada Yth. Bpk/Ibu/Saudara/i</span>
              <strong style={{ fontSize: 15 }}>{guestName || 'Tamu Undangan'}</strong>
            </div>
            <button
              type="button"
              onClick={handleOpen}
              style={{
                marginTop: 26,
                padding: '13px 30px',
                background: pal.accent,
                color: pal.isDark ? '#181410' : '#ffffff',
                border: 0,
                borderRadius: 999,
                fontSize: 12,
                letterSpacing: '.16em',
                textTransform: 'uppercase',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
              }}
            >
              ✉ Buka Undangan
            </button>
          </div>
        </div>
      )}

      {/* TOMBOL MUSIK MENGAMBANG */}
      {opened && invitation.music_url && (
        <button
          type="button"
          onClick={toggleMusic}
          style={{
            position: 'fixed',
            bottom: 78,
            right: 16,
            zIndex: 40,
            padding: '9px 14px',
            borderRadius: 999,
            border: `1px solid ${pal.accent}`,
            background: pal.card,
            color: pal.ink,
            fontSize: 11,
            fontWeight: 600,
            cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
          }}
        >
          {musicPlaying ? '♫ Pause' : '▶ Musik'}
        </button>
      )}

      {/* KONTEN UNDANGAN */}
      <div style={{ maxWidth: 740, margin: '0 auto', padding: '56px 20px 110px' }}>
        {/* 1. HERO + COUNTDOWN */}
        <section id="sec-cover" style={{ textAlign: 'center', paddingBottom: 48, borderBottom: `1px solid ${pal.border}` }}>
          {pal.hasStars && <div style={{ fontSize: 22, color: pal.accent, marginBottom: 8 }}>✦ ☾ ✦</div>}
          <div className="eyebrow" style={{ color: pal.accent }}>{invitation.title || 'THE WEDDING OF'}</div>

          {!pal.isFaceless && invitation.cover_image ? (
            <div
              style={{
                width: 'min(100%, 310px)',
                aspectRatio: '3 / 4',
                margin: '24px auto',
                overflow: 'hidden',
                border: `2px solid ${pal.accent}`,
                borderRadius: pal.hasArch ? '160px 160px 14px 14px' : 12,
                padding: 6,
                background: pal.card,
              }}
            >
              <img src={invitation.cover_image} alt="Cover" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: pal.hasArch ? '154px 154px 10px 10px' : 8 }} />
            </div>
          ) : (
            <div
              style={{
                width: 170,
                height: 210,
                margin: '24px auto',
                borderRadius: '100px 100px 12px 12px',
                border: `2px solid ${pal.accent}`,
                background: pal.alt,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <div className="serif" style={{ fontSize: 42, color: pal.accent }}>
                {invitation.groom_name.charAt(0)}&amp;{invitation.bride_name.charAt(0)}
              </div>
            </div>
          )}

          <h2 className="serif" style={{ fontSize: 'clamp(36px,6vw,54px)', fontWeight: 400, margin: '14px 0 8px' }}>
            {invitation.groom_name} <i style={{ color: pal.accent }}>&amp;</i> {invitation.bride_name}
          </h2>
          <p style={{ fontSize: 13, color: pal.muted, letterSpacing: '.14em', textTransform: 'uppercase' }}>
            {formatDate(invitation.event_date)} {invitation.event_time ? `· ${invitation.event_time} ${invitation.timezone || 'WIB'}` : ''}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, maxWidth: 420, margin: '28px auto 0' }}>
            {[
              ['Hari', timeLeft.days],
              ['Jam', timeLeft.hours],
              ['Menit', timeLeft.minutes],
              ['Detik', timeLeft.seconds],
            ].map(([label, val]) => (
              <div key={String(label)} style={{ background: pal.alt, border: `1px solid ${pal.border}`, padding: '14px 8px', borderRadius: 10 }}>
                <div className="serif" style={{ fontSize: 28, color: pal.accent }}>{String(val).padStart(2, '0')}</div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.16em', color: pal.muted }}>{label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* 2. MEMPELAI & AYAT AR-RUM 21 */}
        <section id="sec-mempelai" style={{ padding: '48px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ fontSize: 18, color: pal.accent, marginBottom: 10 }}>Assalamu&apos;alaikum Warahmatullahi Wabarakatuh</div>
          <p style={{ fontSize: 13.5, color: pal.muted, lineHeight: 1.9, maxWidth: 560, margin: '0 auto 32px' }}>
            {invitation.opening_text}
          </p>

          <div className="vowe-couple-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 26, borderRadius: 12 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>MEMPELAI PRIA</div>
              <h3 className="serif" style={{ fontSize: 26, fontWeight: 400, margin: '10px 0 8px' }}>
                {invitation.groom_full_name || invitation.groom_name}
              </h3>
              {(invitation.groom_father || invitation.groom_mother) && (
                <p style={{ fontSize: 12.5, color: pal.muted, lineHeight: 1.7 }}>
                  Putra dari {invitation.groom_father || 'Bapak'} &amp; {invitation.groom_mother || 'Ibu'}
                </p>
              )}
            </div>
            <div style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 26, borderRadius: 12 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>MEMPELAI WANITA</div>
              <h3 className="serif" style={{ fontSize: 26, fontWeight: 400, margin: '10px 0 8px' }}>
                {invitation.bride_full_name || invitation.bride_name}
              </h3>
              {(invitation.bride_father || invitation.bride_mother) && (
                <p style={{ fontSize: 12.5, color: pal.muted, lineHeight: 1.7 }}>
                  Putri dari {invitation.bride_father || 'Bapak'} &amp; {invitation.bride_mother || 'Ibu'}
                </p>
              )}
            </div>
          </div>

          <div style={{ marginTop: 30, padding: 22, background: pal.alt, borderRadius: 12, border: `1px solid ${pal.border}` }}>
            <p style={{ fontSize: 12.5, fontStyle: 'italic', color: pal.muted, lineHeight: 1.85, margin: 0 }}>
              &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.&rdquo;
            </p>
            <div style={{ fontSize: 11, fontWeight: 700, color: pal.accent, marginTop: 8 }}>(QS. Ar-Rum : 21)</div>
          </div>
        </section>

        {/* 3. RANGKAIAN ACARA */}
        <section id="sec-acara" style={{ padding: '48px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 26 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>SAVE THE DATE</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Akad &amp; Resepsi</h3>
          </div>
          <div style={{ display: 'grid', gap: 16 }}>
            {(events.length > 0
              ? events
              : [{ id: 'default', invitation_id: invitation.id, event_type: 'akad', event_name: 'Akad Nikah & Resepsi', event_date: invitation.event_date, start_time: invitation.event_time || '09:00', end_time: 'Selesai', venue_name: 'Lokasi Acara', address: '', maps_url: '' }]
            ).map((ev) => (
              <div key={ev.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 26, borderRadius: 12, textAlign: 'center' }}>
                <div className="eyebrow" style={{ color: pal.accent }}>{ev.event_type}</div>
                <h4 className="serif" style={{ fontSize: 26, fontWeight: 400, margin: '8px 0 10px' }}>{ev.event_name}</h4>
                <p style={{ fontSize: 14, fontWeight: 600, margin: '4px 0' }}>{formatDate(ev.event_date || invitation.event_date)}</p>
                <p style={{ fontSize: 13, color: pal.muted, margin: '4px 0 12px' }}>
                  {ev.start_time} – {ev.end_time} {invitation.timezone || 'WIB'}
                </p>
                <p style={{ fontSize: 14, fontWeight: 600, margin: '6px 0 4px' }}>{ev.venue_name}</p>
                {ev.address && <p style={{ fontSize: 12.5, color: pal.muted, maxWidth: 460, margin: '0 auto 14px' }}>{ev.address}</p>}
                {ev.maps_url && (
                  <a
                    href={ev.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-block', marginTop: 6, padding: '10px 22px', borderRadius: 999, background: pal.accent, color: pal.isDark ? '#181410' : '#ffffff', fontSize: 12, fontWeight: 700 }}
                  >
                    📍 Buka Google Maps
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 4. LOVE STORY */}
        {invitation.story_text && (
          <section style={{ padding: '48px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
            <div className="eyebrow" style={{ color: pal.accent }}>OUR STORY</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0 18px' }}>Kisah Cinta Kami</h3>
            <div style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 26, borderRadius: 12, textAlign: 'left' }}>
              <p style={{ fontSize: 13.5, color: pal.muted, lineHeight: 1.9, margin: 0, whiteSpace: 'pre-line' }}>{invitation.story_text}</p>
            </div>
          </section>
        )}

        {/* 5. GALERI FOTO (Khusus Tema Berfoto) */}
        {!pal.isFaceless && gallery.length > 0 && (
          <section id="sec-galeri" style={{ padding: '48px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>OUR MOMENT</div>
              <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Wedding Gallery</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))', gap: 12 }}>
              {gallery.map((g) => (
                <div key={g.id} style={{ aspectRatio: '3 / 4', overflow: 'hidden', borderRadius: 10, border: `1px solid ${pal.border}`, background: pal.alt }}>
                  <img src={g.url} alt={g.name || 'Galeri'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. KIRIM HADIAH / LOVE GIFT */}
        <section style={{ padding: '48px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <div className="eyebrow" style={{ color: pal.accent }}>LOVE GIFT</div>
          <h3 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '8px 0 10px' }}>Kirim Hadiah Pernikahan</h3>
          <p style={{ fontSize: 12.5, color: pal.muted, maxWidth: 460, margin: '0 auto 22px', lineHeight: 1.7 }}>
            Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun jika memberi adalah ungkapan tanda kasih Anda, Anda dapat memberi kado secara cashless:
          </p>
          <div style={{ display: 'grid', gap: 12, maxWidth: 440, margin: '0 auto' }}>
            {gifts.map((g) => (
              <div key={g.number} style={{ background: pal.card, border: `1px solid ${pal.border}`, borderRadius: 12, padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', textAlign: 'left', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: pal.accent }}>{g.bank}</div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginTop: 2 }}>{g.number}</div>
                  <div style={{ fontSize: 12, color: pal.muted }}>a.n. {g.holder}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyBank(g.number)}
                  style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${pal.accent}`, background: 'transparent', color: pal.accent, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  {copiedBank === g.number ? 'Disalin ✓' : 'Salin Rekening'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 7. RSVP & UCAPAN */}
        <section id="sec-ucapan" style={{ padding: '48px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>WISHES &amp; RSVP</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Beri Doa &amp; Ucapan</h3>
          </div>

          <form onSubmit={handleRsvpSubmit} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 24, borderRadius: 12, display: 'grid', gap: 12 }}>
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
              <p style={{ fontSize: 12, color: feedback.type === 'ok' ? '#16a34a' : '#dc2626', margin: 0 }}>{feedback.text}</p>
            )}
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '13px 20px', background: pal.accent, color: pal.isDark ? '#181410' : '#ffffff', border: 0, borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
            >
              {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>

          {wishes.length > 0 && (
            <div style={{ marginTop: 22, display: 'grid', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
              {wishes.map((w) => (
                <div key={w.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 15, borderRadius: 10 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{w.guest_name}</div>
                  <p style={{ fontSize: 12.5, color: pal.muted, margin: 0, lineHeight: 1.65 }}>{w.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 8. PENUTUP TERIMA KASIH */}
        <section style={{ paddingTop: 48, textAlign: 'center' }}>
          <div className="eyebrow" style={{ color: pal.accent }}>TERIMA KASIH</div>
          <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.9, maxWidth: 500, margin: '12px auto 18px' }}>
            {invitation.closing_text}
          </p>
          <div className="serif" style={{ fontSize: 30, color: pal.accent }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </div>
          <p style={{ fontSize: 11, color: pal.muted, marginTop: 22 }}>Vowé Digital Invitation · {pal.name}</p>
        </section>
      </div>

      {/* STICKY 5-ITEM BOTTOM NAV (Signature UndanganPlus / WeddingPress) */}
      {opened && !isPreview && (
        <nav
          style={{
            position: 'fixed',
            bottom: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            background: pal.navBg,
            color: '#ffffff',
            borderRadius: 999,
            padding: '8px 14px',
            display: 'flex',
            gap: 14,
            fontSize: 11,
            fontWeight: 600,
            boxShadow: '0 10px 28px rgba(0,0,0,0.28)',
          }}
        >
          <a href="#sec-cover" style={{ color: '#fff' }}>Cover</a>
          <a href="#sec-mempelai" style={{ color: '#fff' }}>Mempelai</a>
          <a href="#sec-acara" style={{ color: '#fff' }}>Acara</a>
          {!pal.isFaceless && gallery.length > 0 && <a href="#sec-galeri" style={{ color: '#fff' }}>Galeri</a>}
          <a href="#sec-ucapan" style={{ color: '#fff' }}>Ucapan</a>
        </nav>
      )}
      <style>{`@media(max-width:640px){.vowe-couple-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
