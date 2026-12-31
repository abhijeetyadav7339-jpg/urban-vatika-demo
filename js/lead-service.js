/**
 * Lead Validation, Duplicate Submission Prevention & Submission Service.
 *
 * Guarantees:
 * - Strict Indian mobile number validation (+91 / 0 prefix normalized).
 * - Duplicate prevention via in-flight lock + localStorage history check.
 * - Never returns success unless the submission genuinely completes:
 *   - If config.leadEndpoint is set: requires HTTP 2xx response from fetch().
 *   - If in DEMO mode (leadEndpoint empty): requires successful localStorage persistence
 *     and flags mode as "demo_local" so the UI clearly informs the user.
 */
(function () {
  const cfg = window.URBAN_VATIKA_CONFIG || {};
  const inFlightForms = new Set();

  function normalizeIndianMobile(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (digits.length === 12 && digits.startsWith("91")) {
      return digits.slice(2);
    }
    if (digits.length === 11 && digits.startsWith("0")) {
      return digits.slice(1);
    }
    return digits;
  }

  function isValidIndianMobile(raw) {
    const normalized = normalizeIndianMobile(raw);
    return /^[6-9]\d{9}$/.test(normalized);
  }

  function validateLeadData(data) {
    const errors = {};
    const name = String(data.fullName || "").trim();

    if (!name || name.length < 2) {
      errors.fullName = "Please enter your full name (at least 2 characters).";
    } else if (!/^[a-zA-Z\s.'-]+$/.test(name)) {
      errors.fullName = "Please enter a valid name using letters only.";
    }

    if (!data.mobile || !String(data.mobile).trim()) {
      errors.mobile = "Please enter your 10-digit Indian mobile number.";
    } else if (!isValidIndianMobile(data.mobile)) {
      errors.mobile = "Enter a valid Indian mobile number starting with 6, 7, 8, or 9.";
    }

    if (!data.budget) {
      errors.budget = "Please select your preferred budget range.";
    }

    if (!data.purpose) {
      errors.purpose = "Please select your buying purpose.";
    }

    if (!data.plotSize) {
      errors.plotSize = "Please select a preferred plot size.";
    }

    if (!data.timeline) {
      errors.timeline = "Please select when you plan to buy.";
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      normalizedMobile: normalizeIndianMobile(data.mobile),
    };
  }

  function readStoredLeads() {
    try {
      const raw = localStorage.getItem(cfg.storageKey || "uv_demo_leads_v1");
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return null;
    }
  }

  function writeStoredLead(entry) {
    try {
      const existing = readStoredLeads() || [];
      const trimmed = existing.slice(-49); // keep last 50 locally
      trimmed.push(entry);
      localStorage.setItem(cfg.storageKey || "uv_demo_leads_v1", JSON.stringify(trimmed));
      return true;
    } catch {
      return false;
    }
  }

  function isDuplicateSubmission(normalizedMobile) {
    const existing = readStoredLeads();
    if (!existing) return false;
    const windowMs = cfg.duplicateWindowMs || 24 * 60 * 60 * 1000;
    const now = Date.now();
    return existing.some(
      (item) => item && item.mobile === normalizedMobile && now - (item.submittedAtMs || 0) < windowMs
    );
  }

  /**
   * Submit a lead enquiry safely.
   * @param {string} formKey
   * @param {Record<string, string>} rawData
   */
  async function submitLead(formKey, rawData) {
    if (inFlightForms.has(formKey)) {
      return {
        ok: false,
        code: "IN_FLIGHT",
        message: "Your enquiry is already being submitted. Please wait a moment.",
      };
    }

    const validation = validateLeadData(rawData);
    if (!validation.isValid) {
      return {
        ok: false,
        code: "VALIDATION_ERROR",
        errors: validation.errors,
        message: "Please review the highlighted fields and try again.",
      };
    }

    if (isDuplicateSubmission(validation.normalizedMobile)) {
      return {
        ok: false,
        code: "DUPLICATE",
        message:
          "An enquiry with this mobile number has already been recorded recently in this browser. To avoid duplicate submissions, please call us directly for immediate assistance.",
      };
    }

    const payload = {
      referenceId: "UV-DEMO-" + Math.floor(100000 + Math.random() * 900000),
      fullName: String(rawData.fullName).trim(),
      mobile: validation.normalizedMobile,
      countryCode: "+91",
      budget: rawData.budget,
      purpose: rawData.purpose,
      plotSize: rawData.plotSize,
      timeline: rawData.timeline,
      source: rawData.source || "hero_form",
      submittedAt: new Date().toISOString(),
      submittedAtMs: Date.now(),
      isDemo: Boolean(cfg.isDemoMode),
    };

    inFlightForms.add(formKey);
    try {
      // Production Endpoint Path (strict real success check)
      if (cfg.leadEndpoint && /^https?:\/\//i.test(cfg.leadEndpoint)) {
        const response = await fetch(cfg.leadEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          throw new Error("Server responded with status " + response.status);
        }

        // Persist marker to prevent accidental duplicate re-submissions
        writeStoredLead({ mobile: payload.mobile, submittedAtMs: payload.submittedAtMs });

        return { ok: true, mode: "live", data: payload };
      }

      // Honest DEMO Mode Path (no live endpoint configured yet)
      await new Promise((resolve) => setTimeout(resolve, 650));
      const saved = writeStoredLead(payload);
      if (!saved) {
        return {
          ok: false,
          code: "STORAGE_FAILED",
          message:
            "Could not save your demo enquiry in this browser (storage may be blocked). No submission was recorded. Please enable storage or configure a live endpoint in js/config.js.",
        };
      }

      return { ok: true, mode: "demo_local", data: payload };
    } catch (err) {
      return {
        ok: false,
        code: "NETWORK_ERROR",
        message:
          "We could not submit your enquiry right now (" +
          (err && err.message ? err.message : "Network error") +
          "). Please try again or use the Call Now button.",
      };
    } finally {
      inFlightForms.delete(formKey);
    }
  }

  window.UrbanVatikaLeadService = {
    normalizeIndianMobile,
    isValidIndianMobile,
    validateLeadData,
    submitLead,
  };
})();
