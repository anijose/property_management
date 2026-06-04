# Property Management App

A local web app for tracking investment property financials. Runs on your machine only (not accessible from other devices by default).

---

## Starting the App

Two processes must run simultaneously: the API server and the frontend. Open **two separate terminal windows**.

**Terminal 1 — API server:**
```powershell
cd C:\MyFiles\Technical\Claude_Aneesh\property_management\server
npm install        # first time only
node index.js
```
Expected output:
```
Server running at http://127.0.0.1:3001
```

**Terminal 2 — Frontend:**
```powershell
cd C:\MyFiles\Technical\Claude_Aneesh\property_management\client
npm install        # first time only
node_modules\.bin\vite.cmd
```
Expected output:
```
VITE v5.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

Then open **http://localhost:5173** in your browser.

> If port 5173 is taken, Vite will try 5174, 5175, etc. — check the terminal output for the actual port.

---

## Stopping the App

In each terminal window, press **Ctrl + C**.

To force-stop if the terminals are closed, run in PowerShell:
```powershell
# Stop the API server (port 3001)
Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue |
  Select-Object -ExpandProperty OwningProcess |
  ForEach-Object { Stop-Process -Id $_ -Force }

# Stop the frontend (ports 5173–5176)
5173,5174,5175,5176 | ForEach-Object {
  $p = Get-NetTCPConnection -LocalPort $_ -ErrorAction SilentlyContinue
  if ($p) { Stop-Process -Id $p.OwningProcess -Force }
}
```

---

## Status Checks

**Is the API server running?**
```powershell
Invoke-RestMethod http://127.0.0.1:3001/api/market-value?propertyId=7orvalia
```
Returns a JSON object with the stored market value. A connection error means the server is not running.

**Is the frontend running?**
Open http://localhost:5173 in a browser. If it doesn't load, check for the correct port in the Vite terminal output.

**Check both at once (PowerShell):**
```powershell
@(3001, 5173, 5174) | ForEach-Object {
  $conn = Get-NetTCPConnection -LocalPort $_ -State Listen -ErrorAction SilentlyContinue
  if ($conn) { "Port $_ : LISTENING (PID $($conn.OwningProcess))" }
  else        { "Port $_ : not in use" }
}
```

---

## Folder Structure

```
property_management/
├── client/                  # React frontend (Vite)
│   └── src/
│       ├── data/
│       │   ├── properties/  # Static financial data per property
│       │   └── propertiesList.js
│       ├── hooks/
│       │   └── useParsedEntries.js
│       └── pages/           # Dashboard, detail pages
├── server/                  # Express API (port 3001)
│   ├── routes/
│   │   ├── statements.js    # PDF rental statement parser
│   │   ├── expenses.js      # Excel expense importer
│   │   └── domain.js        # Market value store
│   ├── data/
│   │   ├── 7orvalia/        # Stored data for property 1
│   │   └── 3sologinkin/     # Stored data for property 2
│   └── propertyConfig.js    # Property registry (file paths)
└── Files/
    ├── 7Orvalia/            # PDFs, Excel files for property 1
    └── 3Sologinkin/         # PDFs, Excel files for property 2
```

---

## Adding Data (Update Button)

1. Drop new rental statement PDFs into the property's `Files/` folder (e.g. `Files/7Orvalia/Statement #29 - OWN00351.pdf`)
2. Fill in new expense rows in `Files/<Property>/Interest and other expenses.xlsx`
3. Click **↺ Update** on the property's dashboard card
4. Select the new entries and click **Import Selected**

Imported PDFs are automatically moved to `Files/<Property>/archive/`.

---

## Data Files (per property, under `server/data/<propertyId>/`)

| File | Contents |
|------|----------|
| `parsed-entries.json` | Imported rental statement income |
| `parsed-expenses.json` | Imported Excel expenses |
| `processed-statements.json` | List of already-imported PDF filenames |
| `processed-expenses.json` | List of already-imported Excel row keys |
| `market-value.json` | Manually entered market value and loan amount |

These are plain JSON — you can inspect or edit them directly if needed.
