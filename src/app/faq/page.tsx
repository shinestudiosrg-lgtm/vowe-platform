import Link from 'next/link';
import { PublicHeader, PublicFooter } from '@/components/PublicChrome';

const FAQS = [
  { q: 'Apakah saya bisa membuat undangan secara gratis?', a: 'Ya. Paket FREE tersedia tanpa kartu kredit dan langsung aktif saat Anda mendaftar.' },
  { q: 'Apakah undangan bisa diedit setelah dipublikasikan?', a: 'Bisa. Anda dapat mengubah nama, jadwal, lokasi, foto, musik, dan tema kapan saja melalui Editor Undangan.' },
  { q: 'Bagaimana cara membagikan undangan ke tamu tertentu?', a: 'Tambahkan nama tamu di menu Daftar Tamu pada Editor, lalu salin tautan personal yang sudah menyertakan nama tamu.' },
  { q: 'Di mana foto, musik, dan data RSVP disimpan?', a: 'Seluruh data tersimpan rapi di Google Sheets (VOWE_DATABASE) dan file foto/musik tersimpan di Google Drive (VOWE_STORAGE).' },
  { q: 'Bagaimana cara upgrade ke paket PREMIUM?', a: 'Masuk ke Dashboard Pelanggan, pilih menu Paket Saya, lalu ajukan upgrade ke PREMIUM. Admin akan memverifikasi dan mengaktifkan paket Anda.' },
];

export default function FaqPage() {
  return (
    <main>
      <PublicHeader />
      <section className="section container" style={{ maxWidth: 820, paddingTop: 48 }}>
        <div className="eyebrow">PERTANYAAN UMUM</div>
        <h1 className="serif" style={{ fontSize: 'clamp(34px,5vw,48px)', fontWeight: 400, margin: '12px 0 30px' }}>
          Frequently Asked Questions
        </h1>
        <div style={{ display: 'grid', gap: 16 }}>
          {FAQS.map((item) => (
            <div key={item.q} className="card" style={{ padding: 24 }}>
              <h2 className="serif" style={{ fontSize: 20, fontWeight: 500, margin: '0 0 8px' }}>{item.q}</h2>
              <p style={{ fontSize: 13.5, color: '#655e54', lineHeight: 1.8, margin: 0 }}>{item.a}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 32 }}>
          <Link href="/contact" className="btn btn-outline">
            Masih ada pertanyaan? Hubungi Kami
          </Link>
        </div>
      </section>
      <PublicFooter />
    </main>
  );
}
