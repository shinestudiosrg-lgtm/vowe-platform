export interface VoweUser {
  id: string;
  name: string;
  email: string;
  role: 'super_admin' | 'admin' | 'customer';
  status: string;
  created_at: string;
  updated_at: string;
}

export interface VoweInvitation {
  id: string;
  user_id?: string;
  slug: string;
  title: string;
  groom_name: string;
  bride_name: string;
  groom_full_name: string;
  bride_full_name: string;
  groom_father: string;
  groom_mother: string;
  bride_father: string;
  bride_mother: string;
  event_date: string;
  event_time: string;
  timezone: string;
  opening_text: string;
  closing_text: string;
  cover_image: string;
  music_url: string;
  theme_id: string;
  package_id?: string;
  status: 'draft' | 'published' | 'disabled';
  published_at?: string;
  created_at?: string;
  updated_at?: string;
  story_text?: string;
  view_count?: number;
}

export interface VoweEvent {
  id: string;
  invitation_id: string;
  event_type: string;
  event_name: string;
  event_date: string;
  start_time: string;
  end_time: string;
  venue_name: string;
  address: string;
  maps_url: string;
}

export interface VoweRsvp {
  id: string;
  invitation_id: string;
  guest_name: string;
  phone: string;
  attendance_status: 'hadir' | 'tidak_hadir' | 'ragu';
  guest_count: number;
  message: string;
  created_at: string;
}

export interface VoweWish {
  id: string;
  invitation_id: string;
  guest_name: string;
  message: string;
  created_at: string;
  status: string;
}

export interface VoweGuest {
  id: string;
  invitation_id: string;
  guest_name: string;
  phone: string;
  guest_token: string;
  invitation_status: string;
  attendance_status: string;
  created_at: string;
}

export interface VoweTheme {
  id: string;
  theme_name: string;
  description: string;
  preview_image: string;
  category: string;
  status: string;
  is_premium: boolean | string;
  created_at: string;
}

export interface VowePackage {
  id: string;
  package_name: string;
  price: number;
  duration_days: number;
  features: string;
  invitation_limit: number;
  is_active: boolean | string;
  created_at: string;
}

export interface VowePayment {
  id: string;
  user_id: string;
  package_id: string;
  amount: number;
  payment_method: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'cancelled' | 'expired';
  transaction_reference: string;
  created_at: string;
}

export interface VoweMedia {
  id: string;
  user_id: string;
  invitation_id: string;
  file_name: string;
  file_type: string;
  drive_file_id: string;
  drive_url: string;
  created_at: string;
}

export interface VoweApiResponse<T> {
  ok: boolean;
  data?: T;
  error?: string;
}

export async function callVoweApi<T = unknown>(
  action: string,
  payload: Record<string, unknown> = {},
): Promise<VoweApiResponse<T>> {
  try {
    const res = await fetch('/api/vowe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, payload }),
      cache: 'no-store',
    });
    const json = (await res.json()) as VoweApiResponse<T>;
    return json;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Koneksi ke server gagal. Periksa jaringan Anda.',
    };
  }
}
