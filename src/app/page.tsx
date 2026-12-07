import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';
import ThemeCatalogSection from '@/components/ThemeCatalogSection';

const FEATURES = [
  ['Responsive Mobile Friendly', 'Tampil dinamis di semua perangkat (smartphone, tablet, maupun desktop).'],
  ['Elegant & Colorful Styles', 'Tersedia 24 pilihan template undangan digital modern, adat, hingga tanpa foto.'],
  ['Custom Nama Tamu', 'Sebarkan undangan lebih personal dengan nama tamu undangan unlimited.'],
  ['Autoplay Backsound', 'Tambahkan musik latar romantis yang otomatis diputar saat undangan dibuka.'],
  ['Galeri Foto', 'Bagikan momen bahagiamu dalam bentuk galeri foto prewedding yang rapi.'],
  ['RSVP & Ucapan', 'Terima konfirmasi kehadiran dan doa langsung tersimpan ke Google Sheets.'],
  ['Navigasi Lokasi', 'Integrasi tombol Google Maps agar tamu mudah menemukan lokasi acara.'],
  ['Love Gift (Cashless)', 'Terima tanda kasih secara cashless dengan tombol salin nomor rekening.'],
  ['Kutipan Ayat / Quote', 'Tambahkan kutipan ayat suci atau kata mutiara pernikahan pilihanmu.'],
  ['Countdown Wedding', 'Hitung mundur otomatis menuju hari bahagia untuk mengingatkan tamu.'],
  ['Story Love Timeline', 'Bagikan kisah perjalanan cinta kalian dari awal bertemu hingga pelaminan.'],
  ['Sender Tools Personal', 'Buat link khusus tiap tamu dengan token unik dari dashboard pelanggan.'],
];

export default function Home() {
  return (
    <main>
      {/* PROMO TOP BAR */}
      <div style={{ background: '#302b25', color: '#f6f1e8', padding: '9px 16px', textAlign: 'center', fontSize: 12, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <span>Promo Spesial Vowé — Diskon 33% Semua Tema Premium</span>
        <a href="#themes" style={{ background: '#b89a68', color: '#fff', padding: '4px 12px', borderRadius: 3, fontSize: 11, fontWeight: 700 }}>
          Ambil Promo
        </a>
      </div>

      <PublicHeader />

      {/* HERO */}
      <section style={{ background: '#f6f1e8', position: 'relative', overflow: 'hidden' }}>
        <div
          className="container vowe-hero-grid"
          style={{ minHeight: 560, display: 'grid', gridTemplateColumns: '1.05fr .95fr', alignItems: 'center', gap: 50, paddingTop: 55, paddingBottom: 55 }}
        >
          <div>
            <div className="eyebrow">PLATFORM WEBSITE UNDANGAN DIGITAL</div>
            <h1 className="serif" style={{ fontSize: 'clamp(40px,5.6vw,68px)', lineHeight: 1.1, fontWeight: 400, margin: '20px 0' }}>
              Cara Terbaik Kabarkan Momen Spesial Anda{' '}
              <i style={{ color: '#a78b61' }}>Dengan Mudah, Cepat &amp; Hemat.</i>
            </h1>
            <p style={{ maxWidth: 460, lineHeight: 1.9, color: '#746b60', fontSize: 15 }}>
              Saatnya beralih ke undangan digital Vowé. Pilih dari 24 tema siap pakai, edit langsung dengan live preview, dan sebarkan tanpa terhalang jarak dan waktu.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 28, flexWrap: 'wrap' }}>
              <a href="#themes" className="btn">
                Lihat 24 Demo Tema ↗
              </a>
              <Link href="/register" className="btn btn-outline">
                Buat Undangan Gratis
              </Link>
            </div>
            <p style={{ fontSize: 11, color: '#8a8176', marginTop: 20 }}>Tanpa kartu kredit · Mulai gratis dalam beberapa menit</p>
          </div>
          <div style={{ position: 'relative', minHeight: 430, display: 'grid', placeItems: 'center' }}>
            <div style={{ width: 'min(100%,380px)', height: 440, background: 'linear-gradient(145deg,#e5d9c7,#c9b79e)', padding: 18, boxShadow: '0 25px 65px #79694b30', transform: 'rotate(2deg)' }}>
              <div style={{ height: '100%', border: '1px solid #ffffffa8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#514638', background: 'linear-gradient(160deg,#f7f2e9dd,#e7dccb99)' }}>
                <div className="eyebrow" style={{ color: '#94784e' }}>THE WEDDING OF</div>
                <div className="serif" style={{ fontSize: 46, lineHeight: 1.15, margin: '26px 0' }}>
                  Andy
                  <br />
                  <i>&amp;</i>
                  <br />
                  Zhea
                </div>
                <div style={{ height: 1, width: 55, background: '#a88d65', margin: '8px 0 20px' }} />
                <div style={{ fontSize: 10, letterSpacing: '.2em' }}>SABTU · 20 JUNI 2027</div>
                <div style={{ fontSize: 10, letterSpacing: '.16em', marginTop: 9 }}>JAKARTA, INDONESIA</div>
              </div>
            </div>
            <Link
              href="/demo/indonesian-01"
              style={{ position: 'absolute', bottom: 8, right: 0, background: '#302b25', color: '#fff', padding: '13px 20px', fontSize: 11, letterSpacing: '.1em', boxShadow: '0 8px 25px rgba(0,0,0,0.18)' }}
            >
              COBA LIVE DEMO ↗
            </Link>
          </div>
        </div>
      </section>

      {/* 12 KEUNGGULAN LAYANAN */}
      <section className="section" style={{ background: '#fffdfa', borderBottom: '1px solid #e9e1d5' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 42 }}>
            <div className="eyebrow">KEUNGGULAN LAYANAN KAMI</div>
            <h2 className="serif" style={{ fontSize: 'clamp(30px,4vw,42px)', fontWeight: 400, margin: '12px 0' }}>
              Fitur Lengkap Untuk Undangan Pernikahan Anda
            </h2>
          </div>
          <div className="vowe-feat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 }}>
            {FEATURES.map(([title, desc], idx) => (
              <div key={title} className="card" style={{ padding: 22 }}>
                <div className="eyebrow" style={{ marginBottom: 8 }}>0{idx + 1 > 9 ? idx + 1 : `0${idx + 1}`.slice(-2)}</div>
                <h3 className="serif" style={{ fontSize: 19, fontWeight: 500, margin: '0 0 8px' }}>{title}</h3>
                <p style={{ fontSize: 12.5, color: '#746b60', lineHeight: 1.7, margin: 0 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KATALOG 24 TEMA (3 KATEGORI + LIVE DEMO) */}
      <ThemeCatalogSection />

      {/* CARA ORDER */}
      <section className="section" style={{ background: '#f8f5ef' }}>
        <div className="container" style={{ maxWidth: 880 }}>
          <div style={{ textAlign: 'center', marginBottom: 34 }}>
            <div className="eyebrow">CARA ORDER UNDANGAN DIGITAL</div>
            <h2 className="serif" style={{ fontSize: 38, fontWeight: 400, margin: '10px 0' }}>Mudah dalam 3 Langkah</h2>
          </div>
          <div style={{ display: 'grid', gap: 14 }}>
            {[
              ['1. Pilih Tema & Lihat Demo', 'Pilih salah satu dari 24 tema (Indonesian Wedding, Premium Templates, atau Tanpa Foto / Faceless) lalu klik Lihat Demo untuk melihat tampilan lengkapnya.'],
              ['2. Daftar & Edit Sendiri Secara Real-Time', 'Masuk ke Dashboard Pelanggan, lengkapi data mempelai, jadwal acara, peta lokasi, foto galeri, serta musik latar melalui Editor dengan Live Preview.'],
              ['3. Publikasikan & Bagikan ke Tamu', 'Klik Publikasikan, tambahkan daftar tamu undangan personal, dan bagikan tautan undanganmu ke WhatsApp keluarga serta sahabat.'],
            ].map(([title, desc]) => (
              <div key={title} className="card" style={{ padding: 22 }}>
                <h3 className="serif" style={{ fontSize: 21, fontWeight: 500, margin: '0 0 6px' }}>{title}</h3>
                <p style={{ fontSize: 13, color: '#655e54', margin: 0, lineHeight: 1.75 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
      <style>{`@media(max-width:920px){.vowe-feat-grid{grid-template-columns:repeat(2,1fr)!important}}@media(max-width:760px){.vowe-hero-grid,.vowe-feat-grid{grid-template-columns:1fr!important}.section{padding:64px 0!important}}`}</style>
    </main>
  );
}
