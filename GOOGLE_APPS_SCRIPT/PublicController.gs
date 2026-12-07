/**
 * VOWÉ — PUBLIC WEBSITE & PUBLIC INVITATION CONTROLLER
 */

function getPublicCatalog_() {
  var ss = getDatabase_();
  var themes = readAllRows_(ss.getSheetByName(SHEETS.THEMES))
    .map(function (r) { return r.data; })
    .filter(function (t) { return String(t.status) === 'active'; });

  var packages = readAllRows_(ss.getSheetByName(SHEETS.PACKAGES))
    .map(function (r) { return r.data; })
    .filter(function (p) { return String(p.is_active) === 'true' || p.is_active === true; });

  var settingsRows = readAllRows_(ss.getSheetByName(SHEETS.SETTINGS));
  var settings = {};
  settingsRows.forEach(function (r) {
    settings[r.data.setting_key] = r.data.setting_value;
  });

  return { themes: themes, packages: packages, settings: settings };
}

function getPublicInvitationBySlug_(slug, guestToken) {
  var cleanSlug = normalizeSlug_(slug);
  if (!cleanSlug) throw new Error('NOT_FOUND: Undangan tidak ditemukan.');

  var ss = getDatabase_();
  var invSheet = ss.getSheetByName(SHEETS.INVITATIONS);
  var found = findRowByColumn_(invSheet, 'slug', cleanSlug);
  if (!found || found.data.status !== 'published') {
    throw new Error('NOT_FOUND: Undangan tidak ditemukan atau belum dipublikasikan.');
  }

  var inv = found.data;
  // Increment view count
  var nextViews = Number(inv.view_count || 0) + 1;
  updateRowById_(invSheet, SHEETS.INVITATIONS, inv.id, { view_count: nextViews });

  var themeRow = findRowById_(ss.getSheetByName(SHEETS.THEMES), inv.theme_id);
  var events = findRowsByColumn_(ss.getSheetByName(SHEETS.EVENTS), 'invitation_id', inv.id);
  var wishes = findRowsByColumn_(ss.getSheetByName(SHEETS.WISHES), 'invitation_id', inv.id)
    .filter(function (w) { return w.status === 'visible' || w.status === 'approved'; })
    .reverse();

  var gallery = findRowsByColumn_(ss.getSheetByName(SHEETS.MEDIA), 'invitation_id', inv.id)
    .filter(function (m) { return String(m.file_type || '').indexOf('GALLERY:') === 0; })
    .map(function (m) {
      return { id: m.id, url: m.drive_url, name: m.file_name };
    });

  var matchedGuest = null;
  if (guestToken) {
    var guests = findRowsByColumn_(ss.getSheetByName(SHEETS.GUESTS), 'invitation_id', inv.id);
    for (var i = 0; i < guests.length; i++) {
      if (guests[i].guest_token === guestToken) {
        matchedGuest = { guest_name: guests[i].guest_name, guest_token: guests[i].guest_token };
        break;
      }
    }
  }

  // Jangan pernah ekspos user_id atau data pribadi pemilik ke publik
  return {
    invitation: {
      id: inv.id,
      slug: inv.slug,
      title: inv.title,
      groom_name: inv.groom_name,
      bride_name: inv.bride_name,
      groom_full_name: inv.groom_full_name,
      bride_full_name: inv.bride_full_name,
      groom_father: inv.groom_father,
      groom_mother: inv.groom_mother,
      bride_father: inv.bride_father,
      bride_mother: inv.bride_mother,
      event_date: inv.event_date,
      event_time: inv.event_time,
      timezone: inv.timezone,
      opening_text: inv.opening_text,
      closing_text: inv.closing_text,
      cover_image: inv.cover_image,
      music_url: inv.music_url,
      theme_id: inv.theme_id,
      story_text: inv.story_text,
      view_count: nextViews,
    },
    theme: themeRow ? themeRow.data : null,
    events: events,
    gallery: gallery,
    wishes: wishes,
    guest: matchedGuest,
  };
}

function submitPublicRsvp_(payload) {
  var slug = normalizeSlug_(payload.slug);
  var guestName = sanitizeText_(payload.guest_name, 100);
  var phone = sanitizeText_(payload.phone || '', 30);
  var attendance = sanitizeText_(payload.attendance_status || 'hadir', 20);
  var guestCount = Math.max(1, Math.min(20, Number(payload.guest_count || 1)));
  var message = sanitizeText_(payload.message || '', 500);
  var guestToken = sanitizeText_(payload.guest_token || '', 40);

  if (!slug || !guestName || guestName.length < 2) {
    throw new Error('VALIDATION_ERROR: Nama tamu wajib diisi minimal 2 karakter.');
  }
  if (['hadir', 'tidak_hadir', 'ragu'].indexOf(attendance) === -1) {
    attendance = 'hadir';
  }
  if (!checkRateLimit_('rsvp_' + slug + '_' + guestName.toLowerCase(), VOWE_CONFIG.PUBLIC_SUBMIT_LIMIT_PER_MIN)) {
    throw new Error('RATE_LIMIT: Terlalu banyak pengiriman dalam waktu singkat. Coba lagi sebentar.');
  }

  var ss = getDatabase_();
  var invRow = findRowByColumn_(ss.getSheetByName(SHEETS.INVITATIONS), 'slug', slug);
  if (!invRow || invRow.data.status !== 'published') {
    throw new Error('NOT_FOUND: Undangan tidak ditemukan.');
  }

  var now = new Date().toISOString();
  var rsvpObj = {
    id: generateId_('rsvp'),
    invitation_id: invRow.data.id,
    guest_name: guestName,
    phone: phone,
    attendance_status: attendance,
    guest_count: guestCount,
    message: message,
    created_at: now,
  };
  insertObject_(ss.getSheetByName(SHEETS.RSVP), SHEETS.RSVP, rsvpObj);

  if (message) {
    insertObject_(ss.getSheetByName(SHEETS.WISHES), SHEETS.WISHES, {
      id: generateId_('wsh'),
      invitation_id: invRow.data.id,
      guest_name: guestName,
      message: message,
      created_at: now,
      status: 'visible',
    });
  }

  if (guestToken) {
    var guestSheet = ss.getSheetByName(SHEETS.GUESTS);
    var gRow = findRowByColumn_(guestSheet, 'guest_token', guestToken);
    if (gRow && gRow.data.invitation_id === invRow.data.id) {
      updateRowById_(guestSheet, SHEETS.GUESTS, gRow.data.id, { attendance_status: attendance });
    }
  }

  return rsvpObj;
}

function submitPublicWish_(payload) {
  var slug = normalizeSlug_(payload.slug);
  var guestName = sanitizeText_(payload.guest_name, 100);
  var message = sanitizeText_(payload.message, 600);

  if (!slug || !guestName || !message) {
    throw new Error('VALIDATION_ERROR: Nama dan ucapan wajib diisi.');
  }
  if (!checkRateLimit_('wish_' + slug + '_' + guestName.toLowerCase(), VOWE_CONFIG.PUBLIC_SUBMIT_LIMIT_PER_MIN)) {
    throw new Error('RATE_LIMIT: Terlalu banyak ucapan dikirim bersamaan.');
  }

  var ss = getDatabase_();
  var invRow = findRowByColumn_(ss.getSheetByName(SHEETS.INVITATIONS), 'slug', slug);
  if (!invRow || invRow.data.status !== 'published') {
    throw new Error('NOT_FOUND: Undangan tidak ditemukan.');
  }

  var wishObj = {
    id: generateId_('wsh'),
    invitation_id: invRow.data.id,
    guest_name: guestName,
    message: message,
    created_at: new Date().toISOString(),
    status: 'visible',
  };
  insertObject_(ss.getSheetByName(SHEETS.WISHES), SHEETS.WISHES, wishObj);
  return wishObj;
}
