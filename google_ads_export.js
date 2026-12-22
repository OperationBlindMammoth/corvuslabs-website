/**
 * Corvus Labs LLC (corvuslabs.org) - Google Ads Data Exporter (Step 1 of 2)
 * Last Updated: 2026-12-17 7:34 PM CST
 *
 * SCHEDULE IN GOOGLE ADS: Daily at ~5:00 PM
 *
 * SETUP:
 * 1. Create a blank Google Sheet and paste its URL into SPREADSHEET_URL below.
 * 2. In Google Ads -> Tools -> Bulk actions -> Scripts -> + New script.
 * 3. Paste this file, Authorize, Preview, and schedule Daily at 5:00 PM.
 *
 * OUTPUT SHEETS:
 * 1. 'Campaign_Overview'   - 30-day summary by campaign (including conversions & conversion value)
 * 2. 'Daily_Performance'   - Day-by-day impressions, clicks, CTR, CPC, cost, conversions
 * 3. 'Search_Terms_Report' - Exact search queries that triggered ads (find wasted spend & winners)
 * 4. 'Active_Keywords'     - Status and metrics of all bidding keywords
 */

const SPREADSHEET_ID = "1GEOsuie1IAy2ePtARkIgfRboZa3_5w_HW4kgnDu0bOs";
const SPREADSHEET_URL = "https://docs.google.com/spreadsheets/d/" + SPREADSHEET_ID + "/edit";

function main() {
  if (!SPREADSHEET_ID) {
    throw new Error("Please set SPREADSHEET_ID to your Google Sheet ID before running.");
  }

  Logger.log(">>> [5:00 PM] Starting Corvus Labs Google Ads Data Export...");
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);

  exportCampaignPerformance(spreadsheet);
  exportDailyPerformance(spreadsheet);
  exportSearchTerms(spreadsheet);
  exportKeywords(spreadsheet);

  Logger.log(">>> [5:00 PM] Export complete! Dashboard updated: " + spreadsheet.getUrl());
}

function exportCampaignPerformance(ss) {
  const sheet = ss.getSheetByName("Campaign_Overview") || ss.insertSheet("Campaign_Overview");
  sheet.clear();
  sheet.appendRow([
    "Campaign Name", "Status", "Impressions", "Clicks", "CTR (%)",
    "Avg CPC ($)", "Total Cost ($)", "Conversions", "Conv. Value ($)"
  ]);
  sheet.getRange(1, 1, 1, 9).setFontWeight("bold").setBackground("#e6f4ea");

  const query = `
    SELECT campaign.name, campaign.status, metrics.impressions, metrics.clicks,
           metrics.ctr, metrics.average_cpc, metrics.cost_micros,
           metrics.conversions, metrics.conversions_value
    FROM campaign
    WHERE segments.date DURING LAST_30_DAYS AND campaign.status != 'REMOVED'
  `;

  const rows = AdsApp.search(query);
  while (rows.hasNext()) {
    const row = rows.next();
    const impressions = Number(row.metrics.impressions || 0);
    const clicks = Number(row.metrics.clicks || 0);
    const ctrPct = impressions > 0 ? (Number(row.metrics.ctr || 0) * 100).toFixed(2) + "%" : "0.00%";
    const avgCpc = clicks > 0 ? (Number(row.metrics.averageCpc || 0) / 1000000).toFixed(2) : "0.00";
    const totalCost = (Number(row.metrics.costMicros || 0) / 1000000).toFixed(2);
    sheet.appendRow([
      row.campaign.name,
      row.campaign.status,
      impressions,
      clicks,
      ctrPct,
      avgCpc,
      totalCost,
      Number(row.metrics.conversions || 0),
      Number(row.metrics.conversionsValue || 0).toFixed(2)
    ]);
  }
}

function exportDailyPerformance(ss) {
  const sheet = ss.getSheetByName("Daily_Performance") || ss.insertSheet("Daily_Performance");
  sheet.clear();
  sheet.appendRow([
    "Date", "Campaign Name", "Impressions", "Clicks", "CTR (%)",
    "Avg CPC ($)", "Cost ($)", "Conversions", "Conv. Value ($)"
  ]);
  sheet.getRange(1, 1, 1, 9).setFontWeight("bold").setBackground("#ede7f6");

  const query = `
    SELECT segments.date, campaign.name, metrics.impressions, metrics.clicks,
           metrics.ctr, metrics.average_cpc, metrics.cost_micros,
           metrics.conversions, metrics.conversions_value
    FROM campaign
    WHERE segments.date DURING LAST_30_DAYS AND campaign.status != 'REMOVED'
    ORDER BY segments.date DESC, campaign.name ASC
  `;

  const rows = AdsApp.search(query);
  while (rows.hasNext()) {
    const row = rows.next();
    const impressions = Number(row.metrics.impressions || 0);
    const clicks = Number(row.metrics.clicks || 0);
    const ctrPct = impressions > 0 ? (Number(row.metrics.ctr || 0) * 100).toFixed(2) + "%" : "0.00%";
    const avgCpc = clicks > 0 ? (Number(row.metrics.averageCpc || 0) / 1000000).toFixed(2) : "0.00";
    const cost = (Number(row.metrics.costMicros || 0) / 1000000).toFixed(2);
    sheet.appendRow([
      row.segments.date,
      row.campaign.name,
      impressions,
      clicks,
      ctrPct,
      avgCpc,
      cost,
      Number(row.metrics.conversions || 0),
      Number(row.metrics.conversionsValue || 0).toFixed(2)
    ]);
  }
}

function exportSearchTerms(ss) {
  const sheet = ss.getSheetByName("Search_Terms_Report") || ss.insertSheet("Search_Terms_Report");
  sheet.clear();
  sheet.appendRow([
    "Ad Group", "Search Term", "Match Type", "Impressions",
    "Clicks", "Avg CPC ($)", "Total Cost ($)", "Conversions"
  ]);
  sheet.getRange(1, 1, 1, 8).setFontWeight("bold").setBackground("#e8f0fe");

  const query = `
    SELECT ad_group.name, search_term_view.search_term, segments.search_term_match_type,
           metrics.impressions, metrics.clicks, metrics.average_cpc,
           metrics.cost_micros, metrics.conversions
    FROM search_term_view
    WHERE segments.date DURING LAST_30_DAYS
    ORDER BY metrics.cost_micros DESC
  `;

  const rows = AdsApp.search(query);
  while (rows.hasNext()) {
    const row = rows.next();
    const clicks = Number(row.metrics.clicks || 0);
    const avgCpc = clicks > 0 ? (Number(row.metrics.averageCpc || 0) / 1000000).toFixed(2) : "0.00";
    const totalCost = (Number(row.metrics.costMicros || 0) / 1000000).toFixed(2);
    sheet.appendRow([
      row.adGroup.name,
      row.searchTermView.searchTerm,
      row.segments.searchTermMatchType,
      Number(row.metrics.impressions || 0),
      clicks,
      avgCpc,
      totalCost,
      Number(row.metrics.conversions || 0)
    ]);
  }
}

function exportKeywords(ss) {
  const sheet = ss.getSheetByName("Active_Keywords") || ss.insertSheet("Active_Keywords");
  sheet.clear();
  sheet.appendRow([
    "Ad Group", "Keyword", "Match Type", "Status",
    "Impressions", "Clicks", "Avg CPC ($)", "Total Cost ($)", "Conversions"
  ]);
  sheet.getRange(1, 1, 1, 9).setFontWeight("bold").setBackground("#fef7e0");

  const query = `
    SELECT ad_group.name, ad_group_criterion.keyword.text,
           ad_group_criterion.keyword.match_type, ad_group_criterion.status,
           metrics.impressions, metrics.clicks, metrics.average_cpc,
           metrics.cost_micros, metrics.conversions
    FROM keyword_view
    WHERE segments.date DURING LAST_30_DAYS AND ad_group_criterion.status != 'REMOVED'
    ORDER BY ad_group.name ASC, metrics.clicks DESC
  `;

  const rows = AdsApp.search(query);
  while (rows.hasNext()) {
    const row = rows.next();
    const clicks = Number(row.metrics.clicks || 0);
    const avgCpc = clicks > 0 ? (Number(row.metrics.averageCpc || 0) / 1000000).toFixed(2) : "0.00";
    const totalCost = (Number(row.metrics.costMicros || 0) / 1000000).toFixed(2);
    sheet.appendRow([
      row.adGroup.name,
      row.adGroupCriterion.keyword.text,
      row.adGroupCriterion.keyword.matchType,
      row.adGroupCriterion.status,
      Number(row.metrics.impressions || 0),
      clicks,
      avgCpc,
      totalCost,
      Number(row.metrics.conversions || 0)
    ]);
  }
}
