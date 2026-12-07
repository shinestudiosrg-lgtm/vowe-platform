/**
 * VOWÉ — GOOGLE DRIVE FILE UPLOAD & MEDIA SERVICE
 */

function uploadMediaToDrive_(user, payload) {
  var category = sanitizeText_(payload.category || 'OTHER', 20).toUpperCase();
  var fileName = sanitizeText_(payload.fileName || 'file', 140);
  var mimeType = sanitizeText_(payload.mimeType || '', 80).toLowerCase();
  var base64Data = String(payload.base64Data || '');
  var invitationId = sanitizeText_(payload.invitationId || '', 64);

  if (!base64Data) {
    throw new Error('VALIDATION_ERROR: Data file tidak boleh kosong.');
  }

  // Strip data URI prefix jika ada
  var commaIdx = base64Data.indexOf(',');
  if (commaIdx !== -1) {
    base64Data = base64Data.slice(commaIdx + 1);
  }

  var isAudio = category === 'MUSIC';
  var allowed = isAudio ? VOWE_CONFIG.ALLOWED_AUDIO_TYPES : VOWE_CONFIG.ALLOWED_IMAGE_TYPES;
  if (allowed.indexOf(mimeType) === -1) {
    throw new Error('VALIDATION_ERROR: Tipe file tidak diizinkan (' + mimeType + ').');
  }

  var bytes = Utilities.base64Decode(base64Data);
  var maxBytes = isAudio ? VOWE_CONFIG.MAX_AUDIO_BYTES : VOWE_CONFIG.MAX_IMAGE_BYTES;
  if (bytes.length > maxBytes) {
    throw new Error('VALIDATION_ERROR: Ukuran file melebihi batas maksimal.');
  }

  if (invitationId) {
    var ssCheck = getDatabase_();
    var invRow = findRowById_(ssCheck.getSheetByName(SHEETS.INVITATIONS), invitationId);
    if (!invRow || (invRow.data.user_id !== user.id && user.role === 'customer')) {
      throw new Error('FORBIDDEN: Anda tidak memiliki akses ke undangan ini.');
    }
  }

  var folderProp =
    category === 'COVER'
      ? 'DRIVE_FOLDER_COVER'
      : category === 'GALLERY'
        ? 'DRIVE_FOLDER_GALLERY'
        : category === 'MUSIC'
          ? 'DRIVE_FOLDER_MUSIC'
          : category === 'THEMES'
            ? 'DRIVE_FOLDER_THEMES'
            : 'DRIVE_FOLDER_OTHER';

  var folderId = getProp_(folderProp, '');
  if (!folderId) {
    setupDriveFolders();
    folderId = getProp_(folderProp, '');
  }

  var folder = DriveApp.getFolderById(folderId);
  var safeName = Date.now() + '_' + fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  var blob = Utilities.newBlob(bytes, mimeType, safeName);
  var file = folder.createFile(blob);

  // Hanya file yang diupload ini yang dibuka publik agar undangan bisa menampilkannya
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  var fileId = file.getId();
  var publicUrl = isAudio
    ? 'https://drive.google.com/uc?export=download&id=' + fileId
    : 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1600';

  var ss = getDatabase_();
  var mediaRecord = {
    id: generateId_('med'),
    user_id: user.id,
    invitation_id: invitationId,
    file_name: safeName,
    file_type: category + ':' + mimeType,
    drive_file_id: fileId,
    drive_url: publicUrl,
    created_at: new Date().toISOString(),
  };

  insertObject_(ss.getSheetByName(SHEETS.MEDIA), SHEETS.MEDIA, mediaRecord);
  logActivity_(user.id, 'UPLOAD_MEDIA', 'Upload ' + category + ': ' + safeName);

  return mediaRecord;
}

function listUserMedia_(user, invitationId) {
  var ss = getDatabase_();
  var all = readAllRows_(ss.getSheetByName(SHEETS.MEDIA)).map(function (r) {
    return r.data;
  });
  return all.filter(function (m) {
    if (user.role === 'customer' && m.user_id !== user.id) return false;
    if (invitationId && m.invitation_id !== invitationId) return false;
    return true;
  });
}

function deleteMedia_(user, mediaId) {
  var ss = getDatabase_();
  var sheet = ss.getSheetByName(SHEETS.MEDIA);
  var found = findRowById_(sheet, mediaId);
  if (!found) throw new Error('NOT_FOUND: Media tidak ditemukan.');
  if (found.data.user_id !== user.id && user.role === 'customer') {
    throw new Error('FORBIDDEN: Anda tidak berhak menghapus file ini.');
  }
  if (found.data.drive_file_id) {
    try {
      DriveApp.getFileById(found.data.drive_file_id).setTrashed(true);
    } catch (e) {}
  }
  deleteRowById_(sheet, mediaId);
  logActivity_(user.id, 'DELETE_MEDIA', 'Hapus media: ' + found.data.file_name);
  return { deleted: true, id: mediaId };
}
