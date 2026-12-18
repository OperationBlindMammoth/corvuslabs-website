/**
 * Corvus Labs LLC (corvuslabs.org) — Early <head> Google Tag Loader, Attribution & Conversion Helper
 * Reads IDs from window.CORVUS_ANALYTICS_CONFIG (assets/js/analytics-config.js).
 */
(function () {
  "use strict";

  var cfg = window.CORVUS_ANALYTICS_CONFIG || {};
  var ga4Id = typeof cfg.ga4MeasurementId === "string" ? cfg.ga4MeasurementId.trim() : "";
  var adsId = typeof cfg.googleAdsId === "string" ? cfg.googleAdsId.trim() : "";
  var quoteLabel = typeof cfg.quoteConversionLabel === "string" ? cfg.quoteConversionLabel.trim() : "";
  var callLabel = typeof cfg.callConversionLabel === "string" ? cfg.callConversionLabel.trim() : "";

  var isValidGa4 = /^G-[A-Z0-9]{4,}$/i.test(ga4Id);
  var isValidAds = /^AW-\d{6,}$/i.test(adsId);

  var debugParam = /[?&]corvus_debug=1(?:&|$)/.test(window.location.search);
  var debugMode = Boolean(cfg.enableDebugLogging) || debugParam;
  var hostname = (window.location && window.location.hostname ? window.location.hostname : "").toLowerCase();
  var isLocalEnv =
    window.location.protocol === "file:" ||
    hostname === "" ||
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname === "[::1]" ||
    /\.local$/.test(hostname);

  function debugLog() {
    if (!debugMode || typeof console === "undefined" || typeof console.log !== "function") return;
    var args = Array.prototype.slice.call(arguments);
    args.unshift("[Corvus Analytics]");
    console.log.apply(console, args);
  }

  // Always define dataLayer and gtag early so event calls never throw, even before IDs are set
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
  }

  // ── 1. Persist Google Ads Click IDs & UTM Attribution across page navigation ──
  var ATTRIBUTION_KEY = "corvus_attribution_v1";
  var TRACKED_PARAMS = ["gclid", "gbraid", "wbraid", "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];

  function readStoredAttribution() {
    try {
      var raw = window.sessionStorage.getItem(ATTRIBUTION_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function captureAttribution() {
    var stored = readStoredAttribution();
    var params = new URLSearchParams(window.location.search || "");
    var hasIncomingAdParams = false;

    TRACKED_PARAMS.forEach(function (key) {
      var val = params.get(key);
      if (val && val.trim()) {
        hasIncomingAdParams = true;
      }
    });

    if (!stored.landing_page) {
      stored.landing_page = window.location.pathname || "/";
    }
    if (!stored.initial_referrer && document.referrer) {
      try {
        var refHost = new URL(document.referrer).hostname;
        if (refHost && refHost !== window.location.hostname) {
          stored.initial_referrer = document.referrer.slice(0, 200);
        }
      } catch (e) {
        // ignore invalid referrer
      }
    }

    if (hasIncomingAdParams) {
      TRACKED_PARAMS.forEach(function (key) {
        var val = params.get(key);
        if (val && val.trim()) {
          stored[key] = val.trim().slice(0, 140);
        }
      });
      stored.landing_page = window.location.pathname || "/";
    }

    try {
      window.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(stored));
    } catch (e) {
      // ignore storage quota / privacy mode restrictions
    }

    return stored;
  }

  var attribution = captureAttribution();
  debugLog("Attribution:", attribution);

  // ── 2. Load Google Tag (gtag.js) into <head> when configured (production hosts only) ──
  var primaryTagId = !isLocalEnv ? (isValidGa4 ? ga4Id : (isValidAds ? adsId : "")) : "";
  if (isLocalEnv) {
    debugLog("Local/dev host detected (" + (hostname || window.location.protocol) + ") — live GA4 & Google Ads network hits suppressed.");
  } else if (primaryTagId) {
    var scriptEl = document.createElement("script");
    scriptEl.async = true;
    scriptEl.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(primaryTagId);
    document.head.appendChild(scriptEl);

    window.gtag("js", new Date());

    if (isValidGa4) {
      var ga4Config = { send_page_view: true };
      if (debugParam) ga4Config.debug_mode = true;
      window.gtag("config", ga4Id, ga4Config);
      debugLog("Configured GA4:", ga4Id, ga4Config);
    }

    if (isValidAds) {
      window.gtag("config", adsId, {
        allow_enhanced_conversions: true
      });
      debugLog("Configured Google Ads (Enhanced Conversions ON):", adsId);
    }
  } else {
    debugLog("No GA4 or Google Ads ID configured yet in assets/js/analytics-config.js.");
  }

  // ── 3. Normalization helpers for Google Ads Enhanced Conversions ──
  function normalizeEmail(raw) {
    if (!raw || typeof raw !== "string") return "";
    var trimmed = raw.trim().toLowerCase();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) ? trimmed : "";
  }

  function normalizePhone(raw) {
    if (!raw || typeof raw !== "string") return "";
    var digits = raw.replace(/\D+/g, "");
    if (digits.length === 10) return "+1" + digits;
    if (digits.length === 11 && digits.charAt(0) === "1") return "+" + digits;
    if (digits.length >= 8 && digits.length <= 15 && raw.trim().charAt(0) === "+") {
      return "+" + digits;
    }
    return "";
  }

  function buildUserData(details) {
    var userData = {};
    var email = normalizeEmail(details.email);
    var phone = normalizePhone(details.phone);
    if (email) userData.email = email;
    if (phone) userData.phone_number = phone;

    var firstName = (details.firstName || "").trim();
    var lastName = (details.lastName || "").trim();
    if (!firstName && details.fullName) {
      var parts = details.fullName.trim().split(/\s+/);
      if (parts.length) firstName = parts[0];
      if (parts.length > 1) lastName = parts.slice(1).join(" ");
    }
    if (firstName || lastName) {
      userData.address = {};
      if (firstName) userData.address.first_name = firstName;
      if (lastName) userData.address.last_name = lastName;
    }
    return userData;
  }

  function getAttributionParams() {
    var out = {};
    if (attribution.utm_source) out.utm_source = attribution.utm_source;
    if (attribution.utm_medium) out.utm_medium = attribution.utm_medium;
    if (attribution.utm_campaign) out.utm_campaign = attribution.utm_campaign;
    if (attribution.utm_term) out.utm_term = attribution.utm_term;
    if (attribution.landing_page) out.landing_page = attribution.landing_page;
    return out;
  }

  function getAttributionSummary() {
    var parts = [];
    if (attribution.utm_source) parts.push("src=" + attribution.utm_source);
    if (attribution.utm_medium) parts.push("med=" + attribution.utm_medium);
    if (attribution.utm_campaign) parts.push("cmp=" + attribution.utm_campaign);
    if (attribution.utm_term) parts.push("term=" + attribution.utm_term);
    if (attribution.gclid) parts.push("gclid=" + attribution.gclid);
    else if (attribution.gbraid) parts.push("gbraid=" + attribution.gbraid);
    else if (attribution.wbraid) parts.push("wbraid=" + attribution.wbraid);
    if (attribution.landing_page) parts.push("lp=" + attribution.landing_page);
    return parts.join(" | ");
  }

  function trackEvent(eventName, params) {
    var payload = Object.assign({}, getAttributionParams(), params || {});
    if (debugParam) payload.debug_mode = true;
    debugLog("Event:", eventName, payload);
    if (primaryTagId && typeof window.gtag === "function") {
      window.gtag("event", eventName, payload);
    }
  }

  function getLeadValue(sourcePage) {
    var values = cfg.leadValues || {};
    var v = Number(values[sourcePage]);
    if (Number.isFinite(v) && v > 0) return v;
    return Number(values.home) > 0 ? Number(values.home) : 150;
  }

  function trackQuoteConversion(details) {
    details = details || {};
    var sourcePage = details.sourcePage || "home";
    var formKind = details.formKind || "general";
    var serviceType = details.serviceType || sourcePage;
    var leadValue = getLeadValue(sourcePage);
    var txId = "corvus_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);

    // 1. Set Enhanced Conversions user_data before firing conversion events
    var userData = buildUserData(details);
    if (Object.keys(userData).length > 0) {
      debugLog("Enhanced Conversions user_data prepared:", Object.keys(userData));
      if (primaryTagId && typeof window.gtag === "function") {
        window.gtag("set", "user_data", userData);
      }
    }

    // 2. Standard GA4 recommended Lead event
    trackEvent("generate_lead", {
      currency: "USD",
      value: leadValue,
      form_id: details.formId || "",
      form_kind: formKind,
      source_page: sourcePage,
      service_type: serviceType,
      transaction_id: txId
    });

    // 3. Legacy/compatibility event name (used across Densmore & Corvus)
    trackEvent("conversion_event_submit_lead_form", {
      event_category: "Lead Form",
      event_label: sourcePage,
      form_kind: formKind,
      service_type: serviceType,
      value: leadValue,
      currency: "USD"
    });

    // 4. Direct Google Ads Conversion Tag (Primary bidding signal — suppressed on local/dev or ?corvus_debug=1 QA tests)
    if (primaryTagId && isValidAds && quoteLabel && !debugParam) {
      var sendTo = adsId + "/" + quoteLabel;
      var adsPayload = {
        send_to: sendTo,
        value: leadValue,
        currency: "USD",
        transaction_id: txId
      };
      debugLog("Google Ads Conversion:", adsPayload);
      if (typeof window.gtag === "function") {
        window.gtag("event", "conversion", adsPayload);
      }
    } else if (debugParam || isLocalEnv) {
      debugLog("Suppressed live Google Ads conversion hit during debug/local test.");
    }
  }

  function trackCallClick(locationLabel, pageTag) {
    trackEvent("contact_call_click", {
      event_category: "Direct Contact",
      event_label: pageTag || "home",
      cta_location: locationLabel || "page"
    });
    if (primaryTagId && isValidAds && callLabel && !debugParam && typeof window.gtag === "function") {
      var callPayload = {
        send_to: adsId + "/" + callLabel,
        value: 75,
        currency: "USD"
      };
      debugLog("Google Ads Call Conversion:", callPayload);
      window.gtag("event", "conversion", callPayload);
    }
  }

  window.CORVUS_ANALYTICS = {
    isConfigured: Boolean(primaryTagId),
    hasGoogleAdsConversion: Boolean(isValidAds && quoteLabel),
    trackEvent: trackEvent,
    trackQuoteConversion: trackQuoteConversion,
    trackCallClick: trackCallClick,
    getAttributionSummary: getAttributionSummary,
    getAttributionParams: getAttributionParams
  };
})();
