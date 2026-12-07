import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';
import ThemeCatalogSection from '@/components/ThemeCatalogSection';

const FEATURES = [
  ['📱', 'Responsive Mobile Friendly', 'Tampil dinamis disemua perangkat gadget (desktop / tablet / mobile phone).'],
  ['🎨', 'Elegant & Colorful Styles', 'Tersedia 24 pilihan template undangan digital yang menarik & kekinian.'],
  ['💌', 'Custom Nama Tamu', 'Sebarkan undanganmu lebih personal dengan nama tamu undangan (unlimited).'],
  ['🎵', 'Autoplay Backsound', 'Tambahkan musik untuk memberi kesan romantis saat undangan dibuka.'],
  ['📸', 'Galeri Foto', 'Bagikan momen bahagiamu dalam bentuk galeri foto prewedding yang rapi.'],
  ['💬', 'RSVP & Ucapan', 'Terima ucapan dan doa secara langsung dari tamu undangan ke Google Sheets.'],
  ['📍', 'Navigasi Lokasi', 'Berikan kemudahan kepada tamu anda untuk mencari lokasi lewat Google Maps.'],
  ['🎁', 'Love Gift', 'Kirimkan tanda kasih secara cashless dengan mudah & tombol salin rekening.'],
  ['📖', 'Kutipan Ayat Atau Quote', 'Tambahkan kata mutiara ataupun kutipan ayat kitab suci pilihanmu.'],
  ['⏳', 'Countdown Wedding', 'Berikan hitung mundur acara untuk mengingatkan tamu menjelang hari H.'],
  ['❤️', 'Story Love Timeline', 'Bagikan kisah perjalanan cinta kalian hingga ke pelaminan.'],
  ['🚀', 'Sender Tools', 'Kirimkan undangan digital dengan link personal jadi lebih mudah dan cepat.'],
];

const HERO_PHONES = [
  { title: 'Andy & Zhea', bg: 'linear-gradient(160deg,#3b786c,#1b453e)', rot: '-12deg', y: '28px', accent: '#e5c17b' },
  { title: 'Andy & Zhea', bg: 'linear-gradient(160deg,#e0a943,#946311)', rot: '-6deg', y: '14px', accent: '#fff4d4' },
  { title: 'WEDDING INVITATION', bg: 'linear-gradient(160deg,#4c6b53,#233828)', rot: '0deg', y: '0px', accent: '#f3d8a2' },
  { title: 'THE WEDDING OF\nANDY & ZHEA', bg: 'linear-gradient(160deg,#1f1c18,#0f0d0b)', rot: '6deg', y: '14px', accent: '#d4af37' },
  { title: 'Undangan\nPawiwahan', bg: 'linear-gradient(160deg,#7a2645,#421022)', rot: '12deg', y: '28px', accent: '#f3c1d3' },
];

export default function Home() {
  return (
    <main style={{ background: '#fffdfa' }}>
      {/* FLOATING PROMO BAR (UndanganPlus Top Bar) */}
      <div style={{ background: '#ead8c3', padding: '12px 16px 0' }}>
        <div
          style={{
            maxWidth: 780,
            margin: '0 auto',
            background: '#ffffff',
            borderRadius: 14,
            padding: '10px 20px',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 16,
            flexWrap: 'wrap',
            boxShadow: '0 6px 20px rgba(72,54,34,0.08)',
            fontSize: 13,
            color: '#3b2e22',
          }}
        >
          <span>
            Promo Spesial <strong>&apos;VOWÉ DIGITAL&apos;</strong> Diskon 33%
          </span>
          <a
            href="#themes"
            style={{
              background: '#f7f2ea',
              border: '1px solid #dfd2c0',
              color: '#3b2e22',
              padding: '6px 14px',
              borderRadius: 8,
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            👍 Ambil Promo
          </a>
        </div>
      </div>

      <PublicHeader />

      {/* HERO SECTION (Centered Warm Cream + 5 Fanned Phones) */}
      <section
        style={{
          background: 'linear-gradient(180deg, #ead8c3 0%, #f3e6d7 55%, #eddcc8 100%)',
          paddingTop: 48,
          textAlign: 'center',
          overflow: 'hidden',
        }}
      >
        <div className="container" style={{ maxWidth: 820 }}>
          <span
            style={{
              display: 'inline-block',
              background: '#b6956b',
              color: '#ffffff',
              padding: '7px 22px',
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: '.04em',
            }}
          >
            Platform Website Undangan Digital
          </span>

          <h1
            className="serif"
            style={{
              fontSize: 'clamp(34px, 5vw, 54px)',
              lineHeight: 1.2,
              fontWeight: 700,
              color: '#4a3827',
              margin: '20px 0 16px',
            }}
          >
            Cara Terbaik Kabarkan Momen Spesial Anda Dengan Mudah, Cepat &amp; Hemat.
          </h1>

          <p style={{ maxWidth: 620, margin: '0 auto', fontSize: 14.5, lineHeight: 1.75, color: '#5b4b3b' }}>
            Saatnya beralih ke undangan digital. Vowé siap bantu sebarkan momen bahagiamu tanpa terhalang jarak dan waktu.
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 28, flexWrap: 'wrap' }}>
            <Link
              href="/register"
              style={{
                background: '#a8875e',
                color: '#ffffff',
                padding: '13px 32px',
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: 600,
                boxShadow: '0 8px 20px rgba(168,135,94,0.35)',
              }}
            >
              🛒 Buat Undangan Gratis
            </Link>
            <a
              href="#themes"
              style={{
                background: '#ffffff',
                color: '#4a3827',
                padding: '13px 32px',
                borderRadius: 8,
                fontSize: 13.5,
                fontWeight: 600,
                boxShadow: '0 6px 16px rgba(0,0,0,0.06)',
              }}
            >
              Lihat 24 Demo Tema 💬
            </a>
          </div>
        </div>

        {/* 5 FANNED PHONE MOCKUPS (Matches UndanganPlus Hero Bottom) */}
        <div
          className="vowe-phone-fan"
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-end',
            gap: 10,
            marginTop: 44,
            padding: '0 16px',
            maxWidth: 960,
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          {HERO_PHONES.map((ph, idx) => (
            <Link
              key={idx}
              href={`/demo/${['indonesian-04', 'indonesian-02', 'indonesian-01', 'indonesian-03', 'indonesian-05'][idx]}`}
              style={{
                width: idx === 2 ? 195 : 165,
                height: idx === 2 ? 255 : 225,
                background: ph.bg,
                color: '#ffffff',
                border: '6px solid #1f2937',
                borderBottom: 0,
                borderRadius: '24px 24px 0 0',
                padding: '22px 12px',
                transform: `rotate(${ph.rot}) translateY(${ph.y})`,
                boxShadow: '0 16px 38px rgba(0,0,0,0.28)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                textAlign: 'center',
                zIndex: idx === 2 ? 5 : 4 - Math.abs(idx - 2),
                flexShrink: 0,
              }}
            >
              <div style={{ fontSize: 8, letterSpacing: '.18em', color: ph.accent, marginBottom: 8 }}>THE WEDDING OF</div>
              <div className="serif" style={{ fontSize: idx === 2 ? 19 : 16, lineHeight: 1.25, whiteSpace: 'pre-line' }}>
                {ph.title}
              </div>
              <span
                style={{
                  marginTop: 14,
                  background: ph.accent,
                  color: '#1f2937',
                  fontSize: 9,
                  fontWeight: 700,
                  padding: '5px 12px',
                  borderRadius: 6,
                }}
              >
                Buka Undangan
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* KEUNGGULAN LAYANAN JASA KAMI (#a8875e Brown Section) */}
      <section style={{ background: '#a8875e', color: '#ffffff', padding: '68px 0 76px', textAlign: 'center' }}>
        <div className="container">
          <span
            style={{
              display: 'inline-block',
              background: 'rgba(255,255,255,0.2)',
              color: '#ffffff',
              padding: '8px 22px',
              borderRadius: 10,
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: '.06em',
            }}
          >
            KEUNGGULAN LAYANAN JASA KAMI
          </span>
          <p style={{ fontSize: 14.5, marginTop: 16, marginBottom: 36, opacity: 0.95 }}>
            Temukan Fitur-Fitur Menarik Yang Akan Membuat Undangan Pernikahan Anda Tampil Beda.
          </p>

          <div className="vowe-feat-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 18 }}>
            {FEATURES.map(([icon, title, desc]) => (
              <div
                key={title}
                style={{
                  background: 'rgba(255,255,255,0.12)',
                  borderRadius: 14,
                  padding: '26px 20px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: '#ffffff',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 24,
                    marginBottom: 14,
                    boxShadow: '0 6px 16px rgba(0,0,0,0.12)',
                  }}
                >
                  {icon}
                </div>
                <h3 style={{ fontSize: 15.5, fontWeight: 700, margin: '0 0 8px', color: '#ffffff' }}>{title}</h3>
                <p style={{ fontSize: 12.5, lineHeight: 1.65, margin: 0, color: 'rgba(255,255,255,0.9)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* KATALOG 24 TEMA (3 KATEGORI + LIVE DEMO) */}
      <ThemeCatalogSection />

      {/* CARA ORDER UNDANGAN DIGITAL */}
      <section style={{ background: '#f6ede2', padding: '64px 0' }}>
        <div className="container" style={{ maxWidth: 860, textAlign: 'center' }}>
          <h2 className="serif" style={{ fontSize: 34, fontWeight: 700, color: '#4a3827', margin: '0 0 10px' }}>
            CARA ORDER UNDANGAN DIGITAL
          </h2>
          <p style={{ fontSize: 13.5, color: '#6b5a49', marginBottom: 28 }}>
            Kami siap membantu anda membagikan momen bahagia ini dengan cara yang lebih mudah dan profesional.
          </p>
          <div style={{ display: 'grid', gap: 12, textAlign: 'left' }}>
            {[
              ['1. Pesan Undangan Digital', 'Pilih template undangan dari 24 tema di atas, klik Lihat Demo untuk melihat tampilan lengkapnya, lalu klik Order untuk mulai membuat undanganmu.'],
              ['2. Edit Langsung di Dashboard', 'Setelah daftar/masuk, lengkapi data mempelai, jadwal acara, peta Google Maps, foto galeri, serta musik latar melalui Editor Live Preview.'],
              ['3. Publikasikan & Bagikan', 'Klik Publikasikan dan bagikan tautan undangan personal ke seluruh tamu undanganmu melalui WhatsApp.'],
            ].map(([title, desc]) => (
              <div key={title} style={{ background: '#ffffff', borderRadius: 10, padding: '18px 22px', border: '1px solid #e5d8c8' }}>
                <div style={{ fontSize: 14.5, fontWeight: 700, color: '#4a3827', marginBottom: 6 }}>{title}</div>
                <p style={{ fontSize: 13, color: '#6b5a49', margin: 0, lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <PublicFooter />
      <style>{`@media(max-width:900px){.vowe-feat-grid{grid-template-columns:repeat(2,1fr)!important}.vowe-phone-fan a:first-child,.vowe-phone-fan a:last-child{display:none!important}}@media(max-width:620px){.vowe-feat-grid{grid-template-columns:1fr!important}.vowe-phone-fan a:nth-child(2),.vowe-phone-fan a:nth-child(4){display:none!important}}`}</style>
    </main>
  );
}
