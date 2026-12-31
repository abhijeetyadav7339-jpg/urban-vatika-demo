/**
 * Central DEMO configuration for Chart Group – Urban Vatika.
 *
 * IMPORTANT:
 * - All contact numbers, links, and project metadata below are clearly marked DEMO placeholders.
 * - Do NOT insert fake tracking IDs or claim unverified legal/RERA approvals.
 * - Replace placeholder values before deploying to production.
 */
window.URBAN_VATIKA_CONFIG = {
  isDemoMode: true,
  brandName: "Chart Group",
  projectName: "Urban Vatika",
  cityLabel: "Jaipur, Rajasthan",

  // Replace with verified sales phone number when live (digits with country code for tel:/WhatsApp)
  contactPhoneDisplay: "+91 00000 00000 (Demo)",
  contactPhoneHref: "tel:+910000000000",

  // Replace with verified WhatsApp Business number (country code + digits, no + or spaces)
  whatsappNumber: "910000000000",
  whatsappPrefillText:
    "Hello, I am exploring the DEMO landing page for Chart Group – Urban Vatika, Jaipur and would like to request more information.",

  // Replace with verified contact email
  contactEmail: "demo-enquiry@example.com",

  /**
   * Lead submission backend endpoint (CRM / webhook / serverless API).
   * - Leave empty ("") while running in DEMO mode: submissions are saved to localStorage
   *   and clearly marked as a LOCAL DEMO submission (never falsely reported as sent to a live CRM).
   * - Set to your HTTPS POST endpoint when live: success is shown ONLY on HTTP 2xx response.
   */
  leadEndpoint: "",

  /**
   * Optional PDF brochure URL. Leave empty ("") in DEMO mode to open
   * the printable in-page Demo Project Overview sheet after form submission.
   */
  brochureUrl: "",

  /**
   * Analytics Integration Placeholders (NO fake IDs).
   * Leave empty until verified production IDs are provided.
   */
  gtmContainerId: "", // Example format: "GTM-XXXXXXX"
  metaPixelId: "",    // Example format: "123456789012345"

  // Duplicate guard window in milliseconds (24 hours)
  duplicateWindowMs: 24 * 60 * 60 * 1000,
  storageKey: "uv_demo_leads_v1",
};
