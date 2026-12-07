'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import VoweInvitationView from '@/components/VoweInvitationView';
import { callVoweApi, VoweEvent, VoweInvitation, VoweWish } from '@/lib/vowe-api';

interface PublicInvitationPayload {
  invitation: VoweInvitation;
  events: VoweEvent[];
  gallery: { id: string; url: string; name?: string }[];
  wishes: VoweWish[];
  guest: { guest_name: string; guest_token: string } | null;
}

export default function PublicInvitationPage() {
  const params = useParams();
  const search = useSearchParams();
  const slug = String(params?.slug || '');
  const guestToken = search.get('t') || '';
  const toQuery = search.get('to') || '';

  const [data, setData] = useState<PublicInvitationPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    callVoweApi<PublicInvitationPayload>('publicInvitation', { slug, guestToken }).then((res) => {
      if (!res.ok || !res.data) {
        setError(res.error || 'Undangan tidak ditemukan atau belum dipublikasikan.');
      } else {
        setData(res.data);
      }
      setLoading(false);
    });
  }, [slug, guestToken]);

  if (loading) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef' }}>
        <div style={{ textAlign: 'center' }}>
          <div className="serif" style={{ fontSize: 32 }}>Vowé<span style={{ color: '#b89a68' }}>.</span></div>
          <p style={{ fontSize: 13, color: '#81796e', marginTop: 8 }}>Memuat undangan...</p>
        </div>
      </main>
    );
  }

  if (error || !data) {
    return (
      <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f8f5ef', padding: 24 }}>
        <div className="card" style={{ maxWidth: 440, padding: 34, textAlign: 'center' }}>
          <div className="eyebrow">UNDANGAN TIDAK TERSEDIA</div>
          <h1 className="serif" style={{ fontSize: 30, fontWeight: 400, margin: '12px 0' }}>Maaf, undangan tidak ditemukan</h1>
          <p style={{ fontSize: 13, color: '#81796e', lineHeight: 1.7, marginBottom: 22 }}>{error}</p>
          <Link href="/" className="btn">Kembali ke Beranda</Link>
        </div>
      </main>
    );
  }

  return (
    <VoweInvitationView
      invitation={data.invitation}
      events={data.events}
      gallery={data.gallery}
      wishes={data.wishes}
      guestName={data.guest?.guest_name || toQuery}
      guestToken={data.guest?.guest_token || guestToken}
    />
  );
}
