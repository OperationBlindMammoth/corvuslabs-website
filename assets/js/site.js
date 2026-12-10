/**
 * Corvus Labs LLC — Shared Client Behavior & 3-Form Jotform Hydration
 */
(function () {
  "use strict";

  var cfg = window.CORVUS_FORMS_CONFIG || {};
  var isValidJotformId = function (val) {
    return typeof val === "string" && /^\d{8,25}$/.test(val.trim());
  };

  // ── 1. Mobile Navigation Drawer ──
  var mobileNavToggle = document.getElementById("mobileNavToggle");
  var mobileNavDrawer = document.getElementById("mobileNavDrawer");
  if (mobileNavToggle && mobileNavDrawer) {
    mobileNavToggle.addEventListener("click", function () {
      var isOpen = mobileNavDrawer.classList.toggle("open");
      mobileNavToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && mobileNavDrawer.classList.contains("open")) {
        mobileNavDrawer.classList.remove("open");
        mobileNavToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  // ── 2. Smooth Anchor Scrolling ──
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener("click", function (e) {
      var targetId = this.getAttribute("href");
      if (!targetId || targetId === "#") return;
      var target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
        if (mobileNavDrawer && mobileNavDrawer.classList.contains("open")) {
          mobileNavDrawer.classList.remove("open");
          if (mobileNavToggle) {
            mobileNavToggle.setAttribute("aria-expanded", "false");
          }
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
  var buildMailtoFallback = function (form, source) {
    var lines = ["Corvus Labs Quote Request (" + source + ")", "----------------------------------------"];
    var readVal = function (key) {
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

    var fullName = readVal("name") || [readVal("firstName"), readVal("lastName")].filter(Boolean).join(" ");
    var pairs = [
      ["Inquiry Type", readVal("whichBest")],
      ["Name", fullName],
      ["Email", readVal("email")],
      ["Phone", readVal("phone")],
      ["Preferred Contact", readVal("preferredMethod")],
      ["Job Title", readVal("jobTitle")],
      ["Company", readVal("company")],
      ["Phone / Email", readVal("contact")],
      ["Service Type", readVal("serviceType")],
      ["Location", readVal("location")],
      ["Approximate Size / Acreage", readVal("size") || readVal("acreage")],
      ["Crops", readVal("crops")],
      ["Deliverables", readVal("deliverables")],
      ["Boundary File", readVal("boundaryFile")],
      ["Project Details", readVal("details") || readVal("additionalRequirements") || readVal("comments")]
    ];
    pairs.forEach(function (p) {
      if (p[1]) lines.push(p[0] + ": " + p[1]);
    });

    var emails = Array.isArray(cfg.contactEmails) && cfg.contactEmails.length
      ? cfg.contactEmails
      : ["curtis@corvuslabs.org", "cchandler@corvuslabs.org"];
    var primaryEmail = emails[0];
    var ccParam = emails.length > 1 ? "cc=" + encodeURIComponent(emails.slice(1).join(",")) + "&" : "";
    var subject = encodeURIComponent("Corvus Labs Inquiry — " + source.toUpperCase());
    var body = encodeURIComponent(lines.join("\n"));
    return "mailto:" + primaryEmail + "?" + ccParam + "subject=" + subject + "&body=" + body;
  };

  var showSuccessPanel = function (form, formKind) {
    var existing = form.parentNode.querySelector(".corvus-form-success");
    if (existing) existing.remove();

    var isHome = (document.body.getAttribute("data-page") || "") === "home" || window.location.pathname === "/" || window.location.pathname === "/index.html";
    var isDemo = formKind === "multispectral";
    var phoneDisplay = cfg.contactPhoneDisplay || "(302) 601-1586";
    var phoneHref = cfg.contactPhoneHref || "tel:3026011586";
    var primaryEmail = (Array.isArray(cfg.contactEmails) && cfg.contactEmails[0]) || "curtis@corvuslabs.org";

    var panel = document.createElement("div");
    panel.className = "corvus-form-success";
    panel.setAttribute("role", "status");
    panel.setAttribute("aria-live", "polite");
    panel.innerHTML =
      '<div class="corvus-form-success-icon" aria-hidden="true">' +
        '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>' +
      '</div>' +
      '<h3>' + (isDemo ? "Demo Request Received!" : "Request Received!") + '</h3>' +
      '<p>Thank you for reaching out to Corvus Labs. Our flight operations team has your details and will follow up within <strong>2–4 business hours</strong>.</p>' +
      '<div class="corvus-success-actions">' +
        '<button type="button" class="corvus-success-btn primary" data-corvus-reset>Submit Another Request</button>' +
        (isHome
          ? '<a href="#" class="corvus-success-btn secondary" data-corvus-top>Back to Top</a>'
          : '<a href="/" class="corvus-success-btn secondary">Return to Homepage</a>') +
      '</div>' +
      '<p class="corvus-success-meta">Need an urgent response? Call <a href="' + phoneHref + '">' + phoneDisplay + '</a> or email <a href="mailto:' + primaryEmail + '">' + primaryEmail + '</a>.</p>';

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
        form.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    }

    var topBtn = panel.querySelector("[data-corvus-top]");
    if (topBtn) {
      topBtn.addEventListener("click", function (ev) {
        ev.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    panel.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  document.querySelectorAll("form[data-corvus-form]").forEach(function (form) {
    var formKind = form.getAttribute("data-corvus-form"); // "general", "lidar", or "multispectral"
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

    var isSubmitting = false;
    var conversionSent = false;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (isSubmitting) return;

      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        if (typeof form.reportValidity === "function") form.reportValidity();
        return;
      }

      var source = form.getAttribute("data-source") || formKind;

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
            '<a class="corvus-notice-btn primary" href="' + mailtoHref + '">Send Pre-Filled Email</a>' +
            '<a class="corvus-notice-btn secondary" href="' + (cfg.contactPhoneHref || "tel:3026011586") + '">Call ' + (cfg.contactPhoneDisplay || "(302) 601-1586") + '</a>' +
          '</div>';
        notice.classList.add("visible");
        notice.scrollIntoView({ behavior: "smooth", block: "nearest" });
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

      var formData = new FormData(form);
      fetch(endpoint, {
        method: "POST",
        body: formData,
        mode: "no-cors"
      })
        .then(function () {
          if (!conversionSent && typeof window.gtag === "function") {
            conversionSent = true;
            window.gtag("event", "conversion_event_submit_lead_form", {
              event_label: source
            });
          }
          showSuccessPanel(form, formKind);
        })
        .catch(function () {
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
              '<a class="corvus-notice-btn primary" href="' + mailtoHref + '">Send Pre-Filled Email</a>' +
              '<a class="corvus-notice-btn secondary" href="' + (cfg.contactPhoneHref || "tel:3026011586") + '">Call ' + (cfg.contactPhoneDisplay || "(302) 601-1586") + '</a>' +
            '</div>';
          notice.classList.add("visible");
          notice.scrollIntoView({ behavior: "smooth", block: "nearest" });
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

  // ── 5. Optional GA4 Event Hooks (activates automatically once GA4 tag is added) ──
  var pageTag = document.body.getAttribute("data-page") || "home";
  document.querySelectorAll('a[href^="tel:"]').forEach(function (el) {
    el.addEventListener("click", function () {
      if (typeof window.gtag === "function") {
        window.gtag("event", "contact_call_click", {
          event_category: "Direct Contact",
          event_label: pageTag
        });
      }
    });
  });

  document.querySelectorAll('a[href^="mailto:"]').forEach(function (el) {
    el.addEventListener("click", function () {
      if (typeof window.gtag === "function") {
        window.gtag("event", "contact_email_click", {
          event_category: "Direct Contact",
          event_label: pageTag
        });
      }
    });
  });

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
    var buttons = container.querySelectorAll("[role='tab']");
    var panels = container.querySelectorAll("[role='tabpanel']");
    buttons.forEach(function (tabBtn) {
      tabBtn.addEventListener("click", function () {
        var targetId = tabBtn.getAttribute("aria-controls");
        buttons.forEach(function (b) {
          b.setAttribute("aria-selected", b === tabBtn ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.id !== targetId;
        });
      });
    });
  });
})();
