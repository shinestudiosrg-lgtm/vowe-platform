/**
 * VOWÉ — KEAMANAN, HASH PASSWORD, SESSION, SANITASI & RATE LIMIT
 */

function generateId_(prefix) {
  return (prefix || 'id') + '_' + Utilities.getUuid().replace(/-/g, '').slice(0, 16);
}

function sha256Hex_(input) {
  var raw = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, input, Utilities.Charset.UTF_8);
  return raw
    .map(function (b) {
      var v = (b < 0 ? b + 256 : b).toString(16);
      return v.length === 1 ? '0' + v : v;
    })
    .join('');
}

function hashPassword_(password) {
  var salt = Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  var hash = sha256Hex_(salt + ':' + password);
  return salt + '$' + hash;
}

function verifyPassword_(password, storedHash) {
  if (!storedHash || storedHash.indexOf('$') === -1) return false;
  var parts = storedHash.split('$');
  var salt = parts[0];
  var expected = parts[1];
  return sha256Hex_(salt + ':' + password) === expected;
}

function sanitizeText_(val, maxLen) {
  if (val === null || val === undefined) return '';
  var str = String(val)
    .replace(/[<>]/g, '')
    .trim();
  if (maxLen && str.length > maxLen) {
    str = str.slice(0, maxLen);
  }
  return str;
}

function sanitizeUrl_(val) {
  var str = String(val || '').trim();
  if (!str) return '';
  if (/^https?:\/\//i.test(str) || str.indexOf('/') === 0) return str;
  return '';
}

function isValidEmail_(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

function checkRateLimit_(key, maxPerMinute) {
  var cache = CacheService.getScriptCache();
  var cacheKey = 'rl_' + sha256Hex_(key).slice(0, 24);
  var current = Number(cache.get(cacheKey) || '0');
  if (current >= (maxPerMinute || VOWE_CONFIG.RATE_LIMIT_MAX_PER_MIN)) {
    return false;
  }
  cache.put(cacheKey, String(current + 1), 60);
  return true;
}

function createSession_(user) {
  var token = 'vowe_' + Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '').slice(0, 12);
  var expiresAt = Date.now() + VOWE_CONFIG.SESSION_TTL_HOURS * 3600 * 1000;
  var sessionObj = {
    userId: user.id,
    role: user.role,
    email: user.email,
    expiresAt: expiresAt,
  };
  PropertiesService.getScriptProperties().setProperty('SESS_' + token, JSON.stringify(sessionObj));
  return { token: token, expiresAt: new Date(expiresAt).toISOString() };
}

function getSessionUser_(token) {
  if (!token) return null;
  var raw = PropertiesService.getScriptProperties().getProperty('SESS_' + token);
  if (!raw) return null;
  try {
    var sess = JSON.parse(raw);
    if (!sess || !sess.userId || Date.now() > Number(sess.expiresAt)) {
      PropertiesService.getScriptProperties().deleteProperty('SESS_' + token);
      return null;
    }
    var ss = getDatabase_();
    var userRow = findRowById_(ss.getSheetByName(SHEETS.USERS), sess.userId);
    if (!userRow || userRow.data.status !== 'active') return null;
    return stripSensitiveUser_(userRow.data);
  } catch (e) {
    return null;
  }
}

function revokeSession_(token) {
  if (token) {
    PropertiesService.getScriptProperties().deleteProperty('SESS_' + token);
  }
}

function stripSensitiveUser_(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    created_at: user.created_at,
    updated_at: user.updated_at,
  };
}

function requireAuth_(payload) {
  var user = getSessionUser_(payload && payload.token);
  if (!user) {
    throw new Error('AUTH_REQUIRED: Sesi login tidak valid atau telah berakhir.');
  }
  return user;
}

function requireAdmin_(payload) {
  var user = requireAuth_(payload);
  if (user.role !== 'admin' && user.role !== 'super_admin') {
    throw new Error('FORBIDDEN: Akses khusus admin.');
  }
  return user;
}

function logActivity_(userId, activity, description) {
  try {
    var ss = getDatabase_();
    var sheet = ss.getSheetByName(SHEETS.ACTIVITY_LOGS);
    if (!sheet) return;
    sheet.appendRow([generateId_('log'), userId || 'system', sanitizeText_(activity, 80), sanitizeText_(description, 500), new Date().toISOString()]);
  } catch (e) {}
}
