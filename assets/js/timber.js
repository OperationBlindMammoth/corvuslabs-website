/**
 * Corvus Labs LLC — LiDAR Timber Inventory Estimator & 100-Mile Huntsville Radius Map
 */
(function () {
  "use strict";

  var HUNTSVILLE = { lat: 30.7235, lon: -95.5508 };
  var FREE_RADIUS_MI = 100;
  var MAX_AUTO_TRAVEL_MI = 300;
  var TRAVEL_RATE_PER_EXCESS_MI = 5;
  var METERS_PER_MILE = 1609.344;

  var acresInput = document.getElementById("estAcres");
  var searchInput = document.getElementById("mapSearchInput");
  var searchBtn = document.getElementById("mapSearchBtn");
  var searchStatus = document.getElementById("mapSearchStatus");
  var mapOverlay = document.getElementById("mapClickOverlay");

  var lidarLineVal = document.getElementById("estLidarVal");
  var travelLineRow = document.getElementById("estTravelRow");
  var travelLineLabel = document.getElementById("estTravelLabel");
  var travelLineVal = document.getElementById("estTravelVal");
  var totalValEl = document.getElementById("estTotalVal");
  var perAcreEl = document.getElementById("estPerAcre");
  var acreageStateBox = document.getElementById("estAcreageState");
  var travelStateBox = document.getElementById("estTravelState");
  var requestBtn = document.getElementById("estRequestQuoteBtn");
  var quoteDrawer = document.getElementById("estQuoteDrawer");
  var nameInput = document.getElementById("tb_name");

  // Quote form elements
  var form = document.getElementById("timber-quote-form");
  var formLocationInput = document.getElementById("tb_location");
  var formAcresInput = document.getElementById("tb_acres");
  var formGoalSelect = document.getElementById("tb_goal");
  var formDetailsTextarea = document.getElementById("tb_details");
  var formSummaryPill = document.getElementById("formEstimatorPill");

  var hiddenAcres = document.getElementById("tb_est_acres");
  var hiddenLat = document.getElementById("tb_pin_lat");
  var hiddenLon = document.getElementById("tb_pin_lon");
  var hiddenMiles = document.getElementById("tb_miles");
  var hiddenTravel = document.getElementById("tb_travel_fee");
  var hiddenTotal = document.getElementById("tb_est_total");
  var hiddenUtm = document.getElementById("tb_utm_source");

  var state = {
    pinLat: null,
    pinLon: null,
    pinLabel: "",
    lastResult: null,
    userEditedFormLocation: false,
    userEditedFormAcres: false
  };

  function haversineMiles(lat1, lon1, lat2, lon2) {
    var toRad = function (d) { return (d * Math.PI) / 180; };
    var R = 3958.7613;
    var dLat = toRad(lat2 - lat1);
    var dLon = toRad(lon2 - lon1);
    var a =
      Math.pow(Math.sin(dLat / 2), 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.pow(Math.sin(dLon / 2), 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function formatUsd(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function calculateEstimate(rawAcres, pinLat, pinLon) {
    var a = Number(rawAcres);
    var validAcres = Number.isFinite(a) && a > 0;

    var distanceMiles = null;
    var excessMiles = 0;
    var travelFee = 0;
    var customTravel = false;

    if (pinLat !== null && pinLon !== null) {
      distanceMiles = Math.round(haversineMiles(HUNTSVILLE.lat, HUNTSVILLE.lon, pinLat, pinLon));
      if (distanceMiles > MAX_AUTO_TRAVEL_MI) {
        customTravel = true;
      } else if (distanceMiles > FREE_RADIUS_MI) {
        excessMiles = distanceMiles - FREE_RADIUS_MI;
        travelFee = excessMiles * TRAVEL_RATE_PER_EXCESS_MI;
      }
    }

    if (!validAcres) {
      return {
        validAcres: false,
        isCustomAcreage: false,
        distanceMiles: distanceMiles,
        excessMiles: excessMiles,
        travelFee: travelFee,
        customTravel: customTravel
      };
    }

    if (a > 2500) {
      return {
        validAcres: true,
        isCustomAcreage: true,
        acres: a,
        distanceMiles: distanceMiles,
        excessMiles: excessMiles,
        travelFee: travelFee,
        customTravel: customTravel
      };
    }

    var lidarTotal = 3250;
    if (a > 150) lidarTotal += Math.min(a - 150, 350) * 15;
    if (a > 500) lidarTotal += Math.min(a - 500, 1000) * 12;
    if (a > 1500) lidarTotal += (a - 1500) * 10;

    return {
      validAcres: true,
      isCustomAcreage: false,
      isMinimum: a < 150,
      acres: a,
      lidarTotal: lidarTotal,
      blendedPerAcre: lidarTotal / a,
      distanceMiles: distanceMiles,
      excessMiles: excessMiles,
      travelFee: travelFee,
      customTravel: customTravel,
      grandTotal: customTravel ? null : lidarTotal + travelFee
    };
  }

  function setStateBox(el, text, tone) {
    if (!el) return;
    if (!text) {
      el.hidden = true;
      el.textContent = "";
      el.className = "est-state-box";
      return;
    }
    el.hidden = false;
    el.textContent = text;
    el.className = "est-state-box" + (tone ? " " + tone : "");
  }

  function syncFormFields(res) {
    if (!form) return;
    if (hiddenAcres) hiddenAcres.value = res.validAcres ? String(res.acres) : "";
    if (hiddenLat) hiddenLat.value = state.pinLat !== null ? state.pinLat.toFixed(5) : "";
    if (hiddenLon) hiddenLon.value = state.pinLon !== null ? state.pinLon.toFixed(5) : "";
    if (hiddenMiles) hiddenMiles.value = res.distanceMiles !== null ? String(res.distanceMiles) : "";
    if (hiddenTravel) hiddenTravel.value = res.customTravel ? "Custom" : (res.distanceMiles !== null ? formatUsd(res.travelFee) : "$0 (assumed inside 100 mi)");
    if (hiddenTotal) {
      if (!res.validAcres) hiddenTotal.value = "";
      else if (res.isCustomAcreage || res.customTravel) hiddenTotal.value = "Custom quote";
      else hiddenTotal.value = formatUsd(res.grandTotal);
    }

    if (formAcresInput && !state.userEditedFormAcres && res.validAcres) {
      formAcresInput.value = String(res.acres);
    }
    if (formLocationInput && !state.userEditedFormLocation && state.pinLabel) {
      formLocationInput.value = state.pinLabel;
    }

    if (formSummaryPill) {
      if (!res.validAcres) {
        formSummaryPill.hidden = true;
      } else {
        formSummaryPill.hidden = false;
        var bits = [res.acres.toLocaleString("en-US") + " acres"];
        if (res.distanceMiles !== null) {
          bits.push(res.distanceMiles + " mi from Huntsville");
        }
        if (res.isCustomAcreage || res.customTravel) {
          bits.push("Estimated total: Custom quote");
        } else {
          bits.push("Estimated total: " + formatUsd(res.grandTotal));
        }
        formSummaryPill.textContent = "Estimator selection: " + bits.join(" · ");
      }
    }
  }

  function renderEstimate() {
    var raw = acresInput ? acresInput.value.trim() : "";
    var res = calculateEstimate(raw, state.pinLat, state.pinLon);
    state.lastResult = res;

    // Acreage output
    if (!res.validAcres) {
      if (lidarLineVal) lidarLineVal.textContent = "—";
      if (travelLineRow) travelLineRow.hidden = true;
      if (totalValEl) totalValEl.textContent = "—";
      if (perAcreEl) perAcreEl.textContent = "";
      setStateBox(
        acreageStateBox,
        raw === "" ? "Enter your acreage as a number, like 240." : "Enter a positive acreage greater than zero, like 240.",
        "warn"
      );
    } else if (res.isCustomAcreage) {
      if (lidarLineVal) lidarLineVal.textContent = "Custom quote";
      if (travelLineRow) travelLineRow.hidden = !(res.distanceMiles !== null && (res.travelFee > 0 || res.customTravel));
      if (res.customTravel && travelLineLabel && travelLineVal) {
        travelLineLabel.textContent = "Travel (" + res.distanceMiles + " miles from Huntsville):";
        travelLineVal.textContent = "Custom quote";
      } else if (res.travelFee > 0 && travelLineLabel && travelLineVal) {
        travelLineLabel.textContent = "Travel (" + res.excessMiles + " miles beyond our 100-mile zone × $5):";
        travelLineVal.textContent = formatUsd(res.travelFee);
      }
      if (totalValEl) totalValEl.textContent = "Custom quote";
      if (perAcreEl) perAcreEl.textContent = "";
      setStateBox(acreageStateBox, "Tracts over 2,500 acres get a custom quote. Tell us about your property and we'll respond within one business day.", "ok");
    } else {
      if (lidarLineVal) lidarLineVal.textContent = formatUsd(res.lidarTotal);
      if (res.customTravel) {
        if (travelLineRow) travelLineRow.hidden = false;
        if (travelLineLabel) travelLineLabel.textContent = "Travel (" + res.distanceMiles + " miles from Huntsville):";
        if (travelLineVal) travelLineVal.textContent = "Custom quote";
        if (totalValEl) totalValEl.textContent = formatUsd(res.lidarTotal) + " + travel";
      } else if (res.travelFee > 0) {
        if (travelLineRow) travelLineRow.hidden = false;
        if (travelLineLabel) travelLineLabel.textContent = "Travel (" + res.excessMiles + " miles beyond our 100-mile zone × $5):";
        if (travelLineVal) travelLineVal.textContent = formatUsd(res.travelFee);
        if (totalValEl) totalValEl.textContent = formatUsd(res.grandTotal);
      } else {
        if (travelLineRow) travelLineRow.hidden = true;
        if (totalValEl) totalValEl.textContent = formatUsd(res.grandTotal);
      }
      if (perAcreEl) {
        perAcreEl.textContent = "That's about $" + res.blendedPerAcre.toFixed(2) + " per acre for the inventory.";
      }
      if (res.isMinimum) {
        setStateBox(acreageStateBox, "$3,250 is our minimum price, and it covers up to 150 acres.", "");
      } else {
        setStateBox(acreageStateBox, "", "");
      }
    }

    // Travel state message
    if (res.distanceMiles === null) {
      setStateBox(travelStateBox, "Drop a pin to include travel in your estimate. If you skip it, we'll assume your property is inside our 100-mile zone.", "");
    } else if (res.customTravel) {
      setStateBox(travelStateBox, "Your property is outside our standard service area. Send us your location and we'll quote travel.", "warn");
    } else if (res.travelFee > 0) {
      setStateBox(
        travelStateBox,
        "Your property is " + res.distanceMiles + " miles from Huntsville, so a travel fee of " + formatUsd(res.travelFee) + " applies for the " + res.excessMiles + " miles past our 100-mile zone.",
        "warn"
      );
    } else {
      setStateBox(travelStateBox, "Great news: your property is inside our 100-mile zone. No travel fee.", "ok");
    }

    syncFormFields(res);
  }

  // ── Leaflet Map Initialization ──
  var map = null;
  var pinMarker = null;

  function placePin(lat, lon, labelText, panMap) {
    state.pinLat = lat;
    state.pinLon = lon;
    if (labelText) {
      state.pinLabel = labelText;
    } else {
      state.pinLabel = lat.toFixed(4) + ", " + lon.toFixed(4);
    }
    if (mapOverlay) mapOverlay.classList.add("hidden");

    if (map && window.L) {
      if (!pinMarker) {
        pinMarker = window.L.marker([lat, lon], { draggable: true }).addTo(map);
        pinMarker.on("dragend", function (ev) {
          var pos = ev.target.getLatLng();
          state.userEditedFormLocation = false;
          placePin(pos.lat, pos.lng, "", false);
        });
      } else {
        pinMarker.setLatLng([lat, lon]);
      }
      if (panMap) {
        map.setView([lat, lon], Math.max(map.getZoom(), 9));
      }
    }
    renderEstimate();
  }

  function initMap() {
    var mapEl = document.getElementById("timberMap");
    if (!mapEl) return;
    if (!window.L) {
      mapEl.innerHTML = '<div style="padding:24px;color:#a0aec0;font-size:0.9rem;">Map tiles could not load in this browser. Search a Texas town above or enter your property location in the form below.</div>';
      return;
    }

    map = window.L.map(mapEl, { scrollWheelZoom: false }).setView([HUNTSVILLE.lat, HUNTSVILLE.lon], 7);
    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18
    }).addTo(map);

    // 100-mile free radius ring centered on Huntsville
    window.L.circle([HUNTSVILLE.lat, HUNTSVILLE.lon], {
      radius: FREE_RADIUS_MI * METERS_PER_MILE,
      color: "#16a34a",
      weight: 2,
      fillColor: "#22c55e",
      fillOpacity: 0.14
    }).addTo(map);

    // Huntsville base marker
    window.L.circleMarker([HUNTSVILLE.lat, HUNTSVILLE.lon], {
      radius: 6,
      color: "#064e3b",
      weight: 2,
      fillColor: "#22c55e",
      fillOpacity: 1
    }).addTo(map).bindTooltip("Corvus Labs — Huntsville, TX (100-mi center)");

    map.on("click", function (ev) {
      state.userEditedFormLocation = false;
      placePin(ev.latlng.lat, ev.latlng.lng, "", false);
      reverseLookupTown(ev.latlng.lat, ev.latlng.lng);
    });
  }

  function reverseLookupTown(lat, lon) {
    if (!window.fetch) return;
    fetch("https://nominatim.openstreetmap.org/reverse?format=json&lat=" + encodeURIComponent(lat) + "&lon=" + encodeURIComponent(lon))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (!data || !data.address) return;
        var a = data.address;
        var place = a.city || a.town || a.village || a.hamlet || "";
        var county = a.county || "";
        var st = a.state || "";
        var stAbbr = st === "Texas" ? "TX" : (st === "Louisiana" ? "LA" : st);
        var parts = [place, county, stAbbr].filter(Boolean);
        if (parts.length) {
          state.pinLabel = parts.join(", ");
          if (state.lastResult) syncFormFields(state.lastResult);
        }
      })
      .catch(function () {});
  }

  function runLocationSearch() {
    if (!searchInput) return;
    var q = searchInput.value.trim();
    if (!q) return;
    var queryWithState = /\b(tx|texas|la|louisiana)\b/i.test(q) ? q : q + ", Texas";
    if (searchStatus) searchStatus.textContent = "Searching…";

    fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=us&q=" + encodeURIComponent(queryWithState))
      .then(function (r) { return r.ok ? r.json() : []; })
      .then(function (rows) {
        if (!rows || !rows.length) {
          if (searchStatus) searchStatus.textContent = "No match found. Try a Texas town or county, or click the map.";
          return;
        }
        var hit = rows[0];
        var lat = parseFloat(hit.lat);
        var lon = parseFloat(hit.lon);
        var shortName = (hit.display_name || q).split(",").slice(0, 3).join(",").trim();
        if (searchStatus) searchStatus.textContent = "Pinned: " + shortName;
        state.userEditedFormLocation = false;
        placePin(lat, lon, shortName, true);
      })
      .catch(function () {
        if (searchStatus) searchStatus.textContent = "Search unavailable right now. Click directly on the map to drop your pin.";
      });
  }

  if (acresInput) {
    acresInput.addEventListener("input", renderEstimate);
  }
  if (searchBtn) {
    searchBtn.addEventListener("click", runLocationSearch);
  }
  if (searchInput) {
    searchInput.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault();
        runLocationSearch();
      }
    });
  }

  if (formAcresInput) {
    formAcresInput.addEventListener("input", function () {
      state.userEditedFormAcres = true;
    });
  }
  if (formLocationInput) {
    formLocationInput.addEventListener("input", function () {
      state.userEditedFormLocation = true;
    });
  }

  function setQuoteDrawerOpen(isOpen, shouldFocus) {
    if (!quoteDrawer) return;
    quoteDrawer.hidden = !isOpen;
    if (isOpen) {
      quoteDrawer.classList.add("open");
    } else {
      quoteDrawer.classList.remove("open");
    }
    if (requestBtn) {
      requestBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    }
    window.dispatchEvent(new Event("scroll"));
    if (isOpen && shouldFocus && nameInput && typeof nameInput.focus === "function") {
      window.setTimeout(function () {
        try { nameInput.focus({ preventScroll: true }); } catch (e) { nameInput.focus(); }
      }, 120);
    }
  }

  if (requestBtn) {
    requestBtn.addEventListener("click", function () {
      state.userEditedFormAcres = false;
      state.userEditedFormLocation = false;
      if (state.lastResult) syncFormFields(state.lastResult);

      var willOpen = quoteDrawer ? quoteDrawer.hidden : true;
      setQuoteDrawerOpen(willOpen, willOpen);
      if (willOpen && window.CORVUS_ANALYTICS && typeof window.CORVUS_ANALYTICS.trackEvent === "function") {
        window.CORVUS_ANALYTICS.trackEvent("quote_cta_click", {
          event_category: "Quote Funnel",
          event_label: "timber",
          cta_location: "estimator",
          cta_text: "Request This Quote",
          target_section: "estQuoteDrawer"
        });
      }
    });
  }

  // Open the inline estimator quote drawer whenever any #contact anchor is clicked or targeted
  document.addEventListener("click", function (ev) {
    var link = ev.target && ev.target.closest ? ev.target.closest('a[href="#contact"]') : null;
    if (!link) return;
    if (state.lastResult) syncFormFields(state.lastResult);
    setQuoteDrawerOpen(true, false);
  }, true);

  if (window.location.hash === "#contact") {
    setQuoteDrawerOpen(true, false);
  }

  // Capture UTM source if present
  if (hiddenUtm) {
    var params = new URLSearchParams(window.location.search || "");
    var utmParts = ["utm_source", "utm_medium", "utm_campaign", "gclid"]
      .map(function (k) { return params.get(k) ? k + "=" + params.get(k) : ""; })
      .filter(Boolean);
    hiddenUtm.value = utmParts.join("&");
  }

  // Append goal + estimator breakdown into q9_projectDetails right before site.js builds FormData
  if (form) {
    form.addEventListener("submit", function () {
      if (!formDetailsTextarea) return;
      var userNote = (formDetailsTextarea.value || "").replace(/\n\n--- Timber Estimator Summary ---[\s\S]*$/, "").trim();
      var summaryLines = [];
      if (formGoalSelect && formGoalSelect.value) {
        summaryLines.push("Primary goal: " + formGoalSelect.value);
      }
      var res = state.lastResult;
      if (res && res.validAcres) {
        summaryLines.push("Estimator acres: " + res.acres);
      }
      if (state.pinLat !== null && state.pinLon !== null) {
        summaryLines.push("Dropped pin: " + state.pinLat.toFixed(5) + ", " + state.pinLon.toFixed(5));
        if (res && res.distanceMiles !== null) {
          summaryLines.push("Distance from Huntsville: " + res.distanceMiles + " mi");
          summaryLines.push("Travel fee: " + (res.customTravel ? "Custom quote (>300 mi)" : formatUsd(res.travelFee)));
        }
      }
      if (hiddenTotal && hiddenTotal.value) {
        summaryLines.push("Estimated total: " + hiddenTotal.value);
      }
      if (summaryLines.length) {
        form.setAttribute("data-original-details", userNote);
        formDetailsTextarea.value = (userNote ? userNote + "\n\n" : "") + "--- Timber Estimator Summary ---\n" + summaryLines.join("\n");
      }
    }, true);
  }

  initMap();
  renderEstimate();
})();
