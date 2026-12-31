/**
 * Application Bootstrapper – Chart Group – Urban Vatika (DEMO)
 */
document.addEventListener("DOMContentLoaded", () => {
  const ui = window.UrbanVatikaUI;
  if (!ui) return;

  ui.applyContactConfig();
  ui.initNavigation();
  ui.initModals();
  document.querySelectorAll("form[data-lead-form]").forEach((form) => ui.initLeadForm(form));
  ui.initGallery();
  ui.initFaq();
  ui.initReveal();

  const yearEl = document.getElementById("current-year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
});
