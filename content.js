(function () {
  if (window.__amzLrfLoaded) return;
  window.__amzLrfLoaded = true;

  const RESULT_SEL = '[data-component-type="s-search-result"]';
  const DEFAULTS = { enabled: true, min: 1, max: 3.5, hideUnrated: true, hideSponsored: true };
  let s = { ...DEFAULTS };
  let panel = null;
  let els = {};
  let timer = null;

  // ---------- Rating detection ----------
  const LABEL_RE = /(\d(?:[.,]\d)?)\s*(?:out of|von|sur|de|su|of)\s*5/i;
  const CLASS_RE = /a-star-(?:small-|medium-|mini-)?(\d)(?:-(\d))?(?:\s|$)/;

  function getRating(item) {
    // 1) aria-label or hidden alt text ("4.5 out of 5 stars", "4,5 von 5 Sternen")
    const candidates = item.querySelectorAll(".a-icon-alt, [aria-label]");
    for (const c of candidates) {
      const text = c.getAttribute("aria-label") || c.textContent || "";
      const m = text.match(LABEL_RE);
      if (m) return parseFloat(m[1].replace(",", "."));
    }
    // 2) fallback: star icon class, e.g. a-star-small-4-5 => 4.5
    const icon = item.querySelector('i[class*="a-star"]');
    if (icon) {
      const m = icon.className.match(CLASS_RE);
      if (m) return parseFloat(m[1] + (m[2] ? "." + m[2] : ""));
    }
    return null; // no rating found = unrated
  }

  // ---------- Sponsored detection ----------
  const SPONSORED_WORDS = /^(sponsored|gesponsert|sponsoris[ée]e?|patrocinado|sponsorizzato|anzeige)$/i;

  function isSponsored(item) {
    if (item.matches(".AdHolder") || item.closest(".AdHolder")) return true;
    if (
      item.querySelector(
        '.puis-sponsored-label-text, .s-sponsored-label-info-icon, [data-component-type="sp-sponsored-result"], [aria-label="Sponsored"]'
      )
    ) return true;
    // Fallback: a small label whose whole text is "Sponsored"
    const labels = item.querySelectorAll("span.a-color-secondary, span.s-label-popover-default, span.puis-label-popover-default");
    for (const l of labels) {
      if (SPONSORED_WORDS.test((l.textContent || "").trim())) return true;
    }
    return false;
  }

  // ---------- Filtering ----------
  function filterResults() {
    if (!document.querySelector(RESULT_SEL)) return;
    buildPanel();

    const items = document.querySelectorAll(RESULT_SEL);
    let visible = 0;

    items.forEach((el) => {
      let hide = false;
      if (s.enabled) {
        if (s.hideSponsored && isSponsored(el)) {
          hide = true;
        } else {
          const r = getRating(el);
          if (r === null || r === 0) hide = s.hideUnrated;
          else hide = r < s.min || r > s.max;
        }
      }
      const target = hide ? "none" : "";
      if (el.style.display !== target) el.style.display = target;
      if (!hide) visible++;
    });

    const msg = s.enabled
      ? `Showing ${visible} of ${items.length} listings`
      : `Filter paused (${items.length} listings)`;
    if (els.count.textContent !== msg) els.count.textContent = msg;
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(filterResults, 150);
  }

  // ---------- Settings ----------
  function save() {
    try { chrome.storage.local.set({ amzLrf: s }); } catch (e) {}
  }

  function syncInputs() {
    els.toggle.checked = s.enabled;
    els.min.value = s.min;
    els.max.value = s.max;
    els.unrated.checked = s.hideUnrated;
    els.sponsored.checked = s.hideSponsored;
  }

  function readInputs() {
    let min = parseFloat(els.min.value);
    let max = parseFloat(els.max.value);
    if (isNaN(min)) min = 1;
    if (isNaN(max)) max = 5;
    min = Math.min(5, Math.max(0, min));
    max = Math.min(5, Math.max(0, max));
    if (min > max) [min, max] = [max, min];
    s.min = min;
    s.max = max;
    s.enabled = els.toggle.checked;
    s.hideUnrated = els.unrated.checked;
    s.hideSponsored = els.sponsored.checked;
    save();
    filterResults();
  }

  // ---------- Panel ----------
  function buildPanel() {
    if (panel) return;
    panel = document.createElement("div");
    panel.id = "amz-lrf-panel";
    panel.style.cssText = `
      position: fixed; bottom: 20px; right: 20px; z-index: 99999;
      background: #131921; color: #fff; padding: 12px 14px;
      border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      font-family: Arial, sans-serif; font-size: 13px;
      display: flex; flex-direction: column; gap: 8px;
      border: 1px solid #37475a; width: 210px;
    `;
    const numStyle =
      "width:55px; padding:2px 4px; border-radius:4px; border:none; color:#000;";
    const btnStyle =
      "flex:1; padding:3px 0; border:1px solid #37475a; border-radius:4px; background:#232f3e; color:#fff; cursor:pointer; font-size:11px;";

    panel.innerHTML = `
      <div style="font-weight:bold; color:#febd69; display:flex; justify-content:space-between; align-items:center;">
        <span>Star Range Filter</span>
        <input type="checkbox" id="amz-lrf-toggle" title="Enable/Disable">
      </div>
      <div style="display:flex; align-items:center; justify-content:space-between; gap:6px;">
        <label style="display:flex; align-items:center; gap:4px;">Min
          <input type="number" id="amz-lrf-min" min="0" max="5" step="0.1" style="${numStyle}">
        </label>
        <label style="display:flex; align-items:center; gap:4px;">Max
          <input type="number" id="amz-lrf-max" min="0" max="5" step="0.1" style="${numStyle}">
        </label>
      </div>
      <div style="display:flex; gap:4px;">
        <button data-min="1" data-max="2" style="${btnStyle}">1–2</button>
        <button data-min="2" data-max="3" style="${btnStyle}">2–3</button>
        <button data-min="3" data-max="3.5" style="${btnStyle}">3–3.5</button>
        <button data-min="1" data-max="5" style="${btnStyle}">All</button>
      </div>
      <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
        <input type="checkbox" id="amz-lrf-unrated">
        <span>Hide unrated items</span>
      </label>
      <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
        <input type="checkbox" id="amz-lrf-sponsored">
        <span>Hide sponsored items</span>
      </label>
      <div id="amz-lrf-count" style="font-size:11px; color:#ccc;"></div>
    `;
    document.body.appendChild(panel);

    els = {
      toggle: panel.querySelector("#amz-lrf-toggle"),
      min: panel.querySelector("#amz-lrf-min"),
      max: panel.querySelector("#amz-lrf-max"),
      unrated: panel.querySelector("#amz-lrf-unrated"),
      sponsored: panel.querySelector("#amz-lrf-sponsored"),
      count: panel.querySelector("#amz-lrf-count"),
    };
    syncInputs();

    els.toggle.addEventListener("change", readInputs);
    els.unrated.addEventListener("change", readInputs);
    els.sponsored.addEventListener("change", readInputs);
    els.min.addEventListener("change", readInputs);
    els.max.addEventListener("change", readInputs);
    els.min.addEventListener("input", () => {
      const v = parseFloat(els.min.value);
      if (!isNaN(v)) { s.min = Math.min(v, s.max); filterResults(); }
    });
    els.max.addEventListener("input", () => {
      const v = parseFloat(els.max.value);
      if (!isNaN(v)) { s.max = Math.max(v, s.min); filterResults(); }
    });
    panel.querySelectorAll("button[data-min]").forEach((b) =>
      b.addEventListener("click", () => {
        els.min.value = b.dataset.min;
        els.max.value = b.dataset.max;
        els.toggle.checked = true;
        readInputs();
      })
    );
  }

  // Apply changes made from the toolbar popup (or another tab) live
  try {
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area !== "local" || !changes.amzLrf) return;
      s = { ...DEFAULTS, ...(changes.amzLrf.newValue || {}) };
      if (panel) syncInputs();
      filterResults();
    });
  } catch (e) {}

  // ---------- Start ----------
  // Re-run when Amazon loads new items, but ignore our own panel's changes
  const observer = new MutationObserver((mutations) => {
    if (panel && mutations.every((m) => panel.contains(m.target))) return;
    schedule();
  });

  function start() {
    observer.observe(document.body, { childList: true, subtree: true });
    filterResults();
  }

  try {
    chrome.storage.local.get({ amzLrf: DEFAULTS }, (res) => {
      s = { ...DEFAULTS, ...(res.amzLrf || {}) };
      start();
    });
  } catch (e) {
    start();
  }
})();
