import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';

const themes = [
  { id: 'theme_heirloom', name: 'The Heirloom', tag: 'CLASSIC ELEGANCE' },
  { id: 'theme_golden_hour', name: 'Golden Hour', tag: 'WARM ROMANCE' },
  { id: 'theme_quiet_garden', name: 'Quiet Garden', tag: 'BOTANICAL' },
];

export default function Home() {
  return (
    <main>
      <PublicHeader />

      {/* HERO */}
      <section style={{ background: '#f6f1e8', position: 'relative', overflow: 'hidden' }}>
        <div
          className="container vowe-hero-grid"
          style={{ minHeight: 570, display: 'grid', gridTemplateColumns: '1.05fr .95fr', alignItems: 'center', gap: 50, paddingTop: 55, paddingBottom: 55 }}
        >
          <div>
            <div className="eyebrow">A MORE PERSONAL WAY TO INVITE</div>
            <h1 className="serif" style={{ fontSize: 'clamp(44px,6vw,74px)', lineHeight: 1.08, fontWeight: 400, margin: '22px 0' }}>
              Awali kisahmu
              <br />
              <i style={{ color: '#a78b61' }}>dengan indah.</i>
            </h1>
            <p style={{ maxWidth: 440, lineHeight: 1.9, color: '#746b60', fontSize: 15 }}>
              Undangan digital yang dirancang dengan penuh perhatian. Pilih desain, ceritakan kisahmu, dan bagikan momen istimewa kepada orang-orang tersayang.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 30, flexWrap: 'wrap' }}>
              <Link href="/register" className="btn">
                Buat Undangan ↗
              </Link>
              <Link href="/themes" className="btn btn-outline">
                Lihat Tema
              </Link>
            </div>
            <p style={{ fontSize: 11, color: '#8a8176', marginTop: 22 }}>Tanpa kartu kredit · Mulai gratis dalam beberapa menit</p>
          </div>
          <div style={{ position: 'relative', minHeight: 430, display: 'grid', placeItems: 'center' }}>
            <div style={{ width: 'min(100%,380px)', height: 440, background: 'linear-gradient(145deg,#e5d9c7,#c9b79e)', padding: 18, boxShadow: '0 25px 65px #79694b30', transform: 'rotate(2deg)' }}>
              <div style={{ height: '100%', border: '1px solid #ffffffa8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#514638', background: 'linear-gradient(160deg,#f7f2e9dd,#e7dccb99)' }}>
                <div className="eyebrow" style={{ color: '#94784e' }}>THE WEDDING OF</div>
                <div className="serif" style={{ fontSize: 46, lineHeight: 1.15, margin: '26px 0' }}>
                  Alya
                  <br />
                  <i>&amp;</i>
                  <br />
                  Rafael
                </div>
                <div style={{ height: 1, width: 55, background: '#a88d65', margin: '8px 0 20px' }} />
                <div style={{ fontSize: 10, letterSpacing: '.2em' }}>SABTU · 20 JUNI 2027</div>
                <div style={{ fontSize: 10, letterSpacing: '.16em', marginTop: 9 }}>JAKARTA, INDONESIA</div>
              </div>
            </div>
            <div style={{ position: 'absolute', bottom: 8, right: 0, background: '#fffdfa', padding: '13px 18px', fontSize: 11, letterSpacing: '.08em', boxShadow: '0 8px 25px #00000010' }}>
              MADE WITH LOVE · VOWÉ
            </div>
          </div>
        </div>
      </section>

      {/* GALERI TEMA */}
      <section id="themes" className="section container">
        <div style={{ textAlign: 'center', marginBottom: 42 }}>
          <div className="eyebrow">CURATED COLLECTION</div>
          <h2 className="serif" style={{ fontSize: 42, fontWeight: 400, margin: '13px 0' }}>Temukan gaya ceritamu</h2>
          <p style={{ color: '#81796e', fontSize: 14 }}>Koleksi desain yang dibuat untuk momen yang tak terlupakan.</p>
        </div>
        <div className="vowe-3col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 22 }}>
          {themes.map((t, i) => (
            <article className="card" key={t.id}>
              <div style={{ height: 280, background: ['linear-gradient(145deg,#e9dfd0,#c6b49b)', 'linear-gradient(145deg,#f0e4d4,#c6a77f)', 'linear-gradient(145deg,#e3e7dc,#aeb9a5)'][i], display: 'grid', placeItems: 'center', padding: 22 }}>
                <div style={{ width: 175, height: 225, background: '#fffaf1', boxShadow: '0 12px 30px #51463825', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', color: '#514638', textAlign: 'center', border: '1px solid #ffffff' }}>
                  <div className="eyebrow" style={{ fontSize: 8 }}>TOGETHER WITH THEIR FAMILIES</div>
                  <div className="serif" style={{ fontSize: 28, margin: '20px 0' }}>{['Alya & Rafael', 'Nadia & Arka', 'Dina & Ezra'][i]}</div>
                  <div style={{ fontSize: 8, letterSpacing: '.16em' }}>SAVE THE DATE</div>
                  <div style={{ fontSize: 9, marginTop: 10 }}>20 · 06 · 2027</div>
                </div>
              </div>
              <div style={{ padding: 20 }}>
                <div className="eyebrow" style={{ fontSize: 9 }}>{t.tag}</div>
                <h3 className="serif" style={{ fontSize: 24, fontWeight: 400, margin: '8px 0 15px' }}>{t.name}</h3>
                <Link href={`/themes/${t.id}`} style={{ fontSize: 12, borderBottom: '1px solid #b89a68', paddingBottom: 4 }}>
                  Lihat detail tema ↗
                </Link>
              </div>
            </article>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 34 }}>
          <Link href="/themes" className="btn btn-outline">
            Lihat Semua Koleksi Tema
          </Link>
        </div>
      </section>

      {/* KEUNGGULAN & CARA KERJA */}
      <section id="how" className="section" style={{ background: '#f8f5ef' }}>
        <div className="container">
          <div style={{ textAlign: 'center' }}>
            <div className="eyebrow">KEUNGGULAN VOWÉ</div>
            <h2 className="serif" style={{ fontSize: 40, fontWeight: 400, margin: '12px 0 45px' }}>Dirancang untuk kenyamanan tamu &amp; pasangan</h2>
          </div>
          <div className="vowe-3col" style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 30, textAlign: 'center' }}>
            {[
              ['Pilih Desain', 'Koleksi tema editorial minimalis yang nyaman dibuka dari HP mana pun.'],
              ['Edit Real-Time', 'Atur mempelai, lokasi Maps, galeri foto, dan musik dengan live preview.'],
              ['RSVP & Ucapan', 'Pantau konfirmasi kehadiran, jumlah tamu, dan doa restu langsung dari dashboard.'],
            ].map(([title, desc], i) => (
              <div key={title}>
                <div className="serif" style={{ fontSize: 42, color: '#b89a68' }}>0{i + 1}</div>
                <h3 className="serif" style={{ fontSize: 23, fontWeight: 400 }}>{title}</h3>
                <p style={{ fontSize: 13, color: '#81796e', lineHeight: 1.8 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PAKET */}
      <section id="pricing" className="section container">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div className="eyebrow">SIMPLE PRICING</div>
          <h2 className="serif" style={{ fontSize: 42, fontWeight: 400, margin: '12px 0' }}>Mulai dengan yang sederhana</h2>
        </div>
        <div className="vowe-2col" style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,380px))', justifyContent: 'center', gap: 20 }}>
          <div className="card" style={{ padding: 30 }}>
            <div className="eyebrow">STARTER</div>
            <h3 className="serif" style={{ fontSize: 30, fontWeight: 400 }}>FREE</h3>
            <p style={{ color: '#81796e', fontSize: 13 }}>Untuk mulai membuat undangan pertamamu.</p>
            <ul style={{ fontSize: 13, lineHeight: 2.2, paddingLeft: 18, color: '#655e54' }}>
              <li>3 Tema Pilihan</li>
              <li>Detail Acara &amp; Google Maps</li>
              <li>RSVP dan Buku Ucapan</li>
            </ul>
            <Link href="/register" className="btn btn-outline" style={{ width: '100%' }}>
              Mulai Gratis
            </Link>
          </div>
          <div className="card" style={{ padding: 30, borderColor: '#b89a68' }}>
            <div className="eyebrow">MOST FLEXIBLE</div>
            <h3 className="serif" style={{ fontSize: 30, fontWeight: 400 }}>PREMIUM</h3>
            <p style={{ color: '#81796e', fontSize: 13 }}>Untuk pengalaman yang lebih personal &amp; eksklusif.</p>
            <ul style={{ fontSize: 13, lineHeight: 2.2, paddingLeft: 18, color: '#655e54' }}>
              <li>Semua Koleksi Tema Eksklusif</li>
              <li>Galeri Foto &amp; Musik Latar</li>
              <li>Daftar Tamu Personal &amp; Tanpa Watermark</li>
            </ul>
            <Link href="/pricing" className="btn" style={{ width: '100%' }}>
              Lihat Detail Paket
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ RINGKAS */}
      <section className="section" style={{ background: '#f8f5ef' }}>
        <div className="container" style={{ maxWidth: 820 }}>
          <div style={{ textAlign: 'center', marginBottom: 32 }}>
            <div className="eyebrow">FAQ</div>
            <h2 className="serif" style={{ fontSize: 36, fontWeight: 400, margin: '10px 0' }}>Pertanyaan yang sering ditanyakan</h2>
          </div>
          <div style={{ display: 'grid', gap: 12 }}>
            {[
              ['Apakah paket gratis langsung bisa dipakai?', 'Ya, begitu mendaftar Anda langsung dapat membuat dan mempublikasikan undangan dengan paket FREE.'],
              ['Apakah tamu bisa mengisi RSVP dan ucapan?', 'Ya, setiap undangan dilengkapi formulir RSVP & ucapan yang langsung tersimpan ke Google Sheets Anda.'],
            ].map(([q, a]) => (
              <div key={q} className="card" style={{ padding: 20 }}>
                <div className="serif" style={{ fontSize: 18 }}>{q}</div>
                <p style={{ fontSize: 13, color: '#655e54', margin: '6px 0 0', lineHeight: 1.7 }}>{a}</p>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: 22 }}>
            <Link href="/faq" style={{ fontSize: 13, borderBottom: '1px solid #b89a68', paddingBottom: 3 }}>
              Lihat semua FAQ →
            </Link>
          </div>
        </div>
      </section>

      <PublicFooter />
      <style>{`@media(max-width:760px){.vowe-hero-grid,.vowe-3col,.vowe-2col{grid-template-columns:1fr!important}.section{padding:64px 0!important}}`}</style>
    </main>
  );
}
