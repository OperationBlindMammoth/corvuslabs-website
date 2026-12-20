/**
 * Corvus Labs LLC — Centralized 3-Form Jotform & Contact Configuration
 * Mirrors the upgraded 3-form architecture on densmoredroneservices.com:
 *   1. generalQuoteFormId      -> /, /thermal, /solar, /photogrammetry, /inspection, /video, /homebuilders, /vineyards, /timber, /christmas-trees, /nurseries
 *   2. lidarQuoteFormId        -> /lidar (dedicated LiDAR mapping & KMZ upload form)
 *   3. multispectralDemoFormId -> /multispectral (native 50-acre demo form)
 *
 * HOW TO ACTIVATE LIVE JOTFORMS:
 * 1. Clone your 3 Densmore Jotforms in Jotform (see JOTFORM_SETUP.md).
 * 2. Replace the 3 placeholder strings below with your new numeric Jotform IDs.
 * 3. Commit & push — all 13 pages switch to live Jotform submission automatically.
 */
window.CORVUS_FORMS_CONFIG = {
  generalQuoteFormId: "263305935268059",
  lidarQuoteFormId: "262507242410042",
  multispectralDemoFormId: "260397075726061",

  // Fallback contact routing while placeholders are active
  contactEmails: ["cchandler@corvuslabs.org", "curtis@corvuslabs.org"],
  contactPhoneDisplay: "(302) 601-1586",
  contactPhoneHref: "tel:3026011586",

  // Field names for General Quote Form (preserved 1:1 when cloning the general quote form)
  generalFields: {
    name: "q3_name",
    email: "q4_email",
    phone: "q5_phoneNumber[full]",
    sourcePage: "q6_sourcePage",
    location: "q7_projectLocation",
    size: "q8_approximateSize",
    details: "q9_projectDetails",
    serviceType: "q10_serviceType"
  },

  // Field names for Dedicated LiDAR Form (preserved 1:1 when cloning the LiDAR form)
  lidarFields: {
    name: "q8_name",
    jobTitle: "q9_jobTitle",
    company: "q11_company",
    contact: "q12_phoneNumber",
    location: "q4_projectLocation",
    boundaryFile: "q10_projectBoundary[]",
    acreage: "q5_numberOf",
    deliverables: "q7_whatData[]",
    additionalRequirements: "q6_additionalRequirements"
  },

  // Field names for Multispectral 50-Acre Demo Form (preserved 1:1 when cloning the demo form)
  multispectralFields: {
    whichBest: "q3_whichBest",
    firstName: "q5_name[first]",
    lastName: "q5_name[last]",
    email: "q6_email",
    phone: "q7_phoneNumber[full]",
    preferredMethod: "q35_preferredMethod[]",
    acreage: "q34_estimatedAcreage",
    location: "q33_location",
    crops: "q9_crops[]",
    comments: "q10_commentsoptional"
  }
};
