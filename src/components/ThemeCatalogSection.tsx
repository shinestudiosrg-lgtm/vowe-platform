'use client';

import Link from 'next/link';
import { useState } from 'react';
import { VOWE_THEME_PRESETS, getThemeCulturePack, VoweThemeCategory } from '@/lib/vowe-themes';

const CATEGORIES: ('Semua' | VoweThemeCategory)[] = [
  'Semua',
  'Indonesian Wedding',
  'Premium Templates',
  'Tanpa Foto / Faceless',
];

export default function ThemeCatalogSection() {
  const [activeCat, setActiveCat] = useState<'Semua' | VoweThemeCategory>('Semua');

  const filtered =
    activeCat === 'Semua'
      ? VOWE_THEME_PRESETS
      : VOWE_THEME_PRESETS.filter((t) => t.category === activeCat);

  return (
    <section id="themes" className="section container" style={{ paddingTop: 72, paddingBottom: 72 }}>
      <div style={{ textAlign: 'center', marginBottom: 34 }}>
        <span
          style={{
            display: 'inline-block',
            background: '#b6956b',
            color: '#fff',
            padding: '7px 20px',
            borderRadius: 999,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '.14em',
            textTransform: 'uppercase',
          }}
        >
          KATALOG TEMA PILIHAN
        </span>
        <h2 className="serif" style={{ fontSize: 'clamp(30px,4.5vw,42px)', fontWeight: 400, margin: '14px 0 8px', color: '#3b2e22' }}>
          Desain Kekinian, Pernikahan Makin Berkesan
        </h2>
        <p style={{ color: '#7a6c5d', fontSize: 13.5, maxWidth: 560, margin: '0 auto', lineHeight: 1.75 }}>
          Dan Tampil Baik Sangat Responsive Disemua Perangkat Digital. Tekan tombol kategori di bawah untuk melihat seluruh 24 tema.
        </p>

        {/* CATEGORY TABS */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginTop: 26 }}>
          {CATEGORIES.map((cat) => {
            const count =
              cat === 'Semua'
                ? VOWE_THEME_PRESETS.length
                : VOWE_THEME_PRESETS.filter((t) => t.category === cat).length;
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                style={{
                  padding: '11px 20px',
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: active ? '1px solid #a8875e' : '1px solid #d9cbb8',
                  background: active ? '#a8875e' : '#ffffff',
                  color: active ? '#ffffff' : '#4a3d31',
                }}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID TEMA (UNDANGANPLUS EXACT CARD) */}
      <div className="vowe-catalog-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
        {filtered.map((t, idx) => (
          <article
            key={t.id}
            style={{
              background: '#ffffff',
              border: '1px solid #e5d8c8',
              borderRadius: 12,
              overflow: 'hidden',
              boxShadow: '0 6px 20px rgba(72,54,34,0.06)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* MULTI-DEVICE MOCKUP (iMac + iPad + iPhone) */}
            <div
              style={{
                height: 210,
                background: t.coverGradient,
                position: 'relative',
                padding: '16px 14px 0',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'center',
                overflow: 'hidden',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 12,
                  color: 'rgba(255,255,255,0.88)',
                  fontSize: 16,
                  fontWeight: 700,
                }}
              >
                #{String(idx + 1).padStart(2, '0')}
              </span>

              {/* Desktop / iMac frame */}
              <div
                style={{
                  width: '72%',
                  height: 145,
                  background: t.bg,
                  color: t.ink,
                  border: '5px solid #222',
                  borderBottom: '12px solid #e5e7eb',
                  borderRadius: '8px 8px 2px 2px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: 8,
                  boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
                }}
              >
                <div style={{ fontSize: 6.5, letterSpacing: '.16em', color: t.accent, fontWeight: 700 }}>WEDDING INVITATION</div>
                <div className="serif" style={{ fontSize: 16, fontWeight: 700, margin: '4px 0' }}>
                  ANDY &amp; ZHEA
                </div>
                <div style={{ fontSize: 6.5, color: t.muted }}>20 · 06 · 2027</div>
              </div>

              {/* Tablet / iPad overlapping right */}
              <div
                style={{
                  position: 'absolute',
                  right: 14,
                  bottom: 10,
                  width: '28%',
                  height: 98,
                  background: t.card,
                  color: t.ink,
                  border: '3px solid #1f2937',
                  borderRadius: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 4,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.35)',
                }}
              >
                <div style={{ fontSize: 5, color: t.accent, fontWeight: 700 }}>THE WEDDING</div>
                <div className="serif" style={{ fontSize: 9.5, margin: '3px 0' }}>Andy &amp; Zhea</div>
                <div style={{ width: '65%', height: 14, borderRadius: 3, background: t.accent }} />
              </div>

              {/* Phone / iPhone overlapping center-right */}
              <div
                style={{
                  position: 'absolute',
                  right: '24%',
                  bottom: 6,
                  width: 46,
                  height: 82,
                  background: t.alt,
                  color: t.ink,
                  border: '2.5px solid #111827',
                  borderRadius: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 3,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.4)',
                }}
              >
                <div className="serif" style={{ fontSize: 7.5, textAlign: 'center', lineHeight: 1.1 }}>Andy &amp; Zhea</div>
                <div style={{ marginTop: 4, width: '75%', height: 9, borderRadius: 99, background: t.accent }} />
              </div>
            </div>

            {/* CARD BODY (Exact UndanganPlus Typography, Price & Stacked Buttons) */}
            <div style={{ padding: 18, display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                <div style={{ fontSize: 13.5, fontWeight: 600, color: '#4a3d31' }}>
                  🕊️ {t.name}
                </div>
                <span style={{ fontSize: 10, padding: '3px 8px', borderRadius: 999, background: '#f5ece0', color: '#7c5d43', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  {getThemeCulturePack(t.id).label}
                </span>
              </div>

              <div className="serif" style={{ fontSize: 22, fontWeight: 700, color: '#2b241d' }}>
                Rp. {t.price.toLocaleString('id-ID')}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ background: '#a8875e', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 8px', borderRadius: 4 }}>
                  33.33%
                </span>
                <span style={{ fontSize: 12.5, color: '#9ca3af', textDecoration: 'line-through' }}>
                  Rp.{t.originalPrice.toLocaleString('id-ID')}
                </span>
              </div>

              <div style={{ display: 'grid', gap: 8, marginTop: 6 }}>
                <Link
                  href={`/demo/${t.id}`}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    padding: '10px 14px',
                    borderRadius: 6,
                    border: '1px solid #d1c3b2',
                    color: '#5b4b3b',
                    fontSize: 12.5,
                    fontWeight: 600,
                    background: '#ffffff',
                  }}
                >
                  👁️ Lihat Demo
                </Link>
                <Link
                  href={`/register?theme=${t.id}`}
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    padding: '10px 14px',
                    borderRadius: 6,
                    background: '#a8875e',
                    color: '#ffffff',
                    fontSize: 12.5,
                    fontWeight: 600,
                  }}
                >
                  🛒 Order
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>

      <style>{`@media(max-width:920px){.vowe-catalog-grid{grid-template-columns:repeat(2,1fr)!important}}@media(max-width:620px){.vowe-catalog-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
