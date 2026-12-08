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
  const [opened, setOpened] = useState(isPreview);
  const [opening3D, setOpening3D] = useState(false);
  const [storyRevealed, setStoryRevealed] = useState(isPreview);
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

      {/* COVER PEMBUKA DENGAN REAL 3D WEBGL (Three.js) + 3D GATE OPENING */}
      {!opened && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            background: pal.hasStars
              ? 'linear-gradient(180deg, #1a6fb5 0%, #113a82 48%, #0d0c3a 100%)'
              : pal.coverGradient,
            color: pal.hasStars || pal.isDark ? '#ffffff' : pal.ink,
            display: 'grid',
            placeItems: 'center',
            padding: 24,
            textAlign: pal.hasStars ? 'left' : 'center',
            transition: 'transform 0.7s cubic-bezier(0.22,1,0.36,1), opacity 0.65s ease',
            transform: opening3D ? 'perspective(1400px) rotateX(18deg) scale(1.12)' : 'perspective(1400px) rotateX(0deg) scale(1)',
            opacity: opening3D ? 0 : 1,
            overflow: 'hidden',
          }}
        >
          {/* Subtle photo texture blended with theme coverGradient so every theme keeps its own color identity */}
          {!pal.hasStars && !pal.isFaceless && invitation.cover_image && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                backgroundImage: `url(${invitation.cover_image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                opacity: pal.isDark ? 0.24 : 0.2,
                mixBlendMode: 'luminosity',
                pointerEvents: 'none',
              }}
            />
          )}
          {/* Theme-specific cultural / geometric pattern overlay on cover */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              opacity: 0.55,
              ...getPatternStyle(pal.bgPattern, pal.accent),
            }}
          />

          <VoweScene3D accentColor={pal.accent} variant="cover" animStyle={pal.animStyle} />
          {pal.hasStars && (
            <div style={{ position: 'absolute', top: -18, left: '44%', width: 92, height: 92, borderRadius: '50%', boxShadow: '18px 14px 0 0 #6dd5fa', opacity: 0.65, transform: 'rotate(20deg)' }} />
          )}

          <div
            style={{
              maxWidth: pal.frameShape === 'sharp' ? 430 : 450,
              width: '100%',
              position: 'relative',
              zIndex: 2,
              padding: pal.hasStars ? 0 : pal.frameShape === 'arch' ? '40px 26px 32px' : '34px 26px',
              borderRadius: pal.hasArch || pal.frameShape === 'arch'
                ? '220px 220px 18px 18px'
                : pal.frameShape === 'pill'
                  ? 36
                  : pal.frameShape === 'sharp'
                    ? 0
                    : 18,
              border: pal.hasStars
                ? 'none'
                : pal.frameShape === 'arch'
                  ? `2px solid ${pal.accent}`
                  : `1.5px solid ${pal.accent}99`,
              boxShadow: pal.hasStars
                ? 'none'
                : pal.frameShape === 'sharp'
                  ? `10px 10px 0 ${pal.accent}, 0 24px 50px rgba(0,0,0,0.3)`
                  : pal.frameShape === 'glass'
                    ? `0 0 40px ${pal.accent}33, 0 24px 60px rgba(0,0,0,0.45)`
                    : '0 24px 60px rgba(0,0,0,0.28)',
              background: pal.hasStars
                ? 'transparent'
                : pal.isDark || pal.frameShape === 'glass'
                  ? 'rgba(14,12,18,0.68)'
                  : `${pal.card}eb`,
              color: pal.hasStars || pal.isDark || pal.frameShape === 'glass' ? '#ffffff' : pal.ink,
              backdropFilter: pal.hasStars ? 'none' : 'blur(12px)',
            }}
          >
            <CulturalOrnament culture={culture.culture} color={pal.accent} />

            {/* Optional circular/arch portrait medallion for photo themes (not faceless, not stars) */}
            {!pal.hasStars && !pal.isFaceless && invitation.cover_image && (
              <div
                style={{
                  width: pal.frameShape === 'sharp' ? 88 : 96,
                  height: pal.frameShape === 'sharp' ? 88 : 96,
                  margin: '4px auto 14px',
                  borderRadius: pal.frameShape === 'sharp' ? 0 : pal.frameShape === 'arch' ? '999px 999px 14px 14px' : '50%',
                  overflow: 'hidden',
                  border: `2.5px solid ${pal.accent}`,
                  boxShadow: `0 8px 22px ${pal.accent}44`,
                }}
              >
                <img
                  src={invitation.cover_image}
                  alt={`${invitation.groom_name} & ${invitation.bride_name}`}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}

            {pal.hasStars ? (
              <>
                <p className="serif" style={{ fontStyle: 'italic', fontSize: 18, margin: '0 0 8px', opacity: 0.95 }}>
                  Wedding Invitation Of
                </p>
                <h1 className="serif" style={{ fontSize: 'clamp(50px, 11vw, 74px)', fontWeight: 700, lineHeight: 0.98, margin: 0 }}>
                  {invitation.groom_name}
                  <span style={{ display: 'block', fontSize: 28, fontStyle: 'italic', color: pal.accent, margin: '8px 0' }}>And</span>
                  {invitation.bride_name}
                </h1>
                <div style={{ width: 90, height: 1, background: pal.accent, margin: '26px 0 14px' }} />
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
                <div style={{ fontSize: 11, letterSpacing: '.24em', textTransform: 'uppercase', marginBottom: 6, color: pal.accent, fontWeight: 700 }}>
                  {culture.label}
                </div>
                <div style={{ fontSize: 12.5, fontStyle: 'italic', opacity: 0.85, marginBottom: 10 }}>
                  {culture.greeting}
                </div>
                <h1
                  className="serif"
                  style={{
                    fontSize: pal.frameShape === 'sharp' ? 'clamp(32px, 7vw, 48px)' : 'clamp(36px, 8vw, 54px)',
                    fontWeight: 700,
                    lineHeight: 1.06,
                    margin: '0 0 10px',
                    textTransform: pal.frameShape === 'pill' ? 'none' : 'uppercase',
                  }}
                >
                  {invitation.groom_name} &amp; {invitation.bride_name}
                </h1>
                <p style={{ fontSize: 13, margin: '0 0 18px', opacity: 0.85 }}>{formatDate(invitation.event_date)}</p>
                <div
                  style={{
                    background: pal.isDark || pal.frameShape === 'glass' ? 'rgba(255,255,255,0.08)' : pal.alt,
                    border: `1px solid ${pal.accent}44`,
                    borderRadius: pal.frameShape === 'sharp' ? 0 : pal.frameShape === 'pill' ? 999 : 10,
                    padding: '12px 18px',
                    marginBottom: 20,
                  }}
                >
                  <div style={{ fontSize: 11, opacity: 0.78 }}>Kepada Yth: Bpk/Ibu/Saudara/i</div>
                  <div className="serif" style={{ fontSize: 19, fontWeight: 700, margin: '3px 0' }}>{guestName || 'Tamu Undangan'}</div>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={handleOpen}
              style={{
                padding: '13px 30px',
                background: pal.accent,
                color: pal.hasStars || pal.isDark ? '#1c1814' : '#ffffff',
                border: 0,
                borderRadius: pal.frameShape === 'sharp' ? 0 : pal.frameShape === 'pill' ? 999 : 10,
                fontSize: 13,
                fontWeight: 700,
                letterSpacing: pal.frameShape === 'sharp' ? '.14em' : '.04em',
                textTransform: pal.frameShape === 'sharp' ? 'uppercase' : 'none',
                cursor: 'pointer',
                boxShadow: '0 10px 26px rgba(0,0,0,0.28)',
              }}
            >
              ✉ Buka Undangan
            </button>
          </div>
        </div>
      )}

      {/* TOMBOL SCROLL TO TOP + MUSIK MENGAMBANG (Matches video bottom-right) */}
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

      {/* 1. HERO SECTION */}
      <section
        id="sec-cover"
        style={{
          minHeight: '84vh',
          background: pal.hasStars
            ? 'linear-gradient(180deg, #1a6fb5 0%, #113a82 55%, #0d0c3a 100%)'
            : pal.coverGradient,
          color: pal.hasStars || pal.isDark ? '#ffffff' : pal.ink,
          display: 'grid',
          placeItems: 'center',
          textAlign: 'center',
          padding: '64px 20px',
          position: 'relative',
          zIndex: 2,
          overflow: 'hidden',
        }}
      >
        {!pal.hasStars && !pal.isFaceless && invitation.cover_image && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `url(${invitation.cover_image})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: pal.isDark ? 0.24 : 0.18,
              mixBlendMode: 'luminosity',
              pointerEvents: 'none',
            }}
          />
        )}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: 0.55,
            ...getPatternStyle(pal.bgPattern, pal.accent),
          }}
        />
        <VoweScene3D accentColor={pal.accent} variant="hero" animStyle={pal.animStyle} />
        <div
          style={{
            maxWidth: 620,
            width: '100%',
            position: 'relative',
            zIndex: 2,
            padding: pal.hasStars ? 0 : '36px 26px',
            borderRadius: pal.hasArch || pal.frameShape === 'arch' ? '220px 220px 18px 18px' : cardRadius,
            border: pal.hasStars ? 'none' : `1.5px solid ${pal.accent}88`,
            background: pal.hasStars ? 'transparent' : pal.isDark || pal.frameShape === 'glass' ? 'rgba(14,12,18,0.62)' : `${pal.card}e0`,
            backdropFilter: pal.hasStars ? 'none' : 'blur(10px)',
          }}
        >
          <CulturalOrnament culture={culture.culture} color={pal.accent} />
          <div style={{ fontSize: 12, letterSpacing: '.26em', textTransform: 'uppercase', marginBottom: 6, color: pal.accent, fontWeight: 700 }}>
            {culture.label}
          </div>
          <div style={{ fontSize: 13, fontStyle: 'italic', opacity: 0.85, marginBottom: 10 }}>
            {culture.greeting}
          </div>
          <h2 className="serif" style={{ fontSize: 'clamp(40px, 8vw, 64px)', fontWeight: 700, margin: '0 0 10px', textTransform: pal.frameShape === 'pill' ? 'none' : 'uppercase' }}>
            {invitation.groom_name} &amp; {invitation.bride_name}
          </h2>
          <p style={{ fontSize: 14, opacity: 0.9, margin: '0 0 24px' }}>{formatDate(invitation.event_date)}</p>

          <div
            style={{
              maxWidth: 420,
              margin: '0 auto',
              background: pal.isDark || pal.hasStars || pal.frameShape === 'glass' ? 'rgba(255,255,255,0.08)' : pal.alt,
              border: `1px solid ${pal.accent}44`,
              borderRadius: pal.frameShape === 'pill' ? 999 : cardRadius,
              padding: '14px 20px',
              backdropFilter: 'blur(6px)',
            }}
          >
            <div style={{ fontSize: 12, opacity: 0.82 }}>Kepada Yth: Bpk/Ibu/Saudara/i</div>
            <div className="serif" style={{ fontSize: 20, fontWeight: 700, margin: '4px 0' }}>{guestName || 'Tamu Undangan'}</div>
          </div>

          <div style={{ marginTop: 18 }}>
            <a
              href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(`Pernikahan ${invitation.groom_name} & ${invitation.bride_name}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                padding: '7px 16px',
                borderRadius: 999,
                border: `1px solid ${pal.accent}`,
                color: pal.accent,
                fontSize: 11.5,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              📅 Simpan ke Google Calendar
            </a>
          </div>

          {/* Mouse Scroll Indicator (Inspired by undangan-4.x) */}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: 22, gap: 6 }}>
            <div style={{ width: 22, height: 36, borderRadius: 999, border: `2px solid ${pal.accent}`, display: 'flex', justifyContent: 'center', paddingTop: 6, opacity: 0.75 }}>
              <div className="vowe-scroll-dot" style={{ width: 4, height: 8, borderRadius: 999, background: pal.accent }} />
            </div>
            <span style={{ fontSize: 10.5, letterSpacing: '.14em', textTransform: 'uppercase', opacity: 0.65 }}>Scroll Down</span>
          </div>
        </div>

        {/* LAYERED WAVY PAPER DIVIDER (Matches @safsa.invite video) */}
        <svg style={{ position: 'absolute', bottom: -1, left: 0, right: 0, width: '100%', height: 68 }} viewBox="0 0 1200 100" preserveAspectRatio="none">
          <path d="M0,30 C280,90 620,10 1200,55 L1200,100 L0,100 Z" fill={pal.accent} fillOpacity="0.28" />
          <path d="M0,55 C350,5 850,95 1200,35 L1200,100 L0,100 Z" fill={pal.bg} />
        </svg>
      </section>

      {/* KONTEN UTAMA */}
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '56px 20px 115px', position: 'relative', zIndex: 2 }}>
        {/* 2. MEMPELAI */}
        <section id="sec-mempelai" style={{ textAlign: 'center', paddingBottom: 54, borderBottom: `1px solid ${pal.border}` }}>
          <div className="serif" style={{ fontSize: 22, color: pal.accent, marginBottom: 10 }}>
            {culture.greeting}
          </div>
          <p style={{ fontSize: 13.5, color: pal.muted, lineHeight: 1.85, maxWidth: 580, margin: '0 auto 18px' }}>
            {invitation.opening_text}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {culture.rituals.map((ritual) => {
              const active = activeRitual === ritual;
              return (
                <button
                  key={ritual}
                  type="button"
                  onClick={() => setActiveRitual(active ? null : ritual)}
                  style={{
                    fontSize: 11,
                    padding: '6px 14px',
                    borderRadius: 999,
                    border: `1px solid ${pal.accent}`,
                    background: active ? pal.accent : pal.alt,
                    color: active ? (pal.isDark ? '#181410' : '#fff') : pal.accent,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: '0.2s',
                  }}
                >
                  ✦ {ritual}
                </button>
              );
            })}
          </div>
          {activeRitual && (
            <div style={{ maxWidth: 480, margin: '0 auto 24px', padding: '12px 16px', borderRadius: 10, background: pal.card, border: `1px solid ${pal.border}`, fontSize: 12, color: pal.muted }}>
              Prosesi sakral <strong style={{ color: pal.accent }}>{activeRitual}</strong> merupakan bagian dari rangkaian tradisi {culture.label} untuk memohon restu dan keberkahan kedua mempelai.
            </div>
          )}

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
            ].map((person, idx) => (
              <div
                key={person.label}
                className={idx === 0 ? 'vowe-reveal-left' : 'vowe-reveal-right'}
                style={{
                  position: 'relative',
                  background: pal.card,
                  border: `1px solid ${pal.border}`,
                  borderTop: `3px solid ${pal.accent}`,
                  borderRadius: cardRadius,
                  padding: '28px 20px',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.05)',
                  ...glassStyle,
                }}
              >
                <span className="vowe-love-bob" style={{ position: 'absolute', top: 14, right: 16, color: pal.accent, opacity: 0.45, fontSize: 18 }}>
                  ♥
                </span>
                <div style={{ position: 'relative', width: 140, height: 140, margin: '0 auto 18px', display: 'grid', placeItems: 'center' }}>
                  <div style={{ position: 'absolute', inset: 0, borderRadius: portraitRadius, border: `2px solid ${pal.accent}`, opacity: 0.65 }} />
                  <div style={{ width: 122, height: 122, borderRadius: portraitRadius, overflow: 'hidden', background: pal.alt, display: 'grid', placeItems: 'center' }}>
                    {person.photo ? (
                      <img src={person.photo} alt={person.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <span className="serif" style={{ fontSize: 40, color: pal.accent }}>{person.name.charAt(0)}</span>
                    )}
                  </div>
                </div>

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

        {/* 3. COUNTDOWN + QUOTE ADAT */}
        <section className="vowe-reveal-zoom" style={{ padding: '52px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <div className="eyebrow" style={{ color: pal.accent }}>WEDDING DAY</div>
          <h3 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '8px 0 22px' }}>Menuju Hari Istimewa Kami</h3>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, maxWidth: 440, margin: '0 auto 28px' }}>
            {[
              ['Hari', timeLeft.days],
              ['Jam', timeLeft.hours],
              ['Menit', timeLeft.minutes],
              ['Detik', timeLeft.seconds],
            ].map(([label, val]) => (
              <div key={String(label)} style={{ background: pal.card, border: `1px solid ${pal.border}`, padding: '14px 8px', borderRadius: cardRadius, ...glassStyle }}>
                <div className="serif" style={{ fontSize: 28, fontWeight: 700, color: pal.accent }}>{String(val).padStart(2, '0')}</div>
                <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '.15em', color: pal.muted }}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{ background: pal.alt, borderRadius: cardRadius, padding: 24, border: `1px solid ${pal.border}` }}>
            <p style={{ fontSize: 13, fontStyle: 'italic', color: pal.muted, lineHeight: 1.85, margin: 0 }}>
              &ldquo;{culture.quoteText}&rdquo;
            </p>
            <div style={{ fontSize: 11.5, fontWeight: 700, color: pal.accent, marginTop: 8 }}>({culture.quoteSource})</div>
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

        {/* 5. WEDDING GALLERY */}
        {!pal.isFaceless && gallery.length > 0 && (
          <section id="sec-galeri" className="vowe-reveal-zoom" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div className="eyebrow" style={{ color: pal.accent }}>OUR MOMENT</div>
              <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '6px 0' }}>Wedding Gallery</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
              {gallery.map((g) => (
                <div key={g.id} style={{ aspectRatio: '3 / 4', overflow: 'hidden', borderRadius: cardRadius, border: `1px solid ${pal.border}`, background: pal.alt }}>
                  <img src={g.url} alt={g.name || 'Galeri'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. AKAD & RESEPSI (3D Stacked Arch Cards + Embedded Map Preview) */}
        <section id="sec-acara" className="vowe-reveal" style={{ padding: '52px 0', borderBottom: `1px solid ${pal.border}` }}>
          <div style={{ textAlign: 'center', marginBottom: 26 }}>
            <div className="eyebrow" style={{ color: pal.accent }}>SAVE THE DATE</div>
            <h3 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '6px 0' }}>Akad &amp; Resepsi</h3>
          </div>
          <div className="vowe-couple-grid" style={{ display: 'grid', gridTemplateColumns: events.length > 1 ? '1fr 1fr' : '1fr', gap: 22 }}>
            {(events.length > 0
              ? events
              : [{ id: 'default', invitation_id: invitation.id, event_type: 'Akad Nikah', event_name: 'Akad Nikah & Resepsi', event_date: invitation.event_date, start_time: invitation.event_time || '09:00', end_time: 'Selesai', venue_name: 'Lokasi Acara', address: '', maps_url: '' }]
            ).map((ev) => (
              <div
                key={ev.id}
                className="vowe-3d-card"
                style={{
                  background: pal.card,
                  border: `1px solid ${pal.border}`,
                  borderTop: `4px solid ${pal.accent}`,
                  padding: '32px 24px 26px',
                  borderRadius: '180px 180px 14px 14px',
                  textAlign: 'center',
                  boxShadow: '0 14px 30px rgba(0,0,0,0.06)',
                  ...glassStyle,
                }}
              >
                <div style={{ fontSize: 10, letterSpacing: '.22em', textTransform: 'uppercase', color: pal.accent, fontWeight: 700, marginBottom: 8 }}>
                  {ev.event_type}
                </div>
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
                    style={{ display: 'inline-block', padding: '10px 22px', borderRadius: pal.frameShape === 'sharp' ? 0 : 8, background: pal.accent, color: pal.isDark ? '#181410' : '#ffffff', fontSize: 12, fontWeight: 700 }}
                  >
                    📍 GOOGLE MAPS
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 7. WEDDING GIFT (Toggleable 3D Metallic ATM Card, Matches Video) */}
        <section className="vowe-reveal-zoom" style={{ padding: '52px 0', textAlign: 'center', borderBottom: `1px solid ${pal.border}` }}>
          <div className="eyebrow" style={{ color: pal.accent }}>WEDDING GIFT</div>
          <h3 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '8px 0 10px' }}>Tanda Kasih</h3>
          <p style={{ fontSize: 12.5, color: pal.muted, maxWidth: 460, margin: '0 auto 18px', lineHeight: 1.7 }}>
            Tanpa mengurangi rasa hormat, bagi Anda yang ingin memberikan tanda kasih untuk kami, dapat melalui:
          </p>
          <button
            type="button"
            onClick={() => setShowGiftCard((v) => !v)}
            style={{
              padding: '11px 24px',
              borderRadius: 8,
              border: `1px solid ${pal.accent}`,
              background: showGiftCard ? pal.alt : pal.accent,
              color: showGiftCard ? pal.accent : (pal.isDark ? '#181410' : '#ffffff'),
              fontSize: 12.5,
              fontWeight: 700,
              cursor: 'pointer',
              marginBottom: showGiftCard ? 22 : 0,
            }}
          >
            {showGiftCard ? '✕ Tutup Rekening' : '💳 Lihat Rekening'}
          </button>

          {showGiftCard && (
            <div style={{ display: 'grid', gap: 14, maxWidth: 420, margin: '0 auto' }}>
              {gifts.map((g) => (
                <div
                  key={g.number}
                  className="vowe-3d-card"
                  style={{
                    background: 'linear-gradient(135deg, #f3ede2 0%, #dfd3be 100%)',
                    color: '#2b241d',
                    borderRadius: 14,
                    padding: '20px 22px',
                    textAlign: 'left',
                    boxShadow: '0 14px 28px rgba(0,0,0,0.12)',
                    border: '1px solid rgba(168,135,94,0.4)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                    <div style={{ width: 34, height: 24, borderRadius: 4, background: 'linear-gradient(135deg,#d4af37,#f3d988)', border: '1px solid #b58f24' }} />
                    <strong style={{ fontSize: 16, letterSpacing: '.08em', color: '#1d4ed8' }}>{g.bank}</strong>
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '.1em', marginBottom: 6 }}>{g.number}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>a.n. {g.holder}</span>
                    <button
                      type="button"
                      onClick={() => handleCopyBank(g.number)}
                      style={{ padding: '6px 12px', borderRadius: 6, border: '1px solid #8c7046', background: '#fffdfa', color: '#3b2e22', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}
                    >
                      {copiedBank === g.number ? 'Disalin ✓' : 'Salin'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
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
      <style>{`@media(max-width:640px){.vowe-couple-grid{grid-template-columns:1fr!important}}@keyframes vowe-mouse-scroll{0%{transform:translateY(0);opacity:1}100%{transform:translateY(12px);opacity:0}}.vowe-scroll-dot{animation:vowe-mouse-scroll 1.6s ease-in-out infinite}@keyframes vowe-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}@keyframes vowe-love-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(8px)}}.vowe-love-bob{animation:vowe-love-bob 3.5s ease-in-out infinite}`}</style>
    </div>
  );
}
