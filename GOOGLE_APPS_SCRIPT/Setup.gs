/**
 * VOWÉ — SETUP DATABASE (GOOGLE SHEETS) & STORAGE (GOOGLE DRIVE)
 * Jalankan fungsi setupAll() sekali dari editor Google Apps Script.
 */

function setupAll() {
  var ss = setupDatabase();
  var drive = setupDriveFolders();
  seedInitialData_(ss);
  return {
    spreadsheetId: ss.getId(),
    spreadsheetUrl: ss.getUrl(),
    driveRootId: drive.rootId,
  };
}

function getDatabase_() {
  var id = getProp_('SPREADSHEET_ID', '');
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (e) {}
  }
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    setProp_('SPREADSHEET_ID', active.getId());
    return active;
  }
  return setupDatabase();
}

function setupDatabase() {
  var id = getProp_('SPREADSHEET_ID', '');
  var ss = null;
  if (id) {
    try {
      ss = SpreadsheetApp.openById(id);
    } catch (e) {}
  }
  if (!ss) {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) {
    var files = DriveApp.getFilesByName(VOWE_CONFIG.DB_NAME);
    if (files.hasNext()) {
      ss = SpreadsheetApp.openById(files.next().getId());
    } else {
      ss = SpreadsheetApp.create(VOWE_CONFIG.DB_NAME);
    }
  }
  setProp_('SPREADSHEET_ID', ss.getId());

  Object.keys(SHEET_HEADERS).forEach(function (name) {
    var sheet = ss.getSheetByName(name);
    if (!sheet) {
      sheet = ss.insertSheet(name);
    }
    var headers = SHEET_HEADERS[name];
    if (sheet.getLastRow() === 0) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#f3eee5');
      sheet.setFrozenRows(1);
    }
  });

  // Hapus sheet default "Sheet1" jika sudah ada sheet Vowé
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1) {
    ss.deleteSheet(defaultSheet);
  }

  seedInitialData_(ss);
  return ss;
}

function getOrCreateFolder_(parent, name) {
  var it = parent.getFoldersByName(name);
  if (it.hasNext()) return it.next();
  return parent.createFolder(name);
}

function setupDriveFolders() {
  var rootId = getProp_('DRIVE_ROOT_ID', '');
  var rootFolder = null;
  if (rootId) {
    try {
      rootFolder = DriveApp.getFolderById(rootId);
    } catch (e) {}
  }
  if (!rootFolder) {
    var it = DriveApp.getFoldersByName(VOWE_CONFIG.DRIVE_ROOT_NAME);
    rootFolder = it.hasNext() ? it.next() : DriveApp.createFolder(VOWE_CONFIG.DRIVE_ROOT_NAME);
    setProp_('DRIVE_ROOT_ID', rootFolder.getId());
  }

  var usersFolder = getOrCreateFolder_(rootFolder, 'USERS');
  var invFolder = getOrCreateFolder_(rootFolder, 'INVITATIONS');
  var coverFolder = getOrCreateFolder_(invFolder, 'COVER');
  var galleryFolder = getOrCreateFolder_(invFolder, 'GALLERY');
  var musicFolder = getOrCreateFolder_(invFolder, 'MUSIC');
  var otherFolder = getOrCreateFolder_(invFolder, 'OTHER');
  var themesFolder = getOrCreateFolder_(rootFolder, 'THEMES');
  var assetsFolder = getOrCreateFolder_(rootFolder, 'ASSETS');
  var backupsFolder = getOrCreateFolder_(rootFolder, 'BACKUPS');

  setProp_('DRIVE_FOLDER_USERS', usersFolder.getId());
  setProp_('DRIVE_FOLDER_COVER', coverFolder.getId());
  setProp_('DRIVE_FOLDER_GALLERY', galleryFolder.getId());
  setProp_('DRIVE_FOLDER_MUSIC', musicFolder.getId());
  setProp_('DRIVE_FOLDER_OTHER', otherFolder.getId());
  setProp_('DRIVE_FOLDER_THEMES', themesFolder.getId());
  setProp_('DRIVE_FOLDER_ASSETS', assetsFolder.getId());
  setProp_('DRIVE_FOLDER_BACKUPS', backupsFolder.getId());

  return {
    rootId: rootFolder.getId(),
    coverId: coverFolder.getId(),
    galleryId: galleryFolder.getId(),
    musicId: musicFolder.getId(),
    backupsId: backupsFolder.getId(),
  };
}

function seedInitialData_(ss) {
  var now = new Date().toISOString();

  // Seed PACKAGES jika kosong
  var pkgSheet = ss.getSheetByName(SHEETS.PACKAGES);
  if (pkgSheet && pkgSheet.getLastRow() <= 1) {
    pkgSheet.appendRow([
      'pkg_free',
      'FREE',
      0,
      30,
      JSON.stringify(['3 Tema Pilihan', 'Detail Acara & Google Maps', 'RSVP & Ucapan Tamu', 'Maksimal 1 Undangan Aktif']),
      1,
      true,
      now,
    ]);
    pkgSheet.appendRow([
      'pkg_premium',
      'PREMIUM',
      99000,
      365,
      JSON.stringify(['Semua Koleksi Tema Eksklusif', 'Galeri Foto & Musik Latar', 'Daftar Tamu Personal & Token', 'Tanpa Watermark', 'Hingga 5 Undangan']),
      5,
      true,
      now,
    ]);
  }

  // Seed THEMES jika kosong
  var themeSheet = ss.getSheetByName(SHEETS.THEMES);
  if (themeSheet && themeSheet.getLastRow() <= 1) {
    var defaultThemes = [
      ['theme_heirloom', 'The Heirloom', 'Desain editorial klasik dengan tipografi serif elegan, bingkai linen hangat, dan komposisi simetris.', '', 'Classic Elegance', 'active', false, now],
      ['theme_golden_hour', 'Golden Hour', 'Nuansa senja keemasan yang hangat dengan aksen champagne dan animasi transisi lembut.', '', 'Warm Romance', 'active', false, now],
      ['theme_quiet_garden', 'Quiet Garden', 'Terinspirasi taman botani tenang dengan palet sage lembut, ruang putih luas, dan ornamen halus.', '', 'Botanical', 'active', false, now],
      ['theme_velvet_noir', 'Velvet Noir', 'Tema malam eksklusif bernuansa obsidian dan emas sampanye untuk resepsi malam yang mewah.', '', 'Luxury Dark', 'active', true, now],
      ['theme_ivory_atelier', 'Ivory Atelier', 'Gaya majalah editorial modern dengan garis arsitektural tipis dan galeri foto berkelas.', '', 'Modern Minimalist', 'active', true, now],
    ];
    defaultThemes.forEach(function (row) {
      themeSheet.appendRow(row);
    });
  }

  // Seed SETTINGS jika kosong
  var setSheet = ss.getSheetByName(SHEETS.SETTINGS);
  if (setSheet && setSheet.getLastRow() <= 1) {
    setSheet.appendRow(['site_name', 'Vowé', now]);
    setSheet.appendRow(['site_tagline', 'Every love story deserves a beautiful invitation.', now]);
    setSheet.appendRow(['contact_email', 'hello@vowe.id', now]);
    setSheet.appendRow(['contact_whatsapp', '6281200000000', now]);
    setSheet.appendRow(['maintenance_mode', 'false', now]);
  }
}

/**
 * Jalankan fungsi ini dari Editor Apps Script untuk membuat akun Super Admin pertama.
 * Ubah parameter email & password sebelum menjalankan, atau panggil via script.
 */
function createFirstAdmin(name, email, password) {
  var ss = getDatabase_();
  var adminName = name || 'Super Admin Vowé';
  var adminEmail = (email || 'admin@vowe.id').toLowerCase().trim();
  var adminPass = password || 'VoweAdmin2026!';
  var existing = findRowByColumn_(ss.getSheetByName(SHEETS.USERS), 'email', adminEmail);
  if (existing) {
    return { status: 'exists', message: 'Admin dengan email ini sudah terdaftar.' };
  }
  var id = generateId_('usr');
  var now = new Date().toISOString();
  var hash = hashPassword_(adminPass);
  ss.getSheetByName(SHEETS.USERS).appendRow([id, adminName, adminEmail, hash, 'super_admin', 'active', now, now]);
  logActivity_(id, 'CREATE_ADMIN', 'Super Admin pertama dibuat: ' + adminEmail);
  return { status: 'created', email: adminEmail, role: 'super_admin' };
}

/**
 * Backup spreadsheet VOWE_DATABASE ke folder BACKUPS di Google Drive.
 */
function backupDatabase() {
  var ss = getDatabase_();
  var backupsId = getProp_('DRIVE_FOLDER_BACKUPS', '');
  if (!backupsId) {
    backupsId = setupDriveFolders().backupsId;
  }
  var folder = DriveApp.getFolderById(backupsId);
  var stamp = Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyyMMdd_HHmmss');
  var copy = DriveApp.getFileById(ss.getId()).makeCopy('VOWE_DATABASE_BACKUP_' + stamp, folder);
  return { backupId: copy.getId(), name: copy.getName(), url: copy.getUrl() };
}
