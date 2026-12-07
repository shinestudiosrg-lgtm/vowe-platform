'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import VoweInvitationView from '@/components/VoweInvitationView';
import { getVoweThemePreset } from '@/lib/vowe-themes';
import { VoweEvent, VoweInvitation, VoweWish } from '@/lib/vowe-api';

export default function ThemeDemoPage() {
  const params = useParams();
  const themeId = String(params?.id || 'indonesian-01');
  const preset = getVoweThemePreset(themeId);

  const demoInvitation: VoweInvitation = {
    id: `demo_${preset.id}`,
    slug: `demo-${preset.id}`,
    title: 'THE WEDDING OF',
    groom_name: 'Andy',
    bride_name: 'Zhea',
    groom_full_name: 'Andy Hermawan',
    bride_full_name: 'Fauziah Ratnasari',
    groom_father: 'Bapak Hendra Wijaya',
    groom_mother: 'Ibu Siti Aminah',
    bride_father: 'Bapak Ahmad Suryana',
    bride_mother: 'Ibu Ratna Dewi',
    event_date: '2027-06-20',
    event_time: '09:00',
    timezone: 'WIB',
    opening_text:
      'Tanpa mengurangi rasa hormat, perkenankan kami mengundang Bapak/Ibu/Saudara/i serta kerabat sekalian untuk menghadiri acara pernikahan kami.',
    closing_text:
      'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.',
    cover_image: preset.isFaceless
      ? ''
      : 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=900&q=80',
    music_url: '',
    theme_id: preset.id,
    status: 'published',
    story_text:
      '2023 — Pertama Bertemu\nPertemuan sederhana di sebuah acara kampus yang tidak pernah kami sangka menjadi awal dari segalanya.\n\n2025 — Lamaran\nDengan restu kedua keluarga besar, kami melangkah bersama menuju ikatan yang lebih serius.\n\n2027 — Menuju Pelaminan\nHari yang kami nantikan untuk mengucap janji suci di hadapan keluarga dan sahabat.',
  };

  const demoEvents: VoweEvent[] = [
    {
      id: 'demo_akad',
      invitation_id: demoInvitation.id,
      event_type: 'Akad Nikah',
      event_name: 'Akad Nikah',
      event_date: '2027-06-20',
      start_time: '08:00',
      end_time: '10:00',
      venue_name: 'Masjid Agung Al-Azhar',
      address: 'Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan',
      maps_url: 'https://maps.google.com/?q=Masjid+Agung+Al+Azhar+Jakarta',
    },
    {
      id: 'demo_resepsi',
      invitation_id: demoInvitation.id,
      event_type: 'Resepsi Nikah',
      event_name: 'Resepsi Pernikahan',
      event_date: '2027-06-20',
      start_time: '11:00',
      end_time: '14:00',
      venue_name: 'Plataran Dharmawangsa',
      address: 'Jl. Dharmawangsa Raya No.6, Jakarta Selatan',
      maps_url: 'https://maps.google.com/?q=Plataran+Dharmawangsa+Jakarta',
    },
  ];

  const demoGallery = preset.isFaceless
    ? []
    : [
        { id: 'g1', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=600&q=80', name: 'Prewedding 1' },
        { id: 'g2', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=600&q=80', name: 'Prewedding 2' },
        { id: 'g3', url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=600&q=80', name: 'Prewedding 3' },
        { id: 'g4', url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=600&q=80', name: 'Prewedding 4' },
      ];

  const demoWishes: VoweWish[] = [
    {
      id: 'w1',
      invitation_id: demoInvitation.id,
      guest_name: 'Jessica & Pasangan',
      message: 'Selamat menempuh hidup baru Andy & Zhea! Semoga menjadi keluarga sakinah, mawaddah, warahmah.',
      created_at: '2027-06-01T10:00:00Z',
      status: 'visible',
    },
    {
      id: 'w2',
      invitation_id: demoInvitation.id,
      guest_name: 'Raka Pratama',
      message: 'Lancar sampai hari H ya bro! Doa terbaik untuk kalian berdua.',
      created_at: '2027-06-02T12:00:00Z',
      status: 'visible',
    },
  ];

  return (
    <main>
      {/* DEMO TOOLBAR */}
      <div style={{ position: 'sticky', top: 0, zIndex: 60, background: '#302b25', color: '#fff', padding: '10px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <div style={{ fontSize: 12 }}>
          <strong>DEMO TEMA:</strong> {preset.name} <span style={{ opacity: 0.7 }}>({preset.category})</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Link href="/themes" style={{ padding: '6px 12px', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 4, fontSize: 11, color: '#fff' }}>
            ← Katalog Tema
          </Link>
          <Link href={`/register?theme=${preset.id}`} style={{ padding: '6px 14px', background: '#b89a68', borderRadius: 4, fontSize: 11, fontWeight: 700, color: '#fff' }}>
            Gunakan Tema Ini
          </Link>
        </div>
      </div>

      <VoweInvitationView
        invitation={demoInvitation}
        events={demoEvents}
        gallery={demoGallery}
        wishes={demoWishes}
        guestName="Tamu Undangan"
      />
    </main>
  );
}
