# Corvus Labs LLC (`corvuslabs.org`) — Jotform, Analytics & Launch Setup Guide

This website is 100% isolated from `densmoredroneservices.com`. All Jotform IDs are managed from a single file:

- `assets/js/forms-config.js`

You do **not** need to edit any of the 7 HTML pages when activating your live Jotforms.

---

## 1. Create Your 2 Corvus Labs Jotforms

You only need **2 Jotforms** for the entire 7-page website:
1. **Corvus Labs — Commercial Drone Quote Form** (powers `/`, `/lidar`, `/thermal`, `/photogrammetry`, `/inspection`, and `/video`).
2. **Corvus Labs — Free 50-Acre Multispectral Demo Form** (embedded iframe on `/multispectral`).

### Option A — Fastest & Recommended: Clone Your Existing Forms in Jotform
Cloning inside Jotform preserves **every internal `qN_...` field ID** automatically so zero fields ever misalign:

1. Log in to Jotform → **My Forms**.
2. Clone your existing commercial quote form (`262507242410042` from Densmore) → rename it **Corvus Labs — Commercial Drone Quote Form**.
   - Update **Settings → Emails → Notification Email** recipients to `curtis@corvuslabs.org` and `clchandler@corvuslabs.org`.
   - Update the **Autoresponder** and **Thank You Page** branding to **Corvus Labs LLC** (`https://corvuslabs.org`).
   - Copy the new 15-digit Form ID from its Publish URL (`https://form.jotform.com/<NEW_QUOTE_ID>`).
3. Clone your existing 50-acre demo form (`260397075726061` from Densmore) → rename it **Corvus Labs — 50-Acre Multispectral Demo**.
   - Update notification emails to `curtis@corvuslabs.org` and `clchandler@corvuslabs.org`, and update logo/branding to **Corvus Labs LLC**.
   - Copy the new 15-digit Form ID from its Publish URL (`https://form.jotform.com/<NEW_DEMO_ID>`).
4. Open `assets/js/forms-config.js` and paste both numeric IDs:
   ```javascript
   quoteFormId: "YOUR_NEW_15_DIGIT_QUOTE_FORM_ID",
   multispectralDemoFormId: "YOUR_NEW_15_DIGIT_DEMO_FORM_ID",
   ```
5. Commit and push — all 7 pages immediately go live!

---

### Option B — Create Brand-New Forms From Scratch

If you build the **Master Commercial Quote Form** from scratch in Jotform, add the following 11 fields:

| Logical Key (`forms-config.js`) | Default Field Name | Jotform Element Type | Used On | Notes / Options |
|---|---|---|---|---|
| `name` | `q8_name` | Short Text | All 6 quote pages | Required on `/`, `/thermal`, `/photogrammetry`, `/inspection`, `/video` |
| `jobTitle` | `q9_jobTitle` | Short Text | `/lidar` | Optional |
| `company` | `q11_company` | Short Text | `/lidar` | Optional |
| `contact` | `q12_phoneNumber` | Short Text | All 6 quote pages | Required — accepts Phone or Email |
| `serviceType` | `q13_serviceType` | Dropdown (or Short Text) | `/`, `/thermal`, `/photogrammetry`, `/inspection`, `/video` | Make sure it accepts text or includes all dropdown options across the 5 pages |
| `location` | `q4_projectLocation` | Short Text | All 6 quote pages | City, address, or Lat/Lon |
| `boundaryFile` | `q10_projectBoundary[]` | File Upload (Multiple) | `/lidar` | Allow `kmz, kml, shp, dxf, zip, pdf, jpg, png, csv, txt` |
| `acreage` | `q5_numberOf` | Short Text | `/lidar`, `/photogrammetry` | Approximate acres or sq ft |
| `deliverables` | `q7_whatData[]` | Multiple Choice (Checkboxes) | `/lidar` | 9 LiDAR/orthomosaic/thermal deliverable checkboxes |
| `additionalRequirements` | `q6_additionalRequirements` | Long Text | `/lidar` | Optional scope/timeline/CRS notes |
| `projectDetails` | `q14_projectDetails` | Long Text | `/`, `/thermal`, `/photogrammetry`, `/inspection`, `/video` | Project description & timeline |

**Important when building from scratch:**
1. In Jotform Form Builder, open **Publish → Embed → Source Code**.
2. Inspect each `<input name="q...">`, `<select name="q...">`, and `<textarea name="q...">`.
3. Update the `fields: { ... }` map in `assets/js/forms-config.js` to match the exact `qN_...` names Jotform generated.
4. For the **50-Acre Multispectral Demo Form** (`/multispectral`), because it loads as an embedded Jotform `<iframe>`, you do **not** need to map field names — just paste its Form ID into `multispectralDemoFormId` in `assets/js/forms-config.js`.

---

## 2. Adding Google Analytics 4 (When Ready)

Densmore's `G-8MLWJHCWSP` tag was intentionally excluded from `corvuslabs.org`. Once you create a dedicated GA4 property for `corvuslabs.org`, paste your Google tag snippet inside `<head>` on each HTML page:

```html
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

Click-to-call (`contact_call_click`), click-to-email (`contact_email_click`), and quote form submission (`conversion_event_submit_lead_form`) events are already wired in `assets/js/site.js` and will start reporting automatically.

---

## 3. Publishing to GitHub Pages & Pointing `corvuslabs.org` DNS (Squarespace)

1. Create a new GitHub repository (e.g., `corvuslabs-website`) and push `C:\Users\Curti\Antigravity GitHub Projects\corvuslabs.org` to `main`.
2. In GitHub repo **Settings → Pages**:
   - **Source:** Deploy from a branch → `main` / `/ (root)`.
   - **Custom domain:** `corvuslabs.org` (automatically read from the `CNAME` file).
3. In **Squarespace Domains → `corvuslabs.org` → DNS → DNS Settings**:
   - Remove the default Squarespace Parking Page preset records.
   - Add the 4 GitHub Pages apex `A` records (`Host: @`):
     - `185.199.108.153`
     - `185.199.109.153`
     - `185.199.110.153`
     - `185.199.111.153`
   - Add a `CNAME` record (`Host: www`, `Data: <your-github-username>.github.io`).
4. Wait ~10–30 minutes for DNS propagation, then check **Enforce HTTPS** in GitHub Pages settings.
