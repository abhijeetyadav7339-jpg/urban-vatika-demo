# Chart Group – Urban Vatika (DEMO Landing Page)

A responsive, luxury real estate lead-generation landing page prototype for **Chart Group – Urban Vatika**, a fictional residential plotted development in Jaipur, Rajasthan.

> **IMPORTANT:** All content, sample plot sizes, amenities, map illustrations, contact numbers, and visuals in this project are **DEMO placeholders**. No RERA registration, government approval, verified pricing, or site coordinates are claimed.

## Structure

- [index.html](index.html) — Semantic HTML5 landing page with SEO metadata, proper heading hierarchy, and all required sections.
- [css/tokens.css](css/tokens.css) — Brand palette (Dark Forest Green, White, Cream, Champagne Gold) and typography tokens.
- [css/base.css](css/base.css) — Reset, accessible defaults, buttons, demo pills, and scroll reveal transitions.
- [css/layout.css](css/layout.css) — Demo strip, sticky header, mobile drawer, hero, CTA band, footer, floating WhatsApp, and sticky mobile enquiry bar.
- [css/components.css](css/components.css) — Lead form, thank-you state, highlight cards, amenities, demo SVG map, plots, filterable gallery & lightbox, FAQ accordion, modals, and printable demo brochure sheet.
- [js/config.js](js/config.js) — Central configuration for phone/WhatsApp placeholders, live CRM endpoint, brochure PDF URL, GTM Container ID, and Meta Pixel ID.
- [js/analytics.js](js/analytics.js) — GTM & Meta Pixel placeholders (no fake IDs) and unified `window.urbanVatikaTrack()` hooks.
- [js/lead-service.js](js/lead-service.js) — Indian mobile validation (`+91`/`0` normalized), in-flight lock, duplicate submission prevention (`localStorage`), real HTTP endpoint support vs honest local DEMO persistence.
- [js/ui.js](js/ui.js) — Form binding, modals, brochure preview, gallery filters, lightbox, FAQ accordion, and scroll spy.
- [js/main.js](js/main.js) — Bootstrapper.
- `assets/images/` — AI-generated illustrative architectural placeholder visuals.

## Going Live Checklist

1. Replace all placeholder values in `js/config.js` (`contactPhoneDisplay`, `contactPhoneHref`, `whatsappNumber`, `contactEmail`).
2. Set `leadEndpoint` in `js/config.js` to your HTTPS CRM / webhook API endpoint so success messages trigger only on HTTP `2xx` responses.
3. Add verified `gtmContainerId` and/or `metaPixelId` in `js/config.js` (leave blank if unused).
4. Set `brochureUrl` in `js/config.js` to the official approved PDF brochure URL.
5. Update `index.html` to remove DEMO notices, set `meta name="robots"` to `index, follow`, add verified location/map embed, verified plot inventory, pricing, and legal/RERA disclosures.
