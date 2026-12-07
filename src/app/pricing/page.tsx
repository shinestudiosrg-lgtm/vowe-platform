'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';
import { callVoweApi, VowePackage } from '@/lib/vowe-api';

const FALLBACK_PACKAGES: VowePackage[] = [
  { id: 'pkg_free', package_name: 'FREE', price: 0, duration_days: 30, features: JSON.stringify(['3 Tema Pilihan', 'Detail Acara & Google Maps', 'RSVP & Ucapan Tamu', 'Maksimal 1 Undangan Aktif']), invitation_limit: 1, is_active: true, created_at: '' },
  { id: 'pkg_premium', package_name: 'PREMIUM', price: 99000, duration_days: 365, features: JSON.stringify(['Semua Koleksi Tema Eksklusif', 'Galeri Foto & Musik Latar', 'Daftar Tamu Personal & Token', 'Tanpa Watermark', 'Hingga 5 Undangan']), invitation_limit: 5, is_active: true, created_at: '' },
];

export default function PricingPage() {
  const [packages, setPackages] = useState<VowePackage[]>(FALLBACK_PACKAGES);

  useEffect(() => {
    callVoweApi<{ packages: VowePackage[] }>('publicCatalog').then((res) => {
      if (res.ok && res.data?.packages && res.data.packages.length > 0) {
        setPackages(res.data.packages);
      }
    });
  }, []);

  const parseFeatures = (raw: string) => {
    try {
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return raw ? raw.split(',').map((s) => s.trim()) : [];
    }
  };

  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ paddingTop: 48 }}>
        <div style={{ textAlign: 'center', marginBottom: 44 }}>
          <div className="eyebrow">HARGA &amp; PAKET</div>
          <h1 className="serif" style={{ fontSize: 'clamp(36px,5vw,52px)', fontWeight: 400, margin: '12px 0' }}>
            Transparan, sederhana &amp; fleksibel
          </h1>
          <p style={{ color: '#81796e', fontSize: 14 }}>Mulai gratis tanpa kartu kredit, atau upgrade ke Premium kapan saja.</p>
        </div>

        <div className="vowe-pricing-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 400px))', justifyContent: 'center', gap: 24 }}>
          {packages.map((pkg) => {
            const isPrem = Number(pkg.price) > 0;
            const feats = parseFeatures(pkg.features);
            return (
              <div key={pkg.id} className="card" style={{ padding: 34, borderColor: isPrem ? '#b89a68' : '#e9e1d5' }}>
                <div className="eyebrow">{isPrem ? 'PALING LENGKAP' : 'STARTER'}</div>
                <h2 className="serif" style={{ fontSize: 32, fontWeight: 400, margin: '8px 0' }}>{pkg.package_name}</h2>
                <div className="serif" style={{ fontSize: 36, color: '#302b25', margin: '12px 0' }}>
                  {Number(pkg.price) === 0 ? 'Gratis' : `Rp ${Number(pkg.price).toLocaleString('id-ID')}`}
                  <span style={{ fontSize: 12, color: '#81796e', fontFamily: 'DM Sans, sans-serif' }}> / {pkg.duration_days} hari</span>
                </div>
                <ul style={{ fontSize: 13, lineHeight: 2.2, paddingLeft: 18, color: '#655e54', margin: '18px 0 26px' }}>
                  {feats.map((f: string) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link href="/register" className={isPrem ? 'btn' : 'btn btn-outline'} style={{ width: '100%' }}>
                  {isPrem ? 'Daftar & Upgrade Premium' : 'Mulai Gratis'}
                </Link>
              </div>
            );
          })}
        </div>
      </section>
      <PublicFooter />
      <style>{`@media(max-width:760px){.vowe-pricing-grid{grid-template-columns:1fr!important}}`}</style>
    </main>
  );
}
