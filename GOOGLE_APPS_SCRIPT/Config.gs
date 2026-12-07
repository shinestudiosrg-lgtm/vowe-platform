/**
 * VOWÉ DIGITAL INVITATION — KONFIGURASI BACKEND GOOGLE APPS SCRIPT
 * Simpan rahasia di Project Settings -> Script Properties:
 * - SPREADSHEET_ID (otomatis terisi saat setupDatabase() dijalankan jika kosong)
 * - DRIVE_ROOT_ID (otomatis terisi saat setupDriveFolders() dijalankan jika kosong)
 * - API_SECRET (opsional, kunci rahasia tambahan untuk proxy server Next.js)
 * - APP_URL (contoh: https://vowe.vercel.app)
 */

var VOWE_CONFIG = {
  DB_NAME: 'VOWE_DATABASE',
  DRIVE_ROOT_NAME: 'VOWE_STORAGE',
  SESSION_TTL_HOURS: 168, // 7 hari
  RESET_TOKEN_TTL_MINUTES: 30,
  RATE_LIMIT_MAX_PER_MIN: 60,
  PUBLIC_SUBMIT_LIMIT_PER_MIN: 10,
  MAX_IMAGE_BYTES: 5 * 1024 * 1024, // 5 MB
  MAX_AUDIO_BYTES: 10 * 1024 * 1024, // 10 MB
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/mp3', 'audio/mp4', 'audio/ogg', 'audio/wav'],
};

var SHEETS = {
  USERS: 'USERS',
  CUSTOMERS: 'CUSTOMERS',
  INVITATIONS: 'INVITATIONS',
  EVENTS: 'EVENTS',
  RSVP: 'RSVP',
  WISHES: 'WISHES',
  GUESTS: 'GUESTS',
  THEMES: 'THEMES',
  PACKAGES: 'PACKAGES',
  SUBSCRIPTIONS: 'SUBSCRIPTIONS',
  PAYMENTS: 'PAYMENTS',
  MEDIA: 'MEDIA',
  SETTINGS: 'SETTINGS',
  ACTIVITY_LOGS: 'ACTIVITY_LOGS',
};

var SHEET_HEADERS = {
  USERS: ['id', 'name', 'email', 'password_hash', 'role', 'status', 'created_at', 'updated_at'],
  CUSTOMERS: ['id', 'user_id', 'full_name', 'phone', 'email', 'created_at'],
  INVITATIONS: [
    'id',
    'user_id',
    'slug',
    'title',
    'groom_name',
    'bride_name',
    'groom_full_name',
    'bride_full_name',
    'groom_father',
    'groom_mother',
    'bride_father',
    'bride_mother',
    'event_date',
    'event_time',
    'timezone',
    'opening_text',
    'closing_text',
    'cover_image',
    'music_url',
    'theme_id',
    'package_id',
    'status',
    'published_at',
    'created_at',
    'updated_at',
    'story_text',
    'view_count',
  ],
  EVENTS: ['id', 'invitation_id', 'event_type', 'event_name', 'event_date', 'start_time', 'end_time', 'venue_name', 'address', 'maps_url'],
  RSVP: ['id', 'invitation_id', 'guest_name', 'phone', 'attendance_status', 'guest_count', 'message', 'created_at'],
  WISHES: ['id', 'invitation_id', 'guest_name', 'message', 'created_at', 'status'],
  GUESTS: ['id', 'invitation_id', 'guest_name', 'phone', 'guest_token', 'invitation_status', 'attendance_status', 'created_at'],
  THEMES: ['id', 'theme_name', 'description', 'preview_image', 'category', 'status', 'is_premium', 'created_at'],
  PACKAGES: ['id', 'package_name', 'price', 'duration_days', 'features', 'invitation_limit', 'is_active', 'created_at'],
  SUBSCRIPTIONS: ['id', 'user_id', 'package_id', 'start_date', 'end_date', 'status', 'created_at'],
  PAYMENTS: ['id', 'user_id', 'package_id', 'amount', 'payment_method', 'payment_status', 'transaction_reference', 'created_at'],
  MEDIA: ['id', 'user_id', 'invitation_id', 'file_name', 'file_type', 'drive_file_id', 'drive_url', 'created_at'],
  SETTINGS: ['setting_key', 'setting_value', 'updated_at'],
  ACTIVITY_LOGS: ['id', 'user_id', 'activity', 'description', 'created_at'],
};

function getProp_(key, fallback) {
  var val = PropertiesService.getScriptProperties().getProperty(key);
  return val !== null && val !== '' ? val : (fallback || '');
}

function setProp_(key, val) {
  PropertiesService.getScriptProperties().setProperty(key, String(val));
}
