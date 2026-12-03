"use strict";

const FAVORITES_KEY = "colornest:favorites";
const HEX_PATTERN = /^#[0-9a-f]{6}$/i;
const colors = ["#5E3ADB", "#BCA7F8", "#F6B0D0", "#FF866D", "#FAD773"];
const locked = colors.map(() => false);

const paletteList = document.querySelector("#palette");
const lockedCount = document.querySelector("#locked-count");
const saveButton = document.querySelector("#save-palette");
const favoriteList = document.querySelector("#favorite-list");
const emptyFavorites = document.querySelector("#empty-favorites");
const favoritesLink = document.querySelector("#favorites-link");
const favoritesCount = document.querySelector("#favorites-count");
const storageNotice = document.querySelector("#storage-notice");
const toast = document.querySelector("#toast");
const toastMessage = document.querySelector("#toast-message");
const copyDialog = document.querySelector("#copy-dialog");
const manualHex = document.querySelector("#manual-hex");

const swatchTemplate = document.querySelector("#swatch-template");
const favoriteTemplate = document.querySelector("#favorite-template");
const favoriteColorTemplate = document.querySelector("#favorite-color-template");

let toastTimer;
let lastCopyRequest = 0;
let sessionChanges = false;
let favorites = readFavorites() ?? [];

const swatches = colors.map((_, index) => {
  const entry = swatchTemplate.content.cloneNode(true);
  const card = entry.querySelector(".swatch-card");
  const copyButton = entry.querySelector(".swatch-copy");
  const lockButton = entry.querySelector(".swatch-lock");
  const code = entry.querySelector(".hex-code");

  copyButton.addEventListener("click", () => copyHex(colors[index]));
  lockButton.addEventListener("click", () => {
    locked[index] = !locked[index];
    renderSwatch(index);
    renderLockedCount();
  });

  paletteList.append(entry);
  return { card, code, copyButton, lockButton };
});

function showFeedback(message, tone = "success") {
  window.clearTimeout(toastTimer);
  toast.dataset.tone = tone;
  toastMessage.replaceChildren(message);
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    toast.classList.remove("is-visible");
    toastMessage.textContent = "";
  }, tone === "notice" ? 4500 : 3000);
}

function renderSwatch(index) {
  const { card, code, copyButton, lockButton } = swatches[index];
  const hex = colors[index];

  card.style.setProperty("--swatch-color", hex);
  code.textContent = hex;
  copyButton.setAttribute("aria-label", `Copy ${hex}`);
  lockButton.setAttribute("aria-label", `Lock color ${index + 1}, ${hex}`);
  lockButton.setAttribute("aria-pressed", String(locked[index]));
  lockButton.title = `${locked[index] ? "Unlock" : "Lock"} ${hex}`;
}

function renderLockedCount() {
  const count = locked.filter(Boolean).length;
  lockedCount.textContent = `${count} of ${colors.length} colors locked`;
}

function generatePalette() {
  if (locked.every(Boolean)) {
    showFeedback("All five colors are locked. Unlock one to generate a new color.", "notice");
    return;
  }

  const used = new Set(colors);
  colors.forEach((_, index) => {
    if (locked[index]) return;

    let hex;
    do {
      const value = Math.floor(Math.random() * 0x1000000);
      hex = `#${value.toString(16).padStart(6, "0").toUpperCase()}`;
    } while (used.has(hex));

    used.add(hex);
    colors[index] = hex;
    renderSwatch(index);
  });
  showFeedback("New palette generated.");
}

function copyThroughSelection(hex) {
  // A selection supports browsers that restrict the Clipboard API on local files.
  const previousFocus = document.activeElement;
  const field = document.createElement("textarea");
  field.value = hex;
  field.readOnly = true;
  field.tabIndex = -1;
  field.className = "clipboard-field";
  document.body.append(field);

  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, hex.length);
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
}

async function copyHex(hex) {
  const request = ++lastCopyRequest;
  let copied;

  try {
    await navigator.clipboard.writeText(hex);
    copied = true;
  } catch {
    if (request !== lastCopyRequest) return;
    copied = copyThroughSelection(hex);
  }

  if (request !== lastCopyRequest) return;
  if (copied) {
    showFeedback(`Copied ${hex}.`);
    return;
  }

  manualHex.value = hex;
  if (!copyDialog.open) copyDialog.showModal();
  manualHex.select();
}

function showStorageNotice(message) {
  storageNotice.textContent = message;
  storageNotice.hidden = message === "";
}

function readFavorites() {
  let stored;
  try {
    stored = window.localStorage.getItem(FAVORITES_KEY);
  } catch {
    showStorageNotice("Browser storage is unavailable. Favorites will only last on this page.");
    return null;
  }

  let entries;
  try {
    entries = stored === null ? [] : JSON.parse(stored);
  } catch {
    entries = null;
  }

  if (!Array.isArray(entries)) {
    showStorageNotice("Saved palettes could not be read.");
    return [];
  }

  const valid = entries.filter((entry) =>
    Array.isArray(entry) &&
    entry.length === colors.length &&
    entry.every((hex) => typeof hex === "string" && HEX_PATTERN.test(hex))
  );
  showStorageNotice(valid.length < entries.length ? "Some saved palettes could not be read." : "");

  const unique = new Map();
  for (const entry of valid) {
    const palette = entry.map((hex) => hex.toUpperCase());
    unique.set(palette.join(","), palette);
  }
  return [...unique.values()];
}

function refreshFavorites() {
  if (!sessionChanges) favorites = readFavorites() ?? favorites;
}

function updateFavorites(nextFavorites) {
  favorites = nextFavorites;
  try {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    sessionChanges = false;
    showStorageNotice("");
  } catch {
    sessionChanges = true;
    showStorageNotice("Browser storage could not keep your changes. They will last until you reload or close this page.");
  }
  renderFavorites();
}

function renderFavorites() {
  const rows = document.createDocumentFragment();

  for (const palette of favorites) {
    const row = favoriteTemplate.content.cloneNode(true);
    const colorList = row.querySelector(".favorite-colors");
    for (const hex of palette) {
      const color = favoriteColorTemplate.content.cloneNode(true);
      const copyButton = color.querySelector(".favorite-copy");
      copyButton.style.setProperty("--swatch-color", hex);
      copyButton.setAttribute("aria-label", `Copy ${hex} from saved palette`);
      color.querySelector(".hex-code").textContent = hex;
      copyButton.addEventListener("click", () => copyHex(hex));
      colorList.append(color);
    }

    const removeButton = row.querySelector(".remove-button");
    removeButton.setAttribute("aria-label", `Remove palette with colors ${palette.join(", ")}`);
    removeButton.addEventListener("click", () => removeFavorite(palette));
    rows.append(row);
  }

  favoriteList.replaceChildren(rows);
  const count = favorites.length;
  favoriteList.hidden = count === 0;
  emptyFavorites.hidden = count > 0;
  favoritesCount.textContent = count;
  favoritesLink.setAttribute("aria-label", `Favorites, ${count} saved ${count === 1 ? "palette" : "palettes"}`);
}

function savePalette() {
  refreshFavorites();
  const key = colors.join(",");
  if (favorites.some((palette) => palette.join(",") === key)) {
    renderFavorites();
    showFeedback("This palette is already in Favorites.", "notice");
    return;
  }

  updateFavorites([colors.slice(), ...favorites]);
  showFeedback(sessionChanges ? "Palette saved for this visit." : "Palette saved to Favorites.");
}

function removeFavorite(palette) {
  refreshFavorites();
  const key = palette.join(",");
  const index = favorites.findIndex((entry) => entry.join(",") === key);

  if (index === -1) {
    renderFavorites();
    saveButton.focus();
    showFeedback("This palette has already been removed.", "notice");
    return;
  }

  updateFavorites(favorites.filter((_, position) => position !== index));
  const nextRow = favoriteList.children[index] ?? favoriteList.lastElementChild;
  const nextButton = nextRow?.querySelector(".remove-button") ?? saveButton;
  nextButton.focus();
  showFeedback(sessionChanges ? "Palette removed for this visit." : "Palette removed from Favorites.");
}

saveButton.addEventListener("click", savePalette);
document.querySelector("#generate-palette").addEventListener("click", generatePalette);
window.addEventListener("storage", (event) => {
  if (!sessionChanges && (event.key === FAVORITES_KEY || event.key === null)) {
    refreshFavorites();
    renderFavorites();
  }
});

swatches.forEach((_, index) => renderSwatch(index));
renderLockedCount();
renderFavorites();
document.querySelector("#palette-actions").hidden = false;
document.querySelector("#palette-status").hidden = false;
document.querySelector("#favorites").hidden = false;
