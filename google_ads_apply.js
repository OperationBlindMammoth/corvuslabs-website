/**
 * Corvus Labs LLC (corvuslabs.org) - Google Ads GitHub Bridge & Applier (Step 2 of 2)
 * Last Updated: 2026-12-22 6:15 PM CST
 *
 * SCHEDULE IN GOOGLE ADS: Daily at ~7:00 PM
 *
 * PURPOSE:
 * Fetches google_ads_locations.txt, negatives.txt, and keywords.txt from GitHub
 * (OperationBlindMammoth/corvuslabs-website) and applies them to your live Google Ads
 * Search campaigns, creating dedicated Ad Groups and Responsive Search Ads pointing to
 * each service's dedicated corvuslabs.org landing page.
 */

const SPREADSHEET_ID = "1GEOsuie1IAy2ePtARkIgfRboZa3_5w_HW4kgnDu0bOs"; // Optional logging sheet
const SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/" + SPREADSHEET_ID + "/edit";
const GITHUB_NEGATIVES_URL = "https://raw.githubusercontent.com/OperationBlindMammoth/corvuslabs-website/main/negatives.txt";
const GITHUB_KEYWORDS_URL = "https://raw.githubusercontent.com/OperationBlindMammoth/corvuslabs-website/main/keywords.txt";
const GITHUB_LOCATIONS_URL = "https://raw.githubusercontent.com/OperationBlindMammoth/corvuslabs-website/main/google_ads_locations.txt";

// Optional: set a floor (e.g. 30.00) or leave null to never touch your campaign daily budget
const MIN_DAILY_BUDGET = null;

const AD_GROUP_CONFIGS = {
  "General LiDAR": {
    cpc: 4.75,
    url: "https://corvuslabs.org/lidar",
    headlines: [
      "Aerial LiDAR Terrain Mapping",
      "Corvus Labs Drone Services",
      "Greater Houston & SE Texas",
      "Bare-Earth LiDAR DTM Mapping",
      "FAA Part 107 Certified",
      "Same-Week Flight Dispatch",
      "CAD-Ready Elevation Contours"
    ],
    descriptions: [
      "Aerial LiDAR terrain & elevation mapping across Texas and Western Louisiana.",
      "Same-week flight scheduling. Fast turnaround deliverables ready for your CAD/GIS."
    ]
  },
  "Construction Earthwork": {
    cpc: 4.50,
    url: "https://corvuslabs.org/photogrammetry",
    headlines: [
      "Drone Cut & Fill Analysis",
      "Stockpile Volume Measurement",
      "Construction Site Drone Maps",
      "Houston Earthwork Drone Maps",
      "Pre-Construction Site Maps",
      "Corvus Labs Drone Services",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "High-accuracy terrain models & earthwork volumetrics for Texas construction sites.",
      "Accurate cut and fill reports, surface models, and 3D terrain data. Fast turnarounds."
    ]
  },
  "Thermal Inspection": {
    cpc: 4.25,
    url: "https://corvuslabs.org/thermal",
    headlines: [
      "Drone Thermal Roof Inspection",
      "Commercial Aerial Thermography",
      "Detect Roof Moisture & Leaks",
      "Level 1 Certified Analysis",
      "Level 1 Thermal Roof Scans",
      "Commercial Roofs & Solar Only",
      "Houston Thermal Drone Scans",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "Level 1 certified radiometric thermal imaging for roof moisture, heat loss & electrical.",
      "Commercial flat roofs, solar & electrical only. No residential, pets or animal searches."
    ]
  },
  "Solar Thermal Inspection": {
    cpc: 4.25,
    url: "https://corvuslabs.org/solar",
    headlines: [
      "Solar Farm Thermal Inspection",
      "Level 1 Certified Analysis",
      "Level 1 Solar Thermography",
      "IEC 62446-3 Compliant Scans",
      "Commercial Solar From $750",
      "C&I & Utility Solar Arrays",
      "Greater Houston & Gulf Coast",
      "Post-Hail Solar Inspections",
      "Fast 24-48 Hr Thermal Reports",
      "Corvus Labs Thermal Drones"
    ],
    descriptions: [
      "Radiometric drone thermal reports for Texas solar farms & C&I arrays. Level 1 certified.",
      "IEC 62446-3 compliant capture, hotspot CSV & GeoTIFF. Quotes in 2-4 business hours.",
      "Commercial solar arrays from $750 within 100 miles of Houston. Utility quoted per MW."
    ]
  },
  "Multispectral Ag": {
    cpc: 3.75,
    url: "https://corvuslabs.org/multispectral",
    headlines: [
      "NDVI Multispectral Drone Maps",
      "Precision Crop Health Mapping",
      "Free 50-Acre Drone Demo",
      "Variable Rate Agras Maps",
      "VRA Prescription Maps",
      "Texas Ag Drone Mapping",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "Precision crop health analytics and variable rate prescription maps for spray drones.",
      "Free 50-acre demo for 250+ acre SE Texas row-crop farms (cotton, corn, rice, sorghum)."
    ]
  },
  "Aerial Inspection": {
    cpc: 4.00,
    url: "https://corvuslabs.org/inspection",
    headlines: [
      "Commercial Drone Inspection",
      "Roof & Tower Drone Audits",
      "Roofs, Towers & Flare Stacks",
      "48MP Optical Zoom Inspections",
      "Infrastructure Drone Audits",
      "Greater Houston & SE Texas",
      "Corvus Labs Drone Services",
      "FAA Part 107 Certified",
      "Fast 24-Hr Photo Delivery"
    ],
    descriptions: [
      "Safe, fast aerial inspections for commercial roofs, towers, flare stacks & industrial.",
      "48MP zoom imagery, radiometric thermal & GPS-tagged PDF reports across Texas & Gulf Coast."
    ]
  },
  "Aerial Videography & FPV": {
    cpc: 2.50,
    url: "https://corvuslabs.org/video",
    headlines: [
      "4K Drone Video & FPV Tours",
      "Half-Day Video Shoot $300",
      "Full-Day Video Shoot $600",
      "Multi-Cam & Mic'd Up Audio",
      "Action Sports & Event Video",
      "Indoor FPV Fly-Through Video",
      "Commercial Aerial Videography",
      "Combine Drone & Action Cams",
      "Sync Your Phone & Camera Clips",
      "Soccer, Motocross & Band Video",
      "Construction & Venue Video",
      "Corvus Labs Drone Services",
      "Greater Houston & SE Texas",
      "Raw Footage Within 24 Hours",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "4K aerial & indoor FPV video from $300 half-day or $600 full-day. Raw clips in 24 hrs.",
      "Pair drone footage with action cams, mic'd audio, or footage from your own cameras.",
      "Sports, motocross, marching bands, construction, commercial venues & live events.",
      "Custom editing quoted individually for audio sync, color grading & full video splicing."
    ]
  },
  "Vineyard Viticulture": {
    cpc: 3.75,
    url: "https://corvuslabs.org/vineyards",
    headlines: [
      "Vineyard Multispectral Mapping",
      "Texas Hill Country Vineyards",
      "NDRE Canopy & Stress Maps",
      "Pre-Planting Vineyard LiDAR",
      "3-Flight Seasonal Packages",
      "Block-Level Vigor Zones",
      "Corvus Labs Viticulture"
    ],
    descriptions: [
      "NDRE/NDVI vigor, thermal drip-line audits & winter bare-earth LiDAR terrain modeling.",
      "3-flight seasonal packages & winter bare-earth LiDAR. Quotes in 2-4 business hours."
    ]
  },
  "Timber Inventory": {
    cpc: 4.00,
    url: "https://corvuslabs.org/timber",
    adGroupNegatives: ["christmas tree", "tree nursery"],
    headlines: [
      "LiDAR Timber Inventory",
      "Count Every Tree on Your Land",
      "Timber Inventory From $3,250",
      "Timber LiDAR to 150 Ac: $3,250",
      "Know What Timber You Have",
      "Every Tree Mapped by LiDAR",
      "East Texas Timberland Owners",
      "Tree Count + Bare-Earth Map",
      "Board Feet & Tons by Stand",
      "Before You Sign a Timber Deal",
      "Inherited or Bought Timber?",
      "Instant Timber Price Estimate",
      "Huntsville TX Drone LiDAR",
      "Plan Roads, Creeks & Access",
      "Priced by Acre, Not Value"
    ],
    descriptions: [
      "Wall-to-wall LiDAR tree count, tons, board feet and terrain. Get an instant estimate.",
      "Fixed price by the acre. Drop a pin, enter your acres, and see your cost in seconds.",
      "Know what is standing before you talk to a logger. A whole-tract inventory, not a sample.",
      "Serving tracts within 100 miles of Huntsville. Farther? You pay only the extra miles."
    ]
  },
  "Home Builders": {
    cpc: 4.25,
    url: "https://corvuslabs.org/homebuilders",
    headlines: [
      "Home Builder Drone Mapping",
      "5-Stage Slab Documentation",
      "Free First Drone Mission",
      "Slab Package $400 Per Flight",
      "Full 5-Flight Slab Plan $2,000",
      "Grading, Forms, Rebar & Pour",
      "Pre-Pour Rebar Drone Maps",
      "Pour-Day Aerial Video",
      "50% Off Adjacent Builder Lots",
      "2D Ortho Maps & 3D Models",
      "Files in 2 Business Days",
      "Wooded Lot LiDAR Available",
      "Spring & Huntsville Crews",
      "Greater Houston & SE Texas",
      "FAA Part 107 & $1M Insured"
    ],
    descriptions: [
      "5-flight slab package: grading, formwork, rebar, pour video, and cured slab for $2,000.",
      "First photogrammetry mission is free. 2D map, 3D model, and elevation in 2 business days.",
      "Building side-by-side lots? Save 50% on each extra house flown in the same site visit.",
      "No travel fee within 1 hour of Spring & Huntsville, TX. Book with 24 hours notice."
    ]
  },
  "Christmas Tree Inventory": {
    cpc: 3.00,
    url: "https://corvuslabs.org/christmas-trees",
    headlines: [
      "Christmas Tree Drone Inventory",
      "Heights Accurate to 3 Inches",
      "Half-Foot Tree Height Counts",
      "Count Every Tree in 1 Day",
      "Skip Expensive LiDAR Costs",
      "98%+ Automated Tree Detection",
      "From $750 Up to 10 Acres",
      "Pricing: $500 Plus $25/Acre",
      "Post-Harvest Replant Gap Maps",
      "Free Travel Within 100 Miles",
      "Texas Christmas Tree Mapping",
      "Excel Inventory in 48-72 Hrs",
      "Corvus Labs Drone Mapping",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "Drone photogrammetry accurate within 3 inches for Texas Christmas tree farms.",
      "Count 98%+ of trees from 1.5 ft up without LiDAR prices. Excel data in 48-72 hrs.",
      "$500 plus $25/acre ($750 min up to 10 ac). Free travel within 100 miles of Houston.",
      "Half-foot height counts before pre-cut orders and post-harvest replant gap maps."
    ]
  },
  "Commercial Tree Nurseries": {
    cpc: 3.50,
    url: "https://corvuslabs.org/nurseries",
    headlines: [
      "Tree Nursery Drone Inventory",
      "Field-Grown Nursery Counting",
      "Heights Accurate to 3 Inches",
      "Block-by-Block Stock Audits",
      "Thermal Drip-Line Audits",
      "Level 1 Certified Thermal",
      "Mortality & Pulled-Stock Gaps",
      "Pricing: $500 Plus $25/Acre",
      "From $750 Up to 10 Acres",
      "98%+ Automated Tree Detection",
      "Free Travel Within 100 Miles",
      "Texas Wholesale Tree Nurseries",
      "Excel Inventory in 48-72 Hrs",
      "Corvus Labs Drone Mapping",
      "FAA Part 107 & $1M Insured"
    ],
    descriptions: [
      "Replace weeks of clipboard counting with drone block audits accurate within 3 inches.",
      "Height and crown grading, mortality gap maps and Level 1 thermal drip-line scans.",
      "$500 plus $25/acre ($750 min). Volume quotes above 150 ac. Free travel 100 miles.",
      "Built for Texas wholesale field-grown and container nurseries. Fast 48-72 hr files."
    ]
  }
};

function main() {
  Logger.log(">>> [7:00 PM] Starting Corvus Labs Google Ads GitHub Ingestion...");

  let spreadsheet = null;
  if (SPREADSHEET_ID) {
    try {
      spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
    } catch (e) {
      Logger.log("Notice: Spreadsheet open failed (" + e + "), proceeding with Google Ads updates directly.");
    }
  }

  syncLocationsFromGitHub();
  syncNegativeKeywordsFromGitHub(spreadsheet);
  syncPositiveKeywordsFromGitHub(spreadsheet);

  Logger.log(">>> [7:00 PM] GitHub sync finished successfully!");
}

function findTargetSearchCampaign() {
  let targetCampaign = null;
  const campaigns = AdsApp.campaigns()
    .withCondition("Status = ENABLED")
    .withCondition("AdvertisingChannelType = SEARCH")
    .get();
  while (campaigns.hasNext()) {
    const camp = campaigns.next();
    const lower = camp.getName().toLowerCase();
    if (lower.includes("corvus") || lower.includes("lidar") || lower.includes("search")) {
      targetCampaign = camp;
      break;
    }
  }
  if (!targetCampaign) {
    const fallback = AdsApp.campaigns()
      .withCondition("Status = ENABLED")
      .withCondition("AdvertisingChannelType = SEARCH")
      .get();
    if (fallback.hasNext()) targetCampaign = fallback.next();
  }
  return targetCampaign;
}

function syncLocationsFromGitHub() {
  try {
    const response = UrlFetchApp.fetch(GITHUB_LOCATIONS_URL, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) {
      Logger.log("Error fetching google_ads_locations.txt from GitHub: HTTP " + response.getResponseCode());
      return;
    }
    const targetCampaign = findTargetSearchCampaign();
    if (!targetCampaign) return;

    const lines = response.getContentText().split("\n");
    const canonicalNames = [];
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith("#")) continue;
      canonicalNames.push(line.replace(/,\s*/g, ",") + ",United States");
    }
    if (!canonicalNames.length) return;

    const existingLocs = [];
    const existingIds = new Set();
    const locIter = targetCampaign.targeting().targetedLocations().get();
    while (locIter.hasNext()) {
      const loc = locIter.next();
      existingLocs.push(loc);
      existingIds.add(Number(loc.getId()));
    }

    const desiredGeoIds = new Set();
    let addedCount = 0;
    let matchedCount = 0;
    const chunkSize = 40;
    for (let i = 0; i < canonicalNames.length; i += chunkSize) {
      const chunk = canonicalNames.slice(i, i + chunkSize);
      const inClause = chunk.map(function (n) { return "'" + n.replace(/'/g, "\\'") + "'"; }).join(", ");
      const query =
        "SELECT geo_target_constant.id, geo_target_constant.canonical_name " +
        "FROM geo_target_constant " +
        "WHERE geo_target_constant.canonical_name IN (" + inClause + ") " +
        "AND geo_target_constant.status = 'ENABLED'";
      try {
        const rows = AdsApp.search(query);
        while (rows.hasNext()) {
          const row = rows.next();
          const gtc = row.geoTargetConstant || row.geo_target_constant || {};
          const geoId = Number(gtc.id);
          const cname = gtc.canonicalName || gtc.canonical_name || "";
          if (geoId) {
            matchedCount++;
            desiredGeoIds.add(geoId);
            if (!existingIds.has(geoId)) {
              targetCampaign.addLocation(geoId);
              existingIds.add(geoId);
              addedCount++;
              Logger.log(">>> Added targeted location: " + cname + " (" + geoId + ")");
            }
          }
        }
      } catch (qErr) {
        Logger.log("Notice querying geo_target_constant chunk: " + qErr);
      }
    }

    // Remove out-of-footprint locations (e.g., United States 2840 or state-wide targets)
    // Safety guard: only prune when at least 100 locations matched from GitHub
    let removedCount = 0;
    if (desiredGeoIds.size >= 100) {
      for (let j = 0; j < existingLocs.length; j++) {
        const loc = existingLocs[j];
        const locId = Number(loc.getId());
        if (!desiredGeoIds.has(locId)) {
          try {
            const locName = (typeof loc.getName === "function") ? loc.getName() : String(locId);
            loc.remove();
            removedCount++;
            Logger.log(">>> Removed out-of-footprint location: " + locName + " (" + locId + ")");
          } catch (remLocErr) {
            Logger.log("Notice removing location " + locId + ": " + remLocErr);
          }
        }
      }
    } else {
      Logger.log("Notice: skipped stale-location removal because only " + desiredGeoIds.size + " locations matched.");
    }

    // Enforce PRESENCE-only geo targeting (prevent out-of-state "interest" clicks)
    try {
      const customerId = AdsApp.currentAccount().getCustomerId().replace(/-/g, "");
      const campRes = "customers/" + customerId + "/campaigns/" + targetCampaign.getId();
      const mRes = AdsApp.mutate({
        campaignOperation: {
          update: {
            resourceName: campRes,
            geoTargetTypeSetting: { positiveGeoTargetType: "PRESENCE" }
          },
          updateMask: "geo_target_type_setting.positive_geo_target_type"
        }
      });
      if (mRes && typeof mRes.isSuccessful === "function" && !mRes.isSuccessful()) {
        Logger.log("Notice setting PRESENCE geo target type: " + mRes.getErrors().join(" | "));
      } else {
        Logger.log(">>> Enforced campaign Location Option: PRESENCE only.");
      }
    } catch (geoOptErr) {
      Logger.log("Notice setting PRESENCE geo target type: " + geoOptErr);
    }

    Logger.log(">>> Location sync complete: matched " + matchedCount + "/" + canonicalNames.length + " locations; added " + addedCount + "; removed " + removedCount + " out-of-footprint location(s) on " + targetCampaign.getName());
  } catch (err) {
    Logger.log("Notice syncing locations from GitHub: " + err);
  }
}

function parseKeywordSpec(rawLine) {
  const trimmed = rawLine.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return { matchType: "EXACT", text: trimmed.slice(1, -1).trim().toLowerCase() };
  }
  if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
    return { matchType: "PHRASE", text: trimmed.slice(1, -1).trim().toLowerCase() };
  }
  return { matchType: "BROAD", text: trimmed.toLowerCase() };
}

function normalizeAdsKeywordKey(matchType, rawText) {
  const cleanText = String(rawText || "").replace(/^["\[]|["\]]$/g, "").trim().toLowerCase();
  return String(matchType || "BROAD").toUpperCase() + ":" + cleanText;
}

function syncNegativeKeywordsFromGitHub(ss) {
  let sheet = null;
  if (ss) {
    sheet = ss.getSheetByName("Negative_Keywords_Active") || ss.insertSheet("Negative_Keywords_Active");
    sheet.clear();
    sheet.appendRow(["Active Negative Keyword", "Source", "Last Synced"]);
    sheet.getRange(1, 1, 1, 3).setFontWeight("bold").setBackground("#fce8e6");
  }

  try {
    const response = UrlFetchApp.fetch(GITHUB_NEGATIVES_URL, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) {
      Logger.log("Error fetching negatives.txt from GitHub: HTTP " + response.getResponseCode());
      return;
    }
    const lines = response.getContentText().split("\n");

    const campaigns = AdsApp.campaigns()
      .withCondition("Status = ENABLED")
      .withCondition("AdvertisingChannelType = SEARCH")
      .get();
    const activeCampaigns = [];
    while (campaigns.hasNext()) {
      activeCampaigns.push(campaigns.next());
    }

    const desiredNegativeKeys = new Set();
    let count = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith("#")) continue;

      const parsed = parseKeywordSpec(line);
      desiredNegativeKeys.add(normalizeAdsKeywordKey(parsed.matchType, parsed.text));

      for (let c = 0; c < activeCampaigns.length; c++) {
        try {
          activeCampaigns[c].createNegativeKeyword(line);
        } catch (e) {
          // Ignore if already added
        }
      }
      if (sheet) {
        sheet.appendRow([line, "GitHub (negatives.txt)", new Date().toLocaleDateString()]);
      }
      count++;
    }

    let removedCount = 0;
    for (let c = 0; c < activeCampaigns.length; c++) {
      try {
        const negIter = activeCampaigns[c].negativeKeywords().get();
        while (negIter.hasNext()) {
          const negKw = negIter.next();
          const key = normalizeAdsKeywordKey(negKw.getMatchType(), negKw.getText());
          if (!desiredNegativeKeys.has(key)) {
            Logger.log(">>> Removing stale negative keyword from " + activeCampaigns[c].getName() + ": " + key);
            negKw.remove();
            removedCount++;
          }
        }
      } catch (remErr) {
        Logger.log("Notice checking stale negatives on campaign: " + remErr);
      }
    }
    Logger.log(">>> Synced " + count + " negative keywords (removed " + removedCount + " stale negatives) across " + activeCampaigns.length + " active Search campaigns.");
  } catch (err) {
    Logger.log("Error syncing negatives from GitHub: " + err);
  }
}

function syncPositiveKeywordsFromGitHub(ss) {
  let sheet = null;
  if (ss) {
    sheet = ss.getSheetByName("Keywords_Added_Active") || ss.insertSheet("Keywords_Added_Active");
    sheet.clear();
    sheet.appendRow(["Target Keyword", "Ad Group", "Status", "Date Applied"]);
    sheet.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#d9ead3");
  }

  try {
    const response = UrlFetchApp.fetch(GITHUB_KEYWORDS_URL, { muteHttpExceptions: true });
    if (response.getResponseCode() !== 200) {
      Logger.log("Error fetching keywords.txt from GitHub: HTTP " + response.getResponseCode());
      return;
    }
    const lines = response.getContentText().split("\n");

    const targetCampaign = findTargetSearchCampaign();

    if (!targetCampaign) {
      Logger.log("No enabled SEARCH campaign found (Performance Max does not support Ad Groups/Keywords). Create a Search campaign to sync keywords.txt.");
      return;
    }

    pauseBroadMatchKeywords(targetCampaign);

    if (MIN_DAILY_BUDGET !== null) {
      try {
        const budget = targetCampaign.getBudget();
        if (budget && budget.getAmount() < MIN_DAILY_BUDGET) {
          budget.setAmount(MIN_DAILY_BUDGET);
        }
      } catch (bErr) {
        Logger.log("Notice on budget adjustment: " + bErr);
      }
    }

    let currentAdGroupName = "General LiDAR";
    let count = 0;
    const touchedAdGroups = new Set();
    const adGroupCache = {};
    const desiredKeywordsByAdGroup = {};

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (line.startsWith("# AD_GROUP:")) {
        currentAdGroupName = line.replace("# AD_GROUP:", "").trim();
        continue;
      }
      if (line.startsWith("#")) continue;

      const adGroupConfig = AD_GROUP_CONFIGS[currentAdGroupName] || { cpc: 4.00 };
      if (!Object.prototype.hasOwnProperty.call(adGroupCache, currentAdGroupName)) {
        adGroupCache[currentAdGroupName] = getOrCreateAdGroup(targetCampaign, currentAdGroupName, adGroupConfig);
      }
      const adGroup = adGroupCache[currentAdGroupName];
      if (!adGroup) continue;

      touchedAdGroups.add(currentAdGroupName);
      if (!desiredKeywordsByAdGroup[currentAdGroupName]) {
        desiredKeywordsByAdGroup[currentAdGroupName] = new Set();
      }
      const parsedKw = parseKeywordSpec(line);
      desiredKeywordsByAdGroup[currentAdGroupName].add(normalizeAdsKeywordKey(parsedKw.matchType, parsedKw.text));

      try {
        const kwBuilder = adGroup.newKeywordBuilder().withText(line);
        if (adGroupConfig.cpc) {
          kwBuilder.withCpc(adGroupConfig.cpc);
        }
        kwBuilder.build();

        if (sheet) {
          sheet.appendRow([line, currentAdGroupName, "Active / Synced", new Date().toLocaleDateString()]);
        }
        count++;
      } catch (err) {
        if (sheet) {
          sheet.appendRow([line, currentAdGroupName, "Already Present", new Date().toLocaleDateString()]);
        }
      }
    }

    let pausedKwCount = 0;
    for (const agName of touchedAdGroups) {
      const agConfig = AD_GROUP_CONFIGS[agName];
      const adGroup = adGroupCache[agName];
      if (adGroup && agConfig && agConfig.url) {
        syncResponsiveSearchAd(adGroup, agName, agConfig);
      }
      if (adGroup && desiredKeywordsByAdGroup[agName]) {
        pausedKwCount += pauseRemovedKeywordsInAdGroup(adGroup, agName, desiredKeywordsByAdGroup[agName], sheet);
      }
      if (adGroup && agConfig && Array.isArray(agConfig.adGroupNegatives) && agConfig.adGroupNegatives.length) {
        syncAdGroupNegatives(adGroup, agName, agConfig.adGroupNegatives);
      }
      if (agConfig && agConfig.cpc) {
        alignKeywordBids(targetCampaign, agName, agConfig.cpc);
      }
    }

    // Pause orphaned default starter Ad Group ("Ad group 1") and any enabled keywords inside it
    try {
      const orphanIter = targetCampaign.adGroups()
        .withCondition("Name = 'Ad group 1'")
        .get();
      while (orphanIter.hasNext()) {
        const orphanAg = orphanIter.next();
        if (typeof orphanAg.isEnabled === "function" && orphanAg.isEnabled()) {
          orphanAg.pause();
          Logger.log(">>> Paused orphaned starter ad group: " + orphanAg.getName());
        }
        const orphanKwIter = orphanAg.keywords().withCondition("Status = ENABLED").get();
        let orphanKwPaused = 0;
        while (orphanKwIter.hasNext()) {
          orphanKwIter.next().pause();
          orphanKwPaused++;
        }
        if (orphanKwPaused > 0) {
          Logger.log(">>> Paused " + orphanKwPaused + " stale keyword(s) inside " + orphanAg.getName());
        }
      }
    } catch (oErr) {
      Logger.log("Notice checking orphaned starter ad group: " + oErr);
    }

    Logger.log(">>> Processed " + count + " target keywords (paused " + pausedKwCount + " stale/broad keywords) into " + targetCampaign.getName());
  } catch (err) {
    Logger.log("Error syncing target keywords from GitHub: " + err);
  }
}

function pauseBroadMatchKeywords(campaign) {
  let pausedCount = 0;
  try {
    const kwIter = campaign.keywords()
      .withCondition("Status = ENABLED")
      .withCondition("KeywordMatchType = BROAD")
      .get();
    while (kwIter.hasNext()) {
      const kw = kwIter.next();
      kw.pause();
      pausedCount++;
    }
    if (pausedCount > 0) {
      Logger.log(">>> Paused " + pausedCount + " legacy BROAD match keyword(s) in " + campaign.getName());
    }
  } catch (err) {
    Logger.log("Notice pausing BROAD keywords: " + err);
  }
}

function alignKeywordBids(campaign, adGroupName, targetCpc) {
  try {
    const agIter = campaign.adGroups().withCondition("Name = '" + adGroupName + "'").get();
    if (!agIter.hasNext()) return;
    const adGroup = agIter.next();

    try {
      adGroup.bidding().setCpc(targetCpc);
    } catch (e) {
      // Ignored if handled by Smart Bidding (e.g. Maximize Conversions)
    }

    const kwIter = adGroup.keywords().withCondition("Status = ENABLED").get();
    while (kwIter.hasNext()) {
      const kw = kwIter.next();
      try {
        const currentBid = kw.bidding().getCpc();
        if (!currentBid || currentBid < targetCpc) {
          kw.bidding().setCpc(targetCpc);
        }
      } catch (e) {
        // Ignored under Smart Bidding
      }
    }
  } catch (err) {
    Logger.log("Notice aligning keyword bids in " + adGroupName + ": " + err);
  }
}

function pauseRemovedKeywordsInAdGroup(adGroup, adGroupName, desiredKeys, sheet) {
  let paused = 0;
  try {
    const kwIter = adGroup.keywords().withCondition("Status = ENABLED").get();
    while (kwIter.hasNext()) {
      const kw = kwIter.next();
      const key = normalizeAdsKeywordKey(kw.getMatchType(), kw.getText());
      if (!desiredKeys.has(key)) {
        kw.pause();
        paused++;
        Logger.log(">>> Paused stale keyword in " + adGroupName + ": " + key);
        if (sheet) {
          sheet.appendRow([key, adGroupName, "Paused (Removed from keywords.txt)", new Date().toLocaleDateString()]);
        }
      }
    }
  } catch (err) {
    Logger.log("Notice checking stale keywords in " + adGroupName + ": " + err);
  }
  return paused;
}

function extractAssetTexts(assets) {
  if (!assets || !assets.length) return [];
  const out = [];
  for (let i = 0; i < assets.length; i++) {
    const item = assets[i];
    const txt = typeof item === "string" ? item : (item && typeof item.text === "string" ? item.text : "");
    if (txt) out.push(txt.trim());
  }
  return out.sort();
}

function rsaMatchesConfig(ad, config) {
  try {
    const finalUrl = (ad.urls() && typeof ad.urls().getFinalUrl === "function") ? (ad.urls().getFinalUrl() || "") : "";
    if (finalUrl.replace(/\/+$/, "") !== String(config.url || "").replace(/\/+$/, "")) {
      return false;
    }
    const rsa = (ad.asType && typeof ad.asType === "function") ? ad.asType().responsiveSearchAd() : null;
    if (!rsa) return true;
    const liveHeadlines = extractAssetTexts(rsa.getHeadlines());
    const liveDescriptions = extractAssetTexts(rsa.getDescriptions());
    const cfgHeadlines = extractAssetTexts(config.headlines);
    const cfgDescriptions = extractAssetTexts(config.descriptions);
    if (liveHeadlines.length !== cfgHeadlines.length || liveDescriptions.length !== cfgDescriptions.length) {
      return false;
    }
    for (let i = 0; i < cfgHeadlines.length; i++) {
      if (liveHeadlines[i] !== cfgHeadlines[i]) return false;
    }
    for (let i = 0; i < cfgDescriptions.length; i++) {
      if (liveDescriptions[i] !== cfgDescriptions[i]) return false;
    }
    return true;
  } catch (e) {
    return true;
  }
}

function syncResponsiveSearchAd(adGroup, adGroupName, config) {
  if (!adGroup || !config || !config.url) return;
  try {
    const adsIterator = adGroup.ads()
      .withCondition("Type = RESPONSIVE_SEARCH_AD")
      .withCondition("Status = ENABLED")
      .get();
    const existingAds = [];
    let hasExactMatch = false;
    while (adsIterator.hasNext()) {
      const ad = adsIterator.next();
      if (!hasExactMatch && rsaMatchesConfig(ad, config)) {
        hasExactMatch = true;
      } else {
        existingAds.push(ad);
      }
    }
    if (hasExactMatch && existingAds.length === 0) {
      return;
    }
    if (!hasExactMatch) {
      const op = adGroup.newAd().responsiveSearchAdBuilder()
        .withFinalUrl(config.url)
        .withHeadlines(config.headlines)
        .withDescriptions(config.descriptions)
        .build();
      const succeeded = !op || typeof op.isSuccessful !== "function" || op.isSuccessful();
      if (!succeeded) {
        const errDetails = (op && typeof op.getErrors === "function") ? op.getErrors().join(" | ") : "unknown error";
        Logger.log("Warning: New RSA build failed for " + adGroupName + " (" + errDetails + "); keeping existing RSA active.");
        return;
      }
      Logger.log(">>> Created/updated dedicated RSA ad for " + adGroupName + " -> " + config.url);
    }
    for (let i = 0; i < existingAds.length; i++) {
      existingAds[i].pause();
      Logger.log(">>> Paused outdated RSA in " + adGroupName);
    }
  } catch (adErr) {
    Logger.log("Notice syncing RSA for " + adGroupName + ": " + adErr);
  }
}

function syncAdGroupNegatives(adGroup, adGroupName, desiredNegatives) {
  let added = 0;
  for (let i = 0; i < desiredNegatives.length; i++) {
    const spec = desiredNegatives[i];
    try {
      adGroup.createNegativeKeyword(spec);
      added++;
    } catch (e) {
      // Ignore if already added
    }
  }
  Logger.log(">>> Synced " + added + "/" + desiredNegatives.length + " ad-group negative(s) on " + adGroupName);
}

function getOrCreateAdGroup(campaign, adGroupName, config) {
  const cpc = (config && config.cpc) ? config.cpc : 4.00;
  const agIterator = campaign.adGroups().withCondition("Name = '" + adGroupName + "'").get();
  if (agIterator.hasNext()) {
    const existingAg = agIterator.next();
    try {
      existingAg.bidding().setCpc(cpc);
    } catch (e) {
      // Ignore if automated bidding
    }
    return existingAg;
  }

  Logger.log(">>> Creating new Ad Group: " + adGroupName);
  try {
    const builder = campaign.newAdGroupBuilder().withName(adGroupName).withCpc(cpc);
    const operation = builder.build();
    const newAdGroup = (typeof operation.getResult === "function") ? operation.getResult() : operation;
    return newAdGroup;
  } catch (e) {
    Logger.log("Error creating ad group " + adGroupName + ": " + e);
  }
  return null;
}
