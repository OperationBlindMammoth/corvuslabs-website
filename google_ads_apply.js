/**
 * Corvus Labs LLC (corvuslabs.org) - Google Ads GitHub Bridge & Applier (Step 2 of 2)
 * Last Updated: 2026-12-17 6:25 PM CST
 *
 * SCHEDULE IN GOOGLE ADS: Daily at ~7:00 PM
 *
 * PURPOSE:
 * Fetches negatives.txt and keywords.txt from GitHub (OperationBlindMammoth/corvuslabs-website)
 * and applies them to your live Google Ads Search campaigns, creating dedicated Ad Groups
 * and Responsive Search Ads pointing to each service's dedicated corvuslabs.org landing page.
 */

const SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/1GEOsuie1IAy2ePtARkIgfRboZa3_5w_HW4kgnDu0bOs"; // Optional logging sheet
const GITHUB_NEGATIVES_URL = "https://raw.githubusercontent.com/OperationBlindMammoth/corvuslabs-website/main/negatives.txt";
const GITHUB_KEYWORDS_URL = "https://raw.githubusercontent.com/OperationBlindMammoth/corvuslabs-website/main/keywords.txt";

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
      "Solar Panel Thermal Drone",
      "Radiometric FLIR Drone Scans",
      "Houston Thermal Drone Scans",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "Radiometric thermal imaging to detect roof moisture, heat loss, and electrical faults.",
      "Survey-grade aerial infrared imaging across Greater Houston & SE Texas. Request a quote."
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
      "Aerial Roof & Tower Surveys",
      "Infrastructure Drone Audits",
      "Greater Houston & SE Texas",
      "Corvus Labs Drone Services",
      "FAA Part 107 Certified",
      "Fast 24-Hr Photo Delivery"
    ],
    descriptions: [
      "Safe, fast aerial drone inspections for commercial roofs, towers, powerlines, and sites.",
      "High-resolution 20MP+ imagery and GPS-tagged PDF reports across Houston and SE Texas."
    ]
  },
  "Aerial Videography & FPV": {
    cpc: 3.25,
    url: "https://corvuslabs.org/video",
    headlines: [
      "4K Drone Video & FPV Tours",
      "Indoor FPV Fly-Through Video",
      "Commercial Aerial Videography",
      "Real Estate & Venue Drone",
      "Corvus Labs Drone Services",
      "Greater Houston & SE Texas",
      "FAA Part 107 Certified"
    ],
    descriptions: [
      "Cinematic 4K aerial video and immersive indoor FPV fly-through tours in Greater Houston.",
      "Commercial real estate, construction progress, and event coverage. Request a quote."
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
  }
};

function main() {
  Logger.log(">>> [7:00 PM] Starting Corvus Labs Google Ads GitHub Ingestion...");

  let spreadsheet = null;
  if (SPREADSHEET_URL && SPREADSHEET_URL.indexOf("docs.google.com/spreadsheets") !== -1) {
    try {
      spreadsheet = SpreadsheetApp.openByUrl(SPREADSHEET_URL);
    } catch (e) {
      Logger.log("Notice: Spreadsheet open failed (" + e + "), proceeding with Google Ads updates directly.");
    }
  }

  syncNegativeKeywordsFromGitHub(spreadsheet);
  syncPositiveKeywordsFromGitHub(spreadsheet);

  Logger.log(">>> [7:00 PM] GitHub sync finished successfully!");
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

    const campaigns = AdsApp.campaigns().withCondition("Status = ENABLED").get();
    const activeCampaigns = [];
    while (campaigns.hasNext()) {
      activeCampaigns.push(campaigns.next());
    }

    let count = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line || line.startsWith("#")) continue;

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
    Logger.log(">>> Synced " + count + " negative keywords across " + activeCampaigns.length + " active campaigns.");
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

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      if (line.startsWith("# AD_GROUP:")) {
        currentAdGroupName = line.replace("# AD_GROUP:", "").trim();
        continue;
      }
      if (line.startsWith("#")) continue;

      const adGroupConfig = AD_GROUP_CONFIGS[currentAdGroupName] || { cpc: 4.00 };
      const adGroup = getOrCreateAdGroup(targetCampaign, currentAdGroupName, adGroupConfig);
      if (!adGroup) continue;

      touchedAdGroups.add(currentAdGroupName);

      try {
        const kwBuilder = adGroup.newKeywordBuilder().withText(line);
        if (adGroupConfig.cpc) {
          kwBuilder.withCpc(adGroupConfig.cpc);
        }
        kwBuilder.build();

        if (sheet) {
          sheet.appendRow([line, currentAdGroupName, "Successfully Added", new Date().toLocaleDateString()]);
        }
        count++;
      } catch (err) {
        if (sheet) {
          sheet.appendRow([line, currentAdGroupName, "Already Present", new Date().toLocaleDateString()]);
        }
      }
    }

    for (const agName of touchedAdGroups) {
      const agConfig = AD_GROUP_CONFIGS[agName];
      if (agConfig && agConfig.cpc) {
        alignKeywordBids(targetCampaign, agName, agConfig.cpc);
      }
    }

    Logger.log(">>> Processed " + count + " target keywords into " + targetCampaign.getName());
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

    if (newAdGroup && config && config.url) {
      try {
        const adsIterator = newAdGroup.ads().withCondition("Type = RESPONSIVE_SEARCH_AD").withCondition("Status = ENABLED").get();
        if (!adsIterator.hasNext()) {
          newAdGroup.newAd().responsiveSearchAdBuilder()
            .withFinalUrl(config.url)
            .withHeadlines(config.headlines)
            .withDescriptions(config.descriptions)
            .build();
          Logger.log(">>> Created dedicated RSA ad for " + adGroupName + " -> " + config.url);
        }
      } catch (adErr) {
        Logger.log("Notice creating starter RSA for " + adGroupName + ": " + adErr);
      }
    }
    return newAdGroup;
  } catch (e) {
    Logger.log("Error creating ad group " + adGroupName + ": " + e);
  }
  return null;
}
