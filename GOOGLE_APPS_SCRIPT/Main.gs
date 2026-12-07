/**
 * VOWÉ — ENTRYPOINT HTTP API (doGet & doPost)
 */

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function verifySecretIfConfigured_(payload) {
  var expected = getProp_('API_SECRET', '');
  if (!expected) return;
  if (!payload || payload.apiSecret !== expected) {
    throw new Error('UNAUTHORIZED_CLIENT: API_SECRET tidak cocok.');
  }
}

function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var action = params.action || 'health';

    if (action === 'health') {
      return jsonResponse_({ ok: true, data: { service: 'Vowé API', status: 'running' } });
    }
    if (action === 'publicCatalog') {
      return jsonResponse_({ ok: true, data: getPublicCatalog_() });
    }
    if (action === 'publicInvitation') {
      return jsonResponse_({ ok: true, data: getPublicInvitationBySlug_(params.slug, params.t || '') });
    }
    return jsonResponse_({ ok: false, error: 'UNKNOWN_ACTION' });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    verifySecretIfConfigured_(body);

    var action = body.action || '';
    var payload = body.payload || {};

    if (!checkRateLimit_('global_' + action, VOWE_CONFIG.RATE_LIMIT_MAX_PER_MIN)) {
      throw new Error('RATE_LIMIT: Permintaan terlalu cepat.');
    }

    // Public actions
    if (action === 'publicCatalog') return jsonResponse_({ ok: true, data: getPublicCatalog_() });
    if (action === 'publicInvitation') return jsonResponse_({ ok: true, data: getPublicInvitationBySlug_(payload.slug, payload.guestToken || '') });
    if (action === 'publicRsvp') return jsonResponse_({ ok: true, data: submitPublicRsvp_(payload) });
    if (action === 'publicWish') return jsonResponse_({ ok: true, data: submitPublicWish_(payload) });

    // Auth actions
    if (action === 'register') return jsonResponse_({ ok: true, data: registerUser_(payload) });
    if (action === 'login') return jsonResponse_({ ok: true, data: loginUser_(payload) });
    if (action === 'logout') {
      revokeSession_(payload.token);
      return jsonResponse_({ ok: true, data: { loggedOut: true } });
    }
    if (action === 'forgotPassword') return jsonResponse_({ ok: true, data: requestPasswordReset_(payload) });
    if (action === 'resetPassword') return jsonResponse_({ ok: true, data: resetPasswordWithToken_(payload) });

    // Authenticated Customer actions
    if (action === 'me') return jsonResponse_({ ok: true, data: { user: requireAuth_(payload) } });
    if (action === 'updateProfile') {
      var uProf = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: updateProfile_(uProf, payload) });
    }
    if (action === 'customerDashboard') {
      var uDash = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: getCustomerDashboard_(uDash) });
    }
    if (action === 'getInvitationDetail') {
      var uInv = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: getInvitationDetail_(uInv, payload.id) });
    }
    if (action === 'createInvitation') {
      var uCreate = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: createInvitation_(uCreate, payload) });
    }
    if (action === 'updateInvitation') {
      var uUpd = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: updateInvitation_(uUpd, payload) });
    }
    if (action === 'duplicateInvitation') {
      var uDup = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: duplicateInvitation_(uDup, payload.id) });
    }
    if (action === 'deleteInvitation') {
      var uDel = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: deleteInvitation_(uDel, payload.id) });
    }
    if (action === 'addGuest') {
      var uGst = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: addGuest_(uGst, payload) });
    }
    if (action === 'deleteGuest') {
      var uDelG = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: deleteGuest_(uDelG, payload) });
    }
    if (action === 'uploadMedia') {
      var uUp = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: uploadMediaToDrive_(uUp, payload) });
    }
    if (action === 'listMedia') {
      var uMed = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: listUserMedia_(uMed, payload.invitationId || '') });
    }
    if (action === 'deleteMedia') {
      var uDelM = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: deleteMedia_(uDelM, payload.id) });
    }
    if (action === 'requestUpgrade') {
      var uPkg = requireAuth_(payload);
      return jsonResponse_({ ok: true, data: requestPackageUpgrade_(uPkg, payload) });
    }

    // Admin actions
    if (action === 'adminOverview') {
      var a1 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: getAdminOverview_(a1) });
    }
    if (action === 'adminUpdateUser') {
      var a2 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminUpdateUser_(a2, payload) });
    }
    if (action === 'adminModerateInvitation') {
      var a3 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminModerateInvitation_(a3, payload) });
    }
    if (action === 'adminSaveTheme') {
      var a4 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminSaveTheme_(a4, payload) });
    }
    if (action === 'adminDeleteTheme') {
      var a5 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminDeleteTheme_(a5, payload.id) });
    }
    if (action === 'adminSavePackage') {
      var a6 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminSavePackage_(a6, payload) });
    }
    if (action === 'adminUpdatePayment') {
      var a7 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminUpdatePayment_(a7, payload) });
    }
    if (action === 'adminSaveSettings') {
      var a8 = requireAdmin_(payload);
      return jsonResponse_({ ok: true, data: adminSaveSettings_(a8, payload) });
    }
    if (action === 'adminBackup') {
      var a9 = requireAdmin_(payload);
      logActivity_(a9.id, 'ADMIN_BACKUP', 'Backup manual database dijalankan.');
      return jsonResponse_({ ok: true, data: backupDatabase() });
    }

    return jsonResponse_({ ok: false, error: 'UNKNOWN_ACTION: ' + action });
  } catch (err) {
    return jsonResponse_({ ok: false, error: err && err.message ? err.message : String(err) });
  }
}
