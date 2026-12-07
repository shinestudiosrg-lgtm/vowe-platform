'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';
import { getVoweThemePreset } from '@/lib/vowe-themes';

export default function ThemeDetailPage() {
  const params = useParams();
  const id = String(params?.id || 'indonesian-01');
  const preset = getVoweThemePreset(id);

  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ paddingTop: 42 }}>
        <Link href="/themes" className="eyebrow">
          ← KEMBALI KE DAFTAR TEMA
        </Link>
        <div className="vowe-detail-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 42, marginTop: 24, alignItems: 'center' }}>
          <div style={{ background: preset.coverGradient, padding: 36, borderRadius: 8, display: 'grid', placeItems: 'center' }}>
            <div
              style={{
                width: 'min(100%, 300px)',
                height: 390,
                background: preset.card,
                color: preset.ink,
                border: `1px solid ${preset.accent}`,
                borderRadius: preset.hasArch ? '150px 150px 10px 10px' : 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                padding: 24,
                boxShadow: '0 22px 50px rgba(0,0,0,0.22)',
              }}
            >
              {preset.hasStars && <div style={{ fontSize: 18, color: preset.accent, marginBottom: 6 }}>☾ ✦</div>}
              <div className="eyebrow" style={{ color: preset.accent }}>THE WEDDING OF</div>
              <div className="serif" style={{ fontSize: 42, lineHeight: 1.2, margin: '22px 0' }}>
                Andy<br /><i style={{ color: preset.accent }}>&amp;</i><br />Zhea
              </div>
              <div style={{ height: 1, width: 48, background: preset.accent, margin: '10px 0 18px' }} />
              <div style={{ fontSize: 10, letterSpacing: '.2em', color: preset.muted }}>20 JUNI 2027 · JAKARTA</div>
            </div>
          </div>

          <div>
            <div className="eyebrow">{preset.category} · {preset.code}</div>
            <h1 className="serif" style={{ fontSize: 42, fontWeight: 400, margin: '10px 0 14px' }}>
              {preset.name}
            </h1>
            <p style={{ fontSize: 14, color: '#655e54', lineHeight: 1.9, marginBottom: 20 }}>
              {preset.description}
            </p>
            <ul style={{ fontSize: 13, color: '#655e54', lineHeight: 2.2, paddingLeft: 18, marginBottom: 26 }}>
              <li>Cover pembuka &amp; sapaan tamu personal</li>
              <li>Countdown hari H, QS. Ar-Rum: 21 &amp; Google Maps</li>
              <li>{preset.isFaceless ? 'Mode Tanpa Foto (Tipografi & Ornamen)' : 'Galeri foto, Love Story & musik latar'}</li>
              <li>Love Gift (Salin Rekening) + RSVP &amp; Ucapan ke Google Sheets</li>
            </ul>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link href={`/demo/${preset.id}`} className="btn btn-outline">
                Lihat Live Demo ↗
              </Link>
              <Link href={`/register?theme=${preset.id}`} className="btn">
                Gunakan Tema Ini
              </Link>
            </div>
          </div>
        </div>
      </section>
      <PublicFooter />
      <style>{`@media(max-width:760px){.vowe-detail-grid{grid-template-columns:1fr!important}}`}</style>
    </main>
  );
}
