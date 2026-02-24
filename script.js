const map = [
  ["employeeName", ["frontName"]],
  ["position", ["frontPosition"]],
  ["employeeNo", ["frontEmployeeNo"]],
  ["dateHired", ["frontDateHired"]],
  ["validUntil", ["frontValidUntil"]],
  ["phoneNo", ["frontPhoneNo"]],
  ["address", ["backAddress"]],
  ["telephone", ["backTelephone"]],
  ["emergencyPerson", ["backEmergencyPerson"]],
  ["emergencyNo", ["backEmergencyNo"]],
  ["returnContact", ["backReturn"]],
  ["returnContactNo", ["backReturnNo"]],
  ["homeAddress", ["backHomeAddress"]],
  ["signatory", ["backSignatory"]],
  ["signatoryTitle", ["backSignatoryTitle"]]
];

function bindLiveText(inputId, targetIds) {
  const input = document.getElementById(inputId);
  if (!input) return;

  const render = () => {
    const value = (input.value || "").trim();
    targetIds.forEach((id) => {
      const target = document.getElementById(id);
      if (target) target.textContent = value || "\u00A0";
    });
  };

  input.addEventListener("input", render);
  render();
}

const defaultsStorageKey = "idCardCreatorSavedDefaultsV2";
const watermarkStorageKey = "idCardCreatorWatermarkSettingsV1";
const defaultFieldIds = [
  "frontThemeSource",
  "backThemeSource",
  "frontTheme",
  "backTheme",
  "companyMainName",
  "companySubName",
  "companyTextMode",
  "companyFontFamily",
  "companyMainColor",
  "companySubColor",
  "employeeName",
  "position",
  "employeeNo",
  "dateHired",
  "validUntil",
  "phoneNo",
  "barcodeValue",
  "homeAddress",
  "emergencyPerson",
  "emergencyNo",
  "returnContact",
  "returnContactNo",
  "signatory",
  "signatoryTitle",
  "address",
  "telephone",
  "noticeText",
  "qrX",
  "qrY",
  "logoX",
  "logoY",
  "logoScale",
  "companyX",
  "companyY",
  "companySubX",
  "companySubY",
  "companyMainFont",
  "companySubFont",
  "profileX",
  "profileY",
  "profileScale",
  "signatureColor",
  "signatureX",
  "signatureY",
  "signatureScale",
  "authSignatureX",
  "authSignatureY",
  "authSignatureScale",
  "authSignatureColor"
];
const defaultFieldState = {
  selected: new Set(),
  values: {}
};
const logoDefaultId = "logoFile";
const frontThemeFileDefaultId = "frontThemeFile";
const backThemeFileDefaultId = "backThemeFile";
const authSignatureDefaultId = "authSignatureFile";

function loadDefaultFieldState() {
  try {
    const raw = localStorage.getItem(defaultsStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;

    const selected = Array.isArray(parsed.selected) ? parsed.selected : [];
    const values = parsed.values && typeof parsed.values === "object" ? parsed.values : {};

    defaultFieldState.selected = new Set(selected.filter((id) => typeof id === "string"));
    defaultFieldState.values = values;
  } catch {
    defaultFieldState.selected = new Set();
    defaultFieldState.values = {};
  }
}

function saveDefaultFieldState() {
  localStorage.setItem(
    defaultsStorageKey,
    JSON.stringify({
      selected: Array.from(defaultFieldState.selected),
      values: defaultFieldState.values
    })
  );
}

function saveLogoDefaultFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      defaultFieldState.values[logoDefaultId] = reader.result;
      saveDefaultFieldState();
      resolve();
    };
    reader.onerror = () => reject(new Error("Failed to save logo as default."));
    reader.readAsDataURL(file);
  });
}

function saveImageDefaultFromFile(file, key) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      defaultFieldState.values[key] = reader.result;
      saveDefaultFieldState();
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error("Failed to save image as default."));
    reader.readAsDataURL(file);
  });
}

function applySavedDefaultValues() {
  defaultFieldIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (!defaultFieldState.selected.has(id)) return;
    if (typeof defaultFieldState.values[id] === "string") {
      el.value = defaultFieldState.values[id];
    }
  });
}

function attachPerFieldDefaultCheckboxes() {
  defaultFieldIds.forEach((id) => {
    const input = document.getElementById(id);
    if (!input) return;
    const originalLabel = input.parentElement;
    const fieldName = (
      (originalLabel && originalLabel.childNodes[0] && originalLabel.childNodes[0].textContent) ||
      id
    )
      .replace(/\s+/g, " ")
      .trim();

    const wrapper = document.createElement("div");
    wrapper.className = "input-default-wrap";
    input.parentNode.insertBefore(wrapper, input);
    wrapper.appendChild(input);

    const toggleLabel = document.createElement("label");
    toggleLabel.className = "input-default-toggle";
    toggleLabel.setAttribute("for", `${id}Default`);
    toggleLabel.textContent = "Default";

    const toggle = document.createElement("input");
    toggle.type = "checkbox";
    toggle.id = `${id}Default`;
    toggle.checked = defaultFieldState.selected.has(id);
    toggleLabel.prepend(toggle);
    wrapper.appendChild(toggleLabel);

    input.addEventListener("input", () => {
      if (!toggle.checked) return;
      defaultFieldState.values[id] = input.value;
      saveDefaultFieldState();
    });

    toggle.addEventListener("change", () => {
      if (toggle.checked) {
        defaultFieldState.selected.add(id);
        defaultFieldState.values[id] = input.value;
        saveDefaultFieldState();
        setStatus(`Default enabled for ${fieldName}.`);
        return;
      }

      defaultFieldState.selected.delete(id);
      delete defaultFieldState.values[id];
      saveDefaultFieldState();
      input.value = input.defaultValue || "";
      input.dispatchEvent(new Event("input", { bubbles: true }));
      setStatus(`Default cleared for ${fieldName}.`);
    });
  });
}

map.forEach(([inputId, targetIds]) => bindLiveText(inputId, targetIds));

const noticeTextInput = document.getElementById("noticeText");
const backNoticeEl = document.getElementById("backNotice");
const backQrWrap = document.getElementById("backQrWrap");
const showQrCodeInput = document.getElementById("showQrCode");
const qrAdjustToggle = document.getElementById("qrAdjustToggle");
const qrAdjustPanel = document.getElementById("qrAdjustPanel");
const qrX = document.getElementById("qrX");
const qrY = document.getElementById("qrY");
const showWatermarkInput = document.getElementById("showWatermark");
const watermarkTextInput = document.getElementById("watermarkText");
const watermarkLayerInput = document.getElementById("watermarkLayer");
const watermarkRowsInput = document.getElementById("watermarkRows");
const watermarkColsInput = document.getElementById("watermarkCols");
const watermarkOpacityInput = document.getElementById("watermarkOpacity");
const watermarkColorInput = document.getElementById("watermarkColor");
const watermarkSizeInput = document.getElementById("watermarkSize");
const watermarkRotateInput = document.getElementById("watermarkRotate");
const watermarkAdjustToggle = document.getElementById("watermarkAdjustToggle");
const watermarkAdjustPanel = document.getElementById("watermarkAdjustPanel");
const frontWatermarkEl = document.getElementById("frontWatermark");
const backWatermarkEl = document.getElementById("backWatermark");

function renderNoticeText() {
  if (!noticeTextInput || !backNoticeEl) return;
  const raw = noticeTextInput.value || "";
  backNoticeEl.textContent = raw.trim() ? raw : "\u00A0";
}

if (noticeTextInput) {
  noticeTextInput.addEventListener("input", renderNoticeText);
  renderNoticeText();
}

const defaultWatermarkSettings = {
  show: false,
  text: "CONFIDENTIAL",
  layer: "over",
  rows: 4,
  cols: 3,
  opacity: 18,
  color: "#ffffff",
  size: 28,
  rotate: -27
};

let watermarkSettings = { ...defaultWatermarkSettings };

function clampNum(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function normalizeHexColor(value, fallback = "#ffffff") {
  const raw = String(value || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(raw)) return raw.toLowerCase();
  if (/^#[0-9a-f]{3}$/i.test(raw)) {
    const r = raw[1];
    const g = raw[2];
    const b = raw[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

function hexToRgbCss(value) {
  const hex = normalizeHexColor(value);
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r}, ${g}, ${b}`;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function readWatermarkSettingsFromInputs() {
  if (!showWatermarkInput) return;
  watermarkSettings.show = !!showWatermarkInput.checked;
  watermarkSettings.text = (watermarkTextInput && watermarkTextInput.value ? watermarkTextInput.value : "").trim() || "CONFIDENTIAL";
  watermarkSettings.layer = watermarkLayerInput && watermarkLayerInput.value === "under" ? "under" : "over";
  watermarkSettings.rows = clampNum(Number(watermarkRowsInput ? watermarkRowsInput.value : 4), 1, 8);
  watermarkSettings.cols = clampNum(Number(watermarkColsInput ? watermarkColsInput.value : 3), 1, 6);
  watermarkSettings.opacity = clampNum(Number(watermarkOpacityInput ? watermarkOpacityInput.value : 18), 6, 45);
  watermarkSettings.color = normalizeHexColor(
    watermarkColorInput ? watermarkColorInput.value : defaultWatermarkSettings.color,
    defaultWatermarkSettings.color
  );
  watermarkSettings.size = clampNum(Number(watermarkSizeInput ? watermarkSizeInput.value : 28), 14, 56);
  watermarkSettings.rotate = clampNum(Number(watermarkRotateInput ? watermarkRotateInput.value : -27), -60, 60);
}

function writeWatermarkSettingsToInputs() {
  if (showWatermarkInput) showWatermarkInput.checked = !!watermarkSettings.show;
  if (watermarkTextInput) watermarkTextInput.value = watermarkSettings.text || defaultWatermarkSettings.text;
  if (watermarkLayerInput) watermarkLayerInput.value = watermarkSettings.layer || defaultWatermarkSettings.layer;
  if (watermarkRowsInput) watermarkRowsInput.value = `${watermarkSettings.rows}`;
  if (watermarkColsInput) watermarkColsInput.value = `${watermarkSettings.cols}`;
  if (watermarkOpacityInput) watermarkOpacityInput.value = `${watermarkSettings.opacity}`;
  if (watermarkColorInput) watermarkColorInput.value = normalizeHexColor(watermarkSettings.color, defaultWatermarkSettings.color);
  if (watermarkSizeInput) watermarkSizeInput.value = `${watermarkSettings.size}`;
  if (watermarkRotateInput) watermarkRotateInput.value = `${watermarkSettings.rotate}`;
}

function saveWatermarkSettings() {
  localStorage.setItem(watermarkStorageKey, JSON.stringify(watermarkSettings));
}

function loadWatermarkSettings() {
  try {
    const raw = localStorage.getItem(watermarkStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    watermarkSettings = {
      ...defaultWatermarkSettings,
      ...parsed,
      text: typeof parsed.text === "string" && parsed.text.trim() ? parsed.text.trim() : defaultWatermarkSettings.text,
      layer: parsed.layer === "under" ? "under" : "over",
      rows: clampNum(Number(parsed.rows || defaultWatermarkSettings.rows), 1, 8),
      cols: clampNum(Number(parsed.cols || defaultWatermarkSettings.cols), 1, 6),
      opacity: clampNum(Number(parsed.opacity || defaultWatermarkSettings.opacity), 6, 45),
      color: normalizeHexColor(parsed.color || defaultWatermarkSettings.color, defaultWatermarkSettings.color),
      size: clampNum(Number(parsed.size || defaultWatermarkSettings.size), 14, 56),
      rotate: clampNum(Number(parsed.rotate ?? defaultWatermarkSettings.rotate), -60, 60)
    };
  } catch {
    watermarkSettings = { ...defaultWatermarkSettings };
  }
}

function buildWatermarkMarkup(text, rows, cols) {
  const safeText = escapeHtml(text);
  const lines = [];
  for (let r = 0; r < rows; r += 1) {
    const row = [];
    for (let c = 0; c < cols; c += 1) {
      row.push(`<span>${safeText}</span>`);
    }
    lines.push(`<div class="wm-row">${row.join("")}</div>`);
  }
  return lines.join("");
}

function applyWatermarkToCard(el) {
  if (!el) return;
  el.hidden = !watermarkSettings.show;
  el.style.setProperty("--wm-opacity", `${watermarkSettings.opacity / 100}`);
  el.style.setProperty("--wm-size", `${watermarkSettings.size}px`);
  el.style.setProperty("--wm-rotate", `${watermarkSettings.rotate}deg`);
  el.style.setProperty("--wm-z", watermarkSettings.layer === "under" ? "1" : "10");
  el.style.setProperty("--wm-color-rgb", hexToRgbCss(watermarkSettings.color));
  el.style.setProperty("--wm-rows", `${watermarkSettings.rows}`);
  el.style.setProperty("--wm-cols", `${watermarkSettings.cols}`);
  if (!watermarkSettings.show) return;
  el.innerHTML = buildWatermarkMarkup(watermarkSettings.text, watermarkSettings.rows, watermarkSettings.cols);
}

function renderWatermark() {
  applyWatermarkToCard(frontWatermarkEl);
  applyWatermarkToCard(backWatermarkEl);
}

function handleWatermarkControlsChanged() {
  readWatermarkSettingsFromInputs();
  saveWatermarkSettings();
  renderWatermark();
}

function toggleWatermarkAdjustPanel() {
  if (!watermarkAdjustPanel) return;
  watermarkAdjustPanel.hidden = !watermarkAdjustPanel.hidden;
  if (watermarkAdjustToggle) {
    watermarkAdjustToggle.textContent = watermarkAdjustPanel.hidden
      ? "Adjust Watermark"
      : "Hide Watermark Adjust";
  }
}

loadWatermarkSettings();
writeWatermarkSettingsToInputs();
renderWatermark();

[showWatermarkInput, watermarkTextInput, watermarkLayerInput, watermarkRowsInput, watermarkColsInput, watermarkOpacityInput, watermarkColorInput, watermarkSizeInput, watermarkRotateInput].forEach((el) => {
  if (!el) return;
  el.addEventListener("input", handleWatermarkControlsChanged);
  el.addEventListener("change", handleWatermarkControlsChanged);
});
if (watermarkAdjustToggle) {
  watermarkAdjustToggle.addEventListener("click", toggleWatermarkAdjustPanel);
}

const frontCard = document.getElementById("frontCard");
const backCard = document.getElementById("backCard");
const frontThemeSourceInput = document.getElementById("frontThemeSource");
const backThemeSourceInput = document.getElementById("backThemeSource");
const frontThemeBuiltinRow = document.getElementById("frontThemeBuiltinRow");
const backThemeBuiltinRow = document.getElementById("backThemeBuiltinRow");
const frontThemeFileRow = document.getElementById("frontThemeFileRow");
const backThemeFileRow = document.getElementById("backThemeFileRow");
const frontThemeInput = document.getElementById("frontTheme");
const backThemeInput = document.getElementById("backTheme");
const frontThemeFileInput = document.getElementById("frontThemeFile");
const backThemeFileInput = document.getElementById("backThemeFile");
const frontThemeFileDefaultToggle = document.getElementById("frontThemeFileDefault");
const backThemeFileDefaultToggle = document.getElementById("backThemeFileDefault");
let frontThemeImageUrl;
let backThemeImageUrl;
let frontContrastToken = 0;
let backContrastToken = 0;

function normalizeTheme(theme) {
  const allowed = new Set(["plain", "blue", "emerald", "sunset"]);
  return allowed.has(theme) ? theme : "plain";
}

function applyThemeClass(card, side, themeValue) {
  if (!card) return;
  const theme = normalizeTheme(themeValue);
  card.classList.remove(`theme-plain`, `theme-blue`, `theme-emerald`, `theme-sunset`);
  card.classList.add(`theme-${theme}`);
  if (side === "front" && frontThemeInput) frontThemeInput.value = theme;
  if (side === "back" && backThemeInput) backThemeInput.value = theme;
}

function getThemeSourceMode(side) {
  const sourceInput = side === "front" ? frontThemeSourceInput : backThemeSourceInput;
  if (!sourceInput) return "builtin";
  return sourceInput.value === "file" ? "file" : "builtin";
}

function clearCardThemeImage(side) {
  const isFront = side === "front";
  const card = isFront ? frontCard : backCard;
  const fileInput = isFront ? frontThemeFileInput : backThemeFileInput;
  if (isFront && frontThemeImageUrl) {
    URL.revokeObjectURL(frontThemeImageUrl);
    frontThemeImageUrl = undefined;
  }
  if (!isFront && backThemeImageUrl) {
    URL.revokeObjectURL(backThemeImageUrl);
    backThemeImageUrl = undefined;
  }
  if (fileInput) fileInput.value = "";
  if (card) {
    card.classList.remove("custom-theme-image");
    card.style.removeProperty("background-image");
  }
}

function applyThemeSourceMode(side, mode, shouldClearImage) {
  const normalized = mode === "file" ? "file" : "builtin";
  const isFront = side === "front";
  const sourceInput = isFront ? frontThemeSourceInput : backThemeSourceInput;
  const builtinRow = isFront ? frontThemeBuiltinRow : backThemeBuiltinRow;
  const fileRow = isFront ? frontThemeFileRow : backThemeFileRow;
  const card = isFront ? frontCard : backCard;
  const defaultKey = isFront ? frontThemeFileDefaultId : backThemeFileDefaultId;
  const savedDefaultImage = defaultFieldState.values[defaultKey];

  if (sourceInput) sourceInput.value = normalized;
  if (builtinRow) builtinRow.hidden = normalized !== "builtin";
  if (fileRow) fileRow.hidden = normalized !== "file";

  if (normalized === "builtin" && shouldClearImage) {
    clearCardThemeImage(side);
  }
  if (
    normalized === "file" &&
    card &&
    !card.classList.contains("custom-theme-image") &&
    defaultFieldState.selected.has(defaultKey) &&
    typeof savedDefaultImage === "string" &&
    savedDefaultImage
  ) {
    card.style.backgroundImage = `url("${savedDefaultImage}")`;
    card.classList.add("custom-theme-image");
  }

  renderThemes();
}

function renderThemes() {
  if (frontThemeInput && getThemeSourceMode("front") === "builtin") {
    applyThemeClass(frontCard, "front", frontThemeInput.value);
  }
  if (backThemeInput && getThemeSourceMode("back") === "builtin") {
    applyThemeClass(backCard, "back", backThemeInput.value);
  }
  updateAllCardContrastModes();
}

if (frontThemeInput) {
  frontThemeInput.addEventListener("input", renderThemes);
  frontThemeInput.addEventListener("change", renderThemes);
}

if (backThemeInput) {
  backThemeInput.addEventListener("input", renderThemes);
  backThemeInput.addEventListener("change", renderThemes);
}

if (frontThemeSourceInput) {
  frontThemeSourceInput.addEventListener("input", () => {
    applyThemeSourceMode("front", frontThemeSourceInput.value, true);
  });
  frontThemeSourceInput.addEventListener("change", () => {
    applyThemeSourceMode("front", frontThemeSourceInput.value, true);
  });
}

if (backThemeSourceInput) {
  backThemeSourceInput.addEventListener("input", () => {
    applyThemeSourceMode("back", backThemeSourceInput.value, true);
  });
  backThemeSourceInput.addEventListener("change", () => {
    applyThemeSourceMode("back", backThemeSourceInput.value, true);
  });
}

renderThemes();
applyThemeSourceMode("front", getThemeSourceMode("front"), false);
applyThemeSourceMode("back", getThemeSourceMode("back"), false);

function setCardContrastMode(card, mode) {
  if (!card) return;
  card.setAttribute("data-contrast-mode", mode);
}

function getThemeContrastMode(side, themeValue) {
  const theme = normalizeTheme(themeValue);
  if (theme === "plain") return "light";
  if (side === "front" && theme === "emerald") return "light";
  return "dark";
}

function loadImageFromSource(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to load image source."));
    img.src = src;
  });
}

function getImageAverageLuma(img) {
  const sampleSize = 56;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  canvas.width = sampleSize;
  canvas.height = sampleSize;
  ctx.drawImage(img, 0, 0, sampleSize, sampleSize);
  const data = ctx.getImageData(0, 0, sampleSize, sampleSize).data;

  let totalLuma = 0;
  let count = 0;
  for (let i = 0; i < data.length; i += 4) {
    const alpha = data[i + 3] / 255;
    if (alpha <= 0) continue;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    totalLuma += getLuma(r, g, b) * alpha;
    count += alpha;
  }

  if (!count) return 255;
  return totalLuma / count;
}

async function updateCardContrastFromImage(card, src, token, side) {
  if (!card || !src) return;
  try {
    const img = await loadImageFromSource(src);
    if ((side === "front" && token !== frontContrastToken) || (side === "back" && token !== backContrastToken)) {
      return;
    }
    const avgLuma = getImageAverageLuma(img);
    setCardContrastMode(card, avgLuma >= 150 ? "light" : "dark");
  } catch {
    setCardContrastMode(card, "dark");
  }
}

function updateFrontCardContrastMode() {
  if (!frontCard) return;
  if (frontCard.classList.contains("custom-theme-image")) {
    frontContrastToken += 1;
    const currentToken = frontContrastToken;
    const src = (frontCard.style.backgroundImage || "").replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
    if (src) {
      updateCardContrastFromImage(frontCard, src, currentToken, "front");
      return;
    }
  }
  const mode = getThemeContrastMode("front", frontThemeInput ? frontThemeInput.value : "plain");
  setCardContrastMode(frontCard, mode);
}

function updateBackCardContrastMode() {
  if (!backCard) return;
  if (backCard.classList.contains("custom-theme-image")) {
    backContrastToken += 1;
    const currentToken = backContrastToken;
    const src = (backCard.style.backgroundImage || "").replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
    if (src) {
      updateCardContrastFromImage(backCard, src, currentToken, "back");
      return;
    }
  }
  const mode = getThemeContrastMode("back", backThemeInput ? backThemeInput.value : "plain");
  setCardContrastMode(backCard, mode);
}

function updateAllCardContrastModes() {
  updateFrontCardContrastMode();
  updateBackCardContrastMode();
}

function setCardThemeImageFromFile(input, card, oldObjectUrl) {
  const file = input && input.files && input.files[0];
  if (!card || !input || !file) {
    if (oldObjectUrl) URL.revokeObjectURL(oldObjectUrl);
    if (card) {
      card.classList.remove("custom-theme-image");
      card.style.removeProperty("background-image");
    }
    return undefined;
  }

  if (oldObjectUrl) URL.revokeObjectURL(oldObjectUrl);
  const objectUrl = URL.createObjectURL(file);
  card.style.backgroundImage = `url("${objectUrl}")`;
  card.classList.add("custom-theme-image");
  return objectUrl;
}

if (frontThemeFileInput) {
  frontThemeFileInput.addEventListener("change", () => {
    applyThemeSourceMode("front", "file", false);
    frontThemeImageUrl = setCardThemeImageFromFile(frontThemeFileInput, frontCard, frontThemeImageUrl);
    updateFrontCardContrastMode();
    const file = frontThemeFileInput.files && frontThemeFileInput.files[0];
    if (frontThemeFileDefaultToggle && frontThemeFileDefaultToggle.checked && file) {
      saveImageDefaultFromFile(file, frontThemeFileDefaultId).catch((err) =>
        setStatus(err.message, true)
      );
    }
    if (frontThemeFileDefaultToggle && frontThemeFileDefaultToggle.checked && !file) {
      delete defaultFieldState.values[frontThemeFileDefaultId];
      saveDefaultFieldState();
    }
    if (frontThemeFileInput.files && frontThemeFileInput.files[0]) {
      setStatus("Front theme photo applied.");
    } else {
      setStatus("Front theme photo cleared.");
    }
  });
}

if (backThemeFileInput) {
  backThemeFileInput.addEventListener("change", () => {
    applyThemeSourceMode("back", "file", false);
    backThemeImageUrl = setCardThemeImageFromFile(backThemeFileInput, backCard, backThemeImageUrl);
    updateBackCardContrastMode();
    const file = backThemeFileInput.files && backThemeFileInput.files[0];
    if (backThemeFileDefaultToggle && backThemeFileDefaultToggle.checked && file) {
      saveImageDefaultFromFile(file, backThemeFileDefaultId).catch((err) =>
        setStatus(err.message, true)
      );
    }
    if (backThemeFileDefaultToggle && backThemeFileDefaultToggle.checked && !file) {
      delete defaultFieldState.values[backThemeFileDefaultId];
      saveDefaultFieldState();
    }
    if (backThemeFileInput.files && backThemeFileInput.files[0]) {
      setStatus("Back theme photo applied.");
    } else {
      setStatus("Back theme photo cleared.");
    }
  });
}

const frontNameEl = document.getElementById("frontName");
const frontPositionEl = document.getElementById("frontPosition");

function fitSingleLineText(el, maxPx, minPx) {
  if (!el) return;
  const text = (el.textContent || "").replace(/\u00A0/g, "").trim();
  el.style.fontSize = `${maxPx}px`;
  if (!text) return;

  let size = maxPx;
  while (size > minPx && el.scrollWidth > el.clientWidth) {
    size -= 0.5;
    el.style.fontSize = `${size}px`;
  }
}

function fitPreviewNameAndPosition() {
  fitSingleLineText(frontNameEl, 17, 8);
  fitSingleLineText(frontPositionEl, 15, 7);
}

function scheduleFitPreviewNameAndPosition() {
  window.requestAnimationFrame(fitPreviewNameAndPosition);
}

const employeeNameInput = document.getElementById("employeeName");
const positionInput = document.getElementById("position");
employeeNameInput.addEventListener("input", scheduleFitPreviewNameAndPosition);
positionInput.addEventListener("input", scheduleFitPreviewNameAndPosition);
window.addEventListener("resize", scheduleFitPreviewNameAndPosition);
scheduleFitPreviewNameAndPosition();

const employeeNoInput = document.getElementById("employeeNo");
const barcodeValueInput = document.getElementById("barcodeValue");
const barcodeSvg = document.getElementById("barcodeSvg");
const backQrCanvas = document.getElementById("backQrCanvas");
const QR_CANVAS_SIZE = 96;
const QR_DRAW_MARGIN = 0;
const qrPublicBaseUrlStorageKey = "idCardCreatorQrBaseUrlV1";
let backQrEngine;
const backQrEngineCanvas = document.createElement("canvas");
let qrOverrideValue = "";

const code39Patterns = {
  "0": "nnnwwnwnn",
  "1": "wnnwnnnnw",
  "2": "nnwwnnnnw",
  "3": "wnwwnnnnn",
  "4": "nnnwwnnnw",
  "5": "wnnwwnnnn",
  "6": "nnwwwnnnn",
  "7": "nnnwnnwnw",
  "8": "wnnwnnwnn",
  "9": "nnwwnnwnn",
  A: "wnnnnwnnw",
  B: "nnwnnwnnw",
  C: "wnwnnwnnn",
  D: "nnnnwwnnw",
  E: "wnnnwwnnn",
  F: "nnwnwwnnn",
  G: "nnnnnwwnw",
  H: "wnnnnwwnn",
  I: "nnwnnwwnn",
  J: "nnnnwwwnn",
  K: "wnnnnnnww",
  L: "nnwnnnnww",
  M: "wnwnnnnwn",
  N: "nnnnwnnww",
  O: "wnnnwnnwn",
  P: "nnwnwnnwn",
  Q: "nnnnnnwww",
  R: "wnnnnnwwn",
  S: "nnwnnnwwn",
  T: "nnnnwnwwn",
  U: "wwnnnnnnw",
  V: "nwwnnnnnw",
  W: "wwwnnnnnn",
  X: "nwnnwnnnw",
  Y: "wwnnwnnnn",
  Z: "nwwnwnnnn",
  "-": "nwnnnnwnw",
  ".": "wwnnnnwnn",
  " ": "nwwnnnwnn",
  "*": "nwnnwnwnn"
};

function getBarcodeSource() {
  const custom = (barcodeValueInput.value || "").trim();
  return custom;
}

function getQrSource() {
  if (qrOverrideValue) return qrOverrideValue;
  const custom = (barcodeValueInput.value || "").trim();
  const employeeNo = (employeeNoInput.value || "").trim();
  return custom || employeeNo || "ID CARD";
}

function buildRecordPreviewUrl(tokenOrId) {
  const safeToken = encodeURIComponent(String(tokenOrId || "").trim());
  if (!safeToken) return "";
  const relativePath = `p.html?t=${safeToken}`;
  try {
    const preferredBase = localStorage.getItem(qrPublicBaseUrlStorageKey);
    if (preferredBase && preferredBase.trim()) {
      return new URL(relativePath, preferredBase.trim()).href;
    }
  } catch {}
  try {
    return new URL(relativePath, window.location.href).href;
  } catch {}
  return relativePath;
}

function runOnNextFrame() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

async function waitForUiPaint(frames = 2) {
  for (let i = 0; i < frames; i += 1) {
    await runOnNextFrame();
  }
}

function renderBarcode(value) {
  const raw = (value || "").toUpperCase().replace(/[^0-9A-Z .-]/g, "");
  if (!raw) {
    barcodeSvg.innerHTML = "";
    barcodeSvg.style.display = "none";
    return;
  }

  barcodeSvg.style.display = "block";
  const payload = `*${raw}*`;
  const narrow = 2;
  const wide = 4;
  const gap = 2;

  let totalWidth = 0;
  for (let i = 0; i < payload.length; i += 1) {
    const pattern = code39Patterns[payload[i]] || code39Patterns["0"];
    for (let j = 0; j < pattern.length; j += 1) {
      totalWidth += pattern[j] === "w" ? wide : narrow;
    }
    totalWidth += gap;
  }

  const canvasWidth = 300;
  let x = Math.max((canvasWidth - totalWidth) / 2, 0);
  let bars = "";
  for (let i = 0; i < payload.length; i += 1) {
    const ch = payload[i];
    const pattern = code39Patterns[ch] || code39Patterns["0"];
    for (let j = 0; j < pattern.length; j += 1) {
      const width = pattern[j] === "w" ? wide : narrow;
      if (j % 2 === 0) {
        bars += `<rect x="${x}" y="2" width="${width}" height="74" fill="#111"/>`;
      }
      x += width;
    }
    x += gap;
  }

  barcodeSvg.setAttribute("viewBox", "0 0 300 78");
  barcodeSvg.innerHTML = bars;
}

function updateBarcode() {
  renderBarcode(getBarcodeSource());
  updateBackQr();
}

function updateBackQr() {
  if (!backQrCanvas || typeof window.QRious !== "function") return;
  const wrapSize = backQrWrap
    ? Math.max(
        Math.round(Math.min(backQrWrap.clientWidth || 0, backQrWrap.clientHeight || 0)),
        0
      )
    : 0;
  const fitSize = wrapSize > 0 ? wrapSize : QR_CANVAS_SIZE;
  backQrCanvas.width = fitSize;
  backQrCanvas.height = fitSize;
  backQrCanvas.style.width = "100%";
  backQrCanvas.style.height = "100%";
  backQrEngineCanvas.width = fitSize;
  backQrEngineCanvas.height = fitSize;
  if (!backQrEngine) {
    backQrEngine = new window.QRious({
      element: backQrEngineCanvas,
      size: fitSize,
      value: "ID CARD",
      level: "L",
      foreground: "#111111",
      background: "#ffffff",
      padding: 0
    });
  }
  backQrEngine.size = fitSize;
  backQrEngine.value = getQrSource();

  const ctx = backQrCanvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, fitSize, fitSize);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, fitSize, fitSize);
  ctx.imageSmoothingEnabled = false;
  const drawSide = Math.max(1, fitSize - QR_DRAW_MARGIN * 2);
  const drawOffset = Math.floor((fitSize - drawSide) / 2);
  ctx.drawImage(
    backQrEngineCanvas,
    0,
    0,
    fitSize,
    fitSize,
    drawOffset,
    drawOffset,
    drawSide,
    drawSide
  );
}

function renderQrVisibility() {
  const showQr = !showQrCodeInput || !!showQrCodeInput.checked;
  if (backQrWrap) backQrWrap.hidden = !showQr;
  if (backCard) backCard.classList.toggle("qr-hidden", !showQr);
  if (qrAdjustToggle) qrAdjustToggle.disabled = !showQr;
  if (qrAdjustPanel && !showQr) qrAdjustPanel.hidden = true;
}

employeeNoInput.addEventListener("input", updateBarcode);
barcodeValueInput.addEventListener("input", updateBarcode);

updateBarcode();
updateBackQr();
renderQrVisibility();
window.addEventListener("resize", updateBackQr);

if (showQrCodeInput) {
  showQrCodeInput.addEventListener("input", renderQrVisibility);
  showQrCodeInput.addEventListener("change", renderQrVisibility);
}

const companyMainNameInput =
  document.getElementById("companyMainName") || document.getElementById("companyName");
const companySubNameInput = document.getElementById("companySubName");
const brandLines = document.querySelector(".brand-lines");
const frontKaking = document.getElementById("frontKaking");
const frontCompany = document.getElementById("frontCompany");
const frontCompanyImage = document.getElementById("frontCompanyImage");
const companyTextModeInput = document.getElementById("companyTextMode");
const companyFontFamilyInput = document.getElementById("companyFontFamily");
const companyMainColorInput = document.getElementById("companyMainColor");
const companySubColorInput = document.getElementById("companySubColor");
const companyNameImageRow = document.getElementById("companyNameImageRow");
const companyNameImageFileInput = document.getElementById("companyNameImageFile");
const companyX = document.getElementById("companyX");
const companyY = document.getElementById("companyY");
const companySubX = document.getElementById("companySubX");
const companySubY = document.getElementById("companySubY");
const companyMainFont = document.getElementById("companyMainFont");
const companySubFont = document.getElementById("companySubFont");
const companyAdjustToggle = document.getElementById("companyAdjustToggle");
const companyAdjustPanel = document.getElementById("companyAdjustPanel");

function renderCompany() {
  const mainValue = (companyMainNameInput && companyMainNameInput.value ? companyMainNameInput.value : "").trim();
  const subValue = (companySubNameInput && companySubNameInput.value ? companySubNameInput.value : "").trim();

  if (!mainValue && !subValue) {
    frontKaking.textContent = "\u00A0";
    frontCompany.textContent = "\u00A0";
    return;
  }

  frontKaking.textContent = mainValue || "\u00A0";
  frontCompany.textContent = subValue || "\u00A0";
  renderCompanyAdjustments();
}

function fitBrandText(element, maxPx, minPx) {
  if (!element) return;
  const floor = Number.isFinite(minPx) ? minPx : 10;
  let size = Number.isFinite(maxPx) ? maxPx : 28;
  element.style.fontSize = `${size}px`;
  while (element.scrollWidth > element.clientWidth && size > floor) {
    size -= 0.5;
    element.style.fontSize = `${size}px`;
  }
}

if (companyMainNameInput) {
  companyMainNameInput.addEventListener("input", renderCompany);
}
if (companySubNameInput) {
  companySubNameInput.addEventListener("input", renderCompany);
}
renderCompany();

function renderCompanyAdjustments() {
  frontKaking.style.fontFamily = (companyFontFamilyInput && companyFontFamilyInput.value) || "Oswald";
  frontCompany.style.fontFamily = (companyFontFamilyInput && companyFontFamilyInput.value) || "Oswald";
  frontKaking.style.color = (companyMainColorInput && companyMainColorInput.value) || "#ffffff";
  frontCompany.style.color = (companySubColorInput && companySubColorInput.value) || "#f3c84d";
  frontKaking.style.transform = `translate(${companyX ? companyX.value : 0}px, ${companyY ? companyY.value : 0}px)`;
  frontCompany.style.transform = `translate(${companySubX ? companySubX.value : 0}px, ${companySubY ? companySubY.value : 0}px)`;
  if (!brandLines.hidden) {
    fitBrandText(frontKaking, Number(companyMainFont.value), 10);
    fitBrandText(frontCompany, Number(companySubFont.value), 9);
  } else {
    frontKaking.style.fontSize = `${companyMainFont.value}px`;
    frontCompany.style.fontSize = `${companySubFont.value}px`;
  }
}

[companyX, companyY, companySubX, companySubY, companyMainFont, companySubFont, companyFontFamilyInput, companyMainColorInput, companySubColorInput].forEach((el) => {
  if (!el) return;
  el.addEventListener("input", renderCompanyAdjustments);
  el.addEventListener("change", renderCompanyAdjustments);
});

renderCompanyAdjustments();
window.addEventListener("resize", renderCompanyAdjustments);

function setCompanyDisplayMode(mode) {
  const normalized = mode === "image" ? "image" : "text";
  if (companyTextModeInput) companyTextModeInput.value = normalized;
  if (brandLines) brandLines.hidden = normalized !== "text";
  if (frontCompanyImage) frontCompanyImage.hidden = normalized !== "image";
  if (companyNameImageRow) companyNameImageRow.hidden = normalized !== "image";
  renderCompanyAdjustments();
}

const frontLogo = document.getElementById("frontLogo");
const logoFileInput = document.getElementById("logoFile");
const logoDefaultToggle = document.getElementById("logoFileDefault");
const logoAdjustToggle = document.getElementById("logoAdjustToggle");
const logoAdjustPanel = document.getElementById("logoAdjustPanel");
const profilePhoto = document.getElementById("profilePhoto");
const photoFileInput = document.getElementById("photoFile");
const profileAdjustToggle = document.getElementById("profileAdjustToggle");
const profileAdjustPanel = document.getElementById("profileAdjustPanel");
const employeeSignature = document.getElementById("employeeSignature");
const signatureFileInput = document.getElementById("signatureFile");
const signatureColorInput = document.getElementById("signatureColor");
const authorizedSignature = document.getElementById("authorizedSignature");
const authSignatureModeInput = document.getElementById("authSignatureMode");
const authSignatureColorInput = document.getElementById("authSignatureColor");
const authSignatureUploadRow = document.getElementById("authSignatureUploadRow");
const authSignatureFileInput = document.getElementById("authSignatureFile");
const authSignatureDefaultToggle = document.getElementById("authSignatureFileDefault");
const authSignatureAdjustToggle = document.getElementById("authSignatureAdjustToggle");
const authSignatureAdjustPanel = document.getElementById("authSignatureAdjustPanel");
const authSignaturePadWrap = document.getElementById("authSignaturePadWrap");
const authSignaturePad = document.getElementById("authSignaturePad");
const clearAuthSignaturePadBtn = document.getElementById("clearAuthSignaturePad");
const useAuthPadSignatureBtn = document.getElementById("useAuthPadSignature");
const signatureModeInput = document.getElementById("signatureMode");
const signatureUploadRow = document.getElementById("signatureUploadRow");
const signatureAdjustToggle = document.getElementById("signatureAdjustToggle");
const signatureAdjustPanel = document.getElementById("signatureAdjustPanel");
const signaturePadWrap = document.getElementById("signaturePadWrap");
const signaturePad = document.getElementById("signaturePad");
const clearSignaturePadBtn = document.getElementById("clearSignaturePad");
const usePadSignatureBtn = document.getElementById("usePadSignature");
const logoX = document.getElementById("logoX");
const logoY = document.getElementById("logoY");
const logoScale = document.getElementById("logoScale");

const fallbackLogo =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Crect width='100%25' height='100%25' fill='transparent'/%3E%3C/svg%3E";
const fallbackPhoto =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='340' height='340'%3E%3Crect width='100%25' height='100%25' fill='%23d7d7d7'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23666' font-size='28' font-family='Arial'%3EPHOTO%3C/text%3E%3C/svg%3E";
const fallbackSignature =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='120'%3E%3Crect width='100%25' height='100%25' fill='transparent'/%3E%3C/svg%3E";
const fallbackCompanyNameImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='500' height='120'%3E%3Crect width='100%25' height='100%25' fill='transparent'/%3E%3C/svg%3E";

let logoUrl;
let photoUrl;
let signatureUrl;
let authSignatureUrl;
let companyNameImageUrl;
let employeeSignatureBaseDataUrl = fallbackSignature;
let authorizedSignatureBaseDataUrl = fallbackSignature;
let employeeSignatureColorToken = 0;
let authorizedSignatureColorToken = 0;

function setImageFromFile(input, element, fallback, oldObjectUrl) {
  const file = input.files && input.files[0];
  if (!file) {
    element.src = fallback;
    return oldObjectUrl;
  }

  if (oldObjectUrl) URL.revokeObjectURL(oldObjectUrl);

  const objectUrl = URL.createObjectURL(file);
  element.src = objectUrl;
  return objectUrl;
}

function syncEntryLoginLogo() {
  if (!entryLoginLogo || !frontLogo) return;
  entryLoginLogo.src = frontLogo.src || fallbackLogo;
}

function persistCurrentLogoDataUrl(dataUrl) {
  if (!dataUrl || typeof dataUrl !== "string") return;
  if (!dataUrl.startsWith("data:image/")) return;
  try {
    localStorage.setItem(currentLogoStorageKey, dataUrl);
  } catch {
    // ignore storage errors
  }
}

function persistCurrentLogoFromFile(file) {
  return new Promise((resolve) => {
    if (!file) {
      resolve();
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (dataUrl) persistCurrentLogoDataUrl(dataUrl);
      resolve();
    };
    reader.onerror = () => resolve();
    reader.readAsDataURL(file);
  });
}

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load selected image."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Failed to read selected file."));
    reader.readAsDataURL(file);
  });
}

function parseHexColor(color) {
  const safe = /^#[0-9a-fA-F]{6}$/.test(color) ? color : "#111111";
  return {
    r: Number.parseInt(safe.slice(1, 3), 16),
    g: Number.parseInt(safe.slice(3, 5), 16),
    b: Number.parseInt(safe.slice(5, 7), 16)
  };
}

async function tintSignatureDataUrl(dataUrl, color) {
  if (!dataUrl || dataUrl === fallbackSignature) return fallbackSignature;
  const img = await loadImageFromSource(dataUrl);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth || img.width || 1;
  canvas.height = img.naturalHeight || img.height || 1;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const rgb = parseHexColor(color);
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue;
    data[i] = rgb.r;
    data[i + 1] = rgb.g;
    data[i + 2] = rgb.b;
  }
  ctx.putImageData(imageData, 0, 0);
  return canvas.toDataURL("image/png");
}

function getSelectedSignatureColor(inputEl) {
  if (!inputEl || !inputEl.value) return "#111111";
  return /^#[0-9a-fA-F]{6}$/.test(inputEl.value) ? inputEl.value : "#111111";
}

function renderEmployeeSignatureFromBase() {
  const token = ++employeeSignatureColorToken;
  const base = employeeSignatureBaseDataUrl || fallbackSignature;
  const color = getSelectedSignatureColor(signatureColorInput);
  if (base === fallbackSignature) {
    employeeSignature.src = fallbackSignature;
    return;
  }
  tintSignatureDataUrl(base, color)
    .then((colored) => {
      if (token !== employeeSignatureColorToken) return;
      employeeSignature.src = colored;
    })
    .catch(() => {
      if (token !== employeeSignatureColorToken) return;
      employeeSignature.src = base;
    });
}

function renderAuthorizedSignatureFromBase() {
  const token = ++authorizedSignatureColorToken;
  const base = authorizedSignatureBaseDataUrl || fallbackSignature;
  const color = getSelectedSignatureColor(authSignatureColorInput);
  if (base === fallbackSignature) {
    if (authorizedSignature) authorizedSignature.src = fallbackSignature;
    return;
  }
  tintSignatureDataUrl(base, color)
    .then((colored) => {
      if (token !== authorizedSignatureColorToken) return;
      if (authorizedSignature) authorizedSignature.src = colored;
    })
    .catch(() => {
      if (token !== authorizedSignatureColorToken) return;
      if (authorizedSignature) authorizedSignature.src = base;
    });
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function getCornerAverageRgb(data, width, height) {
  const corners = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1]
  ];
  let r = 0;
  let g = 0;
  let b = 0;
  corners.forEach(([x, y]) => {
    const i = (y * width + x) * 4;
    r += data[i];
    g += data[i + 1];
    b += data[i + 2];
  });
  return { r: r / 4, g: g / 4, b: b / 4 };
}

function getLuma(r, g, b) {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function findForegroundBounds(data, width, height, bg, threshold) {
  let minX = width;
  let minY = height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const dist = Math.hypot(r - bg.r, g - bg.g, b - bg.b);
      if (dist > threshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < 0 || maxY < 0) return null;
  return { minX, minY, maxX, maxY };
}

async function autoCenterProfileToSquareDataUrl(file) {
  const img = await loadImageFromFile(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(img, 0, 0);

  const source = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = source.data;
  const bg = getCornerAverageRgb(data, canvas.width, canvas.height);

  // Foreground extraction based on corner background color.
  const bounds =
    findForegroundBounds(data, canvas.width, canvas.height, bg, 26) ||
    findForegroundBounds(data, canvas.width, canvas.height, bg, 20);

  let cropX = 0;
  let cropY = 0;
  let cropSize = Math.min(canvas.width, canvas.height);

  if (bounds) {
    const objW = bounds.maxX - bounds.minX + 1;
    const objH = bounds.maxY - bounds.minY + 1;
    const focusX = bounds.minX + objW * 0.5;
    // Bias upward to put face/head at center of circle.
    const focusY = bounds.minY + objH * 0.35;
    cropSize = clamp(
      Math.max(objW * 1.18, objH * 0.95, 220),
      220,
      Math.min(canvas.width, canvas.height)
    );
    cropX = clamp(focusX - cropSize / 2, 0, canvas.width - cropSize);
    cropY = clamp(focusY - cropSize * 0.45, 0, canvas.height - cropSize);
  } else {
    cropX = (canvas.width - cropSize) / 2;
    cropY = (canvas.height - cropSize) / 2;
  }

  const out = document.createElement("canvas");
  out.width = 900;
  out.height = 900;
  const outCtx = out.getContext("2d");
  outCtx.drawImage(canvas, cropX, cropY, cropSize, cropSize, 0, 0, out.width, out.height);
  return out.toDataURL("image/png");
}

function removeSignatureBackgroundDataUrl(file) {
  return loadImageFromFile(file).then((img) => {
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    const cornerBg = getCornerAverageRgb(data, canvas.width, canvas.height);
    const edgeBg = {
      r: (data[0] + data[(canvas.width - 1) * 4] + data[(canvas.width * (canvas.height - 1)) * 4]) / 3,
      g:
        (data[1] +
          data[(canvas.width - 1) * 4 + 1] +
          data[(canvas.width * (canvas.height - 1)) * 4 + 1]) /
        3,
      b:
        (data[2] +
          data[(canvas.width - 1) * 4 + 2] +
          data[(canvas.width * (canvas.height - 1)) * 4 + 2]) /
        3
    };
    const bg = {
      r: (cornerBg.r + edgeBg.r) / 2,
      g: (cornerBg.g + edgeBg.g) / 2,
      b: (cornerBg.b + edgeBg.b) / 2
    };
    const bgLuma = getLuma(bg.r, bg.g, bg.b);

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      const luma = getLuma(r, g, b);
      const dist = Math.hypot(r - bg.r, g - bg.g, b - bg.b);
      const inkStrength = bgLuma - luma;

      // Stronger paper cleanup to remove gray shadows and uneven lighting.
      if (inkStrength <= 22 && dist <= 36) {
        data[i + 3] = 0;
      } else if (inkStrength <= 48 && dist <= 68) {
        const alphaBoost = clamp((inkStrength - 18) * 6, 0, 255);
        data[i + 3] = Math.round(clamp(alphaBoost, 0, a));
      } else {
        // Normalize stroke to dark ink so it stays visible on light backgrounds.
        const dark = Math.round(clamp(8 + inkStrength * 0.4, 0, 52));
        data[i] = dark;
        data[i + 1] = dark;
        data[i + 2] = dark;
      }
    }

    ctx.putImageData(imageData, 0, 0);

    // Trim transparent edges.
    const trimmed = document.createElement("canvas");
    const tctx = trimmed.getContext("2d");
    const finalData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let minX = canvas.width;
    let minY = canvas.height;
    let maxX = 0;
    let maxY = 0;
    let found = false;
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        const idx = (y * canvas.width + x) * 4 + 3;
        if (finalData[idx] > 18) {
          found = true;
          minX = Math.min(minX, x);
          minY = Math.min(minY, y);
          maxX = Math.max(maxX, x);
          maxY = Math.max(maxY, y);
        }
      }
    }

    if (!found) return fallbackSignature;

    const pad = 10;
    minX = clamp(minX - pad, 0, canvas.width - 1);
    minY = clamp(minY - pad, 0, canvas.height - 1);
    maxX = clamp(maxX + pad, 0, canvas.width - 1);
    maxY = clamp(maxY + pad, 0, canvas.height - 1);

    const w = Math.max(maxX - minX + 1, 1);
    const h = Math.max(maxY - minY + 1, 1);
    trimmed.width = w;
    trimmed.height = h;
    tctx.drawImage(canvas, minX, minY, w, h, 0, 0, w, h);
    return trimmed.toDataURL("image/png");
  });
}

function initSignaturePad() {
  if (!signaturePad) return;
  const ctx = signaturePad.getContext("2d");
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#111";

  let drawing = false;
  let hasInk = false;
  let lastX = 0;
  let lastY = 0;

  function getPointFromEvent(evt) {
    const rect = signaturePad.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) * signaturePad.width) / rect.width;
    const y = ((evt.clientY - rect.top) * signaturePad.height) / rect.height;
    return { x, y };
  }

  function startDraw(evt) {
    evt.preventDefault();
    const { x, y } = getPointFromEvent(evt);
    drawing = true;
    lastX = x;
    lastY = y;
  }

  function draw(evt) {
    if (!drawing) return;
    evt.preventDefault();
    const { x, y } = getPointFromEvent(evt);
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastX = x;
    lastY = y;
    hasInk = true;
  }

  function stopDraw() {
    drawing = false;
  }

  function clearPad() {
    ctx.clearRect(0, 0, signaturePad.width, signaturePad.height);
    hasInk = false;
    if (signatureModeInput && signatureModeInput.value === "draw") {
      employeeSignatureBaseDataUrl = fallbackSignature;
      renderEmployeeSignatureFromBase();
    }
  }

  function usePadSignature() {
    if (!hasInk) {
      setStatus("Draw your signature on the pad first.", true);
      return;
    }
    employeeSignatureBaseDataUrl = signaturePad.toDataURL("image/png");
    renderEmployeeSignatureFromBase();
    signatureX.value = "0";
    signatureY.value = "0";
    signatureScale.value = "100";
    renderAdjustments();
    setStatus("Electronic signature applied.");
  }

  signaturePad.addEventListener("pointerdown", startDraw);
  signaturePad.addEventListener("pointermove", draw);
  signaturePad.addEventListener("pointerup", stopDraw);
  signaturePad.addEventListener("pointerleave", stopDraw);
  signaturePad.addEventListener("pointercancel", stopDraw);

  if (clearSignaturePadBtn) {
    clearSignaturePadBtn.addEventListener("click", clearPad);
  }
  if (usePadSignatureBtn) {
    usePadSignatureBtn.addEventListener("click", usePadSignature);
  }
}

function initAuthSignaturePad() {
  if (!authSignaturePad) return;
  const ctx = authSignaturePad.getContext("2d");
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#111";

  let drawing = false;
  let hasInk = false;
  let lastX = 0;
  let lastY = 0;

  function getPointFromEvent(evt) {
    const rect = authSignaturePad.getBoundingClientRect();
    const x = ((evt.clientX - rect.left) * authSignaturePad.width) / rect.width;
    const y = ((evt.clientY - rect.top) * authSignaturePad.height) / rect.height;
    return { x, y };
  }

  function startDraw(evt) {
    evt.preventDefault();
    const { x, y } = getPointFromEvent(evt);
    drawing = true;
    lastX = x;
    lastY = y;
  }

  function draw(evt) {
    if (!drawing) return;
    evt.preventDefault();
    const { x, y } = getPointFromEvent(evt);
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    lastX = x;
    lastY = y;
    hasInk = true;
  }

  function stopDraw() {
    drawing = false;
  }

  function clearPad() {
    ctx.clearRect(0, 0, authSignaturePad.width, authSignaturePad.height);
    hasInk = false;
    if (authSignatureModeInput && authSignatureModeInput.value === "draw" && authorizedSignature) {
      authorizedSignatureBaseDataUrl = fallbackSignature;
      renderAuthorizedSignatureFromBase();
    }
  }

  function usePadSignature() {
    if (!hasInk) {
      setStatus("Draw the authorized signature first.", true);
      return;
    }
    authorizedSignatureBaseDataUrl = authSignaturePad.toDataURL("image/png");
    renderAuthorizedSignatureFromBase();
    if (authSignatureX) authSignatureX.value = "0";
    if (authSignatureY) authSignatureY.value = "0";
    if (authSignatureScale) authSignatureScale.value = "100";
    renderAdjustments();
    if (authSignatureDefaultToggle && authSignatureDefaultToggle.checked && authorizedSignatureBaseDataUrl) {
      defaultFieldState.values[authSignatureDefaultId] = authorizedSignatureBaseDataUrl;
      saveDefaultFieldState();
    }
    setStatus("Authorized electronic signature applied.");
  }

  authSignaturePad.addEventListener("pointerdown", startDraw);
  authSignaturePad.addEventListener("pointermove", draw);
  authSignaturePad.addEventListener("pointerup", stopDraw);
  authSignaturePad.addEventListener("pointerleave", stopDraw);
  authSignaturePad.addEventListener("pointercancel", stopDraw);

  if (clearAuthSignaturePadBtn) {
    clearAuthSignaturePadBtn.addEventListener("click", clearPad);
  }
  if (useAuthPadSignatureBtn) {
    useAuthPadSignatureBtn.addEventListener("click", usePadSignature);
  }
}

function setSignatureMode(mode) {
  const normalized = mode === "draw" ? "draw" : "upload";
  if (signatureModeInput) signatureModeInput.value = normalized;
  if (signatureUploadRow) signatureUploadRow.hidden = normalized !== "upload";
  if (signaturePadWrap) signaturePadWrap.hidden = normalized !== "draw";
  if (signatureFileInput) signatureFileInput.disabled = normalized !== "upload";
  if (normalized === "draw") {
    setStatus("Draw your signature, then click Use Drawn Signature.");
  }
}

function setAuthSignatureMode(mode) {
  const normalized = mode === "draw" ? "draw" : "upload";
  if (authSignatureModeInput) authSignatureModeInput.value = normalized;
  if (authSignatureUploadRow) authSignatureUploadRow.hidden = normalized !== "upload";
  if (authSignaturePadWrap) authSignaturePadWrap.hidden = normalized !== "draw";
  if (authSignatureFileInput) authSignatureFileInput.disabled = normalized !== "upload";
}

function toggleSignatureAdjustPanel() {
  if (!signatureAdjustPanel) return;
  signatureAdjustPanel.hidden = !signatureAdjustPanel.hidden;
  if (signatureAdjustToggle) {
    signatureAdjustToggle.textContent = signatureAdjustPanel.hidden ? "Adjust" : "Hide Adjust";
  }
}

function toggleProfileAdjustPanel() {
  if (!profileAdjustPanel) return;
  profileAdjustPanel.hidden = !profileAdjustPanel.hidden;
  if (profileAdjustToggle) {
    profileAdjustToggle.textContent = profileAdjustPanel.hidden ? "Adjust" : "Hide Adjust";
  }
}

function toggleCompanyAdjustPanel() {
  if (!companyAdjustPanel) return;
  companyAdjustPanel.hidden = !companyAdjustPanel.hidden;
  if (companyAdjustToggle) {
    companyAdjustToggle.textContent = companyAdjustPanel.hidden ? "Adjust" : "Hide Adjust";
  }
}

function toggleLogoAdjustPanel() {
  if (!logoAdjustPanel) return;
  logoAdjustPanel.hidden = !logoAdjustPanel.hidden;
  if (logoAdjustToggle) {
    logoAdjustToggle.textContent = logoAdjustPanel.hidden ? "Adjust Logo" : "Hide Logo Adjust";
  }
}

function toggleQrAdjustPanel() {
  if (!qrAdjustPanel) return;
  qrAdjustPanel.hidden = !qrAdjustPanel.hidden;
  if (qrAdjustToggle) {
    qrAdjustToggle.textContent = qrAdjustPanel.hidden ? "Adjust QR" : "Hide QR Adjust";
  }
}

function toggleAuthSignatureAdjustPanel() {
  if (!authSignatureAdjustPanel) return;
  authSignatureAdjustPanel.hidden = !authSignatureAdjustPanel.hidden;
  if (authSignatureAdjustToggle) {
    authSignatureAdjustToggle.textContent = authSignatureAdjustPanel.hidden ? "Adjust" : "Hide Adjust";
  }
}

logoFileInput.addEventListener("change", () => {
  logoUrl = setImageFromFile(logoFileInput, frontLogo, fallbackLogo, logoUrl);
  syncEntryLoginLogo();
  const file = logoFileInput.files && logoFileInput.files[0];
  if (file) {
    persistCurrentLogoFromFile(file);
  } else {
    persistCurrentLogoDataUrl(fallbackLogo);
  }
  if (!logoDefaultToggle || !logoDefaultToggle.checked) return;
  if (!file) {
    delete defaultFieldState.values[logoDefaultId];
    saveDefaultFieldState();
    return;
  }
  saveLogoDefaultFromFile(file).catch((err) => setStatus(err.message, true));
});

if (companyNameImageFileInput) {
  companyNameImageFileInput.addEventListener("change", () => {
    if (!frontCompanyImage) return;
    companyNameImageUrl = setImageFromFile(
      companyNameImageFileInput,
      frontCompanyImage,
      fallbackCompanyNameImage,
      companyNameImageUrl
    );
  });
}

photoFileInput.addEventListener("change", () => {
  const file = photoFileInput.files && photoFileInput.files[0];
  if (!file) {
    profilePhoto.src = fallbackPhoto;
    return;
  }
  autoCenterProfileToSquareDataUrl(file)
    .then((dataUrl) => {
      profilePhoto.src = dataUrl;
      profileX.value = "0";
      profileY.value = "0";
      profileScale.value = "100";
      renderAdjustments();
      setStatus("Profile auto-centered.");
    })
    .catch(() => {
      photoUrl = setImageFromFile(photoFileInput, profilePhoto, fallbackPhoto, photoUrl);
      setStatus("Auto-align failed. Used normal crop.", true);
    });
});

signatureFileInput.addEventListener("change", () => {
  if (signatureModeInput && signatureModeInput.value === "draw") return;
  const file = signatureFileInput.files && signatureFileInput.files[0];
  if (!file) {
    employeeSignatureBaseDataUrl = fallbackSignature;
    renderEmployeeSignatureFromBase();
    return;
  }
  removeSignatureBackgroundDataUrl(file)
    .then((dataUrl) => {
      employeeSignatureBaseDataUrl = dataUrl;
      renderEmployeeSignatureFromBase();
      signatureX.value = "0";
      signatureY.value = "0";
      signatureScale.value = "100";
      renderAdjustments();
      setStatus("Signature background removed.");
    })
    .catch((err) => {
      signatureUrl = setImageFromFile(
        signatureFileInput,
        employeeSignature,
        fallbackSignature,
        signatureUrl
      );
      employeeSignatureBaseDataUrl = employeeSignature.src || fallbackSignature;
      renderEmployeeSignatureFromBase();
      setStatus(`Signature cleanup failed: ${err.message}`, true);
    });
});

if (authSignatureFileInput) {
  authSignatureFileInput.addEventListener("change", () => {
    const file = authSignatureFileInput.files && authSignatureFileInput.files[0];
    if (!file) {
      authorizedSignatureBaseDataUrl = fallbackSignature;
      renderAuthorizedSignatureFromBase();
      if (authSignatureDefaultToggle && authSignatureDefaultToggle.checked) {
        delete defaultFieldState.values[authSignatureDefaultId];
        saveDefaultFieldState();
      }
      return;
    }

    removeSignatureBackgroundDataUrl(file)
      .then((dataUrl) => {
        authorizedSignatureBaseDataUrl = dataUrl;
        renderAuthorizedSignatureFromBase();
        if (authSignatureX) authSignatureX.value = "0";
        if (authSignatureY) authSignatureY.value = "0";
        if (authSignatureScale) authSignatureScale.value = "100";
        renderAdjustments();
        if (authSignatureDefaultToggle && authSignatureDefaultToggle.checked) {
          defaultFieldState.values[authSignatureDefaultId] = authorizedSignatureBaseDataUrl;
          saveDefaultFieldState();
        }
        setStatus("Authorized signature applied.");
      })
      .catch((err) => {
        authSignatureUrl = setImageFromFile(
          authSignatureFileInput,
          authorizedSignature,
          fallbackSignature,
          authSignatureUrl
        );
        if (authSignatureDefaultToggle && authSignatureDefaultToggle.checked && authorizedSignature) {
          authorizedSignatureBaseDataUrl = authorizedSignature.src || fallbackSignature;
          defaultFieldState.values[authSignatureDefaultId] = authorizedSignatureBaseDataUrl;
          saveDefaultFieldState();
        }
        renderAuthorizedSignatureFromBase();
        setStatus(`Authorized signature cleanup failed: ${err.message}`, true);
      });
  });
}

frontLogo.addEventListener("error", () => {
  frontLogo.src = fallbackLogo;
  syncEntryLoginLogo();
  persistCurrentLogoDataUrl(fallbackLogo);
});

if (frontCompanyImage) {
  frontCompanyImage.addEventListener("error", () => {
    frontCompanyImage.src = fallbackCompanyNameImage;
  });
}

profilePhoto.addEventListener("error", () => {
  profilePhoto.src = fallbackPhoto;
});

employeeSignature.addEventListener("error", () => {
  employeeSignature.src = fallbackSignature;
});

if (authorizedSignature) {
  authorizedSignature.addEventListener("error", () => {
    authorizedSignature.src = fallbackSignature;
  });
}

const profileX = document.getElementById("profileX");
const profileY = document.getElementById("profileY");
const profileScale = document.getElementById("profileScale");
const signatureX = document.getElementById("signatureX");
const signatureY = document.getElementById("signatureY");
const signatureScale = document.getElementById("signatureScale");
const authSignatureX = document.getElementById("authSignatureX");
const authSignatureY = document.getElementById("authSignatureY");
const authSignatureScale = document.getElementById("authSignatureScale");

function renderAdjustments() {
  if (backQrWrap) {
    backQrWrap.style.setProperty("--qr-x", `${qrX ? qrX.value : 0}px`);
    backQrWrap.style.setProperty("--qr-y", `${qrY ? qrY.value : 0}px`);
  }

  if (frontLogo) {
    frontLogo.style.setProperty("--logo-x", `${logoX ? logoX.value : 0}px`);
    frontLogo.style.setProperty("--logo-y", `${logoY ? logoY.value : 0}px`);
    frontLogo.style.setProperty("--logo-scale", `${logoScale ? Number(logoScale.value) / 100 : 1}`);
  }

  profilePhoto.style.setProperty("--profile-x", `${profileX.value}px`);
  profilePhoto.style.setProperty("--profile-y", `${profileY.value}px`);
  profilePhoto.style.setProperty("--profile-scale", `${Number(profileScale.value) / 100}`);

  employeeSignature.style.setProperty("--signature-x", `${signatureX.value}px`);
  employeeSignature.style.setProperty("--signature-y", `${signatureY.value}px`);
  employeeSignature.style.setProperty("--signature-scale", `${Number(signatureScale.value) / 100}`);

  if (authorizedSignature) {
    authorizedSignature.style.setProperty("--auth-signature-x", `${authSignatureX.value}px`);
    authorizedSignature.style.setProperty("--auth-signature-y", `${authSignatureY.value}px`);
    authorizedSignature.style.setProperty(
      "--auth-signature-scale",
      `${Number(authSignatureScale.value) / 100}`
    );
  }
}

[qrX, qrY, logoX, logoY, logoScale, profileX, profileY, profileScale, signatureX, signatureY, signatureScale, authSignatureX, authSignatureY, authSignatureScale].forEach((el) => {
  if (!el) return;
  el.addEventListener("input", renderAdjustments);
});

renderAdjustments();
initSignaturePad();
initAuthSignaturePad();
setCompanyDisplayMode(companyTextModeInput ? companyTextModeInput.value : "text");
if (companyTextModeInput) {
  companyTextModeInput.addEventListener("input", () => setCompanyDisplayMode(companyTextModeInput.value));
  companyTextModeInput.addEventListener("change", () => setCompanyDisplayMode(companyTextModeInput.value));
}
setSignatureMode(signatureModeInput ? signatureModeInput.value : "upload");
setAuthSignatureMode(authSignatureModeInput ? authSignatureModeInput.value : "upload");
if (signatureAdjustToggle) {
  signatureAdjustToggle.addEventListener("click", toggleSignatureAdjustPanel);
}
if (profileAdjustToggle) {
  profileAdjustToggle.addEventListener("click", toggleProfileAdjustPanel);
}
if (companyAdjustToggle) {
  companyAdjustToggle.addEventListener("click", toggleCompanyAdjustPanel);
}
if (logoAdjustToggle) {
  logoAdjustToggle.addEventListener("click", toggleLogoAdjustPanel);
}
if (qrAdjustToggle) {
  qrAdjustToggle.addEventListener("click", toggleQrAdjustPanel);
}
if (authSignatureAdjustToggle) {
  authSignatureAdjustToggle.addEventListener("click", toggleAuthSignatureAdjustPanel);
}
if (signatureModeInput) {
  signatureModeInput.addEventListener("input", () => setSignatureMode(signatureModeInput.value));
  signatureModeInput.addEventListener("change", () => setSignatureMode(signatureModeInput.value));
}
if (authSignatureModeInput) {
  authSignatureModeInput.addEventListener("input", () => setAuthSignatureMode(authSignatureModeInput.value));
  authSignatureModeInput.addEventListener("change", () => setAuthSignatureMode(authSignatureModeInput.value));
}
if (signatureColorInput) {
  signatureColorInput.addEventListener("input", renderEmployeeSignatureFromBase);
  signatureColorInput.addEventListener("change", renderEmployeeSignatureFromBase);
}
if (authSignatureColorInput) {
  authSignatureColorInput.addEventListener("input", renderAuthorizedSignatureFromBase);
  authSignatureColorInput.addEventListener("change", renderAuthorizedSignatureFromBase);
}

const downloadFrontBtn = document.getElementById("downloadFront");
const downloadBackBtn = document.getElementById("downloadBack");
const printBothBtn = document.getElementById("printBoth");
const approveIdBtn = document.getElementById("approveId");
const openApprovedIdsBtn = document.getElementById("openApprovedIds");
const cardZoomModal = document.getElementById("cardZoomModal");
const cardZoomTitle = document.getElementById("cardZoomTitle");
const cardZoomImage = document.getElementById("cardZoomImage");
const cardZoomCloseBtn = document.getElementById("cardZoomClose");
const statusEl = document.getElementById("downloadStatus");
const appRoot = document.querySelector("main.app");
const appCredit = document.querySelector(".app-credit");
const entryLoginModal = document.getElementById("entryLoginModal");
const entryLoginRoleInput = document.getElementById("entryLoginRole");
const entryLoginUsernameInput = document.getElementById("entryLoginUsername");
const entryLoginPasswordInput = document.getElementById("entryLoginPassword");
const entryLoginSubmitBtn = document.getElementById("entryLoginSubmit");
const entryLoginErrorEl = document.getElementById("entryLoginError");
const entryLoginLogo = document.getElementById("entryLoginLogo");
const creatorCreditPhoto = document.getElementById("creatorCreditPhoto");
const creatorCreditText = document.getElementById("creatorCreditText");
const creatorTrademarkBtn = document.getElementById("creatorTrademarkBtn");
const creatorTrademarkModal = document.getElementById("creatorTrademarkModal");
const creatorTrademarkUsernameInput = document.getElementById("creatorTrademarkUsername");
const creatorTrademarkPasswordInput = document.getElementById("creatorTrademarkPassword");
const creatorCreditTextInput = document.getElementById("creatorCreditTextInput");
const creatorCreditPhotoFileInput = document.getElementById("creatorCreditPhotoFile");
const creatorTrademarkSaveBtn = document.getElementById("creatorTrademarkSave");
const creatorTrademarkCancelBtn = document.getElementById("creatorTrademarkCancel");
const creatorTrademarkErrorEl = document.getElementById("creatorTrademarkError");
const adminAccessStateEl = document.getElementById("adminAccessState");
const adminLoginBtn = document.getElementById("adminLoginBtn");
const adminLockBtn = document.getElementById("adminLockBtn");
const entryLogoutBtn = document.getElementById("entryLogoutBtn");
const adminLoginModal = document.getElementById("adminLoginModal");
const adminUsernameInput = document.getElementById("adminUsername");
const adminPasswordInput = document.getElementById("adminPassword");
const adminLoginSubmitBtn = document.getElementById("adminLoginSubmit");
const adminLoginCancelBtn = document.getElementById("adminLoginCancel");
const adminLoginErrorEl = document.getElementById("adminLoginError");
const themeToggleBtn = document.getElementById("themeToggleBtn");
const superAdminCurrentPasswordInput = document.getElementById("superAdminCurrentPassword");
const superAdminNewUsernameInput = document.getElementById("superAdminNewUsername");
const superAdminNewPasswordInput = document.getElementById("superAdminNewPassword");
const superAdminConfirmPasswordInput = document.getElementById("superAdminConfirmPassword");
const saveSuperAdminCredentialsBtn = document.getElementById("saveSuperAdminCredentials");
const adminAccountCurrentSuperPasswordInput = document.getElementById("adminAccountCurrentSuperPassword");
const adminAccountNewUsernameInput = document.getElementById("adminAccountNewUsername");
const adminAccountNewPasswordInput = document.getElementById("adminAccountNewPassword");
const adminAccountConfirmPasswordInput = document.getElementById("adminAccountConfirmPassword");
const saveAdminAccountCredentialsBtn = document.getElementById("saveAdminAccountCredentials");

const superAdminCredentialsStorageKey = "idCardCreatorSuperAdminCredentialsV1";
const adminCredentialsStorageKey = "idCardCreatorAdminCredentialsV1";
const interfaceThemeStorageKey = "idCardCreatorInterfaceThemeV1";
const entryLoginSessionStorageKey = "idCardCreatorEntryLoginSessionV1";
const adminSessionStorageKey = "idCardCreatorAdminSessionV1";
const approvedIdsNavContextKey = "idCardCreatorApprovedIdsNavContextV1";
const creatorCreditPhotoStorageKey = "idCardCreatorCreatorCreditPhotoV1";
const creatorCreditTextStorageKey = "idCardCreatorCreatorCreditTextV1";
const currentLogoStorageKey = "idCardCreatorCurrentLogoV1";
const approvedIdsStorageKey = "idCardCreatorApprovedIdsV1";
const adminInactivityMs = 5 * 60 * 1000;
let superAdminUsername = "superadmin";
let superAdminPassword = "admin123";
let adminUsername = "admin";
let adminPassword = "admin123";
const adminAllowedWhileLocked = new Set([
  "downloadFront",
  "downloadBack",
  "printBoth",
  "approveId",
  "openApprovedIds",
  "adminLoginBtn",
  "adminLockBtn",
  "entryLogoutBtn",
  "photoFile",
  "profileAdjustToggle",
  "profileX",
  "profileY",
  "profileScale",
  "signatureMode",
  "signatureColor",
  "signatureFile",
  "signatureAdjustToggle",
  "signatureX",
  "signatureY",
  "signatureScale",
  "clearSignaturePad",
  "usePadSignature",
  "employeeName",
  "position",
  "employeeNo",
  "dateHired",
  "validUntil",
  "phoneNo",
  "barcodeValue",
  "homeAddress",
  "emergencyPerson",
  "emergencyNo",
  "returnContact",
  "returnContactNo",
  "signatory",
  "signatoryTitle",
  "address",
  "telephone"
]);
let adminUnlocked = false;
let isDarkMode = false;
let adminInactivityTimer = null;
let adminLastActivityTs = 0;
let appSignedIn = false;
let appSignedInRole = "admin";
let cardZoomToken = 0;
let cardZoomHideTimer = null;

function persistEntryLoginSession(source = "entry") {
  try {
    localStorage.setItem(
      entryLoginSessionStorageKey,
      JSON.stringify({
        signedIn: appSignedIn,
        role: appSignedInRole,
        source
      })
    );
  } catch {
    // ignore storage errors
  }
}

function clearEntryLoginSession() {
  try {
    localStorage.removeItem(entryLoginSessionStorageKey);
    localStorage.removeItem(approvedIdsNavContextKey);
  } catch {
    // ignore storage errors
  }
}

function clearApprovedIdsNavContext() {
  try {
    localStorage.removeItem(approvedIdsNavContextKey);
  } catch {
    // ignore storage errors
  }
}

function loadEntryLoginSession() {
  try {
    const raw = localStorage.getItem(entryLoginSessionStorageKey);
    let parsed = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object" || !parsed.signedIn) {
      // Fallback: recover from approved page navigation context if available.
      const navRaw = localStorage.getItem(approvedIdsNavContextKey);
      const navParsed = navRaw ? JSON.parse(navRaw) : null;
      if (!navParsed || typeof navParsed !== "object" || !navParsed.signedIn) return;
      parsed = {
        signedIn: true,
        role: navParsed.role === "superadmin" ? "superadmin" : "admin",
        source: "entry"
      };
      localStorage.setItem(entryLoginSessionStorageKey, JSON.stringify(parsed));
    }

    const role = parsed.role === "superadmin" && (parsed.source === "entry" || parsed.source === "unlock")
      ? "superadmin"
      : "admin";
    appSignedIn = true;
    appSignedInRole = role;
    adminUnlocked = role === "superadmin";
    if (adminUnlocked) adminLastActivityTs = Date.now();
  } catch {
    clearEntryLoginSession();
  }
}

function persistAdminSession() {
  try {
    localStorage.setItem(
      adminSessionStorageKey,
      JSON.stringify({
        unlocked: adminUnlocked,
        lastActivity: adminLastActivityTs
      })
    );
  } catch {
    // ignore storage errors
  }
}

function clearAdminSession() {
  try {
    localStorage.removeItem(adminSessionStorageKey);
  } catch {
    // ignore storage errors
  }
}

function stopAdminInactivityTimer() {
  if (!adminInactivityTimer) return;
  clearTimeout(adminInactivityTimer);
  adminInactivityTimer = null;
}

function autoLogoutAdminByInactivity() {
  if (!adminUnlocked) return;
  adminUnlocked = false;
  appSignedInRole = "admin";
  persistEntryLoginSession();
  adminLastActivityTs = 0;
  stopAdminInactivityTimer();
  clearAdminSession();
  applyAdminAccessState();
  setStatus("Auto-logged out after 5 minutes of inactivity.");
}

function scheduleAdminInactivityTimer() {
  if (!adminUnlocked) {
    stopAdminInactivityTimer();
    return;
  }
  const now = Date.now();
  const baseTs = adminLastActivityTs || now;
  const elapsed = now - baseTs;
  const remaining = adminInactivityMs - elapsed;
  stopAdminInactivityTimer();
  if (remaining <= 0) {
    autoLogoutAdminByInactivity();
    return;
  }
  adminInactivityTimer = setTimeout(autoLogoutAdminByInactivity, remaining);
}

function touchAdminActivity() {
  if (!adminUnlocked) return;
  const now = Date.now();
  const shouldPersist = now - adminLastActivityTs > 5000;
  adminLastActivityTs = now;
  scheduleAdminInactivityTimer();
  if (shouldPersist) persistAdminSession();
}

function loadAdminSession() {
  try {
    const raw = localStorage.getItem(adminSessionStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.unlocked) return;
    const lastActivity = Number(parsed.lastActivity || 0);
    if (!lastActivity) return;
    if (Date.now() - lastActivity > adminInactivityMs) {
      clearAdminSession();
      return;
    }
    adminUnlocked = true;
    adminLastActivityTs = lastActivity;
  } catch {
    clearAdminSession();
  }
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  if (isDarkMode) {
    statusEl.style.color = isError ? "#ff8fa0" : "#9fc1ff";
    return;
  }
  statusEl.style.color = isError ? "#b5122a" : "#2147b8";
}

function applyInterfaceTheme() {
  const body = document.body;
  if (!body) return;
  body.classList.toggle("theme-dark", isDarkMode);
  if (themeToggleBtn) {
    themeToggleBtn.textContent = isDarkMode ? "Light Mode" : "Dark Mode";
    themeToggleBtn.setAttribute("aria-pressed", isDarkMode ? "true" : "false");
  }
}

function canManageInterfaceTheme() {
  return appSignedIn && appSignedInRole === "superadmin";
}

function loadInterfaceTheme() {
  try {
    const saved = localStorage.getItem(interfaceThemeStorageKey);
    isDarkMode = saved === "dark";
  } catch {
    isDarkMode = false;
  }
  applyInterfaceTheme();
}

function toggleInterfaceTheme() {
  if (!canManageInterfaceTheme()) {
    setStatus("Only super admin can change interface theme.", true);
    return;
  }
  isDarkMode = !isDarkMode;
  applyInterfaceTheme();
  localStorage.setItem(interfaceThemeStorageKey, isDarkMode ? "dark" : "light");
}

function loadSuperAdminCredentials() {
  try {
    const raw = localStorage.getItem(superAdminCredentialsStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    const username = typeof parsed.username === "string" ? parsed.username.trim() : "";
    const password = typeof parsed.password === "string" ? parsed.password : "";
    if (username) superAdminUsername = username;
    if (password) superAdminPassword = password;
  } catch {
    superAdminUsername = "superadmin";
    superAdminPassword = "admin123";
  }
}

function saveSuperAdminCredentials() {
  localStorage.setItem(
    superAdminCredentialsStorageKey,
    JSON.stringify({ username: superAdminUsername, password: superAdminPassword })
  );
}

function loadAdminCredentials() {
  try {
    const raw = localStorage.getItem(adminCredentialsStorageKey);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return;
    const username = typeof parsed.username === "string" ? parsed.username.trim() : "";
    const password = typeof parsed.password === "string" ? parsed.password : "";
    if (username) adminUsername = username;
    if (password) adminPassword = password;
  } catch {
    adminUsername = "admin";
    adminPassword = "admin123";
  }
}

function saveAdminCredentials() {
  localStorage.setItem(
    adminCredentialsStorageKey,
    JSON.stringify({ username: adminUsername, password: adminPassword })
  );
}

function getSetupManagedControls() {
  const scope = document.querySelector(".form-panel");
  if (!scope) return [];
  return Array.from(scope.querySelectorAll("input, select, button"));
}

function applyAdminSectionVisibility() {
  const scope = document.querySelector(".form-panel");
  if (!scope) return;
  const adminPanel = scope.querySelector("#adminSettingsPanel");
  const userPanel = scope.querySelector("#userSettingsPanel");
  if (adminPanel) adminPanel.hidden = !adminUnlocked;
  if (userPanel) userPanel.hidden = adminUnlocked;
}

function applyAdminAccessState() {
  const scope = document.querySelector(".form-panel");
  const allowedDefaultBases = new Set([
    "employeeName",
    "position",
    "employeeNo",
    "dateHired",
    "validUntil",
    "phoneNo",
    "barcodeValue",
    "homeAddress",
    "emergencyPerson",
    "emergencyNo",
    "returnContact",
    "returnContactNo",
    "profileX",
    "profileY",
    "profileScale",
    "signatureColor",
    "signatureX",
    "signatureY",
    "signatureScale",
    "signatory",
    "signatoryTitle",
    "address",
    "telephone"
  ]);
  getSetupManagedControls().forEach((el) => {
    if (!el || !el.id) return;
    if (el.id.endsWith("Default")) {
      const baseId = el.id.slice(0, -7);
      if (allowedDefaultBases.has(baseId)) {
        el.disabled = false;
        return;
      }
    }
    if (adminAllowedWhileLocked.has(el.id)) {
      el.disabled = false;
      return;
    }
    el.disabled = !adminUnlocked;
  });

  if (adminAccessStateEl) {
    adminAccessStateEl.textContent = adminUnlocked ? "Settings are unlocked" : "Settings are locked";
    adminAccessStateEl.style.color = adminUnlocked ? "#1f8f45" : "#c62828";
  }
  if (themeToggleBtn) {
    themeToggleBtn.hidden = !canManageInterfaceTheme();
    themeToggleBtn.disabled = !canManageInterfaceTheme();
  }
  if (adminLoginBtn) adminLoginBtn.hidden = adminUnlocked;
  if (adminLockBtn) adminLockBtn.hidden = !adminUnlocked;
  if (scope) scope.classList.toggle("settings-locked", !adminUnlocked);
  applyAdminSectionVisibility();
  if (adminUnlocked) {
    if (!adminLastActivityTs) adminLastActivityTs = Date.now();
    scheduleAdminInactivityTimer();
    persistAdminSession();
  } else {
    adminLastActivityTs = 0;
    stopAdminInactivityTimer();
    clearAdminSession();
  }
}

function openAdminLoginModal() {
  if (!adminLoginModal) return;
  adminLoginModal.hidden = false;
  if (adminLoginErrorEl) adminLoginErrorEl.hidden = true;
  if (adminUsernameInput) adminUsernameInput.value = "";
  if (adminPasswordInput) adminPasswordInput.value = "";
  if (adminUsernameInput) adminUsernameInput.focus();
}

function closeAdminLoginModal() {
  if (!adminLoginModal) return;
  adminLoginModal.hidden = true;
}

function submitAdminLogin() {
  const username = (adminUsernameInput && adminUsernameInput.value ? adminUsernameInput.value : "").trim();
  const password = adminPasswordInput && adminPasswordInput.value ? adminPasswordInput.value : "";
  if (username === superAdminUsername && password === superAdminPassword) {
    appSignedIn = true;
    appSignedInRole = "superadmin";
    adminUnlocked = true;
    adminLastActivityTs = Date.now();
    persistEntryLoginSession("unlock");
    applyAdminAccessState();
    closeAdminLoginModal();
    setStatus("Settings unlocked with super admin credentials.");
    return;
  }
  if (adminLoginErrorEl) adminLoginErrorEl.hidden = false;
  setStatus("Invalid admin credentials.", true);
}

function handleSuperAdminCredentialsSave() {
  if (!adminUnlocked) {
    setStatus("Login as super admin first.", true);
    return;
  }

  const currentPassword = superAdminCurrentPasswordInput ? superAdminCurrentPasswordInput.value : "";
  const newUsername = superAdminNewUsernameInput ? superAdminNewUsernameInput.value.trim() : "";
  const newPassword = superAdminNewPasswordInput ? superAdminNewPasswordInput.value : "";
  const confirmPassword = superAdminConfirmPasswordInput ? superAdminConfirmPasswordInput.value : "";

  if (!currentPassword || currentPassword !== superAdminPassword) {
    setStatus("Current password is incorrect.", true);
    return;
  }
  if (!newUsername) {
    setStatus("New username is required.", true);
    return;
  }
  if (!newPassword) {
    setStatus("New password is required.", true);
    return;
  }
  if (newPassword !== confirmPassword) {
    setStatus("New password and confirm password do not match.", true);
    return;
  }

  superAdminUsername = newUsername;
  superAdminPassword = newPassword;
  saveSuperAdminCredentials();
  if (superAdminCurrentPasswordInput) superAdminCurrentPasswordInput.value = "";
  if (superAdminNewUsernameInput) superAdminNewUsernameInput.value = "";
  if (superAdminNewPasswordInput) superAdminNewPasswordInput.value = "";
  if (superAdminConfirmPasswordInput) superAdminConfirmPasswordInput.value = "";
  setStatus("Super admin credentials updated.");
}

function handleAdminAccountCredentialsSave() {
  if (!adminUnlocked) {
    setStatus("Login as super admin first.", true);
    return;
  }

  const superPassword = adminAccountCurrentSuperPasswordInput
    ? adminAccountCurrentSuperPasswordInput.value
    : "";
  const newUsername = adminAccountNewUsernameInput
    ? adminAccountNewUsernameInput.value.trim()
    : "";
  const newPassword = adminAccountNewPasswordInput
    ? adminAccountNewPasswordInput.value
    : "";
  const confirmPassword = adminAccountConfirmPasswordInput
    ? adminAccountConfirmPasswordInput.value
    : "";

  if (!superPassword || superPassword !== superAdminPassword) {
    setStatus("Super admin password is incorrect.", true);
    return;
  }
  if (!newUsername) {
    setStatus("Admin username is required.", true);
    return;
  }
  if (!newPassword) {
    setStatus("Admin password is required.", true);
    return;
  }
  if (newPassword !== confirmPassword) {
    setStatus("Admin password and confirm password do not match.", true);
    return;
  }

  adminUsername = newUsername;
  adminPassword = newPassword;
  saveAdminCredentials();
  if (adminAccountCurrentSuperPasswordInput) adminAccountCurrentSuperPasswordInput.value = "";
  if (adminAccountNewUsernameInput) adminAccountNewUsernameInput.value = "";
  if (adminAccountNewPasswordInput) adminAccountNewPasswordInput.value = "";
  if (adminAccountConfirmPasswordInput) adminAccountConfirmPasswordInput.value = "";
  setStatus("Admin account credentials updated.");
}

function handleAdminLock() {
  adminUnlocked = false;
  appSignedInRole = "admin";
  persistEntryLoginSession();
  applyAdminAccessState();
  setStatus("Settings locked.");
}

function applyEntryGateState() {
  if (!appSignedIn) {
    window.location.href = "index.html";
    return;
  }
  if (appRoot) appRoot.hidden = false;
  if (appCredit) appCredit.hidden = false;
  if (entryLoginModal) entryLoginModal.hidden = true;
  if (entryLogoutBtn) entryLogoutBtn.hidden = false;
  if (creatorTrademarkBtn) creatorTrademarkBtn.hidden = appSignedInRole !== "superadmin";
  if (creatorTrademarkModal && appSignedInRole !== "superadmin") creatorTrademarkModal.hidden = true;
}

function submitEntryLogin() {
  const role = entryLoginRoleInput ? entryLoginRoleInput.value : "admin";
  const username = (entryLoginUsernameInput && entryLoginUsernameInput.value
    ? entryLoginUsernameInput.value
    : "").trim();
  const password = entryLoginPasswordInput && entryLoginPasswordInput.value
    ? entryLoginPasswordInput.value
    : "";

  let valid = false;
  if (role === "superadmin") {
    valid = username === superAdminUsername && password === superAdminPassword;
  } else {
    valid = username === adminUsername && password === adminPassword;
  }

  if (!valid) {
    if (entryLoginErrorEl) entryLoginErrorEl.hidden = false;
    setStatus("Invalid sign-in credentials.", true);
    return;
  }

  appSignedIn = true;
  appSignedInRole = role === "superadmin" ? "superadmin" : "admin";
  adminUnlocked = role === "superadmin";
  if (adminUnlocked) adminLastActivityTs = Date.now();
  persistEntryLoginSession();
  applyAdminAccessState();
  applyEntryGateState();
  setStatus(role === "superadmin" ? "Super admin signed in." : "Admin signed in.");
}

function logoutEntrySession() {
  appSignedIn = false;
  appSignedInRole = "admin";
  adminUnlocked = false;
  clearEntryLoginSession();
  clearApprovedIdsNavContext();
  applyAdminAccessState();
  applyEntryGateState();
  if (adminLoginModal) adminLoginModal.hidden = true;
  if (creatorTrademarkModal) creatorTrademarkModal.hidden = true;
  if (entryLoginErrorEl) entryLoginErrorEl.hidden = true;
  if (entryLoginPasswordInput) entryLoginPasswordInput.value = "";
  setStatus("Logged out.");
  window.location.href = "index.html";
}

function initPerFieldDefaults() {
  loadDefaultFieldState();
  applySavedDefaultValues();
  attachPerFieldDefaultCheckboxes();
  if (logoDefaultToggle) {
    logoDefaultToggle.checked = defaultFieldState.selected.has(logoDefaultId);
    logoDefaultToggle.addEventListener("change", () => {
      if (logoDefaultToggle.checked) {
        defaultFieldState.selected.add(logoDefaultId);
        const file = logoFileInput.files && logoFileInput.files[0];
        if (!file) {
          saveDefaultFieldState();
          setStatus("Logo default enabled. Choose a logo to save it.");
          return;
        }
        saveLogoDefaultFromFile(file)
          .then(() => setStatus("Logo saved as default."))
          .catch((err) => setStatus(err.message, true));
        return;
      }

      defaultFieldState.selected.delete(logoDefaultId);
      delete defaultFieldState.values[logoDefaultId];
      saveDefaultFieldState();
      logoFileInput.value = "";
      frontLogo.src = fallbackLogo;
      syncEntryLoginLogo();
      persistCurrentLogoDataUrl(fallbackLogo);
      setStatus("Logo default cleared.");
    });

    if (
      logoDefaultToggle.checked &&
      typeof defaultFieldState.values[logoDefaultId] === "string" &&
      defaultFieldState.values[logoDefaultId]
    ) {
      frontLogo.src = defaultFieldState.values[logoDefaultId];
      syncEntryLoginLogo();
      persistCurrentLogoDataUrl(defaultFieldState.values[logoDefaultId]);
    }
  }

  if (frontThemeFileDefaultToggle) {
    frontThemeFileDefaultToggle.checked = defaultFieldState.selected.has(frontThemeFileDefaultId);
    frontThemeFileDefaultToggle.addEventListener("change", () => {
      if (frontThemeFileDefaultToggle.checked) {
        defaultFieldState.selected.add(frontThemeFileDefaultId);
        const file = frontThemeFileInput.files && frontThemeFileInput.files[0];
        if (!file) {
          saveDefaultFieldState();
          setStatus("Front theme photo default enabled. Choose a photo to save it.");
          return;
        }
        saveImageDefaultFromFile(file, frontThemeFileDefaultId)
          .then(() => setStatus("Front theme photo saved as default."))
          .catch((err) => setStatus(err.message, true));
        return;
      }

      defaultFieldState.selected.delete(frontThemeFileDefaultId);
      delete defaultFieldState.values[frontThemeFileDefaultId];
      saveDefaultFieldState();
      if (frontThemeImageUrl) URL.revokeObjectURL(frontThemeImageUrl);
      frontThemeImageUrl = undefined;
      if (frontThemeFileInput) frontThemeFileInput.value = "";
      if (frontCard) {
        frontCard.classList.remove("custom-theme-image");
        frontCard.style.removeProperty("background-image");
      }
      updateFrontCardContrastMode();
      applyThemeSourceMode("front", getThemeSourceMode("front"), false);
      setStatus("Front theme photo default cleared.");
    });

    if (
      frontThemeFileDefaultToggle.checked &&
      typeof defaultFieldState.values[frontThemeFileDefaultId] === "string" &&
      defaultFieldState.values[frontThemeFileDefaultId]
    ) {
      if (frontCard) {
        frontCard.style.backgroundImage = `url("${defaultFieldState.values[frontThemeFileDefaultId]}")`;
        frontCard.classList.add("custom-theme-image");
        updateFrontCardContrastMode();
        applyThemeSourceMode("front", "file", false);
      }
    }
  }

  if (backThemeFileDefaultToggle) {
    backThemeFileDefaultToggle.checked = defaultFieldState.selected.has(backThemeFileDefaultId);
    backThemeFileDefaultToggle.addEventListener("change", () => {
      if (backThemeFileDefaultToggle.checked) {
        defaultFieldState.selected.add(backThemeFileDefaultId);
        const file = backThemeFileInput.files && backThemeFileInput.files[0];
        if (!file) {
          saveDefaultFieldState();
          setStatus("Back theme photo default enabled. Choose a photo to save it.");
          return;
        }
        saveImageDefaultFromFile(file, backThemeFileDefaultId)
          .then(() => setStatus("Back theme photo saved as default."))
          .catch((err) => setStatus(err.message, true));
        return;
      }

      defaultFieldState.selected.delete(backThemeFileDefaultId);
      delete defaultFieldState.values[backThemeFileDefaultId];
      saveDefaultFieldState();
      if (backThemeImageUrl) URL.revokeObjectURL(backThemeImageUrl);
      backThemeImageUrl = undefined;
      if (backThemeFileInput) backThemeFileInput.value = "";
      if (backCard) {
        backCard.classList.remove("custom-theme-image");
        backCard.style.removeProperty("background-image");
      }
      updateBackCardContrastMode();
      applyThemeSourceMode("back", getThemeSourceMode("back"), false);
      setStatus("Back theme photo default cleared.");
    });

    if (
      backThemeFileDefaultToggle.checked &&
      typeof defaultFieldState.values[backThemeFileDefaultId] === "string" &&
      defaultFieldState.values[backThemeFileDefaultId]
    ) {
      if (backCard) {
        backCard.style.backgroundImage = `url("${defaultFieldState.values[backThemeFileDefaultId]}")`;
        backCard.classList.add("custom-theme-image");
        updateBackCardContrastMode();
        applyThemeSourceMode("back", "file", false);
      }
    }
  }

  if (authSignatureDefaultToggle) {
    authSignatureDefaultToggle.checked = defaultFieldState.selected.has(authSignatureDefaultId);
    authSignatureDefaultToggle.addEventListener("change", () => {
      if (authSignatureDefaultToggle.checked) {
        defaultFieldState.selected.add(authSignatureDefaultId);
        const file = authSignatureFileInput && authSignatureFileInput.files && authSignatureFileInput.files[0];
        if (!file) {
          if (authorizedSignature && authorizedSignature.src && authorizedSignature.src !== fallbackSignature) {
            defaultFieldState.values[authSignatureDefaultId] = authorizedSignatureBaseDataUrl;
          }
          saveDefaultFieldState();
          setStatus("Authorized signature default enabled. Choose a signature to save it.");
          return;
        }
        removeSignatureBackgroundDataUrl(file)
          .then((dataUrl) => {
            authorizedSignatureBaseDataUrl = dataUrl;
            renderAuthorizedSignatureFromBase();
            defaultFieldState.values[authSignatureDefaultId] = authorizedSignatureBaseDataUrl;
            saveDefaultFieldState();
            setStatus("Authorized signature saved as default.");
          })
          .catch((err) =>
            setStatus(`Failed to save authorized signature default: ${err.message}`, true)
          );
        return;
      }

      defaultFieldState.selected.delete(authSignatureDefaultId);
      delete defaultFieldState.values[authSignatureDefaultId];
      saveDefaultFieldState();
      if (authSignatureFileInput) authSignatureFileInput.value = "";
      authorizedSignatureBaseDataUrl = fallbackSignature;
      renderAuthorizedSignatureFromBase();
      setStatus("Authorized signature default cleared.");
    });

    if (
      authSignatureDefaultToggle.checked &&
      typeof defaultFieldState.values[authSignatureDefaultId] === "string" &&
      defaultFieldState.values[authSignatureDefaultId]
    ) {
      authorizedSignatureBaseDataUrl = defaultFieldState.values[authSignatureDefaultId];
      renderAuthorizedSignatureFromBase();
    }
  }
  defaultFieldIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

async function captureCard(cardId) {
  const card = document.getElementById(cardId);
  if (!window.html2canvas) {
    throw new Error("html2canvas library is not loaded.");
  }

  // Higher render scale for sharper saved/downloaded approved previews.
  const renderScale = 3;
  return window.html2canvas(card, {
    scale: renderScale,
    backgroundColor: null,
    useCORS: true
  });
}

function burnInQrToBackCapture(backCanvas) {
  if (!backCanvas || !backQrEngineCanvas || !backQrWrap || !backCard) return;
  const cardRect = backCard.getBoundingClientRect();
  const qrRect = backQrWrap.getBoundingClientRect();
  if (!cardRect.width || !cardRect.height || !qrRect.width || !qrRect.height) return;

  const ctx = backCanvas.getContext("2d");
  if (!ctx) return;
  const scaleX = backCanvas.width / cardRect.width;
  const scaleY = backCanvas.height / cardRect.height;
  const x = Math.round((qrRect.left - cardRect.left) * scaleX);
  const y = Math.round((qrRect.top - cardRect.top) * scaleY);
  const w = Math.max(1, Math.round(qrRect.width * scaleX));
  const h = Math.max(1, Math.round(qrRect.height * scaleY));
  const side = Math.max(1, Math.min(w, h));
  const dx = x + Math.floor((w - side) / 2);
  const dy = y + Math.floor((h - side) / 2);
  const margin = 0;
  const drawSide = Math.max(1, side - margin * 2);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(dx, dy, side, side);
  ctx.drawImage(
    backQrEngineCanvas,
    0,
    0,
    backQrEngineCanvas.width || side,
    backQrEngineCanvas.height || side,
    dx + margin,
    dy + margin,
    drawSide,
    drawSide
  );
  ctx.restore();
}

function downloadCanvas(canvas, fileName) {
  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = fileName;
  a.click();
}

async function downloadCard(cardId, fileName) {
  setStatus("Preparing download...");
  try {
    const canvas = await captureCard(cardId);
    downloadCanvas(canvas, fileName);
    setStatus(`Downloaded ${fileName}`);
  } catch (err) {
    setStatus(`Download failed: ${err.message}`, true);
  }
}

function closeCardZoomModal() {
  cardZoomToken += 1;
  if (!cardZoomModal) return;
  cardZoomModal.classList.remove("show");
  if (cardZoomHideTimer) clearTimeout(cardZoomHideTimer);
  cardZoomHideTimer = setTimeout(() => {
    if (cardZoomModal) cardZoomModal.hidden = true;
    if (cardZoomImage) cardZoomImage.removeAttribute("src");
  }, 280);
}

async function openCardZoomModal(cardId, label) {
  if (!cardZoomModal || !cardZoomImage) return;
  if (cardZoomHideTimer) {
    clearTimeout(cardZoomHideTimer);
    cardZoomHideTimer = null;
  }
  const token = ++cardZoomToken;
  cardZoomModal.classList.remove("show");
  cardZoomModal.hidden = false;
  cardZoomImage.removeAttribute("src");
  if (cardZoomTitle) cardZoomTitle.textContent = `Preparing ${label}...`;
  try {
    const canvas = await captureCard(cardId);
    if (token !== cardZoomToken) return;
    cardZoomImage.src = canvas.toDataURL("image/png");
    if (cardZoomTitle) cardZoomTitle.textContent = label;
    requestAnimationFrame(() => {
      if (token !== cardZoomToken) return;
      if (cardZoomModal) cardZoomModal.classList.add("show");
    });
  } catch (err) {
    closeCardZoomModal();
    setStatus(`Preview zoom failed: ${err.message}`, true);
  }
}

async function printBothCards() {
  setStatus("Preparing print layout...");
  try {
    const [frontCanvas, backCanvas] = await Promise.all([captureCard("frontCard"), captureCard("backCard")]);
    const front = frontCanvas.toDataURL("image/png");
    const back = backCanvas.toDataURL("image/png");
    const win = window.open("", "_blank");
    if (!win) throw new Error("Popup blocked by browser.");

    win.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>Print ID</title>
        <style>
          body { margin: 0; padding: 16px; font-family: Arial, sans-serif; }
          .row { display: flex; gap: 16px; justify-content: center; align-items: flex-start; }
          img { width: 330px; height: 535px; box-shadow: 0 4px 18px rgba(0,0,0,0.18); }
          @media print {
            body { padding: 0; }
            .row { gap: 12mm; }
            img { box-shadow: none; }
          }
        </style>
      </head>
      <body>
        <div class="row">
          <img src="${front}" alt="ID Front">
          <img src="${back}" alt="ID Back">
        </div>
        <script>
          window.onload = () => window.print();
        <\/script>
      </body>
      </html>
    `);
    win.document.close();
    setStatus("Print window opened.");
  } catch (err) {
    setStatus(`Print failed: ${err.message}`, true);
  }
}

function loadApprovedIds() {
  try {
    const raw = localStorage.getItem(approvedIdsStorageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveApprovedIds(records) {
  localStorage.setItem(approvedIdsStorageKey, JSON.stringify(records));
}

function isQuotaExceededError(err) {
  if (!err) return false;
  const msg = String((err && err.message) || "").toLowerCase();
  return (
    (typeof DOMException !== "undefined" && err instanceof DOMException && err.name === "QuotaExceededError") ||
    msg.includes("exceeded the quota") ||
    msg.includes("quota")
  );
}

function compressCanvasForStorage(canvas, options = {}) {
  const format = typeof options.format === "string" ? options.format : "image/jpeg";
  const quality = typeof options.quality === "number" ? options.quality : 0.82;
  const maxPixels = typeof options.maxPixels === "number" ? options.maxPixels : 850000;
  const fillBackground = options.fillBackground !== false;
  const pixelated = !!options.pixelated;
  const srcW = canvas.width || 1;
  const srcH = canvas.height || 1;
  const srcPixels = srcW * srcH;

  let targetCanvas = canvas;
  if (srcPixels > maxPixels) {
    const scale = Math.sqrt(maxPixels / srcPixels);
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));
    const resized = document.createElement("canvas");
    resized.width = w;
    resized.height = h;
    const ctx = resized.getContext("2d");
    if (ctx) {
      ctx.imageSmoothingEnabled = !pixelated;
      if (fillBackground) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(canvas, 0, 0, w, h);
      targetCanvas = resized;
    }
  }

  try {
    if (format === "image/png") {
      return targetCanvas.toDataURL("image/png");
    }
    return targetCanvas.toDataURL(format, quality);
  } catch {
    return targetCanvas.toDataURL("image/png");
  }
}

function recompressDataUrlForStorage(dataUrl, options = {}) {
  return new Promise((resolve) => {
    if (!dataUrl || typeof dataUrl !== "string") {
      resolve("");
      return;
    }
    const img = new Image();
    img.onload = () => {
      try {
        const srcW = Math.max(1, img.naturalWidth || img.width || 1);
        const srcH = Math.max(1, img.naturalHeight || img.height || 1);
        const maxPixels = typeof options.maxPixels === "number" ? options.maxPixels : 360000;
        const quality = typeof options.quality === "number" ? options.quality : 0.52;
        const format = typeof options.format === "string" ? options.format : "image/jpeg";
        const fillBackground = options.fillBackground !== false;
        const pixelated = !!options.pixelated;
        const srcPixels = srcW * srcH;
        let targetW = srcW;
        let targetH = srcH;
        if (srcPixels > maxPixels) {
          const scale = Math.sqrt(maxPixels / srcPixels);
          targetW = Math.max(1, Math.round(srcW * scale));
          targetH = Math.max(1, Math.round(srcH * scale));
        }
        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.imageSmoothingEnabled = !pixelated;
        if (fillBackground) {
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.drawImage(img, 0, 0, targetW, targetH);
        if (format === "image/png") {
          resolve(canvas.toDataURL("image/png"));
          return;
        }
        resolve(canvas.toDataURL(format, quality));
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function compressExistingApprovedRecords(records) {
  const sorted = Array.isArray(records) ? [...records] : [];
  sorted.sort((a, b) => {
    const at = Date.parse((a && a.approvedAt) || "") || 0;
    const bt = Date.parse((b && b.approvedAt) || "") || 0;
    return at - bt;
  });

  for (let i = 0; i < sorted.length; i += 1) {
    const rec = sorted[i];
    if (!rec || typeof rec !== "object") continue;
    rec.frontImage = await recompressDataUrlForStorage(rec.frontImage, {
      format: "image/jpeg",
      quality: 0.78,
      maxPixels: 1000000,
      fillBackground: true
    });
    rec.backImage = await recompressDataUrlForStorage(rec.backImage, {
      format: "image/png",
      maxPixels: 900000,
      fillBackground: true
    });
  }
  return sorted;
}

function generateRecordId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function generateShortToken(existingRecords, length = 6) {
  const used = new Set(
    (existingRecords || [])
      .map((item) => (item && typeof item.qrToken === "string" ? item.qrToken.trim() : ""))
      .filter(Boolean)
  );
  for (let i = 0; i < 32; i += 1) {
    const token = Math.random().toString(36).slice(2, 2 + length);
    if (token.length === length && !used.has(token)) return token;
  }
  return `${Date.now().toString(36).slice(-length)}`;
}

function persistApprovedIdsNavContext() {
  try {
    localStorage.setItem(
      approvedIdsNavContextKey,
      JSON.stringify({
        signedIn: appSignedIn,
        role: appSignedInRole,
        unlocked: adminUnlocked
      })
    );
  } catch {
    // ignore storage errors
  }
}

async function approveCurrentId() {
  const employeeNo = (employeeNoInput && employeeNoInput.value ? employeeNoInput.value : "").trim();
  const validUntilInput = document.getElementById("validUntil");
  const validUntil = (validUntilInput && validUntilInput.value ? validUntilInput.value : "").trim();
  if (!employeeNo) {
    setStatus("Employee No is required before approving.", true);
    return;
  }

  const existing = loadApprovedIds();
  const hasDuplicate = existing.some((item) => {
    const savedNo = typeof item.employeeNo === "string" ? item.employeeNo.trim() : "";
    return savedNo.toLowerCase() === employeeNo.toLowerCase();
  });
  if (hasDuplicate) {
    setStatus("Employee No already approved. Duplicate is not allowed.", true);
    return;
  }

  setStatus("Approving ID...");
  const recordId = generateRecordId();
  const qrToken = generateShortToken(existing, 6);
  const previewUrl = buildRecordPreviewUrl(qrToken);
  try {
    qrOverrideValue = previewUrl || "";
    updateBackQr();
    await waitForUiPaint(2);

    const [frontCanvas, backCanvas] = await Promise.all([
      captureCard("frontCard"),
      captureCard("backCard")
    ]);

    const record = {
      id: recordId,
      approvedAt: new Date().toISOString(),
      employeeNo,
      employeeName: employeeNameInput && employeeNameInput.value ? employeeNameInput.value.trim() : "",
      position: positionInput && positionInput.value ? positionInput.value.trim() : "",
      validUntil: validUntil || "N/A",
      qrToken,
      qrValue: previewUrl,
      previewUrl,
      frontImage: compressCanvasForStorage(frontCanvas, {
        format: "image/png",
        maxPixels: 2400000,
        fillBackground: true
      }),
      backImage: compressCanvasForStorage(backCanvas, {
        format: "image/png",
        maxPixels: 2800000,
        fillBackground: true
      })
    };

    existing.push(record);
    try {
      saveApprovedIds(existing);
    } catch (saveErr) {
      if (!isQuotaExceededError(saveErr)) throw saveErr;
      setStatus("Storage almost full. Retrying with smaller file size...");
      record.frontImage = compressCanvasForStorage(frontCanvas, {
        format: "image/jpeg",
        quality: 0.86,
        maxPixels: 1400000,
        fillBackground: true
      });
      record.backImage = compressCanvasForStorage(backCanvas, {
        format: "image/png",
        maxPixels: 1600000,
        fillBackground: true
      });
      try {
        saveApprovedIds(existing);
      } catch (retryErr) {
        if (!isQuotaExceededError(retryErr)) throw retryErr;
        setStatus("Optimizing existing approved IDs for storage...");
        const compressedAll = await compressExistingApprovedRecords(existing);
        saveApprovedIds(compressedAll);
      }
    }
    persistApprovedIdsNavContext();
    window.location.href = "approved-ids.html";
    setStatus("ID approved and saved.");
  } catch (err) {
    if (isQuotaExceededError(err)) {
      setStatus("Approve failed: Storage is full. Delete old approved IDs, then try again.", true);
    } else {
      setStatus(`Approve failed: ${err.message}`, true);
    }
  } finally {
    qrOverrideValue = "";
    updateBackQr();
  }
}

function openApprovedIdsPage() {
  persistApprovedIdsNavContext();
  window.location.href = "approved-ids.html";
  setStatus("Opening approved ID previews...");
}

initPerFieldDefaults();
syncEntryLoginLogo();
updateAllCardContrastModes();
loadSuperAdminCredentials();
loadAdminCredentials();
loadEntryLoginSession();
loadInterfaceTheme();
applyAdminAccessState();
applyEntryGateState();
if (adminLoginBtn) adminLoginBtn.addEventListener("click", openAdminLoginModal);
if (adminLockBtn) adminLockBtn.addEventListener("click", handleAdminLock);
if (entryLogoutBtn) entryLogoutBtn.addEventListener("click", logoutEntrySession);
if (adminLoginSubmitBtn) adminLoginSubmitBtn.addEventListener("click", submitAdminLogin);
if (adminLoginCancelBtn) adminLoginCancelBtn.addEventListener("click", closeAdminLoginModal);
if (entryLoginSubmitBtn) entryLoginSubmitBtn.addEventListener("click", submitEntryLogin);
if (entryLoginUsernameInput) {
  entryLoginUsernameInput.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter") submitEntryLogin();
  });
}
if (entryLoginPasswordInput) {
  entryLoginPasswordInput.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter") submitEntryLogin();
  });
  entryLoginPasswordInput.addEventListener("input", () => {
    if (entryLoginErrorEl) entryLoginErrorEl.hidden = true;
  });
}
if (entryLoginUsernameInput) {
  entryLoginUsernameInput.addEventListener("input", () => {
    if (entryLoginErrorEl) entryLoginErrorEl.hidden = true;
  });
}
if (entryLoginRoleInput) {
  entryLoginRoleInput.addEventListener("input", () => {
    if (entryLoginErrorEl) entryLoginErrorEl.hidden = true;
  });
}
if (saveSuperAdminCredentialsBtn) {
  saveSuperAdminCredentialsBtn.addEventListener("click", handleSuperAdminCredentialsSave);
}
if (saveAdminAccountCredentialsBtn) {
  saveAdminAccountCredentialsBtn.addEventListener("click", handleAdminAccountCredentialsSave);
}
if (themeToggleBtn) {
  themeToggleBtn.addEventListener("click", toggleInterfaceTheme);
}
if (adminPasswordInput) {
  adminPasswordInput.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter") submitAdminLogin();
  });
}

if (creatorCreditPhoto && creatorCreditPhotoFileInput) {
  const savedCreatorPhoto = localStorage.getItem(creatorCreditPhotoStorageKey);
  if (savedCreatorPhoto) {
    creatorCreditPhoto.src = savedCreatorPhoto;
  }
}

if (creatorCreditText) {
  const savedCreatorText = localStorage.getItem(creatorCreditTextStorageKey);
  if (savedCreatorText && savedCreatorText.trim()) {
    creatorCreditText.textContent = savedCreatorText;
  }
}

let pendingCreatorPhotoDataUrl = "";

function openCreatorTrademarkModal() {
  if (appSignedInRole !== "superadmin") {
    setStatus("TM Editor is available only in Super Admin interface.", true);
    return;
  }
  if (!creatorTrademarkModal) return;
  creatorTrademarkModal.hidden = false;
  pendingCreatorPhotoDataUrl = "";
  if (creatorTrademarkErrorEl) creatorTrademarkErrorEl.hidden = true;
  if (creatorTrademarkUsernameInput) creatorTrademarkUsernameInput.value = "";
  if (creatorTrademarkPasswordInput) creatorTrademarkPasswordInput.value = "";
  if (creatorCreditTextInput && creatorCreditText) {
    creatorCreditTextInput.value = creatorCreditText.textContent || "";
  }
  if (creatorCreditPhotoFileInput) creatorCreditPhotoFileInput.value = "";
  if (creatorTrademarkUsernameInput) creatorTrademarkUsernameInput.focus();
}

function closeCreatorTrademarkModal() {
  if (!creatorTrademarkModal) return;
  creatorTrademarkModal.hidden = true;
  pendingCreatorPhotoDataUrl = "";
}

function saveCreatorTrademarkChanges() {
  const username = creatorTrademarkUsernameInput ? creatorTrademarkUsernameInput.value.trim() : "";
  const password = creatorTrademarkPasswordInput ? creatorTrademarkPasswordInput.value : "";
  if (username !== superAdminUsername || password !== superAdminPassword) {
    if (creatorTrademarkErrorEl) creatorTrademarkErrorEl.hidden = false;
    setStatus("Invalid super admin username or password.", true);
    return;
  }

  if (creatorTrademarkErrorEl) creatorTrademarkErrorEl.hidden = true;
  if (creatorCreditText && creatorCreditTextInput) {
    const text = (creatorCreditTextInput.value || "").trim();
    if (text) {
      creatorCreditText.textContent = text;
      localStorage.setItem(creatorCreditTextStorageKey, text);
    }
  }
  if (pendingCreatorPhotoDataUrl && creatorCreditPhoto) {
    creatorCreditPhoto.src = pendingCreatorPhotoDataUrl;
    localStorage.setItem(creatorCreditPhotoStorageKey, pendingCreatorPhotoDataUrl);
  }

  closeCreatorTrademarkModal();
  setStatus("Footer credit updated.");
}

if (creatorCreditPhotoFileInput) {
  creatorCreditPhotoFileInput.addEventListener("change", () => {
    const file = creatorCreditPhotoFileInput.files && creatorCreditPhotoFileInput.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      pendingCreatorPhotoDataUrl = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

if (creatorTrademarkBtn) creatorTrademarkBtn.addEventListener("click", openCreatorTrademarkModal);
if (creatorTrademarkSaveBtn) creatorTrademarkSaveBtn.addEventListener("click", saveCreatorTrademarkChanges);
if (creatorTrademarkCancelBtn) creatorTrademarkCancelBtn.addEventListener("click", closeCreatorTrademarkModal);
if (creatorTrademarkPasswordInput) {
  creatorTrademarkPasswordInput.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter") saveCreatorTrademarkChanges();
  });
}
if (creatorTrademarkUsernameInput) {
  creatorTrademarkUsernameInput.addEventListener("keydown", (evt) => {
    if (evt.key === "Enter") saveCreatorTrademarkChanges();
  });
}

if (frontCard) {
  frontCard.addEventListener("click", () => {
    if (!appSignedIn) return;
    openCardZoomModal("frontCard", "Front ID Preview");
  });
}
if (backCard) {
  backCard.addEventListener("click", () => {
    if (!appSignedIn) return;
    openCardZoomModal("backCard", "Back ID Preview");
  });
}
if (cardZoomCloseBtn) {
  cardZoomCloseBtn.addEventListener("click", closeCardZoomModal);
}
if (cardZoomModal) {
  cardZoomModal.addEventListener("click", (evt) => {
    if (evt.target === cardZoomModal) closeCardZoomModal();
  });
}
document.addEventListener("keydown", (evt) => {
  if (evt.key === "Escape" && cardZoomModal && !cardZoomModal.hidden) {
    closeCardZoomModal();
  }
});

["mousemove", "mousedown", "keydown", "touchstart", "scroll", "input", "change"].forEach((evtName) => {
  document.addEventListener(evtName, touchAdminActivity, { passive: true });
});

downloadFrontBtn.addEventListener("click", () => downloadCard("frontCard", "id-front.png"));
downloadBackBtn.addEventListener("click", () => downloadCard("backCard", "id-back.png"));
printBothBtn.addEventListener("click", printBothCards);
if (approveIdBtn) approveIdBtn.addEventListener("click", approveCurrentId);
if (openApprovedIdsBtn) openApprovedIdsBtn.addEventListener("click", openApprovedIdsPage);
