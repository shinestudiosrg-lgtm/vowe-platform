import Link from 'next/link';

export function PublicHeader() {
  return (
    <header style={{ background: '#ead8c3', borderBottom: '1px solid rgba(168,135,94,0.18)' }}>
      <div className="container" style={{ height: 76, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
        <Link href="/" className="serif" style={{ fontSize: 30, fontStyle: 'italic', fontWeight: 700, color: '#2b241d', letterSpacing: '-.01em' }}>
          Vowé
        </Link>
        <nav style={{ display: 'flex', gap: 22, fontSize: 13, color: '#4a3d31', fontWeight: 500 }} className="vowe-desktop-nav">
          <Link href="/themes">Katalog Tema</Link>
          <Link href="/pricing">Harga</Link>
          <Link href="/about">Tentang</Link>
          <Link href="/faq">FAQ</Link>
        </nav>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link
            href="/login"
            style={{
              background: '#b6956b',
              color: '#ffffff',
              padding: '9px 18px',
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            Masuk
          </Link>
          <Link
            href="/themes"
            style={{
              background: '#f8a5b4',
              color: '#ffffff',
              padding: '9px 18px',
              borderRadius: 6,
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            Tema
          </Link>
        </div>
      </div>
      <style>{`@media(max-width:860px){.vowe-desktop-nav{display:none!important}}`}</style>
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer style={{ background: '#302b25', color: '#eee7dc', padding: '52px 0' }}>
      <div className="container" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1fr', gap: 32 }}>
        <div>
          <div className="serif" style={{ fontSize: 28, fontStyle: 'italic' }}>
            Vowé<span style={{ color: '#b89a68' }}>.</span>
          </div>
          <p style={{ fontSize: 12, color: '#b9ad9c', marginTop: 10, maxWidth: 320, lineHeight: 1.8 }}>
            Platform website undangan pernikahan digital modern, adat, dan tanpa foto. Bikin sekali, kirim berkali-kali.
          </p>
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>PLATFORM</div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13, color: '#d7cec1' }}>
            <Link href="/">Beranda</Link>
            <Link href="/themes">Katalog 24 Tema</Link>
            <Link href="/pricing">Harga &amp; Paket</Link>
            <Link href="/about">Tentang Vowé</Link>
          </div>
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>BANTUAN</div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13, color: '#d7cec1' }}>
            <Link href="/faq">FAQ</Link>
            <Link href="/contact">Hubungi Kami</Link>
            <Link href="/login">Masuk Akun</Link>
            <Link href="/register">Buat Undangan</Link>
          </div>
        </div>
      </div>
      <div className="container" style={{ marginTop: 36, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: 11, color: '#b9ad9c' }}>
        © 2026 Vowé Digital Invitation. Crafted with care.
      </div>
      <style>{`@media(max-width:760px){footer .container{grid-template-columns:1fr!important}}`}</style>
    </footer>
  );
}
