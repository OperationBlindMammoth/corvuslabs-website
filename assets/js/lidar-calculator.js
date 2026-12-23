/**
 * Corvus Labs LLC — Interactive Aerial LiDAR Quote Calculator
 * Two-Scope model (Standard Bare-Earth Terrain vs. Engineering & Surveyor-Ready Handoff)
 */
(function () {
    "use strict";

    var ALL_DELIVERABLES = [
        { text: "ASPRS-classified point cloud (.LAZ)", tier: "core" },
        { text: "1-ft bare-earth DTM & DSM (GeoTIFF)", tier: "core" },
        { text: "1-ft Civil 3D contours (.DXF) & GIS package (GPKG/SHP)", tier: "core" },
        { text: "PDF terrain & elevation map sheet (Tex. Occ. Code Ch. 1071)", tier: "core" },
        { text: "Static GNSS + NOAA CORS control & vertical checkpoint QA report", tier: "core" },
        { text: "Orthogonal double-grid cross-hatch pass (2-angle canopy & terrain penetration)", tier: "crosshatch" },
        { text: "Vertical datum matching (e.g., NGVD29 / NAVD88 lake or project datum)", tier: "engineering" },
        { text: "Visible feature breaklines (bulkheads, culverts, retaining walls, roads)", tier: "engineering" },
        { text: "Open + under-canopy RTK checkpoints & wooden reference hubs", tier: "engineering" },
        { text: "Raw GNSS/PPK audit folder & Surveyor-Ready Handoff Package", tier: "engineering" }
    ];

    var SCOPE_DATA = {
        standard: {
            label: "Scope A: Standard Bare-Earth Terrain",
            shortLabel: "Standard Bare-Earth Terrain",
            tierSummary: "1–25 ac: $3,250 flat · 26–100 ac: +$35/ac · 101–500 ac: +$15/ac",
            formDeliverables: [
                "Classified Point Cloud (.LAS / .LAZ)",
                "Bare-Earth Digital Terrain Model (DTM GeoTIFF)",
                "Bare-Earth Topographic Contours (.DXF, .DWG, .SHP)"
            ]
        },
        engineering: {
            label: "Scope B: Engineering & Surveyor-Ready Handoff",
            shortLabel: "Engineering & Surveyor-Ready Handoff",
            tierSummary: "1–5 ac: $3,250 flat · 6–50 ac: +$50/ac · 51–500 ac: +$25/ac",
            formDeliverables: [
                "Classified Point Cloud (.LAS / .LAZ)",
                "Bare-Earth Digital Terrain Model (DTM GeoTIFF)",
                "Bare-Earth Topographic Contours (.DXF, .DWG, .SHP)",
                "Analytical Hillshade & Micro-Relief Map (GeoTIFF & 24x36\" PDF)"
            ]
        }
    };

    function formatCurrency(val) {
        return "$" + Math.round(val).toLocaleString("en-US");
    }

    function calculateEstimate(scope, acres, difficultSite, miles) {
        if (!Number.isFinite(acres) || acres <= 0) {
            acres = 1;
        }
        if (!Number.isFinite(miles) || miles < 0) {
            miles = 0;
        }

        var isCustom = acres > 500;
        var baseFee = 0;
        var terrainFee = 0;
        var terrainNote = "";

        if (!isCustom) {
            if (scope === "standard") {
                if (acres <= 25) {
                    baseFee = 3250;
                } else if (acres <= 100) {
                    baseFee = 3250 + (acres - 25) * 35;
                } else {
                    baseFee = 5875 + (acres - 100) * 15;
                }
                if (difficultSite) {
                    terrainFee = 400;
                    terrainNote = acres <= 25
                        ? "Optional cross-hatch flight pass (+$400)"
                        : "Optional cross-hatch pass (+$400 min.; confirmed on boundary review)";
                }
            } else {
                if (acres <= 5) {
                    baseFee = 3250;
                } else if (acres <= 50) {
                    baseFee = 3250 + (acres - 5) * 50;
                } else {
                    baseFee = 5500 + (acres - 50) * 25;
                }
                terrainFee = 0;
                terrainNote = "Orthogonal cross-hatch flight pass";
            }
        }

        var extraMiles = miles > 100 ? (miles - 100) : 0;
        var travelFee = extraMiles > 0 ? Math.round(extraMiles * 2.5) : 0;
        var total = isCustom ? null : Math.round(baseFee + terrainFee + travelFee);
        var retainer = total !== null ? Math.round(total * 0.5) : null;

        return {
            scope: scope,
            acres: acres,
            difficultSite: difficultSite,
            miles: miles,
            extraMiles: extraMiles,
            isCustom: isCustom,
            baseFee: baseFee,
            terrainFee: terrainFee,
            terrainNote: terrainNote,
            travelFee: travelFee,
            total: total,
            retainer: retainer
        };
    }

    function initLidarCalculator() {
        var root = document.getElementById("lidar-calculator");
        if (!root) return;

        var scopeBtns = root.querySelectorAll("[data-calc-scope]");
        var acresInput = document.getElementById("lidarCalcAcres");
        var milesInput = document.getElementById("lidarCalcMiles");
        var difficultCheck = document.getElementById("lidarCalcDifficult");
        var crossHatchLabel = document.getElementById("lidarCrossHatchLabel");
        var crossHatchBadge = document.getElementById("calcCrossHatchBadge");

        var elScopeBadge = document.getElementById("calcScopeBadge");
        var elTierNote = document.getElementById("calcTierNote");
        var elBaseRowVal = document.getElementById("calcBaseVal");
        var elTerrainRow = document.getElementById("calcTerrainRow");
        var elTerrainLabel = document.getElementById("calcTerrainLabel");
        var elTerrainVal = document.getElementById("calcTerrainVal");
        var elTravelLabel = document.getElementById("calcTravelLabel");
        var elTravelVal = document.getElementById("calcTravelVal");
        var elTotalVal = document.getElementById("calcTotalVal");
        var elPerAcre = document.getElementById("calcPerAcre");
        var elRetainer = document.getElementById("calcRetainerVal");
        var elDeliverables = document.getElementById("calcDeliverablesList");
        var applyBtn = document.getElementById("calcApplyToFormBtn");
        var applyFeedback = document.getElementById("calcApplyFeedback");

        var currentScope = "standard";
        var userCrossHatch = false;
        var lastResult = null;

        function render() {
            var acres = parseFloat(acresInput.value);
            if (!Number.isFinite(acres) || acres <= 0) acres = 1;
            var miles = parseFloat(milesInput.value);
            if (!Number.isFinite(miles) || miles < 0) miles = 0;
            var isEngineering = currentScope === "engineering";

            if (difficultCheck) {
                difficultCheck.checked = isEngineering ? true : userCrossHatch;
                difficultCheck.disabled = isEngineering;
            }
            if (crossHatchLabel) {
                crossHatchLabel.classList.toggle("is-included", isEngineering);
            }
            if (crossHatchBadge) {
                crossHatchBadge.textContent = isEngineering ? "Included in Scope B" : "+$400 on Scope A";
            }

            var hasCrossHatch = isEngineering || userCrossHatch;
            var res = calculateEstimate(currentScope, acres, hasCrossHatch, miles);
            lastResult = res;
            var meta = SCOPE_DATA[currentScope];

            scopeBtns.forEach(function (btn) {
                var active = btn.getAttribute("data-calc-scope") === currentScope;
                btn.classList.toggle("is-active", active);
                btn.setAttribute("aria-pressed", active ? "true" : "false");
            });

            if (elScopeBadge) elScopeBadge.textContent = meta.shortLabel;
            if (elTierNote) elTierNote.textContent = meta.tierSummary;

            if (res.isCustom) {
                if (elBaseRowVal) elBaseRowVal.textContent = "Custom Quote";
                if (elTerrainRow) elTerrainRow.hidden = true;
                if (elTravelLabel) {
                    elTravelLabel.textContent = res.extraMiles > 0
                        ? "Travel (" + Math.round(res.extraMiles) + " mi beyond 100 mi @ $2.50/mi):"
                        : "Travel (within 100 mi of Huntsville/Spring):";
                }
                if (elTravelVal) elTravelVal.textContent = res.travelFee > 0 ? formatCurrency(res.travelFee) : "Included";
                if (elTotalVal) elTotalVal.textContent = "Custom Quote";
                if (elPerAcre) elPerAcre.textContent = "Sites over 500 acres receive a custom enterprise schedule & mobilization quote.";
                if (elRetainer) elRetainer.textContent = "50% upon scheduling";
            } else {
                if (elBaseRowVal) elBaseRowVal.textContent = formatCurrency(res.baseFee);

                if (elTerrainRow) {
                    if (!isEngineering && res.difficultSite) {
                        elTerrainRow.hidden = false;
                        if (elTerrainLabel) elTerrainLabel.textContent = res.terrainNote + ":";
                        if (elTerrainVal) elTerrainVal.textContent = "+" + formatCurrency(res.terrainFee);
                    } else {
                        elTerrainRow.hidden = true;
                    }
                }

                if (elTravelLabel) {
                    elTravelLabel.textContent = res.extraMiles > 0
                        ? "Travel (" + Math.round(res.extraMiles) + " mi beyond 100 mi @ $2.50/mi):"
                        : "Travel (within 100 mi of Huntsville/Spring):";
                }
                if (elTravelVal) elTravelVal.textContent = res.travelFee > 0 ? "+" + formatCurrency(res.travelFee) : "Included";
                if (elTotalVal) elTotalVal.textContent = formatCurrency(res.total);

                var perAcre = res.total / res.acres;
                if (elPerAcre) {
                    elPerAcre.textContent = res.acres <= 1
                        ? "Fixed project minimum covers LiDAR payload rental, GNSS control & field mobilization."
                        : "Approx. $" + perAcre.toFixed(2) + "/acre · Planning estimate for " + (Number.isInteger(res.acres) ? res.acres : res.acres.toFixed(2)) + " acres.";
                }
                if (elRetainer) {
                    elRetainer.textContent = formatCurrency(res.retainer) + " (50% non-refundable scheduling retainer)";
                }
            }

            if (elDeliverables) {
                elDeliverables.innerHTML = "";
                ALL_DELIVERABLES.forEach(function (item) {
                    var included = item.tier === "core"
                        || (item.tier === "crosshatch" && hasCrossHatch)
                        || (item.tier === "engineering" && isEngineering);
                    var li = document.createElement("li");
                    if (!included) {
                        li.className = "is-excluded";
                        var sr = document.createElement("span");
                        sr.className = "sr-only";
                        sr.textContent = "Not included: ";
                        li.appendChild(sr);
                    }
                    li.appendChild(document.createTextNode(item.text));
                    elDeliverables.appendChild(li);
                });
            }
        }

        scopeBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                currentScope = btn.getAttribute("data-calc-scope") || "standard";
                render();
            });
        });

        [acresInput, milesInput].forEach(function (el) {
            if (el) el.addEventListener("input", render);
        });
        if (difficultCheck) {
            difficultCheck.addEventListener("change", function () {
                if (currentScope === "standard") {
                    userCrossHatch = Boolean(difficultCheck.checked);
                }
                render();
            });
        }

        root.querySelectorAll("[data-calc-preset]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var presetAcres = btn.getAttribute("data-calc-preset");
                var presetScope = btn.getAttribute("data-calc-preset-scope");
                if (presetScope && SCOPE_DATA[presetScope]) {
                    currentScope = presetScope;
                }
                if (acresInput && presetAcres) {
                    acresInput.value = presetAcres;
                }
                render();
            });
        });

        if (applyBtn) {
            applyBtn.addEventListener("click", function () {
                if (!lastResult) render();
                var meta = SCOPE_DATA[lastResult.scope];
                var formAcres = document.getElementById("input_5");
                var formNotes = document.getElementById("input_6");
                var form = document.getElementById("lidar-quote-form");

                if (formAcres) {
                    formAcres.value = String(lastResult.acres);
                }

                if (form) {
                    var managedValues = {};
                    SCOPE_DATA.standard.formDeliverables.forEach(function (v) { managedValues[v] = true; });
                    SCOPE_DATA.engineering.formDeliverables.forEach(function (v) { managedValues[v] = true; });
                    var boxes = form.querySelectorAll('input[name="q7_whatData[]"]');
                    boxes.forEach(function (cb) {
                        if (managedValues[cb.value]) {
                            cb.checked = meta.formDeliverables.indexOf(cb.value) !== -1;
                        }
                    });
                }

                if (formNotes) {
                    var lines = [
                        "[LiDAR Calculator Estimate]",
                        "Scope: " + meta.label,
                        "Acres: " + lastResult.acres,
                        "Orthogonal cross-hatch pass: " + (lastResult.scope === "engineering" ? "Included (Scope B)" : (lastResult.difficultSite ? "Yes (Optional Add-On)" : "No")),
                        "Approx. distance from Huntsville/Spring: " + Math.round(lastResult.miles) + " mi",
                        "Estimated Total: " + (lastResult.isCustom ? "Custom Enterprise Quote (>500 ac)" : formatCurrency(lastResult.total)),
                        lastResult.isCustom ? "" : ("50% Scheduling Retainer: " + formatCurrency(lastResult.retainer))
                    ].filter(Boolean).join("\n");

                    var existing = formNotes.value.trim();
                    var cleaned = existing.replace(/\[LiDAR Calculator Estimate\][\s\S]*?(?:\n\n|$)/, "").trim();
                    formNotes.value = cleaned ? (lines + "\n\n" + cleaned) : lines;
                }

                if (applyFeedback) {
                    applyFeedback.textContent = "Estimate added to the quote form below.";
                    applyFeedback.hidden = false;
                }

                var contact = document.getElementById("contact");
                if (contact && typeof contact.scrollIntoView === "function") {
                    contact.scrollIntoView({ behavior: "smooth", block: "start" });
                }
            });
        }

        render();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initLidarCalculator);
    } else {
        initLidarCalculator();
    }
})();
