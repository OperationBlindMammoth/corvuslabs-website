/**
 * Corvus Labs LLC — Shared Client Behavior & 3-Form Jotform Hydration
 */
(function () {
  "use strict";

  var cfg = window.CORVUS_FORMS_CONFIG || {};
  var analytics = window.CORVUS_ANALYTICS || {};
  var pageTag = document.body.getAttribute("data-page") || "home";
  var isValidJotformId = function (val) {
    return typeof val === "string" && /^\d{8,25}$/.test(val.trim());
  };

  var trackEvent = function (eventName, params) {
    if (typeof analytics.trackEvent === "function") {
      analytics.trackEvent(eventName, params);
    } else if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  };

  var inferCtaLocation = function (el) {
    if (!el || typeof el.closest !== "function") return "page";
    if (el.closest(".mobile-nav-drawer")) return "mobile_drawer";
    if (el.closest("header")) return el.closest(".header-mobile-actions") ? "mobile_header" : "desktop_header";
    if (el.closest(".corvus-mobile-quote-bar")) return "mobile_sticky_bar";
    if (el.closest(".hero")) return "hero";
    if (el.closest("#pricing, .pricing-section, .pricing-card")) return "pricing";
    if (el.closest(".corvus-form-success")) return "success_panel";
    if (el.closest(".contact-section, .jotform-section, #contact, #demo")) return "contact_section";
    if (el.closest("footer")) return "footer";
    return "page";
  };

  var prefersReducedMotion = function () {
    return Boolean(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  };

  var scrollBehavior = function () {
    return prefersReducedMotion() ? "auto" : "smooth";
  };

  var focusFirstFormField = function (target) {
    if (!target) return;
    var field = target.querySelector(
      'input:not([type="hidden"]):not([name="website"]):not([type="radio"]):not([type="checkbox"]), select, textarea'
    );
    if (field && typeof field.focus === "function") {
      try {
        field.focus({ preventScroll: true });
      } catch (e) {
        field.focus();
      }
    }
  };

  // ── 1. Mobile Navigation Drawer ──
  var mobileNavToggle = document.getElementById("mobileNavToggle");
  var mobileNavDrawer = document.getElementById("mobileNavDrawer");
  var closeMobileDrawer = function (returnFocus) {
    if (!mobileNavDrawer || !mobileNavDrawer.classList.contains("open")) return;
    mobileNavDrawer.classList.remove("open");
    if (mobileNavToggle) {
      mobileNavToggle.setAttribute("aria-expanded", "false");
      if (returnFocus && typeof mobileNavToggle.focus === "function") {
        mobileNavToggle.focus();
      }
    }
  };
  if (mobileNavToggle && mobileNavDrawer) {
    mobileNavToggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var isOpen = mobileNavDrawer.classList.toggle("open");
      mobileNavToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) {
        var firstLink = mobileNavDrawer.querySelector("a, button");
        if (firstLink && typeof firstLink.focus === "function") {
          window.setTimeout(function () {
            try { firstLink.focus({ preventScroll: true }); } catch (err) { firstLink.focus(); }
          }, 40);
        }
      }
    });
    document.addEventListener("click", function (e) {
      if (!mobileNavDrawer.classList.contains("open")) return;
      if (mobileNavDrawer.contains(e.target) || mobileNavToggle.contains(e.target)) return;
      closeMobileDrawer(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNavDrawer.classList.contains("open")) {
        closeMobileDrawer(true);
      }
    });
  }

  // ── 1b. "Solutions" Dropdown (desktop nav; hover/focus handled in CSS, click for touch/keyboard) ──
  var navDropdowns = document.querySelectorAll(".nav-dropdown");
  var closeNavDropdowns = function () {
    navDropdowns.forEach(function (dd) {
      dd.classList.remove("open");
      var t = dd.querySelector(".nav-dropdown-toggle");
      if (t) t.setAttribute("aria-expanded", "false");
    });
  };
  navDropdowns.forEach(function (dd) {
    var toggle = dd.querySelector(".nav-dropdown-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !dd.classList.contains("open");
      closeNavDropdowns();
      if (willOpen) {
        dd.classList.add("open");
        toggle.setAttribute("aria-expanded", "true");
      }
    });
  });
  if (navDropdowns.length) {
    document.addEventListener("click", closeNavDropdowns);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNavDropdowns();
    });
  }

  var revealTarget = function (target) {
    if (!target) return;
    // Open any ancestor <details>
    var det = target.closest ? target.closest("details") : null;
    while (det) {
      det.open = true;
      det = det.parentElement && det.parentElement.closest ? det.parentElement.closest("details") : null;
    }
    // Activate any controlling tab if target is (or is inside) a tabpanel
    var panel = target.getAttribute && target.getAttribute("role") === "tabpanel"
      ? target
      : (target.closest ? target.closest('[role="tabpanel"]') : null);
    if (panel && panel.id) {
      var tabBtn = document.querySelector('[role="tab"][aria-controls="' + panel.id + '"]');
      if (tabBtn) tabBtn.click();
    }
  };

  // ── 2. Smooth Anchor Scrolling & Quote CTA Tracking ──
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      var target = document.querySelector(targetId);
      if (targetId === "#contact" || targetId === "#demo") {
        trackEvent("quote_cta_click", {
          event_category: "Quote Funnel",
          event_label: pageTag,
          cta_location: inferCtaLocation(this),
          cta_text: (this.textContent || "").trim().slice(0, 60),
          target_section: targetId.slice(1)
        });
      }
      if (target) {
        e.preventDefault();
        revealTarget(target);
        var scrollNode = target.getAttribute && target.getAttribute("role") === "tabpanel" && target.closest("[data-tab-group]")
          ? target.closest("[data-tab-group]")
          : target;
        scrollNode.scrollIntoView({ behavior: scrollBehavior() });
        closeMobileDrawer(false);
        if (targetId === "#contact" || targetId === "#demo") {
          window.setTimeout(function () {
            focusFirstFormField(target);
          }, 420);
        }
      }
    });
  });

  // ── 3. Render Native Multispectral Demo Form (No Jotform Iframe / Branding) ──
  var demoContainer = document.querySelector('[data-corvus-embed="multispectral-demo"]');
  if (demoContainer) {
    demoContainer.innerHTML =
      '<div class="corvus-demo-form-card">' +
        '<form id="multispectral-demo-form" action="#demo" method="post" enctype="multipart/form-data" accept-charset="utf-8" autocomplete="on" data-corvus-form="multispectral" data-source="multispectral">' +
          '<input type="hidden" name="formID" value="">' +
          '<input type="hidden" name="uploadServerUrl" value="https://upload.jotform.com/upload">' +
          '<input type="hidden" class="simple_spc" name="simple_spc" value="">' +
          '<div class="cdf-group">' +
            '<span class="cdf-label">Which best describes you?</span>' +
            '<div class="cdf-choices cdf-stack">' +
              '<label class="cdf-choice"><input type="radio" data-field-key="whichBest" name="q3_whichBest" value="I\'d like to schedule my FREE 50-acre demonstration" checked><span>I\'d like to schedule my FREE 50-acre demonstration</span></label>' +
              '<label class="cdf-choice"><input type="radio" data-field-key="whichBest" name="q3_whichBest" value="I\'m just curious and have a few questions"><span>I\'m just curious and have a few questions</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="cdf-row">' +
            '<div class="cdf-group">' +
              '<label class="cdf-label" for="ms_first_name">First Name *</label>' +
              '<input type="text" id="ms_first_name" data-field-key="firstName" name="q5_name[first]" placeholder="First name" autocomplete="given-name" required>' +
            '</div>' +
            '<div class="cdf-group">' +
              '<label class="cdf-label" for="ms_last_name">Last Name *</label>' +
              '<input type="text" id="ms_last_name" data-field-key="lastName" name="q5_name[last]" placeholder="Last name" autocomplete="family-name" required>' +
            '</div>' +
          '</div>' +
          '<div class="cdf-row">' +
            '<div class="cdf-group">' +
              '<label class="cdf-label" for="ms_email">Email *</label>' +
              '<input type="email" id="ms_email" data-field-key="email" name="q6_email" placeholder="you@farm.com" autocomplete="email" required>' +
            '</div>' +
            '<div class="cdf-group">' +
              '<label class="cdf-label" for="ms_phone">Phone Number</label>' +
              '<input type="tel" id="ms_phone" data-field-key="phone" name="q7_phoneNumber[full]" placeholder="(281) 555-0199" autocomplete="tel">' +
            '</div>' +
          '</div>' +
          '<div class="cdf-group">' +
            '<span class="cdf-label">Preferred Method of Communication</span>' +
            '<div class="cdf-choices">' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="preferredMethod" name="q35_preferredMethod[]" value="Phone call"><span>Phone call</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="preferredMethod" name="q35_preferredMethod[]" value="Text message"><span>Text message</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="preferredMethod" name="q35_preferredMethod[]" value="Email"><span>Email</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="cdf-row">' +
            '<div class="cdf-group">' +
              '<label class="cdf-label" for="ms_acres">Estimated Acreage</label>' +
              '<input type="text" id="ms_acres" data-field-key="acreage" name="q34_estimatedAcreage" placeholder="e.g. 50 acres demo / 800 acres total">' +
            '</div>' +
            '<div class="cdf-group">' +
              '<label class="cdf-label" for="ms_location">Field Location</label>' +
              '<input type="text" id="ms_location" data-field-key="location" name="q33_location" placeholder="County, town, address, or coordinates">' +
            '</div>' +
          '</div>' +
          '<div class="cdf-group">' +
            '<span class="cdf-label">Crops</span>' +
            '<div class="cdf-choices">' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="crops" name="q9_crops[]" value="Cotton"><span>Cotton</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="crops" name="q9_crops[]" value="Corn"><span>Corn</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="crops" name="q9_crops[]" value="Rice"><span>Rice</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="crops" name="q9_crops[]" value="Sorghum"><span>Sorghum</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="crops" name="q9_crops[]" value="Hay"><span>Hay</span></label>' +
              '<label class="cdf-choice"><input type="checkbox" data-field-key="crops" name="q9_crops[]" value="Trees"><span>Trees</span></label>' +
            '</div>' +
          '</div>' +
          '<div class="cdf-group">' +
            '<label class="cdf-label" for="ms_comments">Comments (optional)</label>' +
            '<textarea id="ms_comments" data-field-key="comments" name="q10_commentsoptional" placeholder="Anything else you want to add about your fields or timing…"></textarea>' +
          '</div>' +
          '<div style="display:none">Should be Empty: <input type="text" name="website" value=""></div>' +
          '<button type="submit" class="cdf-submit" id="multispectral-form-submit">Request Free 50-Acre Demo</button>' +
          '<p class="cdf-note">No strings attached. Typical response time: 2–4 business hours.</p>' +
        '</form>' +
      '</div>';
  }

  // ── 4. Hydrate All Native Quote & Demo Forms with Seamless Background Submission ──
  var readFieldValue = function (form, key) {
    var els = form.querySelectorAll('[data-field-key="' + key + '"]');
    if (!els.length) return "";
    if (els[0].type === "checkbox" || els[0].type === "radio") {
      var checked = [];
      els.forEach(function (el) {
        if (el.checked) checked.push(el.value);
      });
      return checked.join(", ");
    }
    if (els[0].type === "file") {
      var names = [];
      if (els[0].files) {
        for (var i = 0; i < els[0].files.length; i++) names.push(els[0].files[i].name);
      }
      return names.length ? names.join(", ") + " (attach file to email)" : "";
    }
    return (els[0].value || "").trim();
  };

  var extractLeadUserData = function (form) {
    var email = readFieldValue(form, "email");
    var phone = readFieldValue(form, "phone");
    var contact = readFieldValue(form, "contact");
    if (!email && contact && contact.indexOf("@") !== -1) {
      email = contact;
    } else if (!phone && contact) {
      phone = contact;
    }
    return {
      email: email,
      phone: phone,
      fullName: readFieldValue(form, "name"),
      firstName: readFieldValue(form, "firstName"),
      lastName: readFieldValue(form, "lastName"),
      serviceType: readFieldValue(form, "serviceType")
    };
  };

  var syncCombinedContactField = function (form) {
    if (!form) return;
    var contactInput = form.querySelector('input[type="hidden"][data-field-key="contact"]');
    if (!contactInput) return;
    var emailVal = readFieldValue(form, "email");
    var phoneVal = readFieldValue(form, "phone");
    if (emailVal || phoneVal) {
      contactInput.value = [emailVal, phoneVal].filter(Boolean).join(" | ");
    }
  };

  var buildMailtoFallback = function (form, source) {
    syncCombinedContactField(form);
    var lines = ["Corvus Labs Quote Request (" + source + ")", "----------------------------------------"];
    var fullName = readFieldValue(form, "name") || [readFieldValue(form, "firstName"), readFieldValue(form, "lastName")].filter(Boolean).join(" ");
    var emailVal = readFieldValue(form, "email");
    var phoneVal = readFieldValue(form, "phone");
    var contactVal = (emailVal || phoneVal) ? "" : readFieldValue(form, "contact");
    var pairs = [
      ["Inquiry Type", readFieldValue(form, "whichBest")],
      ["Name", fullName],
      ["Email", emailVal],
      ["Phone", phoneVal],
      ["Preferred Contact", readFieldValue(form, "preferredMethod")],
      ["Job Title", readFieldValue(form, "jobTitle")],
      ["Company", readFieldValue(form, "company")],
      ["Phone / Email", contactVal],
      ["Service Type", readFieldValue(form, "serviceType")],
      ["Location", readFieldValue(form, "location")],
      ["Approximate Size / Acreage", readFieldValue(form, "size") || readFieldValue(form, "acreage")],
      ["Crops", readFieldValue(form, "crops")],
      ["Deliverables", readFieldValue(form, "deliverables")],
      ["Boundary File", readFieldValue(form, "boundaryFile")],
      ["Project Details", readFieldValue(form, "details") || readFieldValue(form, "additionalRequirements") || readFieldValue(form, "comments")]
    ];
    pairs.forEach(function (p) {
      if (p[1]) lines.push(p[0] + ": " + p[1]);
    });
    if (typeof analytics.getAttributionSummary === "function") {
      var attrSummary = analytics.getAttributionSummary();
      if (attrSummary) lines.push("Attribution: " + attrSummary);
    }

    var emails = Array.isArray(cfg.contactEmails) && cfg.contactEmails.length
      ? cfg.contactEmails
      : ["cchandler@corvuslabs.org", "curtis@corvuslabs.org"];
    var primaryEmail = emails[0];
    var ccParam = emails.length > 1 ? "cc=" + encodeURIComponent(emails.slice(1).join(",")) + "&" : "";
    var subject = encodeURIComponent("Corvus Labs Inquiry — " + source.toUpperCase());
    var body = encodeURIComponent(lines.join("\n"));
    return "mailto:" + primaryEmail + "?" + ccParam + "subject=" + subject + "&body=" + body;
  };

  // Pre-select service type if ?service=... is passed in URL (helpful for ad landing links)
  var applyServiceQueryParam = function (form) {
    var select = form.querySelector('select[data-field-key="serviceType"]');
    if (!select) return;
    var q = new URLSearchParams(window.location.search || "").get("service");
    if (!q) return;
    var needle = q.trim().toLowerCase();
    for (var i = 0; i < select.options.length; i++) {
      if (select.options[i].value.toLowerCase().indexOf(needle) !== -1) {
        select.selectedIndex = i;
        break;
      }
    }
  };

  var bindFormFunnelTracking = function (form, formKind, source) {
    var formIdAttr = form.id || formKind;
    var viewed = false;
    var started = false;
    var submitted = false;
    var lastFieldTouched = "";

    var countFilledFields = function () {
      var seen = {};
      var filled = 0;
      form.querySelectorAll('[data-field-key]').forEach(function (el) {
        var key = el.getAttribute("data-field-key");
        if (!key || seen[key]) return;
        seen[key] = true;
        if (readFieldValue(form, key)) filled += 1;
      });
      return filled;
    };

    if ("IntersectionObserver" in window) {
      var viewObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!viewed && entry.isIntersecting) {
            viewed = true;
            trackEvent("quote_form_view", {
              event_category: "Quote Funnel",
              event_label: source,
              form_id: formIdAttr,
              form_kind: formKind,
              source_page: source
            });
            viewObserver.disconnect();
          }
        });
      }, { threshold: 0.3 });
      viewObserver.observe(form);
    }

    var onInteract = function (ev) {
      var target = ev.target;
      if (!target || !target.getAttribute) return;
      var fieldKey = target.getAttribute("data-field-key") || target.name || "";
      if (fieldKey) lastFieldTouched = fieldKey;
      if (!started && target.type !== "hidden" && target.name !== "website") {
        started = true;
        trackEvent("quote_form_start", {
          event_category: "Quote Funnel",
          event_label: source,
          form_id: formIdAttr,
          form_kind: formKind,
          source_page: source,
          first_field: lastFieldTouched
        });
      }
    };
    form.addEventListener("focusin", onInteract);
    form.addEventListener("change", onInteract);

    window.addEventListener("pagehide", function () {
      if (started && !submitted) {
        trackEvent("quote_form_abandon", {
          event_category: "Quote Funnel",
          event_label: source,
          form_id: formIdAttr,
          form_kind: formKind,
          source_page: source,
          last_field: lastFieldTouched,
          filled_fields_count: countFilledFields(),
          transport_type: "beacon"
        });
      }
    });

    return {
      markSubmitted: function () {
        submitted = true;
      }
    };
  };

  var showSuccessPanel = function (form, formKind) {
    var existing = form.parentNode.querySelector(".corvus-form-success");
    if (existing) existing.remove();

    var isHome = pageTag === "home" || window.location.pathname === "/" || window.location.pathname === "/index.html";
    var isDemo = formKind === "multispectral";
    var isTimber = pageTag === "timber" || (form && form.getAttribute("data-source") === "timber");
    var phoneDisplay = cfg.contactPhoneDisplay || "(302) 601-1586";
    var phoneHref = cfg.contactPhoneHref || "tel:3026011586";
    var primaryEmail = isTimber
      ? "curtis@corvuslabs.org"
      : ((Array.isArray(cfg.contactEmails) && cfg.contactEmails[0]) || "cchandler@corvuslabs.org");

    var panel = document.createElement("div");
    panel.className = "corvus-form-success";
    panel.setAttribute("role", "status");
    panel.setAttribute("aria-live", "polite");
    var headingText = isDemo ? "Demo Request Received!" : (isTimber ? "Thanks, we've got it." : "Request Received!");
    var bodyHtml = isTimber
      ? "<p>We'll review your property and send your written quote within <strong>2–4 business hours</strong>. In the meantime, if you have a plat, deed map, or appraisal-district map, reply to the confirmation email with the file attached.</p>"
      : "<p>Thank you for reaching out to Corvus Labs. Our flight operations team has your details and will follow up within <strong>2–4 business hours</strong>.</p>";
    var metaHtml = isTimber
      ? '<p class="corvus-success-meta">Questions? Call <a href="' + phoneHref + '">' + phoneDisplay + '</a> or email <a href="mailto:' + primaryEmail + '">' + primaryEmail + '</a>.</p>'
      : '<p class="corvus-success-meta">Need an urgent response? Call <a href="' + phoneHref + '">' + phoneDisplay + '</a> or email <a href="mailto:' + primaryEmail + '">' + primaryEmail + '</a>.</p>';
    panel.innerHTML =
      '<div class="corvus-form-success-icon" aria-hidden="true">' +
        '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
      '</div>' +
      '<h3>' + headingText + '</h3>' +
      bodyHtml +
      '<div class="corvus-success-actions">' +
        '<button type="button" class="corvus-success-btn primary" data-corvus-reset>Submit Another Request</button>' +
        (isHome
          ? '<a href="#" class="corvus-success-btn secondary" data-corvus-top>Back to Top</a>'
          : '<a href="/" class="corvus-success-btn secondary">Return to Homepage</a>') +
      '</div>' +
      metaHtml;

    form.style.display = "none";
    form.parentNode.insertBefore(panel, form.nextSibling);

    var resetBtn = panel.querySelector("[data-corvus-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        var notice = form.querySelector(".corvus-form-notice");
        if (notice) notice.classList.remove("visible");
        panel.remove();
        form.style.display = "";
        form.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
      });
    }

    var topBtn = panel.querySelector("[data-corvus-top]");
    if (topBtn) {
      topBtn.addEventListener("click", function (ev) {
        ev.preventDefault();
        window.scrollTo({ top: 0, behavior: scrollBehavior() });
      });
    }

    panel.scrollIntoView({ behavior: scrollBehavior(), block: "center" });
  };

  // ── 3b. Quick-Quote Modal (for instant above-the-fold conversion on service pages & home) ──
  var quickQuoteDialog = null;
  var hasContactSection = Boolean(document.getElementById("contact"));
  if (hasContactSection && pageTag !== "multispectral" && typeof document.createElement === "function") {
    var SERVICE_MAP = {
      lidar: "Aerial LiDAR Scanning",
      timber: "Aerial LiDAR Scanning",
      thermal: "Thermal Inspection (Roof, Solar, Electrical)",
      solar: "Thermal Inspection (Roof, Solar, Electrical)",
      photogrammetry: "Photogrammetry / 2D Orthomosaic & Earthwork",
      homebuilders: "Photogrammetry / 2D Orthomosaic & Earthwork",
      "christmas-trees": "Photogrammetry / 2D Orthomosaic & Earthwork",
      nurseries: "Photogrammetry / 2D Orthomosaic & Earthwork",
      inspection: "Aerial Visual Inspection",
      vineyards: "Multispectral / Ag Mapping",
      video: "Aerial Videography & FPV",
      home: "Not Sure — Need a Recommendation"
    };
    var mappedService = SERVICE_MAP[pageTag] || "Not Sure — Need a Recommendation";

    quickQuoteDialog = document.createElement("dialog");
    quickQuoteDialog.id = "corvusQuickQuoteDialog";
    quickQuoteDialog.className = "corvus-quick-quote-dialog";
    quickQuoteDialog.setAttribute("aria-labelledby", "corvusQuickQuoteTitle");
    quickQuoteDialog.innerHTML =
      '<div class="corvus-qq-head">' +
        '<div>' +
          '<h3 id="corvusQuickQuoteTitle">Get a 2–4 Hour Quote</h3>' +
          '<p>Quick 4-field request — no spam, direct to our Spring &amp; Huntsville flight crew.</p>' +
        '</div>' +
        '<button type="button" class="corvus-qq-close" id="corvusQuickQuoteClose" aria-label="Close quote modal">&times;</button>' +
      '</div>' +
      '<form id="quick-quote-form" action="#contact" method="post" enctype="multipart/form-data" accept-charset="utf-8" autocomplete="on" data-corvus-form="general" data-source="' + pageTag + '_modal">' +
        '<input type="hidden" name="formID" value="">' +
        '<input type="hidden" name="q6_sourcePage" data-field-key="sourcePage" value="' + pageTag + ' (quick-quote modal)">' +
        '<input type="hidden" name="q10_serviceType" data-field-key="serviceType" value="' + mappedService + '">' +
        '<input type="hidden" name="uploadServerUrl" value="https://upload.jotform.com/upload">' +
        '<input type="hidden" class="simple_spc" name="simple_spc" value="">' +
        '<div class="corvus-qq-group">' +
          '<label for="qq_name">Name *</label>' +
          '<input type="text" id="qq_name" name="q3_name" data-field-key="name" placeholder="Your name" required>' +
        '</div>' +
        '<div class="corvus-qq-row">' +
          '<div class="corvus-qq-group">' +
            '<label for="qq_email">Email *</label>' +
            '<input type="email" id="qq_email" name="q4_email" data-field-key="email" placeholder="you@company.com" required>' +
          '</div>' +
          '<div class="corvus-qq-group">' +
            '<label for="qq_phone">Phone (optional)</label>' +
            '<input type="tel" id="qq_phone" name="q5_phoneNumber[full]" data-field-key="phone" placeholder="(936) 555-0199">' +
          '</div>' +
        '</div>' +
        '<div class="corvus-qq-group">' +
          '<label for="qq_details">City, Approx. Size &amp; Project Details *</label>' +
          '<textarea id="qq_details" name="q9_projectDetails" data-field-key="details" placeholder="Where is the site, roughly how large, and what do you need?" required></textarea>' +
        '</div>' +
        '<div style="display:none">Should be Empty: <input type="text" name="website" value=""></div>' +
        '<button type="submit" class="corvus-qq-submit" id="quick-quote-submit">Send Quick Quote Request</button>' +
        '<div class="corvus-qq-foot">' +
          '<a href="#contact" id="corvusQqFullFormLink">Need detailed options or boundary upload? Jump to full form &darr;</a>' +
        '</div>' +
      '</form>';
    document.body.appendChild(quickQuoteDialog);

    var openQuickQuote = function (triggerEl) {
      if (!quickQuoteDialog || typeof quickQuoteDialog.showModal !== "function") return false;
      closeMobileDrawer(false);
      trackEvent("quote_cta_click", {
        event_category: "Quote Funnel",
        event_label: pageTag,
        cta_location: inferCtaLocation(triggerEl) + "_modal",
        cta_text: (triggerEl && triggerEl.textContent ? triggerEl.textContent : "Get a Quote").trim().slice(0, 60),
        target_section: "quick_quote_modal"
      });
      if (!quickQuoteDialog.open) quickQuoteDialog.showModal();
      var firstField = quickQuoteDialog.querySelector("#qq_name");
      if (firstField && typeof firstField.focus === "function") {
        window.setTimeout(function () {
          try { firstField.focus({ preventScroll: true }); } catch (err) { firstField.focus(); }
        }, 60);
      }
      return true;
    };

    var qqCloseBtn = document.getElementById("corvusQuickQuoteClose");
    if (qqCloseBtn) {
      qqCloseBtn.addEventListener("click", function () {
        if (quickQuoteDialog.open) quickQuoteDialog.close();
      });
    }
    quickQuoteDialog.addEventListener("click", function (ev) {
      if (ev.target === quickQuoteDialog && quickQuoteDialog.open) {
        quickQuoteDialog.close();
      }
    });
    var qqJumpLink = document.getElementById("corvusQqFullFormLink");
    if (qqJumpLink) {
      qqJumpLink.addEventListener("click", function (ev) {
        ev.preventDefault();
        if (quickQuoteDialog.open) quickQuoteDialog.close();
        var contactEl = document.getElementById("contact");
        if (contactEl) {
          contactEl.scrollIntoView({ behavior: scrollBehavior() });
          window.setTimeout(function () { focusFirstFormField(contactEl); }, 420);
        }
      });
    }

    // Wire desktop header "Get a Quote" button to open modal
    document.querySelectorAll('header .nav-btn[href="#contact"]').forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        if (typeof quickQuoteDialog.showModal === "function") {
          ev.preventDefault();
          ev.stopImmediatePropagation();
          openQuickQuote(btn);
        }
      }, true);
    });
  }

  var anyFormSubmitted = false;

  document.querySelectorAll("form[data-corvus-form]").forEach(function (form) {
    var formKind = form.getAttribute("data-corvus-form"); // "general", "lidar", or "multispectral"
    var source = form.getAttribute("data-source") || formKind;
    var configKey = formKind === "lidar"
      ? "lidarQuoteFormId"
      : (formKind === "multispectral" ? "multispectralDemoFormId" : "generalQuoteFormId");
    var fieldMapKey = formKind === "lidar"
      ? "lidarFields"
      : (formKind === "multispectral" ? "multispectralFields" : "generalFields");
    var formId = (cfg[configKey] || "").trim();
    var isLive = isValidJotformId(formId);
    var fieldMap = cfg[fieldMapKey] || {};

    form.querySelectorAll("[data-field-key]").forEach(function (el) {
      var key = el.getAttribute("data-field-key");
      if (key && fieldMap[key]) {
        el.setAttribute("name", fieldMap[key]);
      }
    });
    applyServiceQueryParam(form);

    var formIdInput = form.querySelector('input[name="formID"]');
    var spcInput = form.querySelector('input[name="simple_spc"]');
    var endpoint = isLive ? "https://submit.jotform.com/submit/" + formId : "";

    if (isLive) {
      form.setAttribute("action", endpoint);
      form.setAttribute("name", "form_" + formId);
      if (formIdInput) formIdInput.value = formId;
      if (spcInput) spcInput.value = formId + "-" + formId;
    } else {
      form.setAttribute("action", "#contact");
      if (formIdInput) formIdInput.value = formId;
      if (spcInput) spcInput.value = "";
    }

    var funnel = bindFormFunnelTracking(form, formKind, source);
    var isSubmitting = false;
    var conversionSent = false;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isSubmitting) return;

      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        if (typeof form.reportValidity === "function") form.reportValidity();
        return;
      }

      // Honeypot spam trap: silently confirm without sending
      var honeypot = form.querySelector('input[name="website"]');
      if (honeypot && honeypot.value.trim() !== "") {
        showSuccessPanel(form, formKind);
        return;
      }

      if (!isLive) {
        var mailtoHref = buildMailtoFallback(form, source);
        var notice = form.querySelector(".corvus-form-notice");
        if (!notice) {
          notice = document.createElement("div");
          notice.className = "corvus-form-notice";
          notice.setAttribute("role", "status");
          form.appendChild(notice);
        }
        notice.innerHTML =
          '<h4>Send Your Inquiry Directly</h4>' +
          '<p>You can send your inquiry directly to Curtis &amp; Cody right now with your details pre-filled:</p>' +
          '<div class="corvus-notice-actions">' +
            '<a class="corvus-notice-btn primary" data-corvus-fallback-email href="' + mailtoHref + '">Send Pre-Filled Email</a>' +
            '<a class="corvus-notice-btn secondary" href="' + (cfg.contactPhoneHref || "tel:3026011586") + '">Call ' + (cfg.contactPhoneDisplay || "(302) 601-1586") + '</a>' +
          '</div>';
        notice.classList.add("visible");
        notice.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
        return;
      }

      var submitBtn = form.querySelector('button[type="submit"], input[type="submit"]');
      var originalBtnText = submitBtn ? (submitBtn.tagName === "INPUT" ? submitBtn.value : submitBtn.textContent) : "";
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        if (submitBtn.tagName === "INPUT") submitBtn.value = "Sending…";
        else submitBtn.textContent = "Sending…";
      }

      // Attach Google Ads / UTM attribution to hidden source field for Jotform visibility
      var sourceInput = form.querySelector('[data-field-key="sourcePage"], input[name="submitSource"]');
      var originalSourceVal = sourceInput ? sourceInput.value : "";
      if (sourceInput && typeof analytics.getAttributionSummary === "function") {
        var attr = analytics.getAttributionSummary();
        if (attr) {
          sourceInput.value = (originalSourceVal ? originalSourceVal + " | " : "") + attr;
          if (sourceInput.value.length > 240) {
            sourceInput.value = sourceInput.value.slice(0, 240);
          }
        }
      }

      syncCombinedContactField(form);
      var leadData = extractLeadUserData(form);
      var formData = new FormData(form);
      if (sourceInput) sourceInput.value = originalSourceVal;

      var detailsEl = form.querySelector('[data-field-key="details"]');
      var originalDetailsVal = detailsEl && form.getAttribute("data-original-details") !== null
        ? form.getAttribute("data-original-details")
        : null;

      fetch(endpoint, {
        method: "POST",
        body: formData,
        mode: "no-cors"
      })
        .then(function () {
          if (detailsEl && originalDetailsVal !== null) {
            detailsEl.value = originalDetailsVal;
            form.removeAttribute("data-original-details");
          }
          funnel.markSubmitted();
          anyFormSubmitted = true;
          var mobileBar = document.getElementById("corvusMobileQuoteBar");
          if (mobileBar) mobileBar.classList.remove("visible");

          if (!conversionSent) {
            conversionSent = true;
            if (typeof analytics.trackQuoteConversion === "function") {
              analytics.trackQuoteConversion({
                formId: form.id || formKind,
                formKind: formKind,
                sourcePage: source,
                serviceType: leadData.serviceType || source,
                email: leadData.email,
                phone: leadData.phone,
                fullName: leadData.fullName,
                firstName: leadData.firstName,
                lastName: leadData.lastName
              });
            } else if (typeof window.gtag === "function") {
              window.gtag("event", "conversion_event_submit_lead_form", {
                event_label: source
              });
            }
          }
          showSuccessPanel(form, formKind);
        })
        .catch(function () {
          trackEvent("quote_form_network_error", {
            event_category: "Quote Funnel",
            event_label: source,
            form_id: form.id || formKind
          });
          var mailtoHref = buildMailtoFallback(form, source);
          var notice = form.querySelector(".corvus-form-notice");
          if (!notice) {
            notice = document.createElement("div");
            notice.className = "corvus-form-notice";
            notice.setAttribute("role", "alert");
            form.appendChild(notice);
          }
          notice.innerHTML =
            '<h4>Connection Issue — Let\'s Still Get Your Quote</h4>' +
            '<p>We couldn\'t reach the submission server from your network. Click below to send your pre-filled inquiry directly by email, or call us right away:</p>' +
            '<div class="corvus-notice-actions">' +
              '<a class="corvus-notice-btn primary" data-corvus-fallback-email href="' + mailtoHref + '">Send Pre-Filled Email</a>' +
              '<a class="corvus-notice-btn secondary" href="' + (cfg.contactPhoneHref || "tel:3026011586") + '">Call ' + (cfg.contactPhoneDisplay || "(302) 601-1586") + '</a>' +
            '</div>';
          notice.classList.add("visible");
          notice.scrollIntoView({ behavior: scrollBehavior(), block: "nearest" });
          if (detailsEl && originalDetailsVal !== null) {
            detailsEl.value = originalDetailsVal;
            form.removeAttribute("data-original-details");
          }
        })
        .finally(function () {
          isSubmitting = false;
          if (submitBtn) {
            submitBtn.disabled = false;
            if (submitBtn.tagName === "INPUT") submitBtn.value = originalBtnText;
            else submitBtn.textContent = originalBtnText;
          }
        });
    });
  });

  // ── 5. GA4 & Google Ads Contact Clicks + Scroll Depth + Mobile Quote Bar ──
  document.addEventListener("click", function (e) {
    var fallbackBtn = e.target && e.target.closest ? e.target.closest("[data-corvus-fallback-email]") : null;
    if (fallbackBtn) {
      trackEvent("quote_fallback_email_click", {
        event_category: "Quote Funnel",
        event_label: pageTag
      });
      return;
    }

    var telLink = e.target && e.target.closest ? e.target.closest('a[href^="tel:"]') : null;
    if (telLink) {
      var callLoc = inferCtaLocation(telLink);
      if (typeof analytics.trackCallClick === "function") {
        analytics.trackCallClick(callLoc, pageTag);
      } else {
        trackEvent("contact_call_click", {
          event_category: "Direct Contact",
          event_label: pageTag,
          cta_location: callLoc
        });
      }
      return;
    }

    var mailLink = e.target && e.target.closest ? e.target.closest('a[href^="mailto:"]') : null;
    if (mailLink) {
      trackEvent("contact_email_click", {
        event_category: "Direct Contact",
        event_label: pageTag,
        cta_location: inferCtaLocation(mailLink)
      });
    }
  });

  // Lightweight Scroll Depth Milestones (25 / 50 / 75 / 90%)
  var scrollMilestones = [25, 50, 75, 90];
  var reachedMilestones = {};
  var onScrollDepth = function () {
    var docEl = document.documentElement;
    var scrollTop = window.pageYOffset || docEl.scrollTop || 0;
    var scrollable = (docEl.scrollHeight || 0) - (window.innerHeight || 0);
    if (scrollable <= 0) return;
    var pct = Math.round((scrollTop / scrollable) * 100);
    scrollMilestones.forEach(function (m) {
      if (!reachedMilestones[m] && pct >= m) {
        reachedMilestones[m] = true;
        trackEvent("scroll_depth", {
          event_category: "Engagement",
          event_label: pageTag,
          percent_scrolled: m
        });
      }
    });
  };
  window.addEventListener("scroll", onScrollDepth, { passive: true });

  // Form usability: mobile keyboards and browser autofill
  (function () {
    var hints = [
      [/^q3_name$|^q8_name$/, "name"],
      [/^q5_name\[first\]$/, "given-name"],
      [/^q5_name\[last\]$/, "family-name"],
      [/^q4_email$|^q6_email$/, "email"],
      [/^q5_phoneNumber\[full\]$|^q7_phoneNumber\[full\]$/, "tel"],
      [/^q9_jobTitle$/, "organization-title"],
      [/^q11_company$/, "organization"]
    ];
    document.querySelectorAll("form input[name]").forEach(function (inp) {
      var nm = inp.getAttribute("name") || "";
      if (inp.getAttribute("autocomplete")) return;
      for (var i = 0; i < hints.length; i++) {
        if (hints[i][0].test(nm)) { inp.setAttribute("autocomplete", hints[i][1]); break; }
      }
      if (/^q8_approximateSize$|^q5_numberOf$|^q34_estimatedAcreage$/.test(nm)) inp.setAttribute("inputmode", "text");
      if (/^q5_numberOf$/.test(nm)) inp.setAttribute("inputmode", "decimal");
    });
  })();

  // Floating Mobile Quote CTA Bar (shows after scrolling past hero, hides when form is in view)
  var quoteSection = document.getElementById("contact") || document.getElementById("demo");
  if (quoteSection && typeof document.createElement === "function") {
    var isDemoPage = pageTag === "multispectral";
    var isTimberPage = pageTag === "timber";
    var mobileTitle = isDemoPage
      ? "Free 50-Acre Demo"
      : (isTimberPage ? "Instant Timber Price" : "Need a Drone Quote?");
    var mobileSub = isTimberPage
      ? "Written quote in 1 business day"
      : "Reply in 2–4 business hours";
    var mobileCtaHref = isTimberPage ? "#estimate" : "#" + quoteSection.id;
    var mobileCtaLabel = isDemoPage
      ? "Claim Demo"
      : (isTimberPage ? "Get Price" : "Get a Quote");
    var bar = document.createElement("div");
    bar.id = "corvusMobileQuoteBar";
    bar.className = "corvus-mobile-quote-bar";
    bar.innerHTML =
      '<div class="corvus-mobile-quote-meta">' +
        '<strong>' + mobileTitle + '</strong>' +
        '<span>' + mobileSub + '</span>' +
      '</div>' +
      '<a href="' + mobileCtaHref + '" class="corvus-mobile-quote-cta">' + mobileCtaLabel + '</a>';
    document.body.appendChild(bar);

    var targetScrollSection = (isTimberPage && document.getElementById("estimate")) || quoteSection;
    var barLink = bar.querySelector("a");
    if (barLink) {
      barLink.addEventListener("click", function (ev) {
        if (quickQuoteDialog && typeof quickQuoteDialog.showModal === "function" && pageTag !== "multispectral" && pageTag !== "lidar" && pageTag !== "timber") {
          ev.preventDefault();
          trackEvent("quote_cta_click", {
            event_category: "Quote Funnel",
            event_label: pageTag,
            cta_location: "mobile_sticky_bar",
            cta_text: (barLink.textContent || "").trim(),
            target_section: "quick_quote_modal"
          });
          if (!quickQuoteDialog.open) quickQuoteDialog.showModal();
          var qName = quickQuoteDialog.querySelector("#qq_name");
          if (qName) window.setTimeout(function () { try { qName.focus({ preventScroll: true }); } catch (err) { qName.focus(); } }, 60);
          return;
        }
        ev.preventDefault();
        trackEvent("quote_cta_click", {
          event_category: "Quote Funnel",
          event_label: pageTag,
          cta_location: "mobile_sticky_bar",
          cta_text: (barLink.textContent || "").trim(),
          target_section: targetScrollSection.id
        });
        targetScrollSection.scrollIntoView({ behavior: scrollBehavior() });
        window.setTimeout(function () {
          focusFirstFormField(targetScrollSection);
        }, 420);
      });
    }

    var formVisible = false;
    var footerVisible = false;
    var isObservedFormRendered = function () {
      var innerForm = quoteSection.querySelector("form");
      if (!innerForm) return true;
      return innerForm.offsetParent !== null;
    };
    var updateMobileBar = function () {
      var activeFormInView = formVisible && isObservedFormRendered();
      if (anyFormSubmitted || activeFormInView || footerVisible) {
        bar.classList.remove("visible");
        return;
      }
      var y = window.pageYOffset || document.documentElement.scrollTop || 0;
      if (y > 320) bar.classList.add("visible");
      else bar.classList.remove("visible");
    };

    if ("IntersectionObserver" in window) {
      var quoteObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          formVisible = entry.isIntersecting;
          updateMobileBar();
        });
      }, { threshold: 0, rootMargin: "0px 0px -90px 0px" });
      quoteObs.observe(quoteSection);
      var footerEl = document.querySelector("footer");
      if (footerEl) {
        var footerObs = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            footerVisible = entry.isIntersecting;
            updateMobileBar();
          });
        }, { threshold: 0, rootMargin: "0px 0px -90px 0px" });
        footerObs.observe(footerEl);
      }
    }
    window.addEventListener("scroll", updateMobileBar, { passive: true });
  }

  // ── 4. Deliverable Lightbox & Tab Switcher ──
  var lightbox = document.getElementById("corvusLightbox");
  if (!lightbox && typeof document.createElement === "function") {
    lightbox = document.createElement("dialog");
    lightbox.id = "corvusLightbox";
    lightbox.className = "corvus-lightbox";
    lightbox.setAttribute("aria-label", "Enlarged deliverable preview");
    lightbox.innerHTML =
      '<div class="corvus-lightbox-head">' +
        '<strong id="corvusLightboxTitle">Deliverable Preview</strong>' +
        '<button type="button" class="corvus-lightbox-close" id="corvusLightboxClose" aria-label="Close preview">Close</button>' +
      '</div>' +
      '<img id="corvusLightboxImg" src="" alt="">' +
      '<p class="corvus-lightbox-caption" id="corvusLightboxCaption"></p>';
    document.body.appendChild(lightbox);
  }

  var lbImg = document.getElementById("corvusLightboxImg");
  var lbTitle = document.getElementById("corvusLightboxTitle");
  var lbCaption = document.getElementById("corvusLightboxCaption");
  var lbClose = document.getElementById("corvusLightboxClose");

  document.querySelectorAll("[data-lightbox-src]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!lightbox || typeof lightbox.showModal !== "function" || !lbImg) return;
      lbImg.src = btn.getAttribute("data-lightbox-src") || "";
      lbImg.alt = btn.getAttribute("data-lightbox-alt") || "";
      if (lbTitle) lbTitle.textContent = btn.getAttribute("data-lightbox-title") || "Deliverable Preview";
      if (lbCaption) lbCaption.textContent = btn.getAttribute("data-lightbox-caption") || "";
      lightbox.showModal();
    });
  });

  if (lbClose && lightbox) {
    lbClose.addEventListener("click", function () {
      lightbox.close();
    });
  }
  if (lightbox) {
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
  }

  document.querySelectorAll("[data-tab-group]").forEach(function (container) {
    var buttons = Array.prototype.slice.call(container.querySelectorAll("[role='tab']"));
    var panels = container.querySelectorAll("[role='tabpanel']");
    var activateTab = function (tabBtn, moveFocus) {
      var targetId = tabBtn.getAttribute("aria-controls");
      buttons.forEach(function (b) {
        var selected = b === tabBtn;
        b.setAttribute("aria-selected", selected ? "true" : "false");
        b.setAttribute("tabindex", selected ? "0" : "-1");
      });
      panels.forEach(function (panel) {
        panel.hidden = panel.id !== targetId;
      });
      if (moveFocus && typeof tabBtn.focus === "function") tabBtn.focus();
    };
    buttons.forEach(function (tabBtn, idx) {
      tabBtn.setAttribute("tabindex", tabBtn.getAttribute("aria-selected") === "true" ? "0" : "-1");
      tabBtn.addEventListener("click", function () {
        activateTab(tabBtn, false);
      });
      tabBtn.addEventListener("keydown", function (e) {
        var nextIdx = idx;
        if (e.key === "ArrowRight") nextIdx = (idx + 1) % buttons.length;
        else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + buttons.length) % buttons.length;
        else if (e.key === "Home") nextIdx = 0;
        else if (e.key === "End") nextIdx = buttons.length - 1;
        else return;
        e.preventDefault();
        activateTab(buttons[nextIdx], true);
      });
    });
  });

  if (window.location.hash && window.location.hash.length > 1) {
    try {
      var hashTarget = document.querySelector(window.location.hash);
      if (hashTarget) revealTarget(hashTarget);
    } catch (err) {}
  }

  // ── 5. Click-to-Play YouTube Facades ──
  document.querySelectorAll("[data-yt-facade]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var videoId = btn.getAttribute("data-yt-facade") || "";
      if (!/^[A-Za-z0-9_-]{6,20}$/.test(videoId)) return;
      var title = btn.getAttribute("data-yt-title") || "Corvus Labs aerial video";
      var iframe = document.createElement("iframe");
      iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
      iframe.title = title;
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.allowFullscreen = true;
      btn.parentNode.replaceChild(iframe, btn);
      trackEvent("video_play", {
        event_category: "Engagement",
        event_label: pageTag,
        video_id: videoId,
        video_title: title.slice(0, 80)
      });
    });
  });
})();
