/**
 * VOWÉ — CUSTOMER DASHBOARD, INVITATION EDITOR, GUESTS & SUBSCRIPTION CONTROLLER
 */

function getUserActivePackage_(userId) {
  var ss = getDatabase_();
  var subs = findRowsByColumn_(ss.getSheetByName(SHEETS.SUBSCRIPTIONS), 'user_id', userId);
  var activeSub = null;
  for (var i = subs.length - 1; i >= 0; i--) {
    if (subs[i].status === 'active') {
      if (!subs[i].end_date || new Date(subs[i].end_date).getTime() >= Date.now()) {
        activeSub = subs[i];
        break;
      }
    }
  }
  var pkgId = activeSub ? activeSub.package_id : 'pkg_free';
  var pkgRow = findRowById_(ss.getSheetByName(SHEETS.PACKAGES), pkgId);
  var pkg = pkgRow ? pkgRow.data : { id: 'pkg_free', package_name: 'FREE', invitation_limit: 1, price: 0, features: '[]' };
  return { subscription: activeSub, package: pkg };
}

function getCustomerDashboard_(user) {
  var ss = getDatabase_();
  var allInv = readAllRows_(ss.getSheetByName(SHEETS.INVITATIONS)).map(function (r) {
    return r.data;
  });
  var myInv = allInv.filter(function (inv) {
    return inv.user_id === user.id;
  });

  var invIds = {};
  myInv.forEach(function (inv) {
    invIds[inv.id] = true;
  });

  var rsvps = readAllRows_(ss.getSheetByName(SHEETS.RSVP))
    .map(function (r) { return r.data; })
    .filter(function (r) { return invIds[r.invitation_id]; });

  var wishes = readAllRows_(ss.getSheetByName(SHEETS.WISHES))
    .map(function (r) { return r.data; })
    .filter(function (w) { return invIds[w.invitation_id]; });

  var guests = readAllRows_(ss.getSheetByName(SHEETS.GUESTS))
    .map(function (r) { return r.data; })
    .filter(function (g) { return invIds[g.invitation_id]; });

  var payments = findRowsByColumn_(ss.getSheetByName(SHEETS.PAYMENTS), 'user_id', user.id);
  var pkgInfo = getUserActivePackage_(user.id);
  var custRow = findRowByColumn_(ss.getSheetByName(SHEETS.CUSTOMERS), 'user_id', user.id);

  return {
    user: user,
    customer: custRow ? custRow.data : null,
    invitations: myInv,
    rsvps: rsvps,
    wishes: wishes,
    guests: guests,
    payments: payments,
    packageInfo: pkgInfo,
  };
}

function assertInvitationOwner_(user, invitationId) {
  var ss = getDatabase_();
  var found = findRowById_(ss.getSheetByName(SHEETS.INVITATIONS), invitationId);
  if (!found) throw new Error('NOT_FOUND: Undangan tidak ditemukan.');
  if (found.data.user_id !== user.id && user.role === 'customer') {
    throw new Error('FORBIDDEN: Anda tidak memiliki akses ke undangan ini.');
  }
  return found;
}

function getInvitationDetail_(user, invitationId) {
  var found = assertInvitationOwner_(user, invitationId);
  var ss = getDatabase_();
  return {
    invitation: found.data,
    events: findRowsByColumn_(ss.getSheetByName(SHEETS.EVENTS), 'invitation_id', invitationId),
    rsvps: findRowsByColumn_(ss.getSheetByName(SHEETS.RSVP), 'invitation_id', invitationId),
    wishes: findRowsByColumn_(ss.getSheetByName(SHEETS.WISHES), 'invitation_id', invitationId),
    guests: findRowsByColumn_(ss.getSheetByName(SHEETS.GUESTS), 'invitation_id', invitationId),
    media: listUserMedia_(user, invitationId),
  };
}

function normalizeSlug_(raw) {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 60);
}

function createInvitation_(user, payload) {
  var ss = getDatabase_();
  var pkgInfo = getUserActivePackage_(user.id);
  var limit = Number(pkgInfo.package.invitation_limit || 1);

  var myInv = findRowsByColumn_(ss.getSheetByName(SHEETS.INVITATIONS), 'user_id', user.id);
  if (user.role === 'customer' && myInv.length >= limit) {
    throw new Error('LIMIT_REACHED: Paket ' + pkgInfo.package.package_name + ' maksimal ' + limit + ' undangan.');
  }

  var title = sanitizeText_(payload.title || 'Undangan Pernikahan', 120);
  var groom = sanitizeText_(payload.groom_name || 'Mempelai Pria', 60);
  var bride = sanitizeText_(payload.bride_name || 'Mempelai Wanita', 60);
  var rawSlug = payload.slug || groom + '-' + bride + '-' + Math.floor(100 + Math.random() * 900);
  var slug = normalizeSlug_(rawSlug);
  if (!slug) slug = 'undangan-' + Date.now();

  if (findRowByColumn_(ss.getSheetByName(SHEETS.INVITATIONS), 'slug', slug)) {
    throw new Error('DUPLICATE_SLUG: URL slug "' + slug + '" sudah digunakan.');
  }

  var themeId = sanitizeText_(payload.theme_id || 'theme_heirloom', 50);
  var themeRow = findRowById_(ss.getSheetByName(SHEETS.THEMES), themeId);
  if (themeRow && String(themeRow.data.is_premium) === 'true' && pkgInfo.package.id === 'pkg_free' && user.role === 'customer') {
    themeId = 'theme_heirloom';
  }

  var now = new Date().toISOString();
  var invId = generateId_('inv');
  var invObj = {
    id: invId,
    user_id: user.id,
    slug: slug,
    title: title,
    groom_name: groom,
    bride_name: bride,
    groom_full_name: sanitizeText_(payload.groom_full_name || groom, 120),
    bride_full_name: sanitizeText_(payload.bride_full_name || bride, 120),
    groom_father: sanitizeText_(payload.groom_father || '', 100),
    groom_mother: sanitizeText_(payload.groom_mother || '', 100),
    bride_father: sanitizeText_(payload.bride_father || '', 100),
    bride_mother: sanitizeText_(payload.bride_mother || '', 100),
    event_date: sanitizeText_(payload.event_date || '', 30),
    event_time: sanitizeText_(payload.event_time || '09:00', 30),
    timezone: sanitizeText_(payload.timezone || 'WIB', 10),
    opening_text: sanitizeText_(payload.opening_text || 'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri pernikahan kami.', 1000),
    closing_text: sanitizeText_(payload.closing_text || 'Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.', 1000),
    cover_image: sanitizeUrl_(payload.cover_image || ''),
    music_url: sanitizeUrl_(payload.music_url || ''),
    theme_id: themeId,
    package_id: pkgInfo.package.id,
    status: 'draft',
    published_at: '',
    created_at: now,
    updated_at: now,
    story_text: sanitizeText_(payload.story_text || '', 2000),
    view_count: 0,
  };

  insertObject_(ss.getSheetByName(SHEETS.INVITATIONS), SHEETS.INVITATIONS, invObj);

  insertObject_(ss.getSheetByName(SHEETS.EVENTS), SHEETS.EVENTS, {
    id: generateId_('evt'),
    invitation_id: invId,
    event_type: 'akad',
    event_name: 'Akad Nikah & Resepsi',
    event_date: invObj.event_date,
    start_time: '09:00',
    end_time: '13:00',
    venue_name: sanitizeText_(payload.venue_name || 'Gedung / Lokasi Acara', 120),
    address: sanitizeText_(payload.address || '', 300),
    maps_url: sanitizeUrl_(payload.maps_url || ''),
  });

  logActivity_(user.id, 'CREATE_INVITATION', 'Undangan dibuat: ' + slug);
  return invObj;
}

function updateInvitation_(user, payload) {
  var invId = sanitizeText_(payload.id, 64);
  var found = assertInvitationOwner_(user, invId);
  var ss = getDatabase_();
  var invSheet = ss.getSheetByName(SHEETS.INVITATIONS);

  var newSlug = payload.slug !== undefined ? normalizeSlug_(payload.slug) : found.data.slug;
  if (!newSlug) throw new Error('VALIDATION_ERROR: Slug URL tidak boleh kosong.');
  if (newSlug !== found.data.slug) {
    var conflict = findRowByColumn_(invSheet, 'slug', newSlug);
    if (conflict && conflict.data.id !== invId) {
      throw new Error('DUPLICATE_SLUG: Slug "' + newSlug + '" sudah digunakan.');
    }
  }

  var pkgInfo = getUserActivePackage_(user.id);
  var themeId = payload.theme_id !== undefined ? sanitizeText_(payload.theme_id, 50) : found.data.theme_id;
  var themeRow = findRowById_(ss.getSheetByName(SHEETS.THEMES), themeId);
  if (themeRow && String(themeRow.data.is_premium) === 'true' && pkgInfo.package.id === 'pkg_free' && user.role === 'customer') {
    throw new Error('PREMIUM_REQUIRED: Tema ini khusus paket PREMIUM.');
  }

  var nextStatus = payload.status !== undefined ? sanitizeText_(payload.status, 20) : found.data.status;
  var now = new Date().toISOString();
  var publishedAt = found.data.published_at;
  if (nextStatus === 'published' && !publishedAt) {
    publishedAt = now;
  }

  var patch = {
    slug: newSlug,
    title: payload.title !== undefined ? sanitizeText_(payload.title, 120) : found.data.title,
    groom_name: payload.groom_name !== undefined ? sanitizeText_(payload.groom_name, 60) : found.data.groom_name,
    bride_name: payload.bride_name !== undefined ? sanitizeText_(payload.bride_name, 60) : found.data.bride_name,
    groom_full_name: payload.groom_full_name !== undefined ? sanitizeText_(payload.groom_full_name, 120) : found.data.groom_full_name,
    bride_full_name: payload.bride_full_name !== undefined ? sanitizeText_(payload.bride_full_name, 120) : found.data.bride_full_name,
    groom_father: payload.groom_father !== undefined ? sanitizeText_(payload.groom_father, 100) : found.data.groom_father,
    groom_mother: payload.groom_mother !== undefined ? sanitizeText_(payload.groom_mother, 100) : found.data.groom_mother,
    bride_father: payload.bride_father !== undefined ? sanitizeText_(payload.bride_father, 100) : found.data.bride_father,
    bride_mother: payload.bride_mother !== undefined ? sanitizeText_(payload.bride_mother, 100) : found.data.bride_mother,
    event_date: payload.event_date !== undefined ? sanitizeText_(payload.event_date, 30) : found.data.event_date,
    event_time: payload.event_time !== undefined ? sanitizeText_(payload.event_time, 30) : found.data.event_time,
    timezone: payload.timezone !== undefined ? sanitizeText_(payload.timezone, 10) : found.data.timezone,
    opening_text: payload.opening_text !== undefined ? sanitizeText_(payload.opening_text, 1000) : found.data.opening_text,
    closing_text: payload.closing_text !== undefined ? sanitizeText_(payload.closing_text, 1000) : found.data.closing_text,
    cover_image: payload.cover_image !== undefined ? sanitizeUrl_(payload.cover_image) : found.data.cover_image,
    music_url: payload.music_url !== undefined ? sanitizeUrl_(payload.music_url) : found.data.music_url,
    theme_id: themeId,
    status: nextStatus,
    published_at: publishedAt,
    updated_at: now,
    story_text: payload.story_text !== undefined ? sanitizeText_(payload.story_text, 2000) : found.data.story_text,
  };

  var updated = updateRowById_(invSheet, SHEETS.INVITATIONS, invId, patch);

  if (Array.isArray(payload.events)) {
    var evtSheet = ss.getSheetByName(SHEETS.EVENTS);
    deleteRowsByColumn_(evtSheet, 'invitation_id', invId);
    payload.events.slice(0, 10).forEach(function (ev) {
      insertObject_(evtSheet, SHEETS.EVENTS, {
        id: ev.id || generateId_('evt'),
        invitation_id: invId,
        event_type: sanitizeText_(ev.event_type || 'resepsi', 30),
        event_name: sanitizeText_(ev.event_name || 'Acara', 100),
        event_date: sanitizeText_(ev.event_date || '', 30),
        start_time: sanitizeText_(ev.start_time || '', 20),
        end_time: sanitizeText_(ev.end_time || '', 20),
        venue_name: sanitizeText_(ev.venue_name || '', 120),
        address: sanitizeText_(ev.address || '', 300),
        maps_url: sanitizeUrl_(ev.maps_url || ''),
      });
    });
  }

  logActivity_(user.id, 'UPDATE_INVITATION', 'Undangan diperbarui: ' + newSlug);
  return updated;
}

function duplicateInvitation_(user, invitationId) {
  var found = assertInvitationOwner_(user, invitationId);
  var src = found.data;
  var ss = getDatabase_();
  var evts = findRowsByColumn_(ss.getSheetByName(SHEETS.EVENTS), 'invitation_id', invitationId);
  var copyPayload = {
    title: src.title + ' (Salinan)',
    slug: src.slug + '-copy-' + Math.floor(100 + Math.random() * 900),
    groom_name: src.groom_name,
    bride_name: src.bride_name,
    groom_full_name: src.groom_full_name,
    bride_full_name: src.bride_full_name,
    groom_father: src.groom_father,
    groom_mother: src.groom_mother,
    bride_father: src.bride_father,
    bride_mother: src.bride_mother,
    event_date: src.event_date,
    event_time: src.event_time,
    timezone: src.timezone,
    opening_text: src.opening_text,
    closing_text: src.closing_text,
    cover_image: src.cover_image,
    music_url: src.music_url,
    theme_id: src.theme_id,
    story_text: src.story_text,
    venue_name: evts[0] ? evts[0].venue_name : '',
    address: evts[0] ? evts[0].address : '',
    maps_url: evts[0] ? evts[0].maps_url : '',
  };
  return createInvitation_(user, copyPayload);
}

function deleteInvitation_(user, invitationId) {
  var found = assertInvitationOwner_(user, invitationId);
  var ss = getDatabase_();
  deleteRowById_(ss.getSheetByName(SHEETS.INVITATIONS), invitationId);
  deleteRowsByColumn_(ss.getSheetByName(SHEETS.EVENTS), 'invitation_id', invitationId);
  deleteRowsByColumn_(ss.getSheetByName(SHEETS.RSVP), 'invitation_id', invitationId);
  deleteRowsByColumn_(ss.getSheetByName(SHEETS.WISHES), 'invitation_id', invitationId);
  deleteRowsByColumn_(ss.getSheetByName(SHEETS.GUESTS), 'invitation_id', invitationId);
  logActivity_(user.id, 'DELETE_INVITATION', 'Undangan dihapus: ' + found.data.slug);
  return { deleted: true, id: invitationId };
}

function addGuest_(user, payload) {
  var invitationId = sanitizeText_(payload.invitation_id, 64);
  assertInvitationOwner_(user, invitationId);
  var guestName = sanitizeText_(payload.guest_name, 100);
  if (!guestName) throw new Error('VALIDATION_ERROR: Nama tamu wajib diisi.');

  var ss = getDatabase_();
  var guestObj = {
    id: generateId_('gst'),
    invitation_id: invitationId,
    guest_name: guestName,
    phone: sanitizeText_(payload.phone || '', 30),
    guest_token: Utilities.getUuid().replace(/-/g, '').slice(0, 10),
    invitation_status: 'pending',
    attendance_status: 'unknown',
    created_at: new Date().toISOString(),
  };
  insertObject_(ss.getSheetByName(SHEETS.GUESTS), SHEETS.GUESTS, guestObj);
  return guestObj;
}

function deleteGuest_(user, payload) {
  var guestId = sanitizeText_(payload.id, 64);
  var ss = getDatabase_();
  var found = findRowById_(ss.getSheetByName(SHEETS.GUESTS), guestId);
  if (!found) throw new Error('NOT_FOUND: Tamu tidak ditemukan.');
  assertInvitationOwner_(user, found.data.invitation_id);
  deleteRowById_(ss.getSheetByName(SHEETS.GUESTS), guestId);
  return { deleted: true, id: guestId };
}

function requestPackageUpgrade_(user, payload) {
  var pkgId = sanitizeText_(payload.package_id || 'pkg_premium', 64);
  var ss = getDatabase_();
  var pkgRow = findRowById_(ss.getSheetByName(SHEETS.PACKAGES), pkgId);
  if (!pkgRow) throw new Error('NOT_FOUND: Paket tidak ditemukan.');

  var paymentObj = {
    id: generateId_('pay'),
    user_id: user.id,
    package_id: pkgId,
    amount: Number(pkgRow.data.price || 0),
    payment_method: sanitizeText_(payload.payment_method || 'manual_transfer', 40),
    payment_status: 'pending',
    transaction_reference: 'VOWE-' + Date.now(),
    created_at: new Date().toISOString(),
  };
  insertObject_(ss.getSheetByName(SHEETS.PAYMENTS), SHEETS.PAYMENTS, paymentObj);
  logActivity_(user.id, 'REQUEST_UPGRADE', 'Permintaan upgrade paket ' + pkgRow.data.package_name + ' (pending)');
  return paymentObj;
}
