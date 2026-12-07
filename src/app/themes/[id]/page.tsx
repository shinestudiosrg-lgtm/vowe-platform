'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';
import { callVoweApi, VoweTheme } from '@/lib/vowe-api';

export default function ThemeDetailPage() {
  const params = useParams();
  const id = String(params?.id || '');
  const [theme, setTheme] = useState<VoweTheme | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    callVoweApi<{ themes: VoweTheme[] }>('publicCatalog').then((res) => {
      if (res.ok && res.data?.themes) {
        const found = res.data.themes.find((t) => t.id === id);
        if (found) setTheme(found);
      }
      setLoading(false);
    });
  }, [id]);

  const displayName = theme?.theme_name || id.replace('theme_', '').replace(/_/g, ' ').toUpperCase();
  const isDark = id === 'theme_velvet_noir';

  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ paddingTop: 42 }}>
        <Link href="/themes" className="eyebrow">
          ← KEMBALI KE DAFTAR TEMA
        </Link>
        {loading ? (
          <p style={{ marginTop: 24, color: '#81796e' }}>Memuat detail tema...</p>
        ) : (
          <div className="vowe-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 42, marginTop: 24, alignItems: 'center' }}>
            <div style={{ background: isDark ? '#1e1b18' : '#f3eee5', padding: 36, borderRadius: 6, display: 'grid', placeItems: 'center' }}>
              <div style={{ width: 'min(100%, 300px)', height: 390, background: isDark ? '#28231f' : '#fffdfa', color: isDark ? '#f5efe6' : '#302b25', border: '1px solid rgba(184,154,104,0.4)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, boxShadow: '0 22px 50px rgba(0,0,0,0.12)' }}>
                <div className="eyebrow">THE WEDDING OF</div>
                <div className="serif" style={{ fontSize: 42, lineHeight: 1.2, margin: '22px 0' }}>Alya<br /><i>&amp;</i><br />Rafael</div>
                <div style={{ height: 1, width: 48, background: '#b89a68', margin: '10px 0 18px' }} />
                <div style={{ fontSize: 10, letterSpacing: '.2em' }}>20 JUNI 2027 · JAKARTA</div>
              </div>
            </div>
            <div>
              <div className="eyebrow">{theme?.category || 'VOWÉ COLLECTION'}</div>
              <h1 className="serif" style={{ fontSize: 44, fontWeight: 400, margin: '10px 0 14px' }}>
                {displayName}
              </h1>
              <p style={{ fontSize: 14, color: '#655e54', lineHeight: 1.9, marginBottom: 22 }}>
                {theme?.description || 'Desain undangan digital eksklusif Vowé dengan tipografi serif berkelas, responsif di ponsel, dan terintegrasi langsung dengan RSVP serta buku ucapan.'}
              </p>
              <ul style={{ fontSize: 13, color: '#655e54', lineHeight: 2.2, paddingLeft: 18, marginBottom: 26 }}>
                <li>Cover pembuka &amp; sapaan tamu personal</li>
                <li>Countdown hari H &amp; integrasi Google Maps</li>
                <li>Galeri foto, cerita pasangan &amp; musik latar</li>
                <li>RSVP &amp; ucapan tersimpan di Google Sheets</li>
              </ul>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link href="/register" className="btn">
                  Gunakan Tema Ini
                </Link>
                <Link href="/themes" className="btn btn-outline">
                  Lihat Tema Lain
                </Link>
              </div>
            </div>
          </div>
        )}
      </section>
      <PublicFooter />
      <style>{`@media(max-width:760px){.vowe-detail-grid{grid-template-columns:1fr!important}}`}</style>
    </main>
  );
}
