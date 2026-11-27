/**
 * Corvus Labs LLC — Centralized Jotform & Contact Configuration
 *
 * HOW TO ACTIVATE LIVE JOTFORMS:
 * 1. Create or clone your 2 Jotforms (see JOTFORM_SETUP.md).
 * 2. Replace the two placeholder strings below with your numeric Jotform IDs
 *    (for example: "263301234567890").
 * 3. If you created the Master Quote Form from scratch instead of cloning,
 *    verify each `qN_...` field name in Jotform's Publish -> Embed -> Source Code
 *    and update the `fields` map below. All 6 quote pages update automatically.
 */
window.CORVUS_FORMS_CONFIG = {
  quoteFormId: "REPLACE_WITH_CORVUS_QUOTE_FORM_ID",
  multispectralDemoFormId: "REPLACE_WITH_CORVUS_DEMO_FORM_ID",

  // Fallback contact routing while placeholders are active
  contactEmails: ["curtis@corvuslabs.org", "clchandler@corvuslabs.org"],
  contactPhoneDisplay: "(281) 799-3259",
  contactPhoneHref: "tel:2817993259",

  // Jotform internal field names (preserved 1:1 if you clone your existing quote form)
  fields: {
    name: "q8_name",
    jobTitle: "q9_jobTitle",
    company: "q11_company",
    contact: "q12_phoneNumber",
    serviceType: "q13_serviceType",
    location: "q4_projectLocation",
    boundaryFile: "q10_projectBoundary[]",
    acreage: "q5_numberOf",
    deliverables: "q7_whatData[]",
    additionalRequirements: "q6_additionalRequirements",
    projectDetails: "q14_projectDetails"
  }
};
