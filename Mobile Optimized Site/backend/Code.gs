/**
 * CAP — Community Ballot backend
 * Google Apps Script Web App that appends ballot responses to a Google Sheet.
 *
 * Setup instructions are in backend/README.md.
 */

// PASTE YOUR SPREADSHEET ID HERE (the long string in the sheet's URL,
// between /d/ and /edit). Example URL:
//   https://docs.google.com/spreadsheets/d/1AbC...XYZ/edit
//   →  var SPREADSHEET_ID = '1AbC...XYZ';
// Leaving it '' falls back to getActiveSpreadsheet() (only works if this
// script was created from inside the sheet via Extensions → Apps Script).
var SPREADSHEET_ID = '';

// The tab (sheet) name where responses are stored. Created automatically.
var SHEET_NAME = 'Ballot Responses';

// Column order — must match the keys sent from community-ballot.html
var HEADERS = [
  'Timestamp', 'Issues (max 3)', 'Ranking (1→5)', 'Feeling (1-5)',
  'Barriers', 'Wanted Actions', 'Dream (open text)', 'Neighborhood', 'Email'
];

// District Champion signups go to their own tab in the SAME spreadsheet.
var CHAMPION_SHEET_NAME = 'Champion Signups';
var CHAMPION_HEADERS = [
  'Timestamp', 'First Name', 'Last Name', 'Email', 'Phone', 'Neighborhood',
  'Council District', 'Community Connection', 'Why', 'Focus Issue', 'Consent'
];

function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);

    if (data.type === 'champion') {
      getSheet_(CHAMPION_SHEET_NAME, CHAMPION_HEADERS).appendRow([
        data.timestamp     || new Date().toISOString(),
        data.firstName     || '',
        data.lastName      || '',
        data.email         || '',
        data.phone         || '',
        data.neighborhood  || '',
        data.district      || '',
        data.connection    || '',
        data.why           || '',
        data.issue         || '',
        data.consent       || ''
      ]);
    } else {
      getSheet_(SHEET_NAME, HEADERS).appendRow([
        data.timestamp     || new Date().toISOString(),
        data.issues        || '',
        data.ranking       || '',
        data.feeling       || '',
        data.barriers      || '',
        data.actions       || '',
        data.dream         || '',
        data.neighborhood  || '',
        data.email         || ''
      ]);
    }

    return json_({ result: 'ok' });
  } catch (err) {
    return json_({ result: 'error', message: String(err) });
  }
}

// Lets you open the Web App URL in a browser to confirm it's live.
// Visiting  .../exec?test=1  writes a TEST row so you can confirm the
// sheet connection end-to-end without filling out the ballot.
function doGet(e) {
  if (e && e.parameter && e.parameter.test === '1') {
    try {
      getSheet_(SHEET_NAME, HEADERS).appendRow([new Date().toISOString(), 'TEST ROW — doGet?test=1', '', '', '', '', '', '', '']);
      return json_({ result: 'ok', message: 'Test row written. Check the Ballot Responses tab.' });
    } catch (err) {
      return json_({ result: 'error', message: String(err) });
    }
  }
  return json_({ result: 'ok', message: 'CAP ballot endpoint is live. POST JSON to record a response.' });
}

// DIAGNOSTIC: select this function in the editor toolbar and click Run.
// It appends a test row using the SAME code path as real submissions —
// no redeploy needed. If a row appears, the sheet connection works and
// the issue is only the page→server POST. If it errors, the Execution
// log shows exactly why (usually a wrong SPREADSHEET_ID).
function testWrite() {
  getSheet_(SHEET_NAME, HEADERS).appendRow([new Date().toISOString(), 'TEST ROW — Run testWrite()', '', '', '', '', '', '', '']);
}

function getSheet_(sheetName, headers) {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
