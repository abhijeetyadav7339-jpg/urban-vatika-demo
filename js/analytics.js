/**
 * Analytics & Conversion Tracking Hooks (GTM & Meta Pixel Placeholders)
 *
 * - Never ships fake tracking IDs.
 * - Initializes window.dataLayer / fbq ONLY when real IDs are set in config.js.
 * - Always logs structured events safely to console in Demo mode (when debug needed)
 *   and dispatches a CustomEvent `urbanvatika:track` so external tools can listen.
 */
(function () {
  const cfg = window.URBAN_VATIKA_CONFIG || {};

  window.dataLayer = window.dataLayer || [];

  function initGoogleTagManager(containerId) {
    if (!containerId || !/^GTM-[A-Z0-9]+$/i.test(containerId)) return;
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(containerId);
    document.head.appendChild(script);
  }

  function initMetaPixel(pixelId) {
    if (!pixelId || !/^\d{8,20}$/.test(pixelId)) return;
    if (window.fbq) return;
    const n = (window.fbq = function () {
      n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
    });
    if (!window._fbq) window._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  initGoogleTagManager(cfg.gtmContainerId);
  initMetaPixel(cfg.metaPixelId);

  /**
   * Unified tracking hook called across CTAs, forms, brochure requests, and phone/WhatsApp clicks.
   * @param {string} eventName
   * @param {Record<string, unknown>} params
   */
  window.urbanVatikaTrack = function track(eventName, params = {}) {
    const payload = {
      event: eventName,
      project: cfg.projectName || "Urban Vatika",
      demo_mode: Boolean(cfg.isDemoMode),
      timestamp: new Date().toISOString(),
      ...params,
    };

    // Google Tag Manager dataLayer hook
    window.dataLayer.push(payload);

    // Meta Pixel hook (fires standard Lead event on verified submission)
    if (typeof window.fbq === "function") {
      if (eventName === "lead_form_submit_success") {
        window.fbq("track", "Lead", {
          content_name: payload.source || "Enquiry Form",
          value: payload.budget || "",
        });
      } else {
        window.fbq("trackCustom", eventName, payload);
      }
    }

    // Custom DOM event for easy debugging or tag wrappers
    document.dispatchEvent(new CustomEvent("urbanvatika:track", { detail: payload }));
  };
})();
