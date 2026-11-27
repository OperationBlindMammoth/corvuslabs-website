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

  // ── 3. Hydrate Native Quote Forms (General & LiDAR) from CORVUS_FORMS_CONFIG ──
  document.querySelectorAll("form[data-corvus-form]").forEach(function (form) {
    var formKind = form.getAttribute("data-corvus-form"); // "general" or "lidar"
    var isLidar = formKind === "lidar";
    var configKey = isLidar ? "lidarQuoteFormId" : "generalQuoteFormId";
    var formId = (cfg[configKey] || "").trim();
    var isLive = isValidJotformId(formId);
    var fieldMap = (isLidar ? cfg.lidarFields : cfg.generalFields) || {};

    form.querySelectorAll("[data-field-key]").forEach(function (el) {
      var key = el.getAttribute("data-field-key");
      if (key && fieldMap[key]) {
        el.setAttribute("name", fieldMap[key]);
      }
    });

    var formIdInput = form.querySelector('input[name="formID"]');
    var spcInput = form.querySelector('input[name="simple_spc"]');

    if (isLive) {
      form.setAttribute("action", "https://submit.jotform.com/submit/" + formId);
      form.setAttribute("name", "form_" + formId);
      if (formIdInput) formIdInput.value = formId;
      if (spcInput) spcInput.value = formId + "-" + formId;
    } else {
      form.setAttribute("action", "#contact");
      if (formIdInput) formIdInput.value = formId;
      if (spcInput) spcInput.value = "";
    }

    var conversionSent = false;
    form.addEventListener("submit", function (e) {
      if (isLive) {
        if (!conversionSent && typeof window.gtag === "function") {
          conversionSent = true;
          window.gtag("event", "conversion_event_submit_lead_form", {
            event_label: form.getAttribute("data-source") || formKind
          });
        }
        return; // Allow normal Jotform POST
      }

      // Placeholder mode: prevent broken POST, build pre-filled email fallback
      e.preventDefault();
      var source = form.getAttribute("data-source") || formKind;
      var lines = ["Corvus Labs Quote Request (" + source + ")", "----------------------------------------"];

      var readVal = function (key) {
        var els = form.querySelectorAll('[data-field-key="' + key + '"]');
        if (!els.length) return "";
        if (els[0].type === "checkbox") {
          var checked = [];
          els.forEach(function (cb) {
            if (cb.checked) checked.push(cb.value);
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

      var pairs = [
        ["Name", readVal("name")],
        ["Email", readVal("email")],
        ["Phone", readVal("phone")],
        ["Job Title", readVal("jobTitle")],
        ["Company", readVal("company")],
        ["Phone / Email", readVal("contact")],
        ["Service Type", readVal("serviceType")],
        ["Location", readVal("location")],
        ["Approximate Size / Acreage", readVal("size") || readVal("acreage")],
        ["Deliverables", readVal("deliverables")],
        ["Boundary File", readVal("boundaryFile")],
        ["Project Details", readVal("details") || readVal("additionalRequirements")]
      ];
      pairs.forEach(function (p) {
        if (p[1]) lines.push(p[0] + ": " + p[1]);
      });

      var emails = Array.isArray(cfg.contactEmails) && cfg.contactEmails.length
        ? cfg.contactEmails
        : ["curtis@corvuslabs.org", "clchandler@corvuslabs.org"];
      var primaryEmail = emails[0];
      var ccParam = emails.length > 1 ? "cc=" + encodeURIComponent(emails.slice(1).join(",")) + "&" : "";
      var subject = encodeURIComponent("Corvus Labs Quote Inquiry — " + source.toUpperCase());
      var body = encodeURIComponent(lines.join("\n"));
      var mailtoHref = "mailto:" + primaryEmail + "?" + ccParam + "subject=" + subject + "&body=" + body;

      var notice = form.querySelector(".corvus-form-notice");
      if (!notice) {
        notice = document.createElement("div");
        notice.className = "corvus-form-notice";
        notice.setAttribute("role", "status");
        form.appendChild(notice);
      }

      notice.innerHTML =
        '<h4>Jotform Endpoint Pending Configuration</h4>' +
        '<p>This form is wired for Corvus Labs Jotform integration and currently using a placeholder Form ID. You can send your inquiry directly to Curtis &amp; Cody right now with your details pre-filled:</p>' +
        '<div class="corvus-notice-actions">' +
          '<a class="corvus-notice-btn primary" href="' + mailtoHref + '">Send Pre-Filled Email</a>' +
          '<a class="corvus-notice-btn secondary" href="' + (cfg.contactPhoneHref || "tel:2817993259") + '">Call ' + (cfg.contactPhoneDisplay || "(281) 799-3259") + '</a>' +
        '</div>' +
        '<p class="corvus-admin-hint">Site Admin: Paste your live numeric Jotform ID into <code>assets/js/forms-config.js</code> (<code>' + configKey + '</code>) — see <code>JOTFORM_SETUP.md</code>.</p>';
      notice.classList.add("visible");
      notice.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });

  // ── 4. Hydrate Multispectral Demo Iframe (or Render Styled Fallback Card) ──
  var demoContainer = document.querySelector('[data-corvus-embed="multispectral-demo"]');
  if (demoContainer) {
    var demoId = (cfg.multispectralDemoFormId || "").trim();
    if (isValidJotformId(demoId)) {
      var iframeId = "JotFormIFrame-" + demoId;
      var iframe = document.createElement("iframe");
      iframe.id = iframeId;
      iframe.title = "Schedule your free Corvus Labs 50-acre multispectral demo";
      iframe.setAttribute("allowtransparency", "true");
      iframe.setAttribute("allow", "geolocation; microphone; camera; fullscreen; payment");
      iframe.src = "https://form.jotform.com/" + demoId;
      iframe.setAttribute("frameborder", "0");
      iframe.setAttribute("scrolling", "no");
      iframe.style.cssText = "min-width:100%;max-width:100%;height:600px;border:none;border-radius:12px;";
      demoContainer.innerHTML = "";
      demoContainer.appendChild(iframe);

      var handlerScript = document.createElement("script");
      handlerScript.src = "https://cdn.jotfor.ms/s/umd/latest/for-form-embed-handler.js";
      handlerScript.onload = function () {
        if (typeof window.jotformEmbedHandler === "function") {
          window.jotformEmbedHandler("iframe[id='" + iframeId + "']", "https://form.jotform.com/");
        }
      };
      document.body.appendChild(handlerScript);
    } else {
      demoContainer.innerHTML =
        '<div class="corvus-demo-placeholder">' +
          '<div class="demo-status-pill"><span class="corvus-eye-dot"></span>Jotform Demo Embed Ready</div>' +
          '<h3>Book Your Free 50-Acre Multispectral Flight</h3>' +
          '<p>Our Corvus Labs demo form is ready to connect. Until the live Jotform ID is added, call or email our flight operations team directly to lock in your free 50-acre NDVI demonstration.</p>' +
          '<div class="corvus-demo-actions">' +
            '<a href="tel:2817993259" class="demo-cta-call">Call / Text (281) 799-3259</a>' +
            '<a href="mailto:curtis@corvuslabs.org?cc=clchandler@corvuslabs.org&subject=Corvus%20Labs%20Free%2050-Acre%20Multispectral%20Demo" class="demo-cta-email">Email Curtis &amp; Cody</a>' +
          '</div>' +
          '<p class="corvus-admin-hint">Site Admin: Paste your live numeric Jotform ID into <code>assets/js/forms-config.js</code> (<code>multispectralDemoFormId</code>) — the embedded Jotform iframe will activate automatically.</p>' +
        '</div>';
    }
  }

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
})();
