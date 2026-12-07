import Link from 'next/link';

export function PublicHeader() {
  return (
    <header className="container" style={{ height: 82, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
      <Link href="/" className="serif" style={{ fontSize: 30, letterSpacing: '.04em' }}>
        Vowé<span style={{ color: '#b89a68' }}>.</span>
      </Link>
      <nav style={{ display: 'flex', gap: 24, fontSize: 13, color: '#655e54' }} className="vowe-desktop-nav">
        <Link href="/themes">Koleksi Tema</Link>
        <Link href="/pricing">Harga &amp; Paket</Link>
        <Link href="/about">Tentang Vowé</Link>
        <Link href="/faq">FAQ</Link>
        <Link href="/contact">Kontak</Link>
      </nav>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <Link href="/login" style={{ fontSize: 13, padding: '8px 12px' }}>
          Masuk
        </Link>
        <Link href="/register" className="btn">
          Buat Undangan
        </Link>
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
          <div className="serif" style={{ fontSize: 28 }}>
            Vowé<span style={{ color: '#b89a68' }}>.</span>
          </div>
          <p style={{ fontSize: 12, color: '#b9ad9c', marginTop: 10, maxWidth: 320, lineHeight: 1.8 }}>
            Platform undangan pernikahan digital yang dirancang dengan estetika editorial, sederhana, dan berkesan.
          </p>
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>PLATFORM</div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13, color: '#d7cec1' }}>
            <Link href="/">Beranda</Link>
            <Link href="/themes">Daftar Tema</Link>
            <Link href="/pricing">Harga &amp; Paket</Link>
            <Link href="/about">Tentang Vowé</Link>
          </div>
        </div>
        <div>
          <div className="eyebrow" style={{ marginBottom: 14 }}>BANTUAN</div>
          <div style={{ display: 'grid', gap: 8, fontSize: 13, color: '#d7cec1' }}>
            <Link href="/faq">Pertanyaan Umum (FAQ)</Link>
            <Link href="/contact">Hubungi Kami</Link>
            <Link href="/login">Masuk Akun</Link>
            <Link href="/register">Daftar Gratis</Link>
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
