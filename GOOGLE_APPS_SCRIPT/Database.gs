/**
 * VOWÉ — LAYER HELPER DATABASE GOOGLE SHEETS (BERBASIS ID UNIK)
 */

function readAllRows_(sheet) {
  if (!sheet) return [];
  var lastRow = sheet.getLastRow();
  var lastCol = sheet.getLastColumn();
  if (lastRow <= 1 || lastCol === 0) return [];
  var values = sheet.getRange(1, 1, lastRow, lastCol).getValues();
  var headers = values[0];
  var rows = [];
  for (var i = 1; i < values.length; i++) {
    var rowObj = {};
    for (var j = 0; j < headers.length; j++) {
      rowObj[headers[j]] = values[i][j];
    }
    rows.push({ rowIndex: i + 1, data: rowObj });
  }
  return rows;
}

function findRowByColumn_(sheet, colName, value) {
  var rows = readAllRows_(sheet);
  var target = String(value || '').trim();
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].data[colName] || '').trim() === target) {
      return rows[i];
    }
  }
  return null;
}

function findRowsByColumn_(sheet, colName, value) {
  var rows = readAllRows_(sheet);
  var target = String(value || '').trim();
  var out = [];
  for (var i = 0; i < rows.length; i++) {
    if (String(rows[i].data[colName] || '').trim() === target) {
      out.push(rows[i].data);
    }
  }
  return out;
}

function findRowById_(sheet, id) {
  return findRowByColumn_(sheet, 'id', id);
}

function insertObject_(sheet, sheetName, obj) {
  var headers = SHEET_HEADERS[sheetName];
  var row = headers.map(function (h) {
    return obj[h] !== undefined ? obj[h] : '';
  });
  sheet.appendRow(row);
  return obj;
}

function updateRowById_(sheet, sheetName, id, patch) {
  var found = findRowById_(sheet, id);
  if (!found) return null;
  var headers = SHEET_HEADERS[sheetName];
  var updated = {};
  headers.forEach(function (h) {
    updated[h] = patch[h] !== undefined ? patch[h] : found.data[h];
  });
  var rowValues = headers.map(function (h) {
    return updated[h] !== undefined ? updated[h] : '';
  });
  sheet.getRange(found.rowIndex, 1, 1, headers.length).setValues([rowValues]);
  return updated;
}

function deleteRowById_(sheet, id) {
  var found = findRowById_(sheet, id);
  if (!found) return false;
  sheet.deleteRow(found.rowIndex);
  return true;
}

function deleteRowsByColumn_(sheet, colName, value) {
  var rows = readAllRows_(sheet);
  var target = String(value || '').trim();
  var deleted = 0;
  for (var i = rows.length - 1; i >= 0; i--) {
    if (String(rows[i].data[colName] || '').trim() === target) {
      sheet.deleteRow(rows[i].rowIndex);
      deleted++;
    }
  }
  return deleted;
}
