'use client';

import React, { useState, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import { callVoweApi, VoweEvent, VoweInvitation, VoweWish } from '@/lib/vowe-api';
import { getVoweThemePreset, getThemeCulturePack, VoweBgPattern, VoweFrameShape } from '@/lib/vowe-themes';
import { CulturalOrnament } from '@/components/CulturalHeroOrnament';

const VoweScene3D = dynamic(() => import('@/components/VoweScene3D'), { ssr: false });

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

function getPatternStyle(pattern: VoweBgPattern, accent: string): React.CSSProperties {
  if (pattern === 'dots') {
    return { backgroundImage: `radial-gradient(${accent}22 1.2px, transparent 1.2px)`, backgroundSize: '20px 20px' };
  }
  if (pattern === 'grid') {
    return {
      backgroundImage: `linear-gradient(${accent}18 1px, transparent 1px), linear-gradient(90deg, ${accent}18 1px, transparent 1px)`,
      backgroundSize: '32px 32px',
    };
  }
  if (pattern === 'stripes') {
    return { backgroundImage: `repeating-linear-gradient(90deg, ${accent}12 0px, transparent 1px, transparent 22px)` };
  }
  if (pattern === 'batik') {
    return {
      backgroundImage: `radial-gradient(circle at 0 0, transparent 14px, ${accent}16 15px, transparent 16px), radial-gradient(circle at 18px 18px, transparent 14px, ${accent}16 15px, transparent 16px)`,
      backgroundSize: '36px 36px',
    };
  }
  if (pattern === 'islamic') {
    return {
      backgroundImage: `repeating-linear-gradient(45deg, ${accent}12 0 1px, transparent 1px 18px), repeating-linear-gradient(-45deg, ${accent}12 0 1px, transparent 1px 18px)`,
    };
  }
  return {};
}

function getCardRadius(shape: VoweFrameShape): string | number {
  if (shape === 'sharp') return 0;
  if (shape === 'arch') return '22px 22px 10px 10px';
  if (shape === 'pill') return 22;
  return 12;
}

function getPortraitRadius(shape: VoweFrameShape): string {
  if (shape === 'sharp') return '0px';
  if (shape === 'arch') return '999px 999px 14px 14px';
  return '50%';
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
  const culture = getThemeCulturePack(invitation.theme_id);
  const isJawa = culture.culture === 'jawa';
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [opened, setOpened] = useState(isPreview);
  const [opening3D, setOpening3D] = useState(false);
  const [storyRevealed, setStoryRevealed] = useState(isPreview);
  const [activeSlide, setActiveSlide] = useState(0);
  const [modalImage, setModalImage] = useState<string | null>(null);
  const [expandedGift, setExpandedGift] = useState<string | null>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [copiedBank, setCopiedBank] = useState<string | null>(null);
  const [showGiftCard, setShowGiftCard] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const [activeRitual, setActiveRitual] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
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

  // 1. Scroll progress bar + IntersectionObserver reveal animations
  useEffect(() => {
    if (!opened) return;
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(h > 0 ? Math.min(100, Math.round((window.scrollY / h) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const root = rootRef.current;
    if (!root) return () => window.removeEventListener('scroll', onScroll);
    const els = Array.from(root.querySelectorAll('.vowe-reveal, .vowe-reveal-left, .vowe-reveal-right, .vowe-reveal-zoom'));
    if (isPreview) {
      els.forEach((el) => el.classList.add('vowe-in'));
      return () => window.removeEventListener('scroll', onScroll);
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('vowe-in');
          }
        });
      },
      { threshold: 0.05, rootMargin: '40px 0px' },
    );
    els.forEach((el) => io.observe(el));

    return () => {
      window.removeEventListener('scroll', onScroll);
      io.disconnect();
    };
  }, [opened, invitation.theme_id]);

  // 2. Interactive Tap / Click Cultural Sparkle Burst
  useEffect(() => {
    if (!opened || isPreview) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer = document.createElement('div');
    layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:70;overflow:hidden';
    document.body.appendChild(layer);

    const symbol =
      culture.culture === 'bali' || culture.culture === 'sunda'
        ? '✿'
        : culture.culture === 'nightsky'
          ? '★'
          : '✦';

    const onTap = (e: PointerEvent) => {
      if ((e.target as Element)?.closest('input,textarea,select,button,a')) return;
      for (let i = 0; i < 6; i++) {
        const sp = document.createElement('span');
        sp.textContent = symbol;
        sp.style.cssText = `position:absolute;left:${e.clientX}px;top:${e.clientY}px;color:${pal.accent};font-size:${10 + Math.random() * 8}px;pointer-events:none;user-select:none`;
        layer.appendChild(sp);
        const angle = (Math.PI * 2 * i) / 6 + Math.random() * 0.5;
        const dist = 30 + Math.random() * 34;
        sp.animate(
          [
            { transform: 'translate(-50%,-50%) scale(0.4)', opacity: 1 },
            { transform: `translate(${Math.cos(angle) * dist}px, ${Math.sin(angle) * dist}px) scale(1.1)`, opacity: 0 },
          ],
          { duration: 700, easing: 'ease-out' },
        ).onfinish = () => sp.remove();
      }
    };
    document.addEventListener('pointerdown', onTap, { passive: true });
    return () => {
      document.removeEventListener('pointerdown', onTap);
      layer.remove();
    };
  }, [opened, isPreview, culture.culture, pal.accent]);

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

  const launchConfettiBurst = () => {
    if (typeof window === 'undefined') return;
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }
    const colors = [pal.accent, '#ff6b8b', '#ffd166', '#ffffff'];
    const parts = Array.from({ length: 55 }, () => ({
      x: canvas.width * (0.2 + Math.random() * 0.6),
      y: canvas.height * 0.55,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 11 - 4,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      alpha: 1,
    }));
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.28;
        p.rot += p.vrot;
        p.alpha -= 0.014;
        if (p.alpha > 0) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.alpha);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      }
      if (alive) {
        requestAnimationFrame(tick);
      } else {
        canvas.remove();
      }
    };
    requestAnimationFrame(tick);
  };

  const handleOpen = () => {
    setOpening3D(true);
    launchConfettiBurst();
    if (invitation.music_url && audioRef.current) {
      audioRef.current.play().then(() => setMusicPlaying(true)).catch(() => {});
    }
    setTimeout(() => {
      setOpened(true);
    }, 650);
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
  const cardRadius = getCardRadius(pal.frameShape);
  const portraitRadius = getPortraitRadius(pal.frameShape);
  const patternStyle = getPatternStyle(pal.bgPattern, pal.accent);
  const glassStyle: React.CSSProperties =
    pal.frameShape === 'glass' ? { backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)' } : {};

  return (
    <div ref={rootRef} style={{ background: pal.bg, color: pal.ink, minHeight: isPreview ? '100%' : '100vh', position: 'relative', overflowX: 'hidden', ...patternStyle }}>
      {opened && !isPreview && (
        <div style={{ position: 'fixed', top: 0, left: 0, height: 3, width: `${scrollPct}%`, background: pal.accent, zIndex: 80, transition: 'width 0.15s ease-out' }} />
      )}
      {invitation.music_url && <audio ref={audioRef} src={invitation.music_url} loop preload="none" />}

      {/* THEME-SPECIFIC ANIMATED BACKGROUND PARTICLES */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 1, overflow: 'hidden' }}>
        {pal.animStyle === 'petals' &&
          [10, 28, 48, 68, 86].map((left, i) => (
            <span
              key={i}
              className="vowe-anim-fall"
              style={{
                position: 'absolute',
                left: `${left}%`,
                top: '-10%',
                width: 12,
                height: 9,
                borderRadius: '60% 10% 60% 10%',
                background: pal.accent,
                opacity: 0.5,
                animationDuration: `${7 + i}s`,
                animationDelay: `${i * 0.9}s`,
              }}
            />
          ))}

        {pal.animStyle === 'gold-embers' &&
          [12, 30, 52, 72, 88].map((left, i) => (
            <span
              key={i}
              className="vowe-anim-rise"
              style={{
                position: 'absolute',
                left: `${left}%`,
                bottom: '-8%',
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: pal.accent,
                boxShadow: `0 0 12px ${pal.accent}`,
                animationDuration: `${6.5 + i * 0.8}s`,
                animationDelay: `${i * 0.7}s`,
              }}
            />
          ))}

        {pal.animStyle === 'stars' && (
          <>
            {[
              ['14%', '18%'],
              ['82%', '14%'],
              ['24%', '52%'],
              ['76%', '64%'],
              ['48%', '30%'],
              ['90%', '80%'],
            ].map(([l, t], i) => (
              <span
                key={i}
                className="vowe-anim-twinkle"
                style={{
                  position: 'absolute',
                  left: l,
                  top: t,
                  width: 5,
                  height: 5,
                  borderRadius: '50%',
                  background: i % 2 === 0 ? '#ffffff' : pal.accent,
                  boxShadow: `0 0 10px ${pal.accent}`,
                  animationDelay: `${i * 0.5}s`,
                }}
              />
            ))}
            <span
              className="vowe-shooting-star"
              style={{ position: 'absolute', top: '12%', right: '15%', width: 90, height: 2, background: 'linear-gradient(90deg, #fff, transparent)' }}
            />
          </>
        )}

        {pal.animStyle === 'aurora' && (
          <>
            <div
              className="vowe-anim-aurora"
              style={{ position: 'absolute', top: -80, left: -80, width: 320, height: 320, borderRadius: '50%', background: `${pal.accent}33`, filter: 'blur(64px)' }}
            />
            <div
              className="vowe-anim-aurora"
              style={{ position: 'absolute', bottom: -80, right: -80, width: 320, height: 320, borderRadius: '50%', background: `${pal.navBg}2a`, filter: 'blur(64px)', animationDelay: '3s' }}
            />
          </>
        )}

        {pal.animStyle === 'leaves' && (
          <>
            <svg className="vowe-anim-sway" style={{ position: 'absolute', top: 0, left: 0, width: 110, height: 110, color: pal.accent, opacity: 0.25 }} viewBox="0 0 100 100" fill="currentColor">
              <path d="M5 5 Q45 15 65 55 Q25 45 5 5 Z" />
              <path d="M12 2 Q65 2 85 30 Q40 30 12 2 Z" opacity="0.6" />
            </svg>
            <svg className="vowe-anim-sway" style={{ position: 'absolute', top: 0, right: 0, width: 110, height: 110, color: pal.accent, opacity: 0.25, transform: 'scaleX(-1)' }} viewBox="0 0 100 100" fill="currentColor">
              <path d="M5 5 Q45 15 65 55 Q25 45 5 5 Z" />
            </svg>
          </>
        )}

        {/* 3D Fluttering Butterfly (Signature @safsa.invite aesthetic) */}
        <svg
          className="vowe-butterfly"
          style={{ position: 'absolute', top: '42%', left: '54%', width: 32, height: 28, color: pal.accent, opacity: 0.65 }}
          viewBox="0 0 40 32"
          fill="currentColor"
        >
          <path d="M20 14 C12 2, 2 4, 4 14 C6 20, 14 18, 20 16 C26 18, 34 20, 36 14 C38 4, 28 2, 20 14 Z" />
          <path d="M20 16 C14 18, 8 24, 12 29 C16 32, 19 24, 20 18 C21 24, 24 32, 28 29 C32 24, 26 18, 20 16 Z" opacity="0.75" />
        </svg>
      </div>

      {/* WELCOME PAGE — MATCHING UNDANGAN-4.X + 3D GATE OPENING */}
      {!opened && (
        <div
          onMouseMove={(e) => {
            const nx = (e.clientX / window.innerWidth - 0.5) * 2;
            const ny = (e.clientY / window.innerHeight - 0.5) * 2;
            setTilt({ x: nx, y: ny });
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: isJawa ? '#efe4d4' : pal.coverGradient,
            color: isJawa ? '#3d2817' : pal.isDark || pal.hasStars ? '#ffffff' : pal.ink,
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            textAlign: 'center',
            transition: 'transform 0.7s cubic-bezier(0.22,1,0.36,1), opacity 0.65s ease',
            transform: opening3D ? 'perspective(1400px) rotateX(18deg) scale(1.12)' : 'perspective(1400px) rotateX(0deg) scale(1)',
            opacity: opening3D ? 0 : 1,
            overflow: 'hidden',
          }}
        >
          {isJawa && (
            <div
              className="vowe-3d-jawa-bg"
              style={{
                position: 'absolute',
                inset: '-6%',
                backgroundImage: 'url(/images/themes/jawa-wayang-bg.jpg)',
                backgroundSize: 'cover',
                backgroundPosition: 'center bottom',
                transform: `perspective(1200px) translate3d(${tilt.x * -14}px, ${tilt.y * -14}px, 0) rotateY(${tilt.x * 3.5}deg) rotateX(${-tilt.y * 3.5}deg) scale(1.08)`,
                transition: 'transform 0.18s ease-out',
                pointerEvents: 'none',
              }}
            />
          )}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: isJawa ? 0.18 : 0.45,
              ...getPatternStyle(pal.bgPattern, pal.accent),
            }}
          />
          <VoweScene3D accentColor={pal.accent} variant="cover" animStyle={pal.animStyle} />

          <div
            style={{
              maxWidth: 400,
              width: '100%',
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: isJawa ? '24px 20px' : 0,
              borderRadius: isJawa ? 28 : 0,
              background: isJawa ? 'rgba(253, 248, 240, 0.72)' : 'transparent',
              backdropFilter: isJawa ? 'blur(8px)' : 'none',
              border: isJawa ? `1.5px solid ${pal.accent}66` : 'none',
              boxShadow: isJawa ? '0 18px 42px rgba(61,40,23,0.16)' : 'none',
            }}
          >
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: '0 0 22px', color: pal.accent }}>
              The Wedding Of
            </h2>

            {!pal.isFaceless && invitation.cover_image ? (
              <div
                style={{
                  width: 196,
                  height: 196,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  border: `3px solid ${pal.isDark || pal.hasStars ? '#ffffff' : pal.accent}`,
                  boxShadow: '0 16px 36px rgba(0,0,0,0.28)',
                  marginBottom: 22,
                }}
              >
                <img
                  src={invitation.cover_image}
                  alt={`${invitation.groom_name} & ${invitation.bride_name}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            ) : (
              <div
                className="serif"
                style={{
                  width: 150,
                  height: 150,
                  borderRadius: '50%',
                  border: `2.5px solid ${pal.accent}`,
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: 40,
                  fontWeight: 700,
                  color: pal.accent,
                  marginBottom: 22,
                  background: pal.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.75)',
                }}
              >
                {invitation.groom_name.charAt(0)}&amp;{invitation.bride_name.charAt(0)}
              </div>
            )}

            <h1 className="serif" style={{ fontSize: 34, fontWeight: 700, margin: '0 0 12px', lineHeight: 1.15 }}>
              {invitation.groom_name} &amp; {invitation.bride_name}
            </h1>

            <div style={{ fontSize: 13, opacity: 0.85, marginBottom: 4 }}>Kepada Yth Bapak/Ibu/Saudara/i</div>
            <div className="serif" style={{ fontSize: 21, fontWeight: 700, color: pal.accent, marginBottom: 20 }}>
              {guestName || 'Tamu Undangan'}
            </div>

            <button
              type="button"
              onClick={handleOpen}
              style={{
                padding: '12px 26px',
                background: '#ffffff',
                color: '#1f1a17',
                border: `1.5px solid ${pal.accent}`,
                borderRadius: 16,
                fontSize: 14,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 10px 26px rgba(0,0,0,0.24)',
              }}
            >
              ✉ Open Invitation
            </button>
          </div>
        </div>
      )}

      {/* TOMBOL SCROLL TO TOP + MUSIK MENGAMBANG */}
      {opened && !isPreview && (
        <div style={{ position: 'fixed', bottom: 84, right: 18, zIndex: 40, display: 'grid', gap: 8 }}>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            style={{
              width: 40,
              height: 40,
              borderRadius: '50%',
              border: `1px solid ${pal.border}`,
              background: pal.card,
              color: pal.ink,
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 6px 16px rgba(0,0,0,0.16)',
            }}
            title="Kembali ke Atas"
          >
            ▲
          </button>
          {invitation.music_url && (
            <button
              type="button"
              onClick={toggleMusic}
              style={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                border: 0,
                background: pal.accent,
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
                animation: musicPlaying ? 'vowe-spin 5s linear infinite' : 'none',
              }}
            >
              {musicPlaying ? '♫' : '▶'}
            </button>
          )}
        </div>
      )}

      {/* DESKTOP SPLIT-SCREEN + MOBILE COLUMN SHELL (UNDANGAN-4.X) */}
      <div className="vowe-split-shell">
        {/* LEFT STICKY DESKTOP SHOWCASE (Hidden on mobile < 900px) */}
        {!isPreview && (
          <aside
            className="vowe-desktop-left"
            onMouseMove={(e) => {
              const nx = (e.clientX / window.innerWidth - 0.5) * 2;
              const ny = (e.clientY / window.innerHeight - 0.5) * 2;
              setTilt({ x: nx, y: ny });
            }}
            style={{ background: isJawa ? '#efe4d4' : pal.coverGradient, color: isJawa ? '#3d2817' : '#ffffff' }}
          >
            {isJawa ? (
              <div
                className="vowe-3d-jawa-bg"
                style={{
                  position: 'absolute',
                  inset: '-6%',
                  backgroundImage: 'url(/images/themes/jawa-wayang-bg.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center bottom',
                  transform: `perspective(1200px) translate3d(${tilt.x * -14}px, ${tilt.y * -14}px, 0) rotateY(${tilt.x * 3.5}deg) rotateX(${-tilt.y * 3.5}deg) scale(1.08)`,
                  transition: 'transform 0.18s ease-out',
                  pointerEvents: 'none',
                }}
              />
            ) : (
              !pal.isFaceless && invitation.cover_image && (
                <img
                  src={invitation.cover_image}
                  alt={`${invitation.groom_name} & ${invitation.bride_name}`}
                  className="vowe-kenburns"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.34 }}
                />
              )
            )}
            <VoweScene3D accentColor={pal.accent} variant="hero" animStyle={pal.animStyle} />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: '28px 36px',
                borderRadius: 28,
                background: isJawa ? 'rgba(253, 248, 240, 0.8)' : 'rgba(15,12,18,0.52)',
                backdropFilter: 'blur(12px)',
                border: `1.5px solid ${pal.accent}77`,
                textAlign: 'center',
                boxShadow: isJawa ? '0 18px 40px rgba(61,40,23,0.16)' : 'none',
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: '.22em', textTransform: 'uppercase', color: pal.accent, marginBottom: 8, fontWeight: 700 }}>
                {culture.label}
              </div>
              <h2 className="serif" style={{ fontSize: 38, margin: '0 0 8px', fontWeight: 700 }}>
                {invitation.groom_name} &amp; {invitation.bride_name}
              </h2>
              <p style={{ margin: 0, fontSize: 15, opacity: 0.9 }}>{formatDate(invitation.event_date)}</p>
            </div>
          </aside>
        )}

        {/* RIGHT / MOBILE INVITATION COLUMN */}
        <div className={isPreview ? '' : 'vowe-mobile-col'} style={{ background: pal.bg, position: 'relative', zIndex: 2 }}>
          {/* 1. HOME / HERO SECTION (UNDANGAN-4.X) */}
          <section
            id="sec-cover"
            style={{
              background: isJawa ? '#efe4d4' : pal.alt,
              color: isJawa ? '#3d2817' : pal.ink,
              textAlign: 'center',
              padding: '44px 20px 24px',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {isJawa ? (
              <div
                className="vowe-3d-jawa-bg"
                style={{
                  position: 'absolute',
                  inset: '-6%',
                  backgroundImage: 'url(/images/themes/jawa-wayang-bg.jpg)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center bottom',
                  opacity: 0.92,
                  pointerEvents: 'none',
                }}
              />
            ) : (
              !pal.isFaceless && invitation.cover_image && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: `url(${invitation.cover_image})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                    opacity: 0.14,
                    pointerEvents: 'none',
                  }}
                />
              )
            )}
            <VoweScene3D accentColor={pal.accent} variant="hero" animStyle={pal.animStyle} />
            <div
              style={{
                position: 'relative',
                zIndex: 2,
                padding: isJawa ? '22px 16px' : 0,
                borderRadius: isJawa ? 24 : 0,
                background: isJawa ? 'rgba(253, 248, 240, 0.72)' : 'transparent',
                backdropFilter: isJawa ? 'blur(6px)' : 'none',
              }}
            >
              <h1 className="serif" style={{ fontSize: 34, fontWeight: 600, margin: '0 0 22px', color: pal.accent }}>
                Undangan Pernikahan
              </h1>

              {!pal.isFaceless && invitation.cover_image && (
                <div
                  style={{
                    width: 196,
                    height: 196,
                    margin: '0 auto 22px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: `3px solid ${pal.card}`,
                    boxShadow: '0 12px 28px rgba(0,0,0,0.16)',
                  }}
                >
                  <img
                    src={invitation.cover_image}
                    alt={`${invitation.groom_name} & ${invitation.bride_name}`}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                    onClick={() => setModalImage(invitation.cover_image || null)}
                  />
                </div>
              )}

              <h2 className="serif" style={{ fontSize: 36, fontWeight: 700, margin: '0 0 8px' }}>
                {invitation.groom_name} &amp; {invitation.bride_name}
              </h2>
              <p style={{ fontSize: 17, margin: '0 0 16px', color: pal.muted }}>{formatDate(invitation.event_date)}</p>

              <a
                href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Pernikahan ${invitation.groom_name} & ${invitation.bride_name}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'inline-block',
                  padding: '8px 18px',
                  borderRadius: 999,
                  border: `1.5px solid ${pal.accent}`,
                  color: pal.accent,
                  fontSize: 12.5,
                  fontWeight: 600,
                  textDecoration: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                }}
              >
                📅 Save Google Calendar
              </a>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 24, gap: 6 }}>
                <div style={{ width: 22, height: 36, borderRadius: 999, border: `2px solid ${pal.muted}`, display: 'flex', justifyContent: 'center', paddingTop: 6, opacity: 0.6 }}>
                  <div className="vowe-scroll-dot" style={{ width: 4, height: 8, borderRadius: 999, background: pal.muted }} />
                </div>
                <span style={{ fontSize: 12, color: pal.muted }}>Scroll Down</span>
              </div>
            </div>
          </section>

          {/* WAVE SEPARATOR */}
          <svg viewBox="0 0 1440 120" style={{ display: 'block', width: '100%', height: 56, background: pal.alt }} preserveAspectRatio="none">
            <path fill={pal.bg} d="M0,64L48,58C96,52,192,40,288,44C384,48,480,68,576,66C672,64,768,40,864,40C960,40,1056,64,1152,62C1248,60,1344,32,1392,18L1440,4L1440,120L0,120Z" />
          </svg>

      {/* KONTEN UTAMA — ALUR UNDANGAN-4.X */}
      <div style={{ padding: '24px 20px 100px', position: 'relative', zIndex: 2 }}>
        {/* 2. MEMPELAI (STACKED VERTICAL + HUGE &) */}
        <section id="sec-mempelai" style={{ textAlign: 'center', paddingBottom: 40, borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ fontSize: 28, color: pal.accent, marginBottom: 6 }}>بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
          <div className="serif" style={{ fontSize: 24, color: pal.accent, marginBottom: 10 }}>
            {culture.greeting}
          </div>
          <p style={{ fontSize: 13.5, color: pal.muted, lineHeight: 1.75, margin: '0 auto 18px' }}>
            {invitation.opening_text}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
            {culture.rituals.map((ritual) => {
              const active = activeRitual === ritual;
              return (
                <button
                  key={ritual}
                  type="button"
                  onClick={() => setActiveRitual(active ? null : ritual)}
                  style={{
                    fontSize: 11,
                    padding: '5px 12px',
                    borderRadius: 999,
                    border: `1px solid ${pal.accent}`,
                    background: active ? pal.accent : pal.alt,
                    color: active ? (pal.isDark ? '#181410' : '#fff') : pal.accent,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  ✦ {ritual}
                </button>
              );
            })}
          </div>
          {activeRitual && (
            <div style={{ margin: '0 auto 20px', padding: '10px 14px', borderRadius: 12, background: pal.card, border: `1px solid ${pal.border}`, fontSize: 12, color: pal.muted }}>
              Prosesi sakral <strong style={{ color: pal.accent }}>{activeRitual}</strong> merupakan bagian dari tradisi {culture.label}.
            </div>
          )}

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
          ].map((person, idx) => (
            <React.Fragment key={person.label}>
              {idx === 1 && (
                <div className="serif" style={{ fontSize: 56, fontWeight: 700, color: pal.accent, margin: '10px 0', lineHeight: 1 }}>
                  &amp;
                </div>
              )}
              <div
                className={idx === 0 ? 'vowe-reveal-left' : 'vowe-reveal-right'}
                style={{ position: 'relative', padding: '14px 10px' }}
              >
                <span className="vowe-love-bob" style={{ position: 'absolute', top: 10, right: 18, color: pal.accent, opacity: 0.45, fontSize: 22 }}>
                  ♥
                </span>
                <div
                  style={{
                    width: 170,
                    height: 170,
                    margin: '0 auto 14px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    border: `3px solid ${pal.card}`,
                    boxShadow: '0 10px 26px rgba(0,0,0,0.14)',
                    background: pal.alt,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {person.photo ? (
                    <img
                      src={person.photo}
                      alt={person.name}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer' }}
                      onClick={() => setModalImage(person.photo)}
                    />
                  ) : (
                    <span className="serif" style={{ fontSize: 44, color: pal.accent }}>{person.name.charAt(0)}</span>
                  )}
                </div>
                <h3 className="serif" style={{ fontSize: 28, fontWeight: 600, color: pal.accent, margin: '0 0 6px' }}>
                  {person.name}
                </h3>
                <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.65, whiteSpace: 'pre-line', margin: 0 }}>
                  {person.parents}
                </p>
              </div>
            </React.Fragment>
          ))}
        </section>

        {/* 3. KUTIPAN / DOA */}
        <section className="vowe-reveal-zoom" style={{ padding: '38px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <h3 className="serif" style={{ fontSize: 28, fontWeight: 600, margin: '0 0 18px', color: pal.accent }}>
            Doa &amp; Kutipan
          </h3>
          <div style={{ background: pal.card, borderRadius: 18, padding: 20, border: `1px solid ${pal.border}`, boxShadow: '0 8px 20px rgba(0,0,0,0.05)' }}>
            <p style={{ fontSize: 13.5, fontStyle: 'italic', color: pal.muted, lineHeight: 1.8, margin: 0 }}>
              &ldquo;{culture.quoteText}&rdquo;
            </p>
            <div style={{ fontSize: 12, fontWeight: 700, color: pal.accent, marginTop: 8 }}>({culture.quoteSource})</div>
          </div>
        </section>

        {/* 4. OUR STORY — VERTICAL HEART TIMELINE + INTERACTIVE REVEAL */}
        {storyParagraphs.length > 0 && (
          <section className="vowe-reveal" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 30 }}>
              <div style={{ fontSize: 16, color: pal.accent }}>Our Story</div>
              <h3 className="serif" style={{ fontSize: 34, fontWeight: 700, margin: '4px 0' }}>Love Story</h3>
            </div>
            <div style={{ position: 'relative' }}>
              {!storyRevealed && (
                <div
                  style={{
                    position: 'absolute',
                    inset: -8,
                    zIndex: 4,
                    borderRadius: cardRadius,
                    backdropFilter: 'blur(8px)',
                    WebkitBackdropFilter: 'blur(8px)',
                    background: pal.isDark ? 'rgba(15,12,18,0.62)' : 'rgba(255,255,255,0.65)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setStoryRevealed(true)}
                    style={{
                      padding: '12px 24px',
                      borderRadius: 999,
                      border: `1.5px solid ${pal.accent}`,
                      background: pal.card,
                      color: pal.accent,
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 10px 28px rgba(0,0,0,0.16)',
                    }}
                  >
                    ♥ Lihat Kisah Cinta
                  </button>
                </div>
              )}
              <div style={{ position: 'relative', paddingLeft: 44, display: 'grid', gap: 16 }}>
                <div style={{ position: 'absolute', left: 17, top: 8, bottom: 8, width: 2, background: pal.accent, opacity: 0.45 }} />
                {storyParagraphs.map((para, idx) => {
                  const lines = para.split('\n');
                  const heading = lines[0] || `Tahap ${idx + 1}`;
                  const body = lines.slice(1).join(' ');
                  return (
                    <div key={idx} style={{ position: 'relative' }}>
                      <div style={{ position: 'absolute', left: -44, top: 14, width: 36, height: 36, borderRadius: '50%', background: pal.accent, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 13 }}>
                        ♥
                      </div>
                      <div style={{ background: pal.card, border: `1px solid ${pal.border}`, borderRadius: cardRadius, padding: '18px 20px', ...glassStyle }}>
                        <div className="serif" style={{ fontSize: 18, fontWeight: 600, color: pal.accent, marginBottom: 6 }}>{heading}</div>
                        {body && <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.75, margin: 0 }}>{body}</p>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 5. WEDDING GALLERY — CAROUSEL SLIDER + LIGHTBOX MODAL (UNDANGAN-4.X) */}
        {!pal.isFaceless && gallery.length > 0 && (
          <section id="sec-galeri" className="vowe-reveal-zoom" style={{ padding: '44px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ border: `1px solid ${pal.border}`, borderRadius: 28, padding: 18, background: pal.card, boxShadow: '0 10px 28px rgba(0,0,0,0.06)' }}>
              <h3 className="serif" style={{ fontSize: 32, fontWeight: 600, margin: '4px 0 18px', textAlign: 'center', color: pal.accent }}>
                Galeri
              </h3>
              <div style={{ position: 'relative', borderRadius: 18, overflow: 'hidden', aspectRatio: '16 / 10', background: pal.alt }}>
                <img
                  src={gallery[activeSlide % gallery.length]?.url}
                  alt={gallery[activeSlide % gallery.length]?.name || 'Galeri'}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'pointer', transition: '0.3s' }}
                  onClick={() => setModalImage(gallery[activeSlide % gallery.length]?.url || null)}
                />
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveSlide((s) => (s - 1 + gallery.length) % gallery.length)}
                      style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', width: 34, height: 34, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,0.48)', color: '#fff', cursor: 'pointer', fontSize: 16 }}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSlide((s) => (s + 1) % gallery.length)}
                      style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', width: 34, height: 34, borderRadius: '50%', border: 0, background: 'rgba(0,0,0,0.48)', color: '#fff', cursor: 'pointer', fontSize: 16 }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>
              {gallery.length > 1 && (
                <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 12 }}>
                  {gallery.map((g, idx) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      style={{
                        width: idx === activeSlide % gallery.length ? 20 : 8,
                        height: 8,
                        borderRadius: 999,
                        border: 0,
                        background: idx === activeSlide % gallery.length ? pal.accent : pal.border,
                        cursor: 'pointer',
                        transition: '0.2s',
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 6. MOMENT BAHAGIA & DRESS CODE (UNDANGAN-4.X) */}
        <section id="sec-acara" className="vowe-reveal" style={{ padding: '44px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <h3 className="serif" style={{ fontSize: 34, fontWeight: 600, margin: '0 0 18px', color: pal.accent }}>
            Moment Bahagia
          </h3>

          {/* Pill Countdown (Hari | Jam | Menit | Detik) */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 6,
              border: `1px solid ${pal.border}`,
              borderRadius: 999,
              padding: '10px 16px',
              background: pal.card,
              boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
              marginBottom: 22,
            }}
          >
            {[
              ['Hari', timeLeft.days],
              ['Jam', timeLeft.hours],
              ['Menit', timeLeft.minutes],
              ['Detik', timeLeft.seconds],
            ].map(([label, val]) => (
              <div key={String(label)}>
                <span className="serif" style={{ fontSize: 20, fontWeight: 700, color: pal.accent }}>{String(val).padStart(2, '0')}</span>{' '}
                <small style={{ fontSize: 11, color: pal.muted }}>{label}</small>
              </div>
            ))}
          </div>

          <p style={{ fontSize: 13.5, color: pal.muted, marginBottom: 20, lineHeight: 1.7 }}>
            Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan acara:
          </p>

          <div style={{ display: 'grid', gap: 18, marginBottom: 26 }}>
            {(events.length > 0
              ? events
              : [{ id: 'default', invitation_id: invitation.id, event_type: 'Akad Nikah', event_name: 'Akad Nikah & Resepsi', event_date: invitation.event_date, start_time: invitation.event_time || '09:00', end_time: 'Selesai', venue_name: 'Lokasi Acara', address: '', maps_url: '' }]
            ).map((ev) => (
              <div key={ev.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, borderRadius: 20, padding: '20px 18px', boxShadow: '0 8px 22px rgba(0,0,0,0.05)' }}>
                <h4 className="serif" style={{ fontSize: 28, fontWeight: 600, color: pal.accent, margin: '0 0 6px' }}>{ev.event_name}</h4>
                <p style={{ fontSize: 13.5, fontWeight: 600, margin: '2px 0' }}>{formatDate(ev.event_date || invitation.event_date)}</p>
                <p style={{ fontSize: 13, color: pal.muted, margin: '2px 0 8px' }}>
                  Pukul {ev.start_time} – {ev.end_time} {invitation.timezone || 'WIB'}
                </p>
                <p style={{ fontSize: 13.5, fontWeight: 700, margin: '4px 0' }}>{ev.venue_name}</p>
                {ev.address && <p style={{ fontSize: 12, color: pal.muted, margin: '0 0 12px', lineHeight: 1.5 }}>{ev.address}</p>}
                {ev.maps_url && (
                  <a
                    href={ev.maps_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: 'inline-block', padding: '8px 18px', borderRadius: 999, border: `1.5px solid ${pal.accent}`, color: pal.accent, fontSize: 12, fontWeight: 700, textDecoration: 'none' }}
                  >
                    📍 Lihat Google Maps
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Dress Code Swatches (Inspired by undangan-4.x) */}
          <p style={{ fontSize: 13, color: pal.muted, marginBottom: 12 }}>
            Demi kehangatan bersama, kami memohon kesediaan Anda untuk mengenakan dress code bernuansa:
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 8 }}>
            {[pal.card, pal.alt, pal.accent].map((swatch, idx) => (
              <div
                key={idx}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: '50%',
                  background: swatch,
                  border: `2px solid ${pal.border}`,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
                  marginLeft: idx === 0 ? 0 : -12,
                }}
              />
            ))}
          </div>
          <p style={{ fontSize: 12.5, color: pal.muted, margin: 0 }}>Busana batik / formal rapi sesuai tema.</p>
        </section>

        {/* 7. LOVE GIFT — COLLAPSIBLE ACCORDION CARDS (UNDANGAN-4.X) */}
        <section className="vowe-reveal-zoom" style={{ padding: '44px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <h3 className="serif" style={{ fontSize: 34, fontWeight: 600, margin: '0 0 10px', color: pal.accent }}>Love Gift</h3>
          <p style={{ fontSize: 13, color: pal.muted, maxWidth: 420, margin: '0 auto 20px', lineHeight: 1.7 }}>
            Dengan hormat, bagi Anda yang ingin memberikan tanda kasih kepada kami, dapat melalui:
          </p>
          <div style={{ display: 'grid', gap: 14, textAlign: 'left' }}>
            {gifts.map((g) => {
              const isOpen = expandedGift === g.number || showGiftCard;
              return (
                <div
                  key={g.number}
                  style={{
                    background: pal.card,
                    border: `1px solid ${pal.border}`,
                    borderRadius: 18,
                    padding: '16px 18px',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.05)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: 12, color: pal.accent, fontWeight: 700 }}>💳 Transfer · {g.bank}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{g.holder}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setShowGiftCard(false);
                        setExpandedGift(isOpen ? null : g.number);
                      }}
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        border: `1px solid ${pal.accent}`,
                        background: isOpen ? pal.accent : 'transparent',
                        color: isOpen ? (pal.isDark ? '#181410' : '#fff') : pal.accent,
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {isOpen ? 'Tutup' : 'ℹ Info'}
                    </button>
                  </div>
                  {isOpen && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${pal.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 14, fontWeight: 700, letterSpacing: '.06em' }}>{g.number}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyBank(g.number)}
                        style={{ padding: '5px 12px', borderRadius: 999, border: `1px solid ${pal.accent}`, background: pal.alt, color: pal.accent, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                      >
                        {copiedBank === g.number ? 'Disalin ✓' : 'Salin'}
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 8. BERI DOA & UCAPAN + RSVP */}
        <section id="sec-ucapan" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 24 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>WISHES &amp; RSVP</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>Berikan Ucapan &amp; Doa Restu</h3>
          </div>

          <form onSubmit={handleRsvpSubmit} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 24, borderRadius: cardRadius, display: 'grid', gap: 12, ...glassStyle }}>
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
              style={{ padding: '13px 20px', background: pal.accent, color: pal.isDark ? '#181410' : '#ffffff', border: 0, borderRadius: pal.frameShape === 'sharp' ? 0 : 6, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}
            >
              {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>

          {wishes.length > 0 && (
            <div style={{ marginTop: 22, display: 'grid', gap: 10, maxHeight: 300, overflowY: 'auto' }}>
              {wishes.map((w) => (
                <div key={w.id} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: 15, borderRadius: cardRadius, ...glassStyle }}>
                  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{w.guest_name}</div>
                  <p style={{ fontSize: 12.5, color: pal.muted, margin: 0, lineHeight: 1.65 }}>{w.message}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 9. TERIMA KASIH */}
        <section style={{ paddingTop: 48, textAlign: 'center' }}>
          <div className="eyebrow" style={{ color: pal.accent }}>{culture.closingGreeting}</div>
          <p style={{ fontSize: 13, color: pal.muted, lineHeight: 1.9, maxWidth: 520, margin: '12px auto 18px' }}>
            {invitation.closing_text}
          </p>
          <div className="serif" style={{ fontSize: 30, color: pal.accent }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </div>
          <p style={{ fontSize: 11, color: pal.muted, marginTop: 20 }}>Vowé Digital Invitation · {pal.name}</p>
        </section>
      </div>
        </div>
      </div>

      {/* LIGHTBOX MODAL IMAGE (UNDANGAN-4.X) */}
      {modalImage && (
        <div
          onClick={() => setModalImage(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 95,
            background: 'rgba(0,0,0,0.82)',
            display: 'grid',
            placeItems: 'center',
            padding: 20,
          }}
        >
          <div style={{ position: 'relative', maxWidth: 520, width: '100%' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setModalImage(null)}
              style={{
                position: 'absolute',
                top: 10,
                right: 10,
                width: 34,
                height: 34,
                borderRadius: '50%',
                border: 0,
                background: 'rgba(0,0,0,0.7)',
                color: '#fff',
                fontSize: 16,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
            <img src={modalImage} alt="Preview" style={{ width: '100%', borderRadius: 16, display: 'block' }} />
          </div>
        </div>
      )}

      {/* STICKY 5-ITEM BOTTOM NAV */}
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
            borderRadius: pal.frameShape === 'sharp' ? 0 : 14,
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
      <style>{`
        .vowe-split-shell{display:block}
        .vowe-desktop-left{display:none}
        .vowe-mobile-col{width:100%;min-height:100vh}
        @media(min-width:900px){
          .vowe-split-shell{display:grid;grid-template-columns:1fr 440px;align-items:start}
          .vowe-desktop-left{display:grid;place-items:center;position:sticky;top:0;height:100vh;overflow:hidden;padding:32px}
          .vowe-mobile-col{box-shadow:-12px 0 40px rgba(0,0,0,0.16)}
        }
        @keyframes vowe-kenburns{0%{transform:scale(1)}100%{transform:scale(1.12)}}
        .vowe-kenburns{animation:vowe-kenburns 14s ease-in-out infinite alternate}
        @keyframes vowe-3d-jawa-float{
          0%{transform:perspective(1200px) scale(1.06) rotateX(1.5deg) rotateY(-2deg) translate3d(-1%,0,0)}
          50%{transform:perspective(1200px) scale(1.12) rotateX(-1.5deg) rotateY(2.2deg) translate3d(1%,-1.2%,18px)}
          100%{transform:perspective(1200px) scale(1.06) rotateX(1.5deg) rotateY(-2deg) translate3d(-1%,0,0)}
        }
        .vowe-3d-jawa-bg{animation:vowe-3d-jawa-float 11s ease-in-out infinite;will-change:transform}
        @media(max-width:640px){.vowe-couple-grid{grid-template-columns:1fr!important}}
        @keyframes vowe-mouse-scroll{0%{transform:translateY(0);opacity:1}100%{transform:translateY(12px);opacity:0}}
        .vowe-scroll-dot{animation:vowe-mouse-scroll 1.6s ease-in-out infinite}
        @keyframes vowe-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes vowe-love-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}
        .vowe-love-bob{animation:vowe-love-bob 3.5s ease-in-out infinite}
      `}</style>
    </div>
  );
}
