/**
 * Corvus Labs LLC — Interactive Tree Farm & Commercial Nursery Pricing Estimator
 * Formula: $500 deployment + $25/acre ($750 minimum covering up to 10 acres)
 * Travel: Free within 100 miles of Huntsville & Spring, TX; $2.50/mile beyond 100 miles.
 */
(function () {
  "use strict";

  var BASE_FEE = 500;
  var PER_ACRE = 25;
  var MIN_FLOOR = 750;
  var FREE_MILES = 100;
  var PER_EXTRA_MILE = 2.5;
  var CUSTOM_ACRE_LIMIT = 150;

  var root = document.getElementById("tree-estimator");
  if (!root) return;

  var acresRange = document.getElementById("est-acres-range");
  var acresInput = document.getElementById("est-acres-input");
  var milesInput = document.getElementById("est-miles-input");
  var acresBadge = document.getElementById("est-acres-badge");
  var totalEl = document.getElementById("est-total-amount");
  var breakdownEl = document.getElementById("est-breakdown");
  var addThermal = document.getElementById("est-addon-thermal");
  var addLidar = document.getElementById("est-addon-lidar");
  var addOrtho = document.getElementById("est-addon-ortho");
  var applyBtn = document.getElementById("est-apply-btn");
  var feedbackEl = document.getElementById("est-feedback");

  var fmtUsd = function (val) {
    return "$" + Math.round(val).toLocaleString("en-US");
  };

  var fmtUsdExact = function (val) {
    var rounded = Math.round(val * 100) / 100;
    return "$" + rounded.toLocaleString("en-US", {
      minimumFractionDigits: rounded % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2
    });
  };

  var clampNum = function (val, min, max, fallback) {
    var n = parseFloat(val);
    if (isNaN(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  };

  var currentState = {
    acres: 20,
    miles: 45,
    baseCost: 1000,
    travelCost: 0,
    total: 1000,
    customQuote: false
  };

  var recalc = function () {
    var acres = clampNum(acresInput.value, 1, 500, 20);
    var miles = clampNum(milesInput.value, 0, 500, 0);

    var formulaCost = BASE_FEE + PER_ACRE * acres;
    var baseCost = Math.max(MIN_FLOOR, formulaCost);
    var extraMiles = Math.max(0, miles - FREE_MILES);
    var travelCost = extraMiles * PER_EXTRA_MILE;
    var total = baseCost + travelCost;
    var customQuote = acres > CUSTOM_ACRE_LIMIT || (addLidar && addLidar.checked);

    currentState = {
      acres: acres,
      miles: miles,
      baseCost: baseCost,
      travelCost: travelCost,
      total: total,
      customQuote: customQuote
    };

    if (acresBadge) {
      acresBadge.textContent = acres + (acres === 1 ? " acre" : " acres");
    }

    var notes = [];
    if (acres <= 10) {
      notes.push("Base inventory: " + fmtUsd(MIN_FLOOR) + " minimum (covers up to 10 ac)");
    } else if (acres <= CUSTOM_ACRE_LIMIT) {
      notes.push("Base inventory: $500 deployment + " + acres + " ac \u00d7 $25/ac = " + fmtUsd(baseCost));
    } else {
      notes.push("Large tract (" + acres + " ac): volume per-acre pricing quoted directly");
    }

    if (extraMiles > 0) {
      notes.push("Travel (" + miles + " mi): " + extraMiles + " mi beyond 100-mi radius \u00d7 $2.50/mi = " + fmtUsdExact(travelCost));
    } else {
      notes.push("Travel (" + miles + " mi): $0 (free within 100 mi of Huntsville & Spring, TX)");
    }

    var addons = [];
    if (addThermal && addThermal.checked) {
      addons.push("Midday Thermal Irrigation Scan (quoted as add-on)");
    }
    if (addLidar && addLidar.checked) {
      addons.push("Aerial LiDAR for closed-canopy / wooded expansion (quoted separately)");
    }
    if (addOrtho && addOrtho.checked) {
      addons.push("Optional standalone high-res RGB GeoTIFF (separately stated line item; subject to 8.25% TX sales tax)");
    }
    if (addons.length) {
      notes.push("Selected add-ons: " + addons.join("; "));
    }

    if (totalEl) {
      if (customQuote) {
        totalEl.textContent = "Custom Quote";
      } else {
        totalEl.textContent = fmtUsdExact(total) + (addons.length ? "+" : "");
      }
    }
    if (breakdownEl) {
      breakdownEl.innerHTML = notes.join("<br>");
    }
  };

  if (acresRange && acresInput) {
    acresRange.addEventListener("input", function () {
      acresInput.value = acresRange.value;
      recalc();
    });
    acresInput.addEventListener("input", function () {
      var v = clampNum(acresInput.value, 1, 500, 20);
      acresRange.value = String(Math.min(150, Math.max(5, Math.round(v))));
      recalc();
    });
  }

  if (milesInput) {
    milesInput.addEventListener("input", recalc);
  }
  [addThermal, addLidar, addOrtho].forEach(function (cb) {
    if (cb) cb.addEventListener("change", recalc);
  });

  if (applyBtn) {
    applyBtn.addEventListener("click", function () {
      var sizeField = document.querySelector('#contact input[data-field-key="size"]');
      var detailsField = document.querySelector('#contact textarea[data-field-key="details"]');
      var contactSection = document.getElementById("contact");

      if (sizeField) {
        sizeField.value = currentState.acres + " acres (~" + currentState.miles + " mi from Huntsville/Spring)";
      }
      if (detailsField) {
        var summaryLines = [
          "[Tree Estimator]",
          "Online estimate: " + (currentState.customQuote ? "Custom Quote" : fmtUsdExact(currentState.total)),
          "Planted acreage: " + currentState.acres + " ac",
          "Approx. distance: " + currentState.miles + " mi"
        ];
        if (addThermal && addThermal.checked) summaryLines.push("Add-on: Midday Thermal Irrigation Audit");
        if (addLidar && addLidar.checked) summaryLines.push("Add-on: Aerial LiDAR (closed canopy / wooded expansion)");
        if (addOrtho && addOrtho.checked) summaryLines.push("Add-on: Standalone High-Res RGB Orthomosaic GeoTIFF (taxable line item)");
        var summaryBlock = summaryLines.join("\n");
        var existing = detailsField.value.trim();
        var cleaned = existing.replace(/\[Tree Estimator\][\s\S]*?(?:\n\n|$)/, "").trim();
        detailsField.value = cleaned ? (summaryBlock + "\n\n" + cleaned) : summaryBlock;
      }

      if (feedbackEl) {
        feedbackEl.textContent = "Estimate copied into the quote form below.";
      }
      var originalLabel = applyBtn.textContent;
      applyBtn.textContent = "Estimate Copied to Quote Form";
      window.setTimeout(function () {
        applyBtn.textContent = originalLabel;
      }, 2200);
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: "smooth" });
        window.setTimeout(function () {
          var nameField = contactSection.querySelector('input[data-field-key="name"]');
          if (nameField) nameField.focus({ preventScroll: true });
        }, 450);
      }
    });
  }

  recalc();
})();
