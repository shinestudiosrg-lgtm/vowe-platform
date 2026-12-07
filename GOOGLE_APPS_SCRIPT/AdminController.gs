/**
 * VOWÉ — ADMIN DASHBOARD CONTROLLER (RBAC VERIFIED)
 */

function getAdminOverview_(adminUser) {
  var ss = getDatabase_();
  var users = readAllRows_(ss.getSheetByName(SHEETS.USERS)).map(function (r) {
    return stripSensitiveUser_(r.data);
  });
  var invitations = readAllRows_(ss.getSheetByName(SHEETS.INVITATIONS)).map(function (r) { return r.data; });
  var rsvps = readAllRows_(ss.getSheetByName(SHEETS.RSVP)).map(function (r) { return r.data; });
  var wishes = readAllRows_(ss.getSheetByName(SHEETS.WISHES)).map(function (r) { return r.data; });
  var themes = readAllRows_(ss.getSheetByName(SHEETS.THEMES)).map(function (r) { return r.data; });
  var packages = readAllRows_(ss.getSheetByName(SHEETS.PACKAGES)).map(function (r) { return r.data; });
  var subscriptions = readAllRows_(ss.getSheetByName(SHEETS.SUBSCRIPTIONS)).map(function (r) { return r.data; });
  var payments = readAllRows_(ss.getSheetByName(SHEETS.PAYMENTS)).map(function (r) { return r.data; });
  var settings = readAllRows_(ss.getSheetByName(SHEETS.SETTINGS)).map(function (r) { return r.data; });
  var logs = readAllRows_(ss.getSheetByName(SHEETS.ACTIVITY_LOGS))
    .map(function (r) { return r.data; })
    .slice(-100)
    .reverse();

  var activeInv = invitations.filter(function (i) { return i.status === 'published'; }).length;

  return {
    admin: adminUser,
    stats: {
      totalUsers: users.length,
      totalInvitations: invitations.length,
      activeInvitations: activeInv,
      totalRsvps: rsvps.length,
      totalWishes: wishes.length,
    },
    users: users,
    invitations: invitations,
    themes: themes,
    packages: packages,
    subscriptions: subscriptions,
    payments: payments,
    settings: settings,
    logs: logs,
  };
}

function adminUpdateUser_(adminUser, payload) {
  var userId = sanitizeText_(payload.id, 64);
  var ss = getDatabase_();
  var sheet = ss.getSheetByName(SHEETS.USERS);
  var found = findRowById_(sheet, userId);
  if (!found) throw new Error('NOT_FOUND: Pengguna tidak ditemukan.');

  var patch = { updated_at: new Date().toISOString() };
  if (payload.status) patch.status = sanitizeText_(payload.status, 20);
  if (payload.role && adminUser.role === 'super_admin') {
    patch.role = sanitizeText_(payload.role, 20);
  }
  var updated = updateRowById_(sheet, SHEETS.USERS, userId, patch);
  logActivity_(adminUser.id, 'ADMIN_UPDATE_USER', 'Ubah pengguna ' + userId);
  return stripSensitiveUser_(updated);
}

function adminModerateInvitation_(adminUser, payload) {
  var invId = sanitizeText_(payload.id, 64);
  var ss = getDatabase_();
  var sheet = ss.getSheetByName(SHEETS.INVITATIONS);
  if (payload.delete === true) {
    deleteRowById_(sheet, invId);
    deleteRowsByColumn_(ss.getSheetByName(SHEETS.EVENTS), 'invitation_id', invId);
    logActivity_(adminUser.id, 'ADMIN_DELETE_INVITATION', 'Hapus undangan ' + invId);
    return { deleted: true, id: invId };
  }
  var updated = updateRowById_(sheet, SHEETS.INVITATIONS, invId, {
    status: sanitizeText_(payload.status || 'disabled', 20),
    updated_at: new Date().toISOString(),
  });
  logActivity_(adminUser.id, 'ADMIN_STATUS_INVITATION', 'Ubah status undangan ' + invId);
  return updated;
}

function adminSaveTheme_(adminUser, payload) {
  var ss = getDatabase_();
  var sheet = ss.getSheetByName(SHEETS.THEMES);
  var id = sanitizeText_(payload.id || '', 64);
  var now = new Date().toISOString();

  if (id && findRowById_(sheet, id)) {
    var updated = updateRowById_(sheet, SHEETS.THEMES, id, {
      theme_name: sanitizeText_(payload.theme_name, 80),
      description: sanitizeText_(payload.description, 400),
      preview_image: sanitizeUrl_(payload.preview_image || ''),
      category: sanitizeText_(payload.category || 'Classic', 40),
      status: sanitizeText_(payload.status || 'active', 20),
      is_premium: Boolean(payload.is_premium),
    });
    logActivity_(adminUser.id, 'ADMIN_UPDATE_THEME', 'Edit tema ' + id);
    return updated;
  }

  var newTheme = {
    id: generateId_('thm'),
    theme_name: sanitizeText_(payload.theme_name, 80),
    description: sanitizeText_(payload.description, 400),
    preview_image: sanitizeUrl_(payload.preview_image || ''),
    category: sanitizeText_(payload.category || 'Classic', 40),
    status: sanitizeText_(payload.status || 'active', 20),
    is_premium: Boolean(payload.is_premium),
    created_at: now,
  };
  insertObject_(sheet, SHEETS.THEMES, newTheme);
  logActivity_(adminUser.id, 'ADMIN_CREATE_THEME', 'Tambah tema ' + newTheme.theme_name);
  return newTheme;
}

function adminDeleteTheme_(adminUser, id) {
  var ss = getDatabase_();
  deleteRowById_(ss.getSheetByName(SHEETS.THEMES), id);
  logActivity_(adminUser.id, 'ADMIN_DELETE_THEME', 'Hapus tema ' + id);
  return { deleted: true, id: id };
}

function adminSavePackage_(adminUser, payload) {
  var ss = getDatabase_();
  var sheet = ss.getSheetByName(SHEETS.PACKAGES);
  var id = sanitizeText_(payload.id, 64);
  if (!findRowById_(sheet, id)) throw new Error('NOT_FOUND: Paket tidak ditemukan.');

  var updated = updateRowById_(sheet, SHEETS.PACKAGES, id, {
    package_name: sanitizeText_(payload.package_name, 40),
    price: Number(payload.price || 0),
    duration_days: Number(payload.duration_days || 30),
    features: typeof payload.features === 'string' ? payload.features : JSON.stringify(payload.features || []),
    invitation_limit: Number(payload.invitation_limit || 1),
    is_active: Boolean(payload.is_active),
  });
  logActivity_(adminUser.id, 'ADMIN_UPDATE_PACKAGE', 'Update paket ' + id);
  return updated;
}

function adminUpdatePayment_(adminUser, payload) {
  var payId = sanitizeText_(payload.id, 64);
  var status = sanitizeText_(payload.payment_status, 20);
  if (['pending', 'paid', 'failed', 'cancelled', 'expired'].indexOf(status) === -1) {
    throw new Error('VALIDATION_ERROR: Status pembayaran tidak valid.');
  }

  var ss = getDatabase_();
  var paySheet = ss.getSheetByName(SHEETS.PAYMENTS);
  var found = findRowById_(paySheet, payId);
  if (!found) throw new Error('NOT_FOUND: Data pembayaran tidak ditemukan.');

  var updated = updateRowById_(paySheet, SHEETS.PAYMENTS, payId, { payment_status: status });

  if (status === 'paid') {
    var pkgRow = findRowById_(ss.getSheetByName(SHEETS.PACKAGES), found.data.package_id);
    var days = pkgRow ? Number(pkgRow.data.duration_days || 365) : 365;
    var now = new Date();
    var endDate = new Date(now.getTime() + days * 86400000);
    insertObject_(ss.getSheetByName(SHEETS.SUBSCRIPTIONS), SHEETS.SUBSCRIPTIONS, {
      id: generateId_('sub'),
      user_id: found.data.user_id,
      package_id: found.data.package_id,
      start_date: now.toISOString(),
      end_date: endDate.toISOString(),
      status: 'active',
      created_at: now.toISOString(),
    });
  }

  logActivity_(adminUser.id, 'ADMIN_UPDATE_PAYMENT', 'Pembayaran ' + payId + ' -> ' + status);
  return updated;
}

function adminSaveSettings_(adminUser, payload) {
  var ss = getDatabase_();
  var sheet = ss.getSheetByName(SHEETS.SETTINGS);
  var now = new Date().toISOString();
  var entries = payload.settings || {};
  Object.keys(entries).forEach(function (k) {
    var existing = findRowByColumn_(sheet, 'setting_key', k);
    var val = sanitizeText_(entries[k], 500);
    if (existing) {
      sheet.getRange(existing.rowIndex, 2, 1, 2).setValues([[val, now]]);
    } else {
      sheet.appendRow([sanitizeText_(k, 60), val, now]);
    }
  });
  logActivity_(adminUser.id, 'ADMIN_SAVE_SETTINGS', 'Pengaturan website diperbarui.');
  return { saved: true };
}
