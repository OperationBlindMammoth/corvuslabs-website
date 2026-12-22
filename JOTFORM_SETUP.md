# Corvus Labs LLC (`corvuslabs.org`) — 3-Form Jotform & Launch Guide

This website mirrors the upgraded **3-form architecture** on `densmoredroneservices.com`, with all 3 Jotform IDs managed from a single file:

- `assets/js/forms-config.js`

You do **not** need to edit any of the 13 service pages when activating your live Jotforms.

---

## 1. Your 3 Corvus Labs Jotforms

| Config Key (`assets/js/forms-config.js`) | Pages Powered | Clone From (Densmore) | Purpose |
| :--- | :--- | :--- | :--- |
| `generalQuoteFormId` | `/`, `/thermal`, `/solar`, `/photogrammetry`, `/inspection`, `/video`, `/homebuilders`, `/vineyards`, `/timber`, `/christmas-trees`, `/nurseries` | `263305935268059` (*Start Your Drone Project*) | General commercial quotes with split Name/Email/Phone, 7-option Service Type dropdown (pre-selected per page), and hidden `Source Page`. |
| `lidarQuoteFormId` | `/lidar` | `262507242410042` (*Quick LiDAR Quote*) | Dedicated LiDAR mapping form with KMZ/SHP/DXF boundary upload, acreage, and 7 LiDAR deliverables. |
| `multispectralDemoFormId` | `/multispectral` | `260397075726061` (*Free 50-Acre Demo*) | Native background-submitted form for precision agriculture demo scheduling. |

### Fastest & Safest Setup: Clone Your 3 Existing Forms in Jotform
Cloning inside Jotform preserves **every internal `qN_...` field ID** automatically so zero fields ever misalign:

1. Log in to Jotform → **My Forms**.
2. Clone **`263305935268059`** → rename to **Corvus Labs — Start Your Drone Project**:
   - **Settings → Emails → Notification Email:** Set recipients to `cchandler@corvuslabs.org` and `curtis@corvuslabs.org`, Reply-To to `Email` (`{email}`), and Subject to `New Corvus Labs Inquiry ({serviceType}) — {name}`.
   - Keep the **`Source Page`** field hidden (Field Properties → Advanced → **Hide Field** ON).
   - Update branding/Thank You page to **Corvus Labs LLC** (`https://corvuslabs.org`).
   - Copy the new 15-digit Form ID into `generalQuoteFormId`.
3. Clone **`262507242410042`** → rename to **Corvus Labs — Aerial LiDAR Quote**:
   - Update notification emails to `cchandler@corvuslabs.org` and `curtis@corvuslabs.org`, and update branding to **Corvus Labs LLC**.
   - Copy the new 15-digit Form ID into `lidarQuoteFormId`.
4. Clone **`260397075726061`** → rename to **Corvus Labs — 50-Acre Multispectral Demo**:
   - Update notification emails to `cchandler@corvuslabs.org` and `curtis@corvuslabs.org`, and update branding to **Corvus Labs LLC**.
   - Copy the new 15-digit Form ID into `multispectralDemoFormId`.
5. Paste all 3 numeric IDs into `assets/js/forms-config.js`, commit, and push — all 13 service pages go live immediately.
