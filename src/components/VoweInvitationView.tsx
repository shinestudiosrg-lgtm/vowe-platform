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

  const storyParagraphs = (invitation.story_text || '').split(/\n\n+/).filter(Boolean);

  return (
    <div style={{ background: pal.bg, color: pal.ink, minHeight: isPreview ? '100%' : '100vh', position: 'relative', overflowX: 'hidden' }}>
      {invitation.music_url && <audio ref={audioRef} src={invitation.music_url} loop preload="none" />}

      {/* COVER PEMBUKA — Demo-62 Night Sky vs Full-Bleed WeddingPress Cover */}
      {!opened && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: pal.hasStars
              ? 'linear-gradient(180deg, #1a6fb5 0%, #113a82 48%, #0d0c3a 100%)'
              : !pal.isFaceless && invitation.cover_image
                ? `linear-gradient(rgba(30,22,12,0.45), rgba(30,22,12,0.72)), url(${invitation.cover_image}) center/cover no-repeat`
                : pal.coverGradient,
            color: '#ffffff',
            display: 'grid',
            placeItems: 'center',
            padding: 28,
            textAlign: pal.hasStars ? 'left' : 'center',
          }}
        >
          {pal.hasStars && (
            <>
              <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: 0.75, backgroundImage: 'radial-gradient(2px 2px at 18% 22%, #fff, transparent), radial-gradient(2.5px 2.5px at 78% 18%, #f8b66f, transparent), radial-gradient(1.5px 1.5px at 42% 68%, #fff, transparent), radial-gradient(2px 2px at 85% 62%, #fff, transparent)' }} />
              <div style={{ position: 'absolute', top: -18, left: '44%', width: 92, height: 92, borderRadius: '50%', boxShadow: '18px 14px 0 0 #6dd5fa', opacity: 0.65, transform: 'rotate(20deg)' }} />
            </>
          )}

          <div style={{ maxWidth: 460, width: '100%', position: 'relative', zIndex: 2 }}>
            {pal.hasStars ? (
              <>
                <p className="serif" style={{ fontStyle: 'italic', fontSize: 18, margin: '0 0 8px', opacity: 0.95 }}>
                  Wedding Invitation Of
                </p>
                <h1 className="serif" style={{ fontSize: 'clamp(52px, 11vw, 76px)', fontWeight: 700, lineHeight: 0.98, margin: 0 }}>
                  {invitation.groom_name}
                  <span style={{ display: 'block', fontSize: 28, fontStyle: 'italic', color: pal.accent, margin: '8px 0' }}>And</span>
                  {invitation.bride_name}
                </h1>
                <div style={{ width: 90, height: 1, background: pal.accent, margin: '28px 0 16px' }} />
                <p style={{ fontSize: 13, margin: '0 0 4px', opacity: 0.9 }}>Yth Bapak/Ibu/Saudara/i</p>
                <div className="serif" style={{ fontSize: 24, fontStyle: 'italic', color: pal.accent, marginBottom: 8 }}>
                  {guestName || 'Tamu Undangan'}
                </div>
                <p style={{ fontSize: 13, lineHeight: 1.6, margin: '0 0 20px', opacity: 0.9 }}>
                  Kami akan menikah, dan kami ingin Anda menjadi bagian dari hari istimewa kami!
                </p>
              </>
            ) : (
              <>
                <div style={{ fontSize: 13, letterSpacing: '.26em', textTransform: 'uppercase', marginBottom: 10 }}>
                  WEDDING INVITATION
                </div>
                <div style={{ width: 120, height: 1, background: 'rgba(255,255,255,0.55)', margin: '0 auto 14px' }} />
                <p style={{ fontSize: 13, opacity: 0.9, margin: '0 0 12px' }}>We Invited You To Celebrate Our Wedding</p>
                <h1 className="serif" style={{ fontSize: 'clamp(42px, 9vw, 64px)', fontWeight: 700, lineHeight: 1.08, margin: '0 0 12px', textTransform: 'uppercase' }}>
                  {invitation.groom_name} &amp; {invitation.bride_name}
                </h1>
                <p style={{ fontSize: 14, margin: '0 0 22px', opacity: 0.95 }}>{formatDate(invitation.event_date)}</p>
                <div style={{ background: 'rgba(20,16,12,0.55)', borderRadius: 10, padding: '16px 20px', marginBottom: 24, backdropFilter: 'blur(6px)' }}>
                  <div style={{ fontSize: 12, opacity: 0.85 }}>Kepada Yth: Bpk/Ibu/Saudara/i</div>
                  <div className="serif" style={{ fontSize: 20, fontWeight: 700, margin: '6px 0 4px' }}>
                    {guestName || 'Tamu Undangan'}
                  </div>
                  <div style={{ fontSize: 10, opacity: 0.72 }}>*) Mohon maaf apabila ada kesalahan penulisan nama/gelar</div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={handleOpen}
              style={{
                padding: '13px 28px',
                background: pal.accent,
                color: pal.hasStars || pal.isDark ? '#1c1814' : '#ffffff',
                border: 0,
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 10px 26px rgba(0,0,0,0.32)',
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
            bottom: 84,
            right: 18,
            zIndex: 40,
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: 0,
            background: '#f8b66f',
            color: '#ffffff',
            fontSize: 15,
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
          }}
        >
          {musicPlaying ? '❚❚' : '▶'}
        </button>
      )}

      {/* 1. FULL-BLEED OPENING HERO (Matches step_59_shot_1_demo01_after_open.png) */}
      <section
        id="sec-cover"
        style={{
          minHeight: '86vh',
          background: pal.hasStars
            ? 'linear-gradient(180deg, #1a6fb5 0%, #113a82 55%, #0d0c3a 100%)'
            : !pal.isFaceless && invitation.cover_image
              ? `linear-gradient(rgba(30,22,12,0.4), rgba(30,22,12,0.7)), url(${invitation.cover_image}) center/cover no-repeat`
              : pal.coverGradient,
          color: '#ffffff',
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          padding: '64px 20px',
          position: 'relative',
        }}
      >
        <div style={{ maxWidth: 640, width: '100%' }}>
          <div style={{ fontSize: 13, letterSpacing: '.26em', textTransform: 'uppercase', marginBottom: 10 }}>
            WEDDING INVITATION
          </div>
          <div style={{ width: 120, height: 1, background: 'rgba(255,255,255,0.55)', margin: '0 auto 14px' }} />
          <p style={{ fontSize: 13, opacity: 0.9, margin: '0 0 10px' }}>We Invited You To Celebrate Our Wedding</p>
          <h2 className="serif" style={{ fontSize: 'clamp(42px, 8vw, 66px)', fontWeight: 700, margin: '0 0 10px', textTransform: 'uppercase' }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </h2>
          <p style={{ fontSize: 14, opacity: 0.95, margin: '0 0 26px' }}>
            {formatDate(invitation.event_date)}
          </p>

          <div style={{ maxWidth: 420, margin: '0 auto', background: 'rgba(20,16,12,0.52)', borderRadius: 10, padding: '16px 20px', backdropFilter: 'blur(6px)' }}>
            <div style={{ fontSize: 12, opacity: 0.85 }}>Kepada Yth: Bpk/Ibu/Saudara/i</div>
            <div className="serif" style={{ fontSize: 20, fontWeight: 700, margin: '4px 0' }}>
              {guestName || 'Tamu Undangan'}
            </div>
            <div style={{ fontSize: 10, opacity: 0.72 }}>*) Mohon maaf apabila ada kesalahan penulisan nama/gelar</div>
          </div>
        </div>
      </section>

      {/* KONTEN UTAMA */}
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '56px 20px 115px' }}>
        {/* 2. MEMPELAI DENGAN BINGKAI LINGKARAN + DAUN EMAS */}
        <section id="sec-mempelai" style={{ textAlign: 'center', paddingBottom: 54, borderBottom: `1px solid ${pal.border}` }}>
          <div className="serif" style={{ fontSize: 22, color: pal.accent, marginBottom: 10 }}>
            Assalamu&apos;alaikum Warahmatullahi Wabarakatuh
          </div>
          <p style={{ fontSize: 13.5, color: pal.muted, lineHeight: 1.85, maxWidth: 580, margin: '0 auto 34px' }}>
            {invitation.opening_text}
          </p>

          <div className="vowe-couple-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 }}>
            {[
              {
                label: 'Mempelai Pria',
                name: invitation.groom_full_name || invitation.groom_name,
                parents: `Putra dari Keluarga\n${invitation.groom_father || 'Bapak'} & ${invitation.groom_mother || 'Ibu'}`,
                photo: !pal.isFaceless ? gallery[0]?.url || invitation.cover_image : '',
              },
              {
                label: 'Mempelai Wanita',
                name: invitation.bride_full_name || invitation.bride_name,
                parents: `Putri dari Keluarga\n${invitation.bride_father || 'Bapak'} & ${invitation.bride_mother || 'Ibu'}`,
                photo: !pal.isFaceless ? gallery[1]?.url || invitation.cover_image : '',
              },
            ].map((person) => (
              <div
                key={person.label}
                style={{
                  background: pal.card,
                  border: `1px solid ${pal.border}`,
                  borderTop: `3px solid ${pal.accent}`,
                  borderRadius: 12,
                  padding: '28px 20px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.04)',
                }}
              >
                {/* Circular portrait with double gold ring + botanical leaf SVG */}
                <div style={{ position: 'relative', width: 148, height: 148, margin: '0 auto 18px', display: 'grid', placeItems: 'center' }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `2px solid ${pal.accent}`, opacity: 0.65 }} />
                  <div style={{ position: 'absolute', inset: 5, borderRadius: '50%', border: `1px solid ${pal.accent}`, opacity: 0.4 }} />
                  <div style={{ width: 126, height: 126, borderRadius: '50%', overflow: 'hidden', background: pal.alt, display: 'grid', placeItems: 'center' }}>
                    {person.photo ? (
                      <img src={person.photo} alt={person.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span className="serif" style={{ fontSize: 40, color: pal.accent }}>{person.name.charAt(0)}</span>
                    )}
                  </div>
                </div>

                {/* Name flanked by horizontal lines */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', marginBottom: 8 }}>
                  <span style={{ flex: 1, height: 1, background: pal.accent, opacity: 0.45 }} />
                  <h3 className="serif" style={{ fontSize: 22, fontWeight: 600, color: pal.accent, margin: 0 }}>{person.name}</h3>
                  <span style={{ flex: 1, height: 1, background: pal.accent, opacity: 0.45 }} />
                </div>

                <p style={{ fontSize: 12.5, color: pal.muted, lineHeight: 1.7, whiteSpace: 'pre-line', margin: 0 }}>
                  {person.parents}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 3. COUNTDOWN + QS AR-RUM 21 */}
        <section style={{ padding: '52px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <div className="eyebrow" style={{ color: pal.accent }}>WEDDING DAY</div>
          <h3 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '8px 0 22px' }}>Menuju Hari Istimewa Kami</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, maxWidth: 440, margin: '0 auto 28px' }}>
            {[
              ['Hari', timeLeft.days],
              ['Jam', timeLeft.hours],
              ['Menit', timeLeft.minutes],
              ['Detik', timeLeft.seconds],
            ].map(([label, val]) => (
              <div key={String(label)} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: '14px 8px', borderRadius: 10 }}>
                <div className="serif" style={{ fontSize: 28, fontWeight: 700, color: pal.accent }}>{String(val).padStart(2, '0')}</div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.15em', color: pal.muted }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ background: pal.alt, borderRadius: 12, padding: 24, border: `1px solid ${pal.border}` }}>
            <p style={{ fontSize: 13, fontStyle: 'italic', color: pal.muted, lineHeight: 1.85, margin: 0 }}>
              &ldquo;Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu mendapat ketenangan hati dan dijadikannya kasih sayang di antara kamu.&rdquo;
            </p>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: pal.accent, marginTop: 8 }}>(QS. Ar-Rum : 21)</div>
          </div>
        </section>

        {/* 4. OUR STORY — VERTICAL HEART TIMELINE (Matches step_59_shot_6_demo01_sec_5.png) */}
        {storyParagraphs.length > 0 && (
          <section style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 30 }}>
              <div style={{ fontSize: 16, color: pal.accent }}>Our Story</div>
              <h3 className="serif" style={{ fontSize: 34, fontWeight: 700, margin: '4px 0' }}>Love Story</h3>
            </div>
            <div style={{ position: 'relative', paddingLeft: 44, display: 'grid', gap: 16 }}>
              <div style={{ position: 'absolute', left: 17, top: 8, bottom: 8, width: 2, background: pal.accent, opacity: 0.45 }} />
              {storyParagraphs.map((para, idx) => {
                const lines = para.split('\n');
                const heading = lines[0] || `Tahap ${idx + 1}`;
                const body = lines.slice(1).join(' ');
                return (
                  <div key={idx} style={{ position: 'relative' }}>
                    <div style={{ position: 'absolute', left: -44, top: 14, width: 36, height: 36, borderRadius: '50%', background: pal.accent, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13, boxShadow: '0 4px 10px rgba(0,0,0,0.12)' }}>
                      ♥
                    </div>
                    <div style={{ background: pal.card, border: `1px solid ${pal.border}`, borderRadius: 10, padding: '18px 20px' }}>
                      <div className="serif" style={{ fontSize: 18, fontWeight: 600, color: pal.accent, marginBottom: 6 }}>{heading}</div>
                      {body && <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.75, margin: 0 }}>{body}</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 5. WEDDING GALLERY */}
        {!pal.isFaceless && gallery.length > 0 && (
          <section id="sec-galeri" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>OUR MOMENT</div>
              <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '6px 0' }}>Wedding Gallery</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
              {gallery.map((g) => (
                <div key={g.id} style={{ aspectRatio: '3 / 4', overflow: 'hidden', borderRadius: 8, border: `1px solid ${pal.border}`, background: pal.alt }}>
                  <img src={g.url} alt={g.name || 'Galeri'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. AKAD & RESEPSI */}
        <section id="sec-acara" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 26 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>WEDDING EVENT</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '6px 0' }}>Akad &amp; Resepsi</h3>
          </div>
          <div className="vowe-couple-grid" style={{ display: 'grid', gridTemplateColumns: events.length > 1 ? '1fr 1fr' : '1fr', gap: 18 }}>
            {(events.length > 0
              ? events
              : [{ id: 'default', invitation_id: invitation.id, event_type: 'Akad Nikah', event_name: 'Akad Nikah & Resepsi', event_date: invitation.event_date, start_time: invitation.event_time || '09:00', end_time: 'Selesai', venue_name: 'Lokasi Acara', address: '', maps_url: '' }]
            ).map((ev) => (
              <div key={ev.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, borderTop: `3px solid ${pal.accent}`, padding: 26, borderRadius: 12, textAlign: 'center' }}>
                <h4 className="serif" style={{ fontSize: 25, fontWeight: 600, color: pal.accent, margin: '0 0 12px' }}>{ev.event_name}</h4>
                <p style={{ fontSize: 13.5, fontWeight: 600, margin: '4px 0' }}>{formatDate(ev.event_date || invitation.event_date)}</p>
                <p style={{ fontSize: 13, color: pal.muted, margin: '4px 0 14px' }}>
                  Pukul {ev.start_time} – {ev.end_time} {invitation.timezone || 'WIB'}
                </p>
                <p style={{ fontSize: 14, fontWeight: 700, margin: '6px 0 4px' }}>{ev.venue_name}</p>
                {ev.address && <p style={{ fontSize: 12.5, color: pal.muted, margin: '0 0 16px', lineHeight: 1.6 }}>{ev.address}</p>}
                {ev.maps_url && (
                  <a
                    href={ev.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-block', padding: '10px 22px', borderRadius: 6, background: pal.accent, color: pal.isDark ? '#181410' : '#ffffff', fontSize: 12, fontWeight: 700 }}
                  >
                    📍 Buka Google Maps
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 7. KIRIM HADIAH */}
        <section style={{ padding: '52px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <div className="eyebrow" style={{ color: pal.accent }}>LOVE GIFT</div>
          <h3 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '8px 0 10px' }}>Kirim Hadiah Pernikahan</h3>
          <p style={{ fontSize: 12.5, color: pal.muted, maxWidth: 480, margin: '0 auto 22px', lineHeight: 1.7 }}>
            Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Anda juga dapat memberikan tanda kasih secara cashless:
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
                  style={{ padding: '8px 14px', borderRadius: 6, border: `1px solid ${pal.accent}`, background: 'transparent', color: pal.accent, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                >
                  {copiedBank === g.number ? 'Disalin ✓' : 'Salin Rekening'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* 8. BERI DOA & UCAPAN + RSVP */}
        <section id="sec-ucapan" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>WISHES &amp; RSVP</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Berikan Ucapan &amp; Doa Restu</h3>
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
            {feedback && <p style={{ fontSize: 12, color: feedback.type === 'ok' ? '#16a34a' : '#dc2626', margin: 0 }}>{feedback.text}</p>}
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '13px 20px', background: pal.accent, color: pal.isDark ? '#181410' : '#ffffff', border: 0, borderRadius: 6, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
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

        {/* 9. TERIMA KASIH */}
        <section style={{ paddingTop: 48, textAlign: 'center' }}>
          <div className="eyebrow" style={{ color: pal.accent }}>TERIMA KASIH</div>
          <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.9, maxWidth: 520, margin: '12px auto 18px' }}>
            {invitation.closing_text}
          </p>
          <div className="serif" style={{ fontSize: 30, color: pal.accent }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </div>
          <p style={{ fontSize: 11, color: pal.muted, marginTop: 20 }}>Vowé Digital Invitation · {pal.name}</p>
        </section>
      </div>

      {/* STICKY 5-ITEM BOTTOM NAV (White card w/ gold icons, or Royal Blue on Demo-62) */}
      {opened && !isPreview && (
        <nav
          style={{
            position: 'fixed',
            bottom: 14,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
            background: pal.hasStars ? '#2a5ee8' : '#ffffff',
            color: pal.hasStars ? '#ffffff' : pal.accent,
            borderRadius: 14,
            padding: '10px 18px',
            display: 'flex',
            gap: 20,
            fontSize: 11,
            fontWeight: 600,
            boxShadow: '0 10px 30px rgba(0,0,0,0.18)',
            border: pal.hasStars ? 'none' : '1px solid #eee5d8',
          }}
        >
          <a href="#sec-cover" style={{ textAlign: 'center', color: 'inherit' }}>
            <div style={{ fontSize: 16 }}>🏠</div>
            Home
          </a>
          <a href="#sec-mempelai" style={{ textAlign: 'center', color: 'inherit' }}>
            <div style={{ fontSize: 16 }}>💛</div>
            Couple
          </a>
          <a href="#sec-acara" style={{ textAlign: 'center', color: 'inherit' }}>
            <div style={{ fontSize: 16 }}>📅</div>
            Event
          </a>
          {!pal.isFaceless && gallery.length > 0 && (
            <a href="#sec-galeri" style={{ textAlign: 'center', color: 'inherit' }}>
              <div style={{ fontSize: 16 }}>📷</div>
              Gallery
            </a>
          )}
          <a href="#sec-ucapan" style={{ textAlign: 'center', color: 'inherit' }}>
            <div style={{ fontSize: 16 }}>💬</div>
            Wishes
          </a>
        </nav>
      )}
      <style>{`@media(max-width:640px){.vowe-couple-grid{grid-template-columns:1fr!important}}`}</style>
    </div>
  );
}
