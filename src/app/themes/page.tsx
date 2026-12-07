'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';
import { callVoweApi, VoweTheme } from '@/lib/vowe-api';

const FALLBACK_THEMES: VoweTheme[] = [
  { id: 'theme_heirloom', theme_name: 'The Heirloom', description: 'Desain editorial klasik dengan tipografi serif elegan dan bingkai linen hangat.', preview_image: '', category: 'Classic Elegance', status: 'active', is_premium: false, created_at: '' },
  { id: 'theme_golden_hour', theme_name: 'Golden Hour', description: 'Nuansa senja keemasan yang hangat dengan aksen champagne.', preview_image: '', category: 'Warm Romance', status: 'active', is_premium: false, created_at: '' },
  { id: 'theme_quiet_garden', theme_name: 'Quiet Garden', description: 'Terinspirasi taman botani tenang dengan palet sage lembut.', preview_image: '', category: 'Botanical', status: 'active', is_premium: false, created_at: '' },
  { id: 'theme_velvet_noir', theme_name: 'Velvet Noir', description: 'Tema malam eksklusif bernuansa obsidian dan emas sampanye.', preview_image: '', category: 'Luxury Dark', status: 'active', is_premium: true, created_at: '' },
  { id: 'theme_ivory_atelier', theme_name: 'Ivory Atelier', description: 'Gaya majalah editorial modern dengan garis arsitektural tipis.', preview_image: '', category: 'Modern Minimalist', status: 'active', is_premium: true, created_at: '' },
];

const THEME_GRADIENTS = [
  'linear-gradient(145deg,#e9dfd0,#c6b49b)',
  'linear-gradient(145deg,#f0e4d4,#c6a77f)',
  'linear-gradient(145deg,#e3e7dc,#aeb9a5)',
  'linear-gradient(145deg,#2c2825,#4a4139)',
  'linear-gradient(145deg,#f6f1e8,#ded2bf)',
];

export default function ThemesPage() {
  const [themes, setThemes] = useState<VoweTheme[]>(FALLBACK_THEMES);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    callVoweApi<{ themes: VoweTheme[] }>('publicCatalog').then((res) => {
      if (res.ok && res.data?.themes && res.data.themes.length > 0) {
        setThemes(res.data.themes);
      }
      setLoading(false);
    });
  }, []);

  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ paddingTop: 48 }}>
        <div style={{ textAlign: 'center', marginBottom: 46 }}>
          <div className="eyebrow">KOLEKSI TEMA VOWÉ</div>
          <h1 className="serif" style={{ fontSize: 'clamp(36px,5vw,54px)', fontWeight: 400, margin: '12px 0' }}>
            Pilih karakter undanganmu
          </h1>
          <p style={{ color: '#81796e', fontSize: 14, maxWidth: 520, margin: '0 auto', lineHeight: 1.8 }}>
            Setiap tema dirancang dengan komposisi editorial yang bersih, responsif di HP, dan nyaman dibaca tamu undangan.
          </p>
        </div>

        {loading && <p style={{ textAlign: 'center', fontSize: 12, color: '#81796e', marginBottom: 24 }}>Menyelaraskan katalog tema...</p>}

        <div className="vowe-theme-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 24 }}>
          {themes.map((t, i) => {
            const isPrem = t.is_premium === true || t.is_premium === 'true';
            return (
              <article className="card" key={t.id}>
                <div
                  style={{
                    height: 270,
                    background: THEME_GRADIENTS[i % THEME_GRADIENTS.length],
                    display: 'grid',
                    placeItems: 'center',
                    padding: 22,
                    position: 'relative',
                  }}
                >
                  {isPrem && (
                    <span style={{ position: 'absolute', top: 14, right: 14, background: '#302b25', color: '#e6d3b1', fontSize: 10, letterSpacing: '.14em', padding: '4px 10px', borderRadius: 2 }}>
                      PREMIUM
                    </span>
                  )}
                  <div style={{ width: 175, height: 220, background: t.id === 'theme_velvet_noir' ? '#1f1c19' : '#fffaf1', color: t.id === 'theme_velvet_noir' ? '#f5efe6' : '#514638', boxShadow: '0 12px 30px rgba(0,0,0,0.16)', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 14 }}>
                    <div className="eyebrow" style={{ fontSize: 8 }}>THE WEDDING OF</div>
                    <div className="serif" style={{ fontSize: 26, margin: '18px 0' }}>Alya &amp; Rafael</div>
                    <div style={{ fontSize: 9, letterSpacing: '.16em' }}>20 · 06 · 2027</div>
                  </div>
                </div>
                <div style={{ padding: 22 }}>
                  <div className="eyebrow" style={{ fontSize: 9 }}>{t.category}</div>
                  <h2 className="serif" style={{ fontSize: 24, fontWeight: 400, margin: '8px 0' }}>{t.theme_name}</h2>
                  <p style={{ fontSize: 13, color: '#81796e', lineHeight: 1.7, marginBottom: 16 }}>{t.description}</p>
                  <div style={{ display: 'flex', gap: 10 }}>
                    <Link href={`/themes/${t.id}`} className="btn btn-outline" style={{ flex: 1, padding: '10px 14px' }}>
                      Detail Tema
                    </Link>
                    <Link href="/register" className="btn" style={{ flex: 1, padding: '10px 14px' }}>
                      Gunakan
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
      <PublicFooter />
      <style>{`@media(max-width:860px){.vowe-theme-grid{grid-template-columns:1fr!important}}`}</style>
    </main>
  );
}
