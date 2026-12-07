import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';

export default function ContactPage() {
  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ maxWidth: 760, paddingTop: 48 }}>
        <div className="eyebrow">HUBUNGI KAMI</div>
        <h1 className="serif" style={{ fontSize: 'clamp(34px,5vw,48px)', fontWeight: 400, margin: '12px 0 18px' }}>
          Kami siap membantu persiapan hari bahagiamu.
        </h1>
        <p style={{ fontSize: 14, color: '#655e54', lineHeight: 1.85, marginBottom: 28 }}>
          Jika Anda membutuhkan bantuan terkait tema, aktivasi paket Premium, atau pengaturan undangan, silakan hubungi tim Vowé melalui kanal berikut:
        </p>
        <div className="card" style={{ padding: 28, display: 'grid', gap: 16 }}>
          <div>
            <div className="eyebrow">EMAIL</div>
            <p style={{ fontSize: 15, marginTop: 6 }}>hello@vowe.id</p>
          </div>
          <div>
            <div className="eyebrow">JAM LAYANAN</div>
            <p style={{ fontSize: 15, marginTop: 6 }}>Senin – Sabtu, 09.00 – 18.00 WIB</p>
          </div>
          <div style={{ marginTop: 8 }}>
            <Link href="/register" className="btn">
              Mulai Buat Undangan
            </Link>
          </div>
        </div>
      </section>
      <PublicFooter />
    </main>
  );
}
