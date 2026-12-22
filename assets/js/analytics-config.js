/**
 * Corvus Labs LLC (corvuslabs.org) — Centralized Google Analytics 4 & Google Ads Configuration
 *
 * HOW TO ACTIVATE TRACKING:
 * 1. Create a GA4 Web Data Stream for https://corvuslabs.org and copy your Measurement ID (G-XXXXXXXXXX).
 * 2. In Google Ads, create a "Submit lead form" website conversion action and copy:
 *      - Your Google Ads tag ID (AW-XXXXXXXXXX)
 *      - Your Quote Conversion Label (the string after the slash in AW-XXXXXXXXXX/AbCdEf...)
 * 3. Paste those values below, commit, and push — all 13 pages on corvuslabs.org activate automatically.
 *
 * TIP: Add ?corvus_debug=1 to any page URL to inspect every tracked funnel & conversion event
 * in your browser's DevTools Console before/after going live.
 */
window.CORVUS_ANALYTICS_CONFIG = {
  // Google Analytics 4 Measurement ID (e.g. "G-XXXXXXXXXX")
  ga4MeasurementId: "G-XXMG2G2EBR",

  // Google Ads Conversion ID (e.g. "AW-1234567890")
  googleAdsId: "AW-18626142616",

  // Google Ads Conversion Label for Quote / Demo Form Submissions (Primary Conversion)
  quoteConversionLabel: "h8oXCOGtt8odEJjD0bFF",

  // Optional: Google Ads Conversion Label for Click-to-Call links
  callConversionLabel: "",

  // Estimated USD value per lead by page (used for GA4 generate_lead & Google Ads value reporting)
  leadValues: {
    lidar: 250,
    timber: 250,
    solar: 225,
    vineyards: 200,
    nurseries: 175,
    homebuilders: 150,
    thermal: 150,
    photogrammetry: 150,
    inspection: 150,
    "christmas-trees": 125,
    multispectral: 100,
    video: 100,
    home: 150
  },

  // Set true temporarily to always print tracking events in DevTools Console (or append ?corvus_debug=1)
  enableDebugLogging: false
};
