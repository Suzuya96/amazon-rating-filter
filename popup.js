const DEFAULTS = { enabled: true, min: 1, max: 3.5, hideUnrated: true, hideSponsored: true };
const $ = (id) => document.getElementById(id);
let s = { ...DEFAULTS };

function render() {
  $("enabled").checked = s.enabled;
  $("min").value = s.min;
  $("max").value = s.max;
  $("unrated").checked = s.hideUnrated;
  $("sponsored").checked = s.hideSponsored;
}

function save() {
  let min = parseFloat($("min").value);
  let max = parseFloat($("max").value);
  if (isNaN(min)) min = 1;
  if (isNaN(max)) max = 5;
  min = Math.min(5, Math.max(0, min));
  max = Math.min(5, Math.max(0, max));
  if (min > max) [min, max] = [max, min];
  s = { enabled: $("enabled").checked, min, max, hideUnrated: $("unrated").checked, hideSponsored: $("sponsored").checked };
  chrome.storage.local.set({ amzLrf: s });
  render();
}

chrome.storage.local.get({ amzLrf: DEFAULTS }, (res) => {
  s = { ...DEFAULTS, ...(res.amzLrf || {}) };
  render();
});

["enabled", "unrated", "sponsored", "min", "max"].forEach((id) => $(id).addEventListener("change", save));

document.querySelectorAll("button[data-min]").forEach((b) =>
  b.addEventListener("click", () => {
    $("min").value = b.dataset.min;
    $("max").value = b.dataset.max;
    $("enabled").checked = true;
    save();
  })
);
