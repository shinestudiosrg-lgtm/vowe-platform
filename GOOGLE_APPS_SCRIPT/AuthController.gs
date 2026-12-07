/**
 * VOWÉ — AUTH CONTROLLER (REGISTER, LOGIN, LOGOUT, RESET PASSWORD, PROFILE)
 */

function registerUser_(payload) {
  var name = sanitizeText_(payload.name, 100);
  var email = String(payload.email || '').toLowerCase().trim();
  var password = String(payload.password || '');
  var phone = sanitizeText_(payload.phone || '', 30);

  if (!name || name.length < 2) throw new Error('VALIDATION_ERROR: Nama minimal 2 karakter.');
  if (!isValidEmail_(email)) throw new Error('VALIDATION_ERROR: Format email tidak valid.');
  if (password.length < 8) throw new Error('VALIDATION_ERROR: Password minimal 8 karakter.');

  var ss = getDatabase_();
  var userSheet = ss.getSheetByName(SHEETS.USERS);
  if (findRowByColumn_(userSheet, 'email', email)) {
    throw new Error('DUPLICATE_EMAIL: Email sudah terdaftar. Silakan masuk.');
  }

  var now = new Date().toISOString();
  var userId = generateId_('usr');
  var userObj = {
    id: userId,
    name: name,
    email: email,
    password_hash: hashPassword_(password),
    role: 'customer',
    status: 'active',
    created_at: now,
    updated_at: now,
  };
  insertObject_(userSheet, SHEETS.USERS, userObj);

  insertObject_(ss.getSheetByName(SHEETS.CUSTOMERS), SHEETS.CUSTOMERS, {
    id: generateId_('cust'),
    user_id: userId,
    full_name: name,
    phone: phone,
    email: email,
    created_at: now,
  });

  // Aktifkan paket FREE default
  var endDate = new Date(Date.now() + 30 * 86400000).toISOString();
  insertObject_(ss.getSheetByName(SHEETS.SUBSCRIPTIONS), SHEETS.SUBSCRIPTIONS, {
    id: generateId_('sub'),
    user_id: userId,
    package_id: 'pkg_free',
    start_date: now,
    end_date: endDate,
    status: 'active',
    created_at: now,
  });

  logActivity_(userId, 'REGISTER', 'Pelanggan baru mendaftar: ' + email);
  var session = createSession_(userObj);
  return {
    user: stripSensitiveUser_(userObj),
    token: session.token,
    expiresAt: session.expiresAt,
  };
}

function loginUser_(payload) {
  var email = String(payload.email || '').toLowerCase().trim();
  var password = String(payload.password || '');
  if (!isValidEmail_(email) || !password) {
    throw new Error('VALIDATION_ERROR: Email dan password wajib diisi.');
  }

  var ss = getDatabase_();
  var found = findRowByColumn_(ss.getSheetByName(SHEETS.USERS), 'email', email);
  if (!found || !verifyPassword_(password, found.data.password_hash)) {
    throw new Error('INVALID_CREDENTIALS: Email atau password salah.');
  }
  if (found.data.status !== 'active') {
    throw new Error('ACCOUNT_DISABLED: Akun Anda sedang dinonaktifkan.');
  }

  var session = createSession_(found.data);
  logActivity_(found.data.id, 'LOGIN', 'Login berhasil: ' + email);
  return {
    user: stripSensitiveUser_(found.data),
    token: session.token,
    expiresAt: session.expiresAt,
  };
}

function requestPasswordReset_(payload) {
  var email = String(payload.email || '').toLowerCase().trim();
  if (!isValidEmail_(email)) throw new Error('VALIDATION_ERROR: Email tidak valid.');

  var ss = getDatabase_();
  var found = findRowByColumn_(ss.getSheetByName(SHEETS.USERS), 'email', email);
  if (!found) {
    return {
      sent: false,
      emailConfigured: false,
      message: 'Jika email terdaftar, instruksi reset password telah diproses.',
    };
  }

  var resetToken = 'rst_' + Utilities.getUuid().replace(/-/g, '').slice(0, 20);
  var expiresAt = Date.now() + VOWE_CONFIG.RESET_TOKEN_TTL_MINUTES * 60 * 1000;
  PropertiesService.getScriptProperties().setProperty(
    'RST_' + resetToken,
    JSON.stringify({ userId: found.data.id, email: email, expiresAt: expiresAt }),
  );

  var appUrl = getProp_('APP_URL', '');
  var emailConfigured = false;
  try {
    if (appUrl && MailApp.getRemainingDailyQuota() > 0) {
      var resetLink = appUrl.replace(/\/$/, '') + '/reset-password?token=' + resetToken;
      MailApp.sendEmail({
        to: email,
        subject: 'Reset Password Akun Vowé Anda',
        body:
          'Halo ' +
          found.data.name +
          ',\n\nKlik tautan berikut untuk mengatur ulang password Anda (berlaku ' +
          VOWE_CONFIG.RESET_TOKEN_TTL_MINUTES +
          ' menit):\n' +
          resetLink +
          '\n\nJika Anda tidak meminta reset password, abaikan email ini.',
      });
      emailConfigured = true;
    }
  } catch (e) {
    emailConfigured = false;
  }

  logActivity_(found.data.id, 'FORGOT_PASSWORD', 'Permintaan reset password (emailSent=' + emailConfigured + ')');

  return {
    sent: emailConfigured,
    emailConfigured: emailConfigured,
    expiresInMinutes: VOWE_CONFIG.RESET_TOKEN_TTL_MINUTES,
    message: emailConfigured
      ? 'Tautan reset password telah dikirim ke email Anda.'
      : 'Layanan email (APP_URL / MailApp) belum dikonfigurasi pada Script Properties. Silakan atur APP_URL di Google Apps Script atau hubungi Admin untuk reset password.',
  };
}

function resetPasswordWithToken_(payload) {
  var token = sanitizeText_(payload.resetToken, 80);
  var newPassword = String(payload.newPassword || '');
  if (!token) throw new Error('VALIDATION_ERROR: Token reset wajib diisi.');
  if (newPassword.length < 8) throw new Error('VALIDATION_ERROR: Password baru minimal 8 karakter.');

  var raw = PropertiesService.getScriptProperties().getProperty('RST_' + token);
  if (!raw) throw new Error('INVALID_TOKEN: Token reset tidak valid atau sudah digunakan.');
  var parsed = JSON.parse(raw);
  if (Date.now() > Number(parsed.expiresAt)) {
    PropertiesService.getScriptProperties().deleteProperty('RST_' + token);
    throw new Error('EXPIRED_TOKEN: Token reset sudah kedaluwarsa.');
  }

  var ss = getDatabase_();
  updateRowById_(ss.getSheetByName(SHEETS.USERS), SHEETS.USERS, parsed.userId, {
    password_hash: hashPassword_(newPassword),
    updated_at: new Date().toISOString(),
  });
  PropertiesService.getScriptProperties().deleteProperty('RST_' + token);
  logActivity_(parsed.userId, 'RESET_PASSWORD', 'Password berhasil diatur ulang.');
  return { success: true };
}

function updateProfile_(user, payload) {
  var name = sanitizeText_(payload.name, 100);
  var phone = sanitizeText_(payload.phone || '', 30);
  if (!name || name.length < 2) throw new Error('VALIDATION_ERROR: Nama minimal 2 karakter.');

  var ss = getDatabase_();
  var now = new Date().toISOString();
  var updated = updateRowById_(ss.getSheetByName(SHEETS.USERS), SHEETS.USERS, user.id, {
    name: name,
    updated_at: now,
  });

  var cust = findRowByColumn_(ss.getSheetByName(SHEETS.CUSTOMERS), 'user_id', user.id);
  if (cust) {
    updateRowById_(ss.getSheetByName(SHEETS.CUSTOMERS), SHEETS.CUSTOMERS, cust.data.id, {
      full_name: name,
      phone: phone,
    });
  }

  return stripSensitiveUser_(updated);
}
