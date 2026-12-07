import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';

export default function AboutPage() {
  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ maxWidth: 820, paddingTop: 48 }}>
        <div className="eyebrow">TENTANG VOWÉ</div>
        <h1 className="serif" style={{ fontSize: 'clamp(36px,5vw,52px)', fontWeight: 400, margin: '12px 0 20px' }}>
          Merayakan setiap kisah dengan kesederhanaan yang bermakna.
        </h1>
        <p style={{ fontSize: 15, color: '#655e54', lineHeight: 1.95, marginBottom: 22 }}>
          Vowé lahir dari keyakinan bahwa undangan pernikahan digital tidak harus terasa ramai atau rumit. Kami menggabungkan tipografi editorial yang tenang, komposisi ruang putih yang lega, dan pengalaman baca yang nyaman di layar ponsel.
        </p>
        <p style={{ fontSize: 15, color: '#655e54', lineHeight: 1.95, marginBottom: 30 }}>
          Seluruh undangan di Vowé dilengkapi pengelola daftar tamu, konfirmasi kehadiran (RSVP), buku ucapan, galeri foto, dan musik latar yang dapat diatur langsung dari dashboard pelanggan.
        </p>
        <Link href="/register" className="btn">
          Mulai Buat Undangan
        </Link>
      </section>
      <PublicFooter />
    </main>
  );
}
