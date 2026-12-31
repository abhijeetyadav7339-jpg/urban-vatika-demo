/**
 * Reusable UI Controllers for Chart Group – Urban Vatika (DEMO)
 * Handles forms, modals, brochure preview, lightbox, FAQ accordion,
 * mobile navigation drawer, scroll reveal, and tracking hooks.
 */
(function () {
  const cfg = window.URBAN_VATIKA_CONFIG || {};
  const leadService = window.UrbanVatikaLeadService;
  const track = (name, params) =>
    typeof window.urbanVatikaTrack === "function" && window.urbanVatikaTrack(name, params);

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Bind dynamic contact links (tel:, WhatsApp) from config.js
   */
  function applyContactConfig() {
    document.querySelectorAll("[data-call-link]").forEach((el) => {
      el.setAttribute("href", cfg.contactPhoneHref || "tel:+910000000000");
      el.addEventListener("click", () => {
        track("call_button_click", { label: el.dataset.trackLabel || "call_cta" });
      });
    });

    document.querySelectorAll("[data-call-text]").forEach((el) => {
      el.textContent = cfg.contactPhoneDisplay || "+91 00000 00000 (Demo)";
    });

    document.querySelectorAll("[data-email-text]").forEach((el) => {
      el.textContent = cfg.contactEmail || "demo-enquiry@example.com";
    });

    const waUrl =
      "https://wa.me/" +
      encodeURIComponent(cfg.whatsappNumber || "910000000000") +
      "?text=" +
      encodeURIComponent(cfg.whatsappPrefillText || "Hello, I would like info about Urban Vatika (Demo).");

    document.querySelectorAll("[data-whatsapp-link]").forEach((el) => {
      el.setAttribute("href", waUrl);
      el.setAttribute("target", "_blank");
      el.setAttribute("rel", "noopener noreferrer");
      el.addEventListener("click", () => {
        track("whatsapp_button_click", { label: el.dataset.trackLabel || "whatsapp_float" });
      });
    });
  }

  /**
   * Build reusable Thank-You state markup after genuine submission completion.
   */
  function renderSuccessMarkup(result, source) {
    const d = result.data || {};
    const isBrochure = source === "brochure_modal";
    const isLocalDemo = result.mode === "demo_local";

    const brochureBtn = cfg.brochureUrl
      ? `<a class="btn btn--forest btn--block" href="${escapeHtml(cfg.brochureUrl)}" target="_blank" rel="noopener">Open Brochure PDF</a>`
      : `<button type="button" class="btn btn--forest btn--block" data-open-brochure-preview>View Demo Project Brochure</button>`;

    const demoNote = isLocalDemo
      ? `<div class="lead-success-note"><strong>Demo Mode Notice:</strong> No live CRM endpoint is connected yet. Your enquiry has been saved locally in this browser (Ref: ${escapeHtml(d.referenceId)}) to demonstrate the complete flow and duplicate guard.</div>`
      : `<div class="lead-success-meta"><strong>Reference ID:</strong> ${escapeHtml(d.referenceId)}</div>`;

    return `
      <div class="lead-success" role="status" aria-live="polite">
        <div class="lead-success-icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h3>Thank You, ${escapeHtml(d.fullName)}!</h3>
        <p>${
          isBrochure
            ? "Your request for the Urban Vatika Demo Brochure is complete."
            : "Your enquiry for Urban Vatika (Demo) has been recorded."
        }</p>
        <div class="lead-success-meta">
          <div><strong>Mobile:</strong> +91 ${escapeHtml(d.mobile)}</div>
          <div><strong>Budget:</strong> ${escapeHtml(d.budget)}</div>
          <div><strong>Purpose:</strong> ${escapeHtml(d.purpose)} &nbsp;|&nbsp; <strong>Plot:</strong> ${escapeHtml(d.plotSize)}</div>
          <div><strong>Timeline:</strong> ${escapeHtml(d.timeline)}</div>
        </div>
        ${demoNote}
        <div class="lead-success-actions">
          ${isBrochure ? brochureBtn : `<button type="button" class="btn btn--gold btn--block" data-open-brochure-preview>Preview Demo Brochure</button>`}
          <a class="btn btn--outline-forest btn--block" href="${escapeHtml(cfg.contactPhoneHref || "tel:+910000000000")}">Call Sales Desk (Demo)</a>
        </div>
      </div>
    `;
  }

  /**
   * Wire up a lead enquiry form inside a `.lead-card` container.
   */
  function initLeadForm(formEl) {
    const formKey = formEl.dataset.formKey || "hero_form";
    const card = formEl.closest(".lead-card");
    const feedbackEl = formEl.querySelector("[data-form-feedback]");
    const submitBtn = formEl.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.innerHTML : "Submit Enquiry";

    function clearErrors() {
      formEl.querySelectorAll(".field-error").forEach((el) => (el.textContent = ""));
      formEl.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
      if (feedbackEl) {
        feedbackEl.className = "form-feedback";
        feedbackEl.textContent = "";
      }
    }

    function showFieldErrors(errors) {
      let firstInvalid = null;
      Object.entries(errors).forEach(([fieldName, msg]) => {
        const input = formEl.querySelector(`[name="${fieldName}"]`);
        const errorSpan = formEl.querySelector(`[data-error-for="${fieldName}"]`);
        if (input) {
          input.setAttribute("aria-invalid", "true");
          if (!firstInvalid) firstInvalid = input;
        }
        if (errorSpan) errorSpan.textContent = msg;
      });
      if (firstInvalid) firstInvalid.focus();
    }

    function showFeedback(type, message) {
      if (!feedbackEl) return;
      feedbackEl.className = `form-feedback form-feedback--${type} is-visible`;
      feedbackEl.textContent = message;
    }

    // Clear individual error as user edits
    formEl.addEventListener("input", (e) => {
      const name = e.target && e.target.name;
      if (!name) return;
      e.target.removeAttribute("aria-invalid");
      const errorSpan = formEl.querySelector(`[data-error-for="${name}"]`);
      if (errorSpan) errorSpan.textContent = "";
    });

    // Restrict mobile input to digits (max 10 after normalizing pasted +91)
    const mobileInput = formEl.querySelector('[name="mobile"]');
    if (mobileInput) {
      mobileInput.addEventListener("blur", () => {
        const cleaned = leadService.normalizeIndianMobile(mobileInput.value);
        if (cleaned) mobileInput.value = cleaned.slice(0, 10);
      });
    }

    formEl.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearErrors();

      const sourceInput = formEl.querySelector('[name="source"]');
      const currentSource = sourceInput ? sourceInput.value : formKey;

      const rawData = {
        fullName: formEl.fullName ? formEl.fullName.value : "",
        mobile: formEl.mobile ? formEl.mobile.value : "",
        budget: formEl.budget ? formEl.budget.value : "",
        purpose: formEl.purpose ? formEl.purpose.value : "",
        plotSize: formEl.plotSize ? formEl.plotSize.value : "",
        timeline: formEl.timeline ? formEl.timeline.value : "",
        source: currentSource,
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Submitting Enquiry...";
      }

      track("lead_form_submit_attempt", { source: currentSource, plot_size: rawData.plotSize });

      const result = await leadService.submitLead(formKey, rawData);

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }

      if (!result.ok) {
        if (result.code === "VALIDATION_ERROR" && result.errors) {
          showFieldErrors(result.errors);
          showFeedback("error", result.message);
        } else if (result.code === "DUPLICATE" || result.code === "IN_FLIGHT") {
          showFeedback("warning", result.message);
        } else {
          showFeedback("error", result.message);
        }
        track("lead_form_submit_error", { source: currentSource, code: result.code });
        return;
      }

      // Only reached when submission actually succeeded
      track("lead_form_submit_success", {
        source: currentSource,
        mode: result.mode,
        budget: result.data.budget,
        purpose: result.data.purpose,
        plot_size: result.data.plotSize,
        timeline: result.data.timeline,
        reference_id: result.data.referenceId,
      });

      const bodyWrap = card ? card.querySelector("[data-form-body]") : null;
      if (bodyWrap) {
        bodyWrap.innerHTML = renderSuccessMarkup(result, currentSource);
        bodyWrap
          .querySelectorAll("[data-open-brochure-preview]")
          .forEach((btn) => btn.addEventListener("click", openBrochurePreview));
      }
    });
  }

  /**
   * Reusable Enquiry Modal & Brochure Preview Modal
   */
  const enquiryModal = document.getElementById("enquiry-modal");
  const brochureModal = document.getElementById("brochure-modal");
  let lastFocusedEl = null;

  function openModal(overlay) {
    if (!overlay) return;
    lastFocusedEl = document.activeElement;
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    const firstInput = overlay.querySelector("input, select, button.modal-close");
    if (firstInput) setTimeout(() => firstInput.focus(), 60);
  }

  function closeModal(overlay) {
    if (!overlay) return;
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function openEnquiryModal({ title, subtitle, source, plotSize } = {}) {
    if (!enquiryModal) return;
    const titleEl = enquiryModal.querySelector("[data-modal-title]");
    const subEl = enquiryModal.querySelector("[data-modal-subtitle]");
    const form = enquiryModal.querySelector("form");
    const submitBtn = enquiryModal.querySelector('button[type="submit"]');

    // Reset modal body if it was previously replaced with Thank You screen
    if (!form) {
      const bodyWrap = enquiryModal.querySelector("[data-form-body]");
      if (bodyWrap && bodyWrap.dataset.originalHtml) {
        bodyWrap.innerHTML = bodyWrap.dataset.originalHtml;
        const freshForm = bodyWrap.querySelector("form");
        if (freshForm) initLeadForm(freshForm);
      }
    }

    const activeForm = enquiryModal.querySelector("form");
    if (titleEl) titleEl.textContent = title || "Enquire About Urban Vatika";
    if (subEl) {
      subEl.textContent =
        subtitle || "Share your preference to receive demo project details and callback information.";
    }
    if (activeForm) {
      const sourceField = activeForm.querySelector('[name="source"]');
      if (sourceField) sourceField.value = source || "modal_enquiry";
      if (plotSize) {
        const plotSelect = activeForm.querySelector('[name="plotSize"]');
        if (plotSelect) plotSelect.value = plotSize;
      }
    }
    const activeSubmit = enquiryModal.querySelector('button[type="submit"]');
    if (activeSubmit) {
      activeSubmit.textContent =
        source === "brochure_modal" ? "Submit & Access Demo Brochure" : "Submit Enquiry";
    }

    track("enquiry_modal_open", { source: source || "modal_enquiry", plot_size: plotSize || "" });
    openModal(enquiryModal);
  }

  function openBrochurePreview() {
    closeModal(enquiryModal);
    track("brochure_preview_open", { mode: cfg.isDemoMode ? "demo" : "live" });
    openModal(brochureModal);
  }

  function initModals() {
    // Cache original modal form HTML so modal can be reopened cleanly after a submission
    if (enquiryModal) {
      const bodyWrap = enquiryModal.querySelector("[data-form-body]");
      if (bodyWrap) bodyWrap.dataset.originalHtml = bodyWrap.innerHTML;
    }

    document.querySelectorAll("[data-open-enquiry]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        openEnquiryModal({
          title: btn.dataset.modalTitle || "Enquire About Urban Vatika",
          subtitle: btn.dataset.modalSubtitle || "",
          source: btn.dataset.source || "cta_button",
          plotSize: btn.dataset.plotSize || "",
        });
      });
    });

    document.querySelectorAll("[data-open-brochure-preview]").forEach((btn) => {
      btn.addEventListener("click", openBrochurePreview);
    });

    document.querySelectorAll("[data-print-brochure]").forEach((btn) => {
      btn.addEventListener("click", () => {
        track("brochure_print_click", {});
        window.print();
      });
    });

    document.querySelectorAll(".modal-overlay").forEach((overlay) => {
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target.closest("[data-modal-close]")) {
          closeModal(overlay);
        }
      });
    });
  }

  /**
   * Sticky Header & Mobile Drawer
   */
  function initNavigation() {
    const header = document.querySelector(".site-header");
    const menuBtn = document.querySelector("[data-menu-open]");
    const closeBtn = document.querySelector("[data-menu-close]");
    const drawer = document.querySelector(".mobile-drawer");
    const backdrop = document.querySelector(".drawer-backdrop");

    const onScroll = () => {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    function setDrawerOpen(open) {
      if (!drawer || !backdrop) return;
      drawer.classList.toggle("is-open", open);
      backdrop.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      if (menuBtn) menuBtn.setAttribute("aria-expanded", String(open));
      document.body.style.overflow = open ? "hidden" : "";
    }

    if (menuBtn) menuBtn.addEventListener("click", () => setDrawerOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setDrawerOpen(false));
    if (backdrop) backdrop.addEventListener("click", () => setDrawerOpen(false));

    if (drawer) {
      drawer.querySelectorAll("a, button[data-open-enquiry]").forEach((el) => {
        el.addEventListener("click", () => setDrawerOpen(false));
      });
    }

    // Active section highlighting
    const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));
    const sectionMap = navLinks
      .map((link) => {
        const id = (link.getAttribute("href") || "").replace("#", "");
        const el = id ? document.getElementById(id) : null;
        return el ? { link, el } : null;
      })
      .filter(Boolean);

    if ("IntersectionObserver" in window && sectionMap.length) {
      const spy = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((l) => l.classList.remove("is-active"));
            const match = sectionMap.find((m) => m.el === entry.target);
            if (match) match.link.classList.add("is-active");
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sectionMap.forEach((m) => spy.observe(m.el));
    }
  }

  /**
   * Gallery Filter & Accessible Lightbox
   */
  function initGallery() {
    const filterBtns = document.querySelectorAll("[data-gallery-filter]");
    const items = document.querySelectorAll("[data-gallery-item]");
    const lightbox = document.getElementById("gallery-lightbox");
    const lbImg = lightbox ? lightbox.querySelector("[data-lb-img]") : null;
    const lbTitle = lightbox ? lightbox.querySelector("[data-lb-title]") : null;
    const lbCategory = lightbox ? lightbox.querySelector("[data-lb-category]") : null;
    const lbClose = lightbox ? lightbox.querySelector("[data-lb-close]") : null;

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.galleryFilter;
        filterBtns.forEach((b) => {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-pressed", String(b === btn));
        });
        items.forEach((item) => {
          const cat = item.dataset.category;
          item.hidden = !(filter === "all" || cat === filter);
        });
        track("gallery_filter_click", { filter });
      });
    });

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    }

    items.forEach((item) => {
      item.addEventListener("click", () => {
        if (!lightbox || !lbImg) return;
        const img = item.querySelector("img");
        lbImg.src = item.dataset.fullSrc || (img ? img.src : "");
        lbImg.alt = img ? img.alt : "";
        if (lbTitle) lbTitle.textContent = item.dataset.title || "";
        if (lbCategory) lbCategory.textContent = item.dataset.categoryLabel || "Demo Visual";
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (lbClose) setTimeout(() => lbClose.focus(), 60);
        track("gallery_image_open", { title: item.dataset.title || "" });
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lightbox) {
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        closeLightbox();
        closeModal(enquiryModal);
        closeModal(brochureModal);
      }
    });
  }

  /**
   * Accessible FAQ Accordion
   */
  function initFaq() {
    const items = document.querySelectorAll(".faq-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const isOpen = item.classList.contains("is-open");
        items.forEach((other) => {
          other.classList.remove("is-open");
          const t = other.querySelector(".faq-trigger");
          if (t) t.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          item.classList.add("is-open");
          trigger.setAttribute("aria-expanded", "true");
          track("faq_open", { question: trigger.textContent.trim() });
        }
      });
    });
  }

  /**
   * Scroll Reveal Observer
   */
  function initReveal() {
    const els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    els.forEach((el) => observer.observe(el));
  }

  window.UrbanVatikaUI = {
    applyContactConfig,
    initLeadForm,
    initModals,
    initNavigation,
    initGallery,
    initFaq,
    initReveal,
    openEnquiryModal,
    openBrochurePreview,
  };
})();
