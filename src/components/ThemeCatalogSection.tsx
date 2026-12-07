'use client';

import Link from 'next/link';
import { useState } from 'react';
import { VOWE_THEME_PRESETS, VoweThemeCategory } from '@/lib/vowe-themes';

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
    <section id="themes" className="section container">
      <div style={{ textAlign: 'center', marginBottom: 34 }}>
        <div className="eyebrow">KATALOG TEMA PILIHAN</div>
        <h2 className="serif" style={{ fontSize: 'clamp(32px,4.5vw,44px)', fontWeight: 400, margin: '12px 0' }}>
          Desain Kekinian, Pernikahan Makin Berkesan
        </h2>
        <p style={{ color: '#81796e', fontSize: 14, maxWidth: 540, margin: '0 auto', lineHeight: 1.8 }}>
          Pilih dari 24 tema undangan digital yang responsif di semua perangkat. Klik <strong>Lihat Demo</strong> untuk mencoba langsung setiap tema.
        </p>

        {/* CATEGORY TABS */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap', marginTop: 26 }}>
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
                className={active ? 'btn' : 'btn btn-outline'}
                style={{ padding: '10px 16px', fontSize: 12, border: active ? 0 : '1px solid #cfc3b1', cursor: 'pointer' }}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* GRID TEMA */}
      <div className="vowe-catalog-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22 }}>
        {filtered.map((t) => (
          <article className="card" key={t.id} style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              style={{
                height: 270,
                background: t.coverGradient,
                display: 'grid',
                placeItems: 'center',
                padding: 20,
                position: 'relative',
              }}
            >
              <span
                style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  background: 'rgba(20,17,14,0.72)',
                  color: '#fff',
                  fontSize: 10,
                  padding: '4px 9px',
                  borderRadius: 4,
                  letterSpacing: '.08em',
                }}
              >
                {t.code}
              </span>
              {t.isFaceless && (
                <span
                  style={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    background: '#fffdfa',
                    color: '#302b25',
                    fontSize: 10,
                    padding: '4px 9px',
                    borderRadius: 4,
                    fontWeight: 700,
                  }}
                >
                  TANPA FOTO
                </span>
              )}

              {/* MINIATURE INVITATION PREVIEW */}
              <div
                style={{
                  width: 170,
                  height: 215,
                  background: t.card,
                  color: t.ink,
                  border: `1px solid ${t.accent}`,
                  borderRadius: t.hasArch ? '90px 90px 8px 8px' : 8,
                  boxShadow: '0 14px 32px rgba(0,0,0,0.22)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  alignItems: 'center',
                  textAlign: 'center',
                  padding: 14,
                }}
              >
                {t.hasStars && <div style={{ fontSize: 12, color: t.accent, marginBottom: 4 }}>☾ ✦</div>}
                <div style={{ fontSize: 8, letterSpacing: '.18em', color: t.accent, fontWeight: 700 }}>THE WEDDING OF</div>
                <div className="serif" style={{ fontSize: 23, lineHeight: 1.18, margin: '14px 0' }}>
                  Andy <br />
                  <i style={{ color: t.accent, fontSize: '0.75em' }}>&amp;</i> <br />
                  Zhea
                </div>
                <div style={{ fontSize: 8, letterSpacing: '.16em', color: t.muted }}>20 · 06 · 2027</div>
              </div>
            </div>

            <div style={{ padding: 20, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div className="eyebrow" style={{ fontSize: 9 }}>{t.category}</div>
                <h3 className="serif" style={{ fontSize: 22, fontWeight: 400, margin: '6px 0 8px' }}>{t.name}</h3>
                <p style={{ fontSize: 12.5, color: '#81796e', lineHeight: 1.65, margin: '0 0 12px' }}>{t.description}</p>
              </div>

              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                  <strong style={{ fontSize: 15, color: '#302b25' }}>Rp {t.price.toLocaleString('id-ID')}</strong>
                  <span style={{ fontSize: 10, background: '#fee4e2', color: '#b42318', padding: '2px 6px', borderRadius: 3, fontWeight: 700 }}>
                    33% OFF
                  </span>
                  <span style={{ fontSize: 12, color: '#9ca3af', textDecoration: 'line-through' }}>
                    Rp {t.originalPrice.toLocaleString('id-ID')}
                  </span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <Link href={`/demo/${t.id}`} className="btn btn-outline" style={{ padding: '10px 10px', fontSize: 12 }}>
                    Lihat Demo
                  </Link>
                  <Link href={`/register?theme=${t.id}`} className="btn" style={{ padding: '10px 10px', fontSize: 12 }}>
                    Order
                  </Link>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>

      <style>{`@media(max-width:920px){.vowe-catalog-grid{grid-template-columns:repeat(2,1fr)!important}}@media(max-width:620px){.vowe-catalog-grid{grid-template-columns:1fr!important}}`}</style>
    </section>
  );
}
