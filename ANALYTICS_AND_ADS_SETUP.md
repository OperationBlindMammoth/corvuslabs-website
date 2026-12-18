# Corvus Labs (`corvuslabs.org`) — Google Analytics 4 & Google Ads Setup Guide

Your website is now fully instrumented for **Google Analytics 4 (GA4)**, **Google Ads Conversion Tracking**, **Enhanced Conversions**, **UTM/GCLID Lead Attribution**, and **Quote Funnel Drop-Off Analytics**.

All tracking IDs live in **one file**:

- `assets/js/analytics-config.js`

Once you paste your IDs there and push to GitHub, **all 10 pages** (`/`, `/lidar`, `/thermal`, `/photogrammetry`, `/inspection`, `/multispectral`, `/video`, `/homebuilders`, `/vineyards`, `/timber`) activate automatically.

---

## Step 1: Create Your GA4 Property & Data Stream

1. Go to [analytics.google.com](https://analytics.google.com/) → **Admin** (gear icon) → **Create → Property**.
2. Name it **Corvus Labs (`corvuslabs.org`)**, set Time zone to **Central Time (Houston/Chicago)**, Currency **USD**.
3. Under **Data collection and modification → Data streams → Add stream → Web**:
   - Website URL: `https://corvuslabs.org`
   - Stream name: `Corvus Labs Website`
   - Keep **Enhanced measurement** ON (keep page views, scrolls, outbound clicks; you can leave "Form interactions" ON or rely on our cleaner `quote_form_*` events below).
4. Copy the **Measurement ID** (`G-XXXXXXXXXX`).
5. Once events start arriving (after Step 4), go to **Admin → Events** and toggle **Mark as key event** ON for:
   - `generate_lead` (primary quote/demo submission)

> **Note:** Our code fires both `generate_lead` (GA4's official standard lead event) and `conversion_event_submit_lead_form` (for continuity with your existing Densmore setup). Mark **`generate_lead`** as your primary Key Event in GA4 so you don't double-count conversions inside GA4.

---

## Step 2: Create Your Google Ads "Get a Quote" Conversion Action

1. Go to [ads.google.com](https://ads.google.com/) → **Goals** (trophy icon) → **Conversions → Summary → + New conversion action**.
2. Choose **Website** → enter `https://corvuslabs.org` → **Scan**.
3. Scroll down to **"Create conversion actions manually using code"** → **+ Add a conversion action manually**:
   - **Goal and action optimization:** `Submit lead form`
   - **Optimization option:** **Primary action used for bidding optimization**
   - **Conversion name:** `Corvus Quote Form Submission`
   - **Value:** `Use different values for each conversion` (default fallback: `150` USD — our site automatically sends `$250` for LiDAR/Timber, `$200` for Vineyards, `$150` for Home/Homebuilders/Thermal/Photogrammetry/Inspection, `$100` for Multispectral/Video, or you can adjust them in `assets/js/analytics-config.js`)
   - **Count:** **One** *(Important for lead gen — prevents a user hitting "Submit Another Request" from inflating ad conversion counts)*
   - **Click-through conversion window:** `30 days` (or `90 days` for commercial B2B mapping projects with longer decision cycles)
   - **Attribution:** **Data-driven**
4. Click **Save and continue** → choose **Use Google tag** → click **See event snippet**.
5. Look for the `send_to` value, which looks like `AW-1234567890/AbCdEfGhIjKlMnOpQr`:
   - `AW-1234567890` → your `googleAdsId`
   - `AbCdEfGhIjKlMnOpQr` → your `quoteConversionLabel`
6. *(Optional)* Repeat for **Contact (Click-to-Call)** (`tel:3026011586`) if you want phone clicks tracked as a Google Ads conversion. Tip: set phone clicks as **Secondary** at first (or **Primary** only if you track whether callers are real prospects, since mobile mis-taps can bias Smart Bidding toward cheap clicks rather than real quote forms).

---

## Step 3: Turn On Enhanced Conversions & Link GA4 ↔ Google Ads

### A. Enable Enhanced Conversions (already coded on the site!)
When a visitor submits a quote form, `assets/js/analytics.js` automatically normalizes and sends `user_data` (email, E.164 phone number, first/last name — SHA-256 hashed by Google's tag) so Google Ads can still attribute conversions on Safari/iOS when cookies are blocked.
1. In Google Ads: **Goals → Conversions → Settings → Enhanced conversions**.
2. Check **Turn on enhanced conversions** → select **Google tag** → Save.

### B. Link GA4 & Google Ads (without double-counting)
1. In GA4: **Admin → Product links → Google Ads links → Link** → select your Google Ads account → enable **Personalized Advertising** and **Auto-Tagging**.
2. In Google Ads: **Admin → Linked accounts → Google Analytics (GA4)**.
3. **Important:** Because we fire the direct `AW-.../label` Google Ads tag on every quote submission, if you also import `generate_lead` from GA4 into Google Ads, set the imported GA4 action to **Secondary (observation only)**. Keeping the direct Google Ads tag as **Primary** avoids double-counting and captures Enhanced Conversions.

---

## Step 4: Activate in `assets/js/analytics-config.js` & Verify

1. Open `assets/js/analytics-config.js` and paste your IDs:
   ```js
   ga4MeasurementId: "G-XXXXXXXXXX",
   googleAdsId: "AW-1234567890",
   quoteConversionLabel: "AbCdEfGhIjKlMnOpQr",
   ```
2. Commit and push to GitHub.
3. Verify live in 60 seconds:
   - Visit `https://corvuslabs.org/?corvus_debug=1` and open Browser DevTools → **Console**.
   - You will see `[Corvus Analytics]` logs for every event:
     - `quote_cta_click` (when clicking any "Get a Quote" button)
     - `quote_form_view` (when the form scrolls into view)
     - `quote_form_start` (when typing into the first field)
     - `generate_lead` + `conversion_event_submit_lead_form` + `Google Ads Conversion` (on form submit)
   - Also check **GA4 → Admin → DebugView** (or Realtime report) and **Google Ads → Tools → Tag Diagnostics**.

---

## Step 5: Google Ads Settings to Maximize "Get a Quote" Form Fills

### 1. Turn On Auto-Tagging + UTM Tracking Template
In Google Ads → **Admin → Account settings**:
- **Auto-tagging:** **ON** (appends `gclid` automatically)
- **Tracking template:**
  ```text
  {lpurl}?utm_source=google&utm_medium=cpc&utm_campaign={campaignid}&utm_term={keyword}&utm_content={creative}
  ```
Because `analytics.js` persists `gclid` and `utm_*` across page navigation and attaches them to the hidden `Source Page` field in Jotform, every Jotform email you receive will show which campaign and keyword generated that exact lead.

### 2. Match Ad Groups to Dedicated Landing Pages (Never Send All Ads to `/`)
Sending high-intent searchers straight to the matching service page converts 2–3× better than sending everyone to the homepage:
- **Aerial LiDAR / Terrain Mapping** → `https://corvuslabs.org/lidar`
- **LiDAR Timber Inventory & Estimator** → `https://corvuslabs.org/timber`
- **Vineyard Viticulture & Pre-Planting LiDAR** → `https://corvuslabs.org/vineyards`
- **Home Builder Slab Documentation** → `https://corvuslabs.org/homebuilders`
- **Thermal Roof / Solar / Electrical IR** → `https://corvuslabs.org/thermal`
- **Photogrammetry / Cut-Fill / Stockpiles** → `https://corvuslabs.org/photogrammetry`
- **Tower / Roof / Industrial Visual Inspection** → `https://corvuslabs.org/inspection`
- **Ag NDVI / Cotton-Corn-Rice Free 50-Acre Demo** → `https://corvuslabs.org/multispectral`
- **FPV Indoor Tours / Commercial Video** → `https://corvuslabs.org/video`
- **General / Multi-service ("drone services houston")** → `https://corvuslabs.org/` (you can even pass `?service=thermal#contact` to pre-select the dropdown!)

### 3. Bidding Strategy Progression
1. **Launch (0–15 conversions):** Use **Maximize Clicks** with a sensible Max CPC cap (e.g. `$4–$8` depending on service) OR **Maximize Conversions** once your conversion tag is verified firing.
2. **Scale (15–30+ conversions in 30 days):** Switch to **Maximize Conversions** with an optional **Target CPA** based on your profitable cost-per-quote (e.g., if 1 in 4 quotes closes a `$2,500` LiDAR job, a `$150` target CPA = `$600` customer acquisition cost).
3. **Never optimize on clicks or page views** once conversion tracking is active—only bid toward **Corvus Quote Form Submission**.

### 4. High-Intent Campaign Hygiene & Ad Assets
- **Location Targeting:** Set to **"Presence: People in or regularly in your targeted locations"** (NOT "Presence or interest" — otherwise people outside Texas researching Houston projects eat your budget!). Target Greater Houston + East Texas radius.
- **Negative Keywords from Day 1:** Exclude `jobs`, `salary`, `career`, `license`, `part 107 test`, `study guide`, `free`, `diy`, `amazon`, `best buy`, `dji store`, `toy`, `fpv racing`, `crash`, `youtube`, `manual`, `firmware`, `real estate photography` (unless you actively want low-budget residential RE shoots).
- **Ad Assets (Extensions):**
  - **Sitelinks:** Direct links to `/lidar`, `/thermal`, `/photogrammetry`, `/multispectral`
  - **Callouts:** `FAA Part 107 Certified`, `2–4 Hour Quote Response`, `Zero Travel Fee (100-Mi Radius)`, `CAD & GIS Ready Deliverables`
  - **Call Asset:** `(302) 601-1586` (with Call Reporting enabled)

### 5. Use Your New GA4 Quote Funnel to Spot Drop-Offs
In GA4 (**Explore → Funnel exploration**), build a 4-step funnel using these exact event names:
1. `session_start` (filter `session_default_channel_group = Paid Search`)
2. `quote_cta_click` (did they click "Get a Quote"?)
3. `quote_form_view` (did they reach the form?)
4. `quote_form_start` (did they start filling it out?)
5. `generate_lead` (did they finish?)

And inspect `quote_form_abandon` (`last_field` and `filled_fields_count`) to see if any single form field causes hesitation.
