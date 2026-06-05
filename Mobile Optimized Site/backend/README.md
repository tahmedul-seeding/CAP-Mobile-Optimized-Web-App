# CAP Community Ballot — Google Sheets Backend

This stores every ballot submission as a row in a Google Sheet, using a free
Google Apps Script "Web App" as the endpoint. No server, no cost.

## How it works
```
Ballot page  --(POST JSON)-->  Apps Script Web App  --appends row-->  Google Sheet
```

## One-time setup (~10 minutes)

1. **Create the sheet**
   - Go to https://sheets.google.com and create a new blank spreadsheet.
   - Name it something like “CAP Community Ballot Responses”.

2. **Open Apps Script**
   - In the sheet menu: **Extensions → Apps Script**.
   - Delete any starter code in `Code.gs`.
   - Open `backend/Code.gs` from this project, copy ALL of it, and paste it in.
   - Click the **Save** (disk) icon.

3. **Deploy as a Web App**
   - Top right: **Deploy → New deployment**.
   - Click the gear next to “Select type” → choose **Web app**.
   - Settings:
     - **Description:** CAP Ballot
     - **Execute as:** *Me*
     - **Who has access:** *Anyone*   ← important, this is what lets the public site post
   - Click **Deploy**.
   - The first time, click **Authorize access** and approve the permissions
     (it only touches this one spreadsheet).
   - Copy the **Web app URL**. It looks like:
     `https://script.google.com/macros/s/XXXXXXXX/exec`

4. **Test the URL**
   - Paste that URL into a browser. You should see:
     `{"result":"ok","message":"CAP ballot endpoint is live..."}`

5. **Connect the ballot page**
   - Open `community-ballot.html`.
   - Near the bottom find:
     ```js
     const BALLOT_ENDPOINT = '';
     ```
   - Paste your Web app URL between the quotes:
     ```js
     const BALLOT_ENDPOINT = 'https://script.google.com/macros/s/XXXXXXXX/exec';
     ```
   - Save. Done — submissions now land in the “Ballot Responses” tab.

## Columns recorded
| Column | Source |
|---|---|
| Timestamp | auto |
| Issues (max 3) | Q1 |
| Ranking (1→5) | Q2 (drag order, `A > B > C`) |
| Feeling (1-5) | Q3 |
| Barriers | Q4 |
| Wanted Actions | Q5 |
| Dream (open text) | Q6 |
| Neighborhood | Q6 |
| Email | Q6 |

## Notes & gotchas
- **Re-deploying after editing `Code.gs`:** use **Deploy → Manage deployments →
  (edit/pencil) → Version: New version → Deploy.** The URL stays the same.
  (A brand-new deployment gives a NEW url and you'd have to update the page.)
- The page posts with `mode: 'no-cors'`, so the browser won't show the response —
  that's expected. Check the sheet to confirm rows are arriving.
- This same pattern can later power the **District Champion** and **Webinar**
  forms — just add more functions/sheets or reuse this one with a `type` field.
- Want email notifications on each submission? Add this inside `doPost`, after
  `appendRow`:
  ```js
  MailApp.sendEmail('you@seedingsovereignty.org', 'New CAP ballot', JSON.stringify(data, null, 2));
  ```
