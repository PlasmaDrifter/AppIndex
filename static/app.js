/**
 * AppIndex - Frontend Application Logic
 */

let allApps = [];
let appStats = {};
let currentSourceFilter = "all";
let currentCategoryFilter = "all";
let currentSort = "name_asc";
let currentSearchTerm = "";
let currentViewMode = "table"; // "cards" or "table"
let appUpdateData = null;
let currentRenderedApps = [];

// DOM Elements
const loadingSpinner = document.getElementById("loading-spinner");
const emptyState = document.getElementById("empty-state");
const appsGrid = document.getElementById("apps-grid");
const appsTableContainer = document.getElementById("apps-table-container");
const appsTableBody = document.getElementById("apps-table-body");
const searchInput = document.getElementById("search-input");
const clearSearchBtn = document.getElementById("clear-search");
const categoryFilter = document.getElementById("category-filter");
const sortBy = document.getElementById("sort-by");
const viewCardsBtn = document.getElementById("view-cards-btn");
const viewTableBtn = document.getElementById("view-table-btn");
const toggleHidden = document.getElementById("toggle-hidden");
const btnPinHidden = document.getElementById("btn-pin-hidden");
const btnRefresh = document.getElementById("btn-refresh");
const lastScanIndicator = document.getElementById("last-scan-indicator");
const btnExport = document.getElementById("btn-export");
const toast = document.getElementById("toast");

// Modal Elements
const detailModal = document.getElementById("detail-modal");
const modalCloseBtn = document.getElementById("modal-close-btn");
const modalAppIcon = document.getElementById("modal-app-icon");
const modalAppName = document.getElementById("modal-app-name");
const modalAppGeneric = document.getElementById("modal-app-generic");
const modalSourceLabel = document.getElementById("modal-source-label");
const modalOriginRow = document.getElementById("modal-origin-row");
const modalPackageOrigin = document.getElementById("modal-package-origin");
const modalPackageName = document.getElementById("modal-package-name");
const modalVersionArch = document.getElementById("modal-version-arch");
const modalTransitionRow = document.getElementById("modal-transition-row");
const modalVersionTransition = document.getElementById("modal-version-transition");
const modalLastUpdated = document.getElementById("modal-last-updated");
const modalLastUsed = document.getElementById("modal-last-used");
const modalLaunchCount = document.getElementById("modal-launch-count");
const modalSize = document.getElementById("modal-size");
const modalMenuStatus = document.getElementById("modal-menu-status");
const modalCategory = document.getElementById("modal-category");
const modalExec = document.getElementById("modal-exec");
const modalDesktopPath = document.getElementById("modal-desktop-path");
const modalUninstallCmd = document.getElementById("modal-uninstall-cmd");
const modalUninstallNote = document.getElementById("modal-uninstall-note");
const modalCopyCmdBtn = document.getElementById("modal-copy-cmd-btn");
const btnToggleRaw = document.getElementById("btn-toggle-raw");
const rawDesktopContent = document.getElementById("raw-desktop-content");

// Settings & Theme Presets
const STORAGE_KEY = "appindex_settings_v1";
const LEGACY_STORAGE_KEY = "app_menu_inspector_settings_v1";

const PRESET_THEMES = {
  "catppuccin": {
    name: "Catppuccin Macchiato",
    colors: {
      "--bg-primary": "#181926",
      "--bg-secondary": "#1e2030",
      "--bg-card": "#24273a",
      "--bg-card-hover": "#2b2f46",
      "--border-color": "#363a4f",
      "--text-primary": "#cad3f5",
      "--text-secondary": "#a5adcb",
      "--text-muted": "#8087a2",
      "--accent-blue": "#8aadf4",
      "--accent-cyan": "#7dc4e4",
      "--accent-purple": "#c6a0f6",
      "--accent-orange": "#f5a97f",
      "--accent-yellow": "#eed49f",
      "--accent-green": "#a6da95",
      "--accent-red": "#ed8796",
      "--badge-rpm-text": "#8aadf4",
      "--badge-flatpak-text": "#ee99a0",
      "--badge-local-text": "#eed49f",
      "--badge-appimage-text": "#f5a97f",
      "--badge-steam-text": "#c6a0f6",
      "--badge-unmanaged-text": "#b8c0e0"
    },
    swatches: ["#181926", "#24273a", "#8aadf4", "#c6a0f6"]
  },
  "tokyo-night": {
    name: "Tokyo Night",
    colors: {
      "--bg-primary": "#1a1b26",
      "--bg-secondary": "#16161e",
      "--bg-card": "#24283b",
      "--bg-card-hover": "#2f354f",
      "--border-color": "#292e42",
      "--text-primary": "#c0caf5",
      "--text-secondary": "#9aa5ce",
      "--text-muted": "#565f89",
      "--accent-blue": "#7aa2f7",
      "--accent-cyan": "#7dcfff",
      "--accent-purple": "#bb9af7",
      "--accent-orange": "#ff9e64",
      "--accent-yellow": "#e0af68",
      "--accent-green": "#9ece6a",
      "--accent-red": "#f7768e",
      "--badge-rpm-text": "#7aa2f7",
      "--badge-flatpak-text": "#f7768e",
      "--badge-local-text": "#e0af68",
      "--badge-appimage-text": "#ff9e64",
      "--badge-steam-text": "#bb9af7",
      "--badge-unmanaged-text": "#9aa5ce"
    },
    swatches: ["#1a1b26", "#24283b", "#7aa2f7", "#bb9af7"]
  },
  "nord": {
    name: "Nord",
    colors: {
      "--bg-primary": "#2e3440",
      "--bg-secondary": "#242933",
      "--bg-card": "#3b4252",
      "--bg-card-hover": "#434c5e",
      "--border-color": "#4c566a",
      "--text-primary": "#eceff4",
      "--text-secondary": "#e5e9f0",
      "--text-muted": "#81a1c1",
      "--accent-blue": "#88c0d0",
      "--accent-cyan": "#88c0d0",
      "--accent-purple": "#b48ead",
      "--accent-orange": "#d08770",
      "--accent-yellow": "#ebcb8b",
      "--accent-green": "#a3be8c",
      "--accent-red": "#bf616a",
      "--badge-rpm-text": "#88c0d0",
      "--badge-flatpak-text": "#bf616a",
      "--badge-local-text": "#ebcb8b",
      "--badge-appimage-text": "#d08770",
      "--badge-steam-text": "#b48ead",
      "--badge-unmanaged-text": "#d8dee9"
    },
    swatches: ["#2e3440", "#3b4252", "#88c0d0", "#b48ead"]
  },
  "gruvbox": {
    name: "Gruvbox Dark",
    colors: {
      "--bg-primary": "#1d2021",
      "--bg-secondary": "#282828",
      "--bg-card": "#32302f",
      "--bg-card-hover": "#3c3836",
      "--border-color": "#504945",
      "--text-primary": "#ebdbb2",
      "--text-secondary": "#d5c4a1",
      "--text-muted": "#928374",
      "--accent-blue": "#83a598",
      "--accent-cyan": "#8ec07c",
      "--accent-purple": "#d3869b",
      "--accent-orange": "#fe8019",
      "--accent-yellow": "#fabd2f",
      "--accent-green": "#b8bb26",
      "--accent-red": "#fb4934",
      "--badge-rpm-text": "#83a598",
      "--badge-flatpak-text": "#fb4934",
      "--badge-local-text": "#fabd2f",
      "--badge-appimage-text": "#fe8019",
      "--badge-steam-text": "#d3869b",
      "--badge-unmanaged-text": "#d5c4a1"
    },
    swatches: ["#1d2021", "#32302f", "#83a598", "#fe8019"]
  },
  "dracula": {
    name: "Dracula",
    colors: {
      "--bg-primary": "#21222c",
      "--bg-secondary": "#282a36",
      "--bg-card": "#343746",
      "--bg-card-hover": "#44475a",
      "--border-color": "#6272a4",
      "--text-primary": "#f8f8f2",
      "--text-secondary": "#e2e2dc",
      "--text-muted": "#9ea8c7",
      "--accent-blue": "#8be9fd",
      "--accent-cyan": "#8be9fd",
      "--accent-purple": "#bd93f9",
      "--accent-orange": "#ffb86c",
      "--accent-yellow": "#f1fa8c",
      "--accent-green": "#50fa7b",
      "--accent-red": "#ff5555",
      "--badge-rpm-text": "#8be9fd",
      "--badge-flatpak-text": "#ff5555",
      "--badge-local-text": "#f1fa8c",
      "--badge-appimage-text": "#ffb86c",
      "--badge-steam-text": "#bd93f9",
      "--badge-unmanaged-text": "#e2e2dc"
    },
    swatches: ["#21222c", "#343746", "#8be9fd", "#bd93f9"]
  },
  "cyberpunk": {
    name: "Cyberpunk",
    colors: {
      "--bg-primary": "#0d0e15",
      "--bg-secondary": "#141622",
      "--bg-card": "#1a1d2e",
      "--bg-card-hover": "#262b45",
      "--border-color": "#2f3659",
      "--text-primary": "#e6e6f0",
      "--text-secondary": "#a0a5c0",
      "--text-muted": "#6a7090",
      "--accent-blue": "#00f0ff",
      "--accent-cyan": "#00f0ff",
      "--accent-purple": "#ff007f",
      "--accent-orange": "#ffb800",
      "--accent-yellow": "#ffe600",
      "--accent-green": "#05ffa1",
      "--accent-red": "#ff2a5f",
      "--badge-rpm-text": "#00f0ff",
      "--badge-flatpak-text": "#ff2a5f",
      "--badge-local-text": "#ffe600",
      "--badge-appimage-text": "#ffb800",
      "--badge-steam-text": "#ff007f",
      "--badge-unmanaged-text": "#a0a5c0"
    },
    swatches: ["#0d0e15", "#1a1d2e", "#00f0ff", "#ff007f"]
  },
  "clean-light": {
    name: "Clean Light",
    colors: {
      "--bg-primary": "#f8fafc",
      "--bg-secondary": "#f1f5f9",
      "--bg-card": "#ffffff",
      "--bg-card-hover": "#f1f5f9",
      "--bg-modal": "#ffffff",
      "--bg-code": "#e2e8f0",
      "--btn-primary-text": "#ffffff",
      "--border-color": "#cbd5e1",
      "--text-primary": "#0f172a",
      "--text-secondary": "#334155",
      "--text-muted": "#64748b",
      "--accent-blue": "#2563eb",
      "--accent-purple": "#7c3aed",
      "--accent-orange": "#ea580c",
      "--accent-yellow": "#d97706",
      "--accent-green": "#16a34a",
      "--accent-red": "#dc2626",
      "--accent-cyan": "#0284c7",
      "--badge-rpm-text": "#1d4ed8",
      "--badge-flatpak-text": "#be123c",
      "--badge-local-text": "#a16207",
      "--badge-appimage-text": "#c2410c",
      "--badge-steam-text": "#6d28d9",
      "--badge-unmanaged-text": "#334155"
    },
    swatches: ["#f8fafc", "#ffffff", "#2563eb", "#7c3aed"]
  }
};

const COLOR_PICKER_MAP = [
  // Core Surfaces & Borders
  { inputId: "color-bg-primary", hexId: "hex-bg-primary", varName: "--bg-primary" },
  { inputId: "color-bg-secondary", hexId: "hex-bg-secondary", varName: "--bg-secondary" },
  { inputId: "color-bg-card", hexId: "hex-bg-card", varName: "--bg-card" },
  { inputId: "color-border", hexId: "hex-border", varName: "--border-color" },

  // Interface Accents
  { inputId: "color-accent-blue", hexId: "hex-accent-blue", varName: "--accent-blue" },
  { inputId: "color-accent-purple", hexId: "hex-accent-purple", varName: "--accent-purple" },
  { inputId: "color-accent-green", hexId: "hex-accent-green", varName: "--accent-green" },
  { inputId: "color-accent-yellow", hexId: "hex-accent-yellow", varName: "--accent-yellow" },
  { inputId: "color-accent-orange", hexId: "hex-accent-orange", varName: "--accent-orange" },

  // Typography
  { inputId: "color-text-primary", hexId: "hex-text-primary", varName: "--text-primary" },
  { inputId: "color-text-secondary", hexId: "hex-text-secondary", varName: "--text-secondary" },
  { inputId: "color-text-muted", hexId: "hex-text-muted", varName: "--text-muted" },

  // Package Source Badges
  { inputId: "color-badge-rpm", hexId: "hex-badge-rpm", varName: "--badge-rpm-text" },
  { inputId: "color-badge-flatpak", hexId: "hex-badge-flatpak", varName: "--badge-flatpak-text" },
  { inputId: "color-badge-local", hexId: "hex-badge-local", varName: "--badge-local-text" },
  { inputId: "color-badge-appimage", hexId: "hex-badge-appimage", varName: "--badge-appimage-text" },
  { inputId: "color-badge-steam", hexId: "hex-badge-steam", varName: "--badge-steam-text" },
  { inputId: "color-badge-unmanaged", hexId: "hex-badge-unmanaged", varName: "--badge-unmanaged-text" },
];

let userSettings = {
  themeId: "catppuccin",
  density: "standard",
  fontScale: 100,
  customColors: null,
  savedCustomThemes: {},
  showServicesLink: false,
  openServicesInSameTab: false,
  servicesDashboardUrl: "http://localhost:5100",
  showGitHubBtn: true,
  checkForUpdates: true,
  recentHours: 48,
  defaultShowHidden: false
};

// Settings Modal Elements
const settingsModal = document.getElementById("settings-modal");
const btnSettings = document.getElementById("btn-settings");
const settingsCloseBtn = document.getElementById("settings-close-btn");
const settingsDoneBtn = document.getElementById("settings-done-btn");
const densitySelector = document.getElementById("density-selector");
const fontScaleSlider = document.getElementById("font-scale-slider");
const fontScaleValue = document.getElementById("font-scale-value");
const themePresetsGrid = document.getElementById("theme-presets-grid");
const btnResetTheme = document.getElementById("btn-reset-theme");
const customThemeName = document.getElementById("custom-theme-name");
const btnSaveCustomTheme = document.getElementById("btn-save-custom-theme");
const savedCustomThemesSection = document.getElementById("saved-custom-themes-section");
const savedThemesList = document.getElementById("saved-themes-list");

// Immediate startup theme application (prevent flash)
loadSavedSettings();
applyAllActiveSettings();

let activeModalApp = null;

const SORT_TEXT_COLLATOR = new Intl.Collator(undefined, { sensitivity: "base" });
const SORT_VERSION_COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const FALLBACK_ICON_DATA_URI = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='48' height='48' fill='none' stroke='%238892b0' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Crect x='3' y='3' width='18' height='18' rx='3' ry='3'/%3E%3Cline x1='9' y1='9' x2='15' y2='15'/%3E%3Cline x1='15' y1='9' x2='9' y2='15'/%3E%3C/svg%3E";
let searchDebounceTimer = null;

function getAppIconUrl(app) {
  return app && app.icon ? `/api/icon?name=${encodeURIComponent(app.icon)}` : FALLBACK_ICON_DATA_URI;
}

function getEffectiveRecentHours() {
  return (appStats && appStats.recent_hours) || userSettings.recentHours || 48;
}

function getSourceBucketKey(src) {
  const s = String(src || "").trim().toLowerCase();
  if (s === "native" || s === "repo" || s === "repo_system" || s.startsWith("repo_")) return "native";
  if (s === "local" || s === "local_tool") return "local";
  if (s === "unmanaged" || s === "web_app" || s === "web" || s === "pwa") return "unmanaged";
  return s;
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", () => {
  try {
    localStorage.removeItem("appindex_column_widths_v1");
  } catch (e) {}
  try {
    initSettingsUI();
  } catch (err) {
    console.error("Error initializing settings UI:", err);
  }
  try {
    initSlidingPill();
  } catch (err) {
    console.error("Error initializing sliding pill:", err);
  }
  try {
    setupEventListeners();
  } catch (err) {
    console.error("Error setting up event listeners:", err);
  }
  try {
    loadApplications();
  } catch (err) {
    console.error("Error loading applications:", err);
  }
  try {
    initAutoExportUI();
  } catch (err) {
    console.error("Error initializing auto-export UI:", err);
  }
  try {
    if (userSettings.checkForUpdates) {
      checkAppUpdatesAsync();
    } else {
      syncCurrentVersionBadge();
    }
  } catch (err) {
    console.error("Error checking for updates:", err);
  }
});

// --- Smooth Sliding Active Pill Indicator for Categories ---
let pillInitialized = false;

function updateSlidingPill(activeTab = null, animate = true) {
  const tabsScroll = document.getElementById("filter-tabs-scroll");
  const tabSlidingPill = document.getElementById("tabSlidingPill");
  if (!tabsScroll || !tabSlidingPill) return;

  const targetTab = activeTab || tabsScroll.querySelector(".tab-btn.active");
  if (!targetTab || window.getComputedStyle(targetTab).display === "none") {
    tabSlidingPill.style.opacity = "0";
    return;
  }

  const scrollRect = tabsScroll.getBoundingClientRect();
  const tabRect = targetTab.getBoundingClientRect();
  const x = tabRect.left - scrollRect.left + tabsScroll.scrollLeft;
  const y = tabRect.top - scrollRect.top + tabsScroll.scrollTop;
  const w = tabRect.width;
  const h = tabRect.height;

  if (w <= 0 || h <= 0) return;

  if (!animate || !pillInitialized) {
    tabSlidingPill.style.transition = "none";
    tabSlidingPill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    tabSlidingPill.style.width = `${w}px`;
    tabSlidingPill.style.height = `${h}px`;
    tabSlidingPill.style.opacity = "1";
    void tabSlidingPill.offsetWidth; // Force reflow
    tabSlidingPill.style.transition = "";
  } else {
    tabSlidingPill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    tabSlidingPill.style.width = `${w}px`;
    tabSlidingPill.style.height = `${h}px`;
    tabSlidingPill.style.opacity = "1";
  }

  if (!pillInitialized) {
    tabsScroll.classList.add("has-pill");
    pillInitialized = true;
  }
}

function initSlidingPill() {
  const tabsScroll = document.getElementById("filter-tabs-scroll");
  if (!tabsScroll) return;

  requestAnimationFrame(() => {
    updateSlidingPill(null, false);
  });

  if (window.ResizeObserver) {
    const ro = new ResizeObserver(() => updateSlidingPill(null, false));
    ro.observe(tabsScroll);
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateSlidingPill(null, false));
  }

  window.addEventListener("resize", () => updateSlidingPill(null, false));
  window.addEventListener("load", () => updateSlidingPill(null, false));
}

function resetScrollPosition() {
  if (appsTableContainer) appsTableContainer.scrollTop = 0;
  if (appsGrid) appsGrid.scrollTop = 0;
}

function setupEventListeners() {
  // Search input (debounced for snappy typing across large catalogs)
  searchInput.addEventListener("input", (e) => {
    currentSearchTerm = e.target.value.trim().toLowerCase();
    clearSearchBtn.style.display = currentSearchTerm ? "flex" : "none";
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
      resetScrollPosition();
      renderApplications();
    }, 75);
  });

  clearSearchBtn.addEventListener("click", () => {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer);
    searchInput.value = "";
    currentSearchTerm = "";
    clearSearchBtn.style.display = "none";
    searchInput.focus();
    resetScrollPosition();
    renderApplications();
  });

  // Category filter
  categoryFilter.addEventListener("change", (e) => {
    currentCategoryFilter = e.target.value;
    resetScrollPosition();
    renderApplications();
  });

  // Sort dropdown
  sortBy.addEventListener("change", (e) => {
    currentSort = e.target.value;
    resetScrollPosition();
    renderApplications();
    updateSortHeaderUI();
  });

  // Toggle Hidden Apps
  if (toggleHidden) {
    toggleHidden.addEventListener("change", () => {
      resetScrollPosition();
      renderApplications();
    });
  }

  // Pin Hidden Apps Default on Startup
  if (btnPinHidden) {
    btnPinHidden.addEventListener("click", () => {
      userSettings.defaultShowHidden = !userSettings.defaultShowHidden;
      saveSettingsToStorage();
      updatePinHiddenUI();

      if (userSettings.defaultShowHidden) {
        if (toggleHidden && !toggleHidden.checked) {
          toggleHidden.checked = true;
          resetScrollPosition();
          renderApplications();
        }
        showToast("Saved: Hidden apps will show by default on startup");
      } else {
        showToast("Reset: Hidden apps will be hidden on startup");
      }
    });
  }

  // View toggle
  viewCardsBtn.addEventListener("click", () => {
    currentViewMode = "cards";
    viewCardsBtn.classList.add("active");
    viewTableBtn.classList.remove("active");
    appsGrid.style.display = "grid";
    appsTableContainer.style.display = "none";
    resetScrollPosition();
    renderApplications();
  });

  viewTableBtn.addEventListener("click", () => {
    currentViewMode = "table";
    viewTableBtn.classList.add("active");
    viewCardsBtn.classList.remove("active");
    appsGrid.style.display = "none";
    appsTableContainer.style.display = "block";
    resetScrollPosition();
    renderApplications();
    updateSortHeaderUI();
  });

  // Filter tabs
  document.querySelectorAll(".tab-btn[data-source]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn[data-source]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      updateSlidingPill(btn, true);
      currentSourceFilter = btn.dataset.source;
      resetScrollPosition();
      requestAnimationFrame(() => {
        renderApplications();
      });
    });
  });

  // Table column header sorting
  const appsTableThead = document.querySelector(".apps-table thead");
  if (appsTableThead) {
    appsTableThead.addEventListener("click", handleColumnHeaderClick);
  }

  // Delegated table actions (inspect, copy)
  appsTableBody.addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const idx = parseInt(tr.dataset.index, 10);
    const app = currentRenderedApps[idx];
    if (!app) return;

    const copyBtn = e.target.closest(".btn-table-copy");
    if (copyBtn) {
      e.stopPropagation();
      copyToClipboard(app.uninstall_command, "Uninstall command copied", copyBtn);
      return;
    }

    const inspectBtn = e.target.closest(".btn-table-inspect");
    if (inspectBtn) {
      openModal(app);
      return;
    }
  });

  // Delegated card actions (inspect, copy pkg, copy cmd)
  appsGrid.addEventListener("click", (e) => {
    const card = e.target.closest(".app-card");
    if (!card) return;
    const idx = parseInt(card.dataset.index, 10);
    const app = currentRenderedApps[idx];
    if (!app) return;

    const copyPkgBtn = e.target.closest(".btn-copy-pkg");
    if (copyPkgBtn) {
      e.stopPropagation();
      copyToClipboard(app.package_name, "Package name copied: " + app.package_name, copyPkgBtn);
      return;
    }

    const copyCmdBtn = e.target.closest(".btn-copy-cmd");
    if (copyCmdBtn) {
      e.stopPropagation();
      copyToClipboard(app.uninstall_command, "Uninstall command copied", copyCmdBtn);
      return;
    }

    const inspectBtn = e.target.closest(".btn-inspect");
    if (inspectBtn) {
      openModal(app);
      return;
    }
  });

  // Refresh button
  btnRefresh.addEventListener("click", async () => {
    if (btnRefresh.disabled) return;
    const btnSpan = btnRefresh.querySelector("span");
    const originalText = btnSpan ? btnSpan.textContent : "Rescan";
    btnRefresh.disabled = true;
    btnRefresh.classList.add("loading");
    if (btnSpan) btnSpan.textContent = "Scanning...";

    if (appsTableContainer) appsTableContainer.classList.add("table-dimmed");
    if (appsGrid) appsGrid.classList.add("table-dimmed");

    showToast("Rescanning system packages...");
    const minDelay = new Promise((r) => setTimeout(r, 450));

    try {
      const hours = userSettings.recentHours || 48;
      const fetchPromise = fetch(`/api/refresh?recent_hours=${hours}`, { method: "POST" }).then((res) => {
        if (!res.ok) throw new Error("HTTP error " + res.status);
        return res.json();
      });
      const [data] = await Promise.all([fetchPromise, minDelay]);
      allApps = data.applications || [];
      appStats = data.stats || {};
      prepareAppsData(allApps);
      updateStatsUI();
      renderApplications();
      showToast("Rescan complete: " + allApps.length + " applications found");
    } catch (err) {
      console.error("Rescan failed:", err);
      showToast("Failed to rescan applications");
    } finally {
      if (appsTableContainer) appsTableContainer.classList.remove("table-dimmed");
      if (appsGrid) appsGrid.classList.remove("table-dimmed");
      btnRefresh.disabled = false;
      btnRefresh.classList.remove("loading");
      if (btnSpan) btnSpan.textContent = originalText;
    }
  });

  // Export controls
  const exportModalElem = document.getElementById("export-modal");
  const exportCloseElem = document.getElementById("export-close-btn");
  const exportCancelElem = document.getElementById("export-cancel-btn");
  const btnDoExport = document.getElementById("btn-do-export");

  if (btnExport) {
    btnExport.addEventListener("click", (e) => {
      e.stopPropagation();
      openExportModal();
    });
  }

  if (exportCloseElem) exportCloseElem.addEventListener("click", closeExportModal);
  if (exportCancelElem) exportCancelElem.addEventListener("click", closeExportModal);
  if (exportModalElem) {
    exportModalElem.addEventListener("click", (e) => {
      if (e.target === exportModalElem) closeExportModal();
    });
  }

  if (btnDoExport) {
    btnDoExport.addEventListener("click", executeCustomExport);
  }

  // Format cards toggle
  document.querySelectorAll('input[name="export-format"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      document.querySelectorAll(".export-format-card").forEach((card) => {
        const r = card.querySelector('input[type="radio"]');
        card.classList.toggle("active", r && r.checked);
      });
      updateExportSummary();
    });
  });

  // Source selection helper buttons
  const btnExportSourcesAll = document.getElementById("btn-export-sources-all");
  const btnExportSourcesNone = document.getElementById("btn-export-sources-none");
  if (btnExportSourcesAll) {
    btnExportSourcesAll.addEventListener("click", () => {
      document.querySelectorAll('input[name="export-source"]').forEach((cb) => (cb.checked = true));
      updateExportSummary();
    });
  }
  if (btnExportSourcesNone) {
    btnExportSourcesNone.addEventListener("click", () => {
      document.querySelectorAll('input[name="export-source"]').forEach((cb) => (cb.checked = false));
      updateExportSummary();
    });
  }

  // Global Export Preset Actions (Defaults, Save as Default, Reset)
  const btnExportGlobalDefaults = document.getElementById("btn-export-global-defaults");
  const btnExportGlobalSaveDefault = document.getElementById("btn-export-global-save-default");
  const btnExportGlobalReset = document.getElementById("btn-export-global-reset");

  if (btnExportGlobalDefaults) {
    btnExportGlobalDefaults.addEventListener("click", () => {
      const config = getSavedExportConfig();
      applyExportConfig(config);
      const isCustom = localStorage.getItem(EXPORT_CONFIG_STORAGE_KEY) !== null;
      showToast(isCustom ? "Applied your saved export defaults" : "Applied built-in export defaults");
    });
  }

  if (btnExportGlobalSaveDefault) {
    btnExportGlobalSaveDefault.addEventListener("click", () => {
      const config = getCurrentExportConfig();
      if (config.fields.length === 0) {
        showToast("Please select at least one field to save as default");
        return;
      }
      if (config.sources.length === 0) {
        showToast("Please select at least one package source to save as default");
        return;
      }
      try {
        localStorage.setItem(EXPORT_CONFIG_STORAGE_KEY, JSON.stringify(config));
        updateExportPresetStatus();
        showToast("Saved current export settings across all sections as your default");
      } catch (err) {
        showToast("Failed to save export defaults to local storage");
      }
    });
  }

  if (btnExportGlobalReset) {
    btnExportGlobalReset.addEventListener("click", () => {
      try {
        localStorage.removeItem(EXPORT_CONFIG_STORAGE_KEY);
        localStorage.removeItem("appindex_export_default_fields");
      } catch (err) {
        // ignore
      }
      applyExportConfig(FACTORY_EXPORT_CONFIG);
      updateExportPresetStatus();
      showToast("Reset all export settings to built-in defaults");
    });
  }

  // Fields selection helper buttons
  const btnExportFieldsAll = document.getElementById("btn-export-fields-all");
  const btnExportFieldsNone = document.getElementById("btn-export-fields-none");
  if (btnExportFieldsAll) {
    btnExportFieldsAll.addEventListener("click", () => {
      document.querySelectorAll('input[name="export-field"]').forEach((cb) => (cb.checked = true));
      updateExportSummary();
    });
  }
  if (btnExportFieldsNone) {
    btnExportFieldsNone.addEventListener("click", () => {
      document.querySelectorAll('input[name="export-field"]').forEach((cb) => (cb.checked = false));
      updateExportSummary();
    });
  }

  // Live change updates for filters and fields
  document.querySelectorAll('input[name="export-source"], input[name="export-visibility"], input[name="export-field"]').forEach((input) => {
    input.addEventListener("change", updateExportSummary);
  });

  // Reset filters button
  document.getElementById("btn-reset-filters").addEventListener("click", () => {
    searchInput.value = "";
    currentSearchTerm = "";
    clearSearchBtn.style.display = "none";
    categoryFilter.value = "all";
    currentCategoryFilter = "all";
    currentSort = "name_asc";
    if (sortBy) sortBy.value = "name_asc";
    updateSortHeaderUI();
    const allTab = document.querySelector('.tab-btn[data-source="all"]');
    if (allTab) allTab.click();
  });

  // Modal close
  modalCloseBtn.addEventListener("click", closeModal);
  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const colorPopover = document.getElementById("appindex-color-popover");
      if (colorPopover && !colorPopover.classList.contains("hidden")) return;
      if (detailModal && detailModal.style.display !== "none") closeModal();
      if (settingsModal && settingsModal.style.display !== "none") closeSettingsModal();
      if (exportModalElem && exportModalElem.style.display !== "none") closeExportModal();
    }
  });

  // Settings Modal controls
  const settingsBtnElem = document.getElementById("btn-settings");
  const settingsModalElem = document.getElementById("settings-modal");
  const settingsCloseElem = document.getElementById("settings-close-btn");
  const settingsDoneElem = document.getElementById("settings-done-btn");

  if (settingsBtnElem) {
    settingsBtnElem.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      openSettingsModal();
    });
  }
  if (settingsCloseElem) {
    settingsCloseElem.addEventListener("click", closeSettingsModal);
  }
  if (settingsDoneElem) {
    settingsDoneElem.addEventListener("click", closeSettingsModal);
  }
  if (settingsModalElem) {
    settingsModalElem.addEventListener("click", (e) => {
      if (e.target === settingsModalElem) closeSettingsModal();
    });
  }

  // Modal Copy Command
  modalCopyCmdBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (activeModalApp && activeModalApp.uninstall_command) {
      copyToClipboard(activeModalApp.uninstall_command, "Uninstall command copied", modalCopyCmdBtn);
    } else {
      showToast("No uninstall command available");
    }
  });

  // Modal toggle raw desktop content
  btnToggleRaw.addEventListener("click", async () => {
    if (rawDesktopContent.style.display === "none") {
      if (!rawDesktopContent.textContent && activeModalApp && activeModalApp.desktop_path) {
        try {
          const res = await fetch(`/api/desktop-content?path=${encodeURIComponent(activeModalApp.desktop_path)}`);
          if (res.ok) {
            const data = await res.json();
            rawDesktopContent.textContent = data.content;
          } else {
            rawDesktopContent.textContent = "Unable to read desktop file.";
          }
        } catch (err) {
          rawDesktopContent.textContent = "Error reading desktop file.";
        }
      }
      rawDesktopContent.style.display = "block";
      btnToggleRaw.textContent = "Hide File Contents";
    } else {
      rawDesktopContent.style.display = "none";
      btnToggleRaw.textContent = "View File Contents";
    }
  });

  // Modal small copy buttons
  document.querySelectorAll(".copy-small-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const targetId = btn.dataset.target;
      const targetElem = document.getElementById(targetId);
      if (targetElem) {
        const text = targetElem.textContent.trim();
        if (text && text !== "N/A" && !text.startsWith("Standalone executable")) {
          copyToClipboard(text, "Copied to clipboard", btn);
        } else {
          showToast("Nothing to copy");
        }
      }
    });
  });
}

function prepareAppsData(apps) {
  apps.forEach((app) => {
    app._searchIndex = [
      app.name,
      app.generic_name,
      app.comment,
      app.package_name,
      app.exec_command,
      app.desktop_filename
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  });
}

// Fetch applications data
async function loadApplications() {
  loadingSpinner.style.display = "flex";
  appsGrid.style.display = "none";
  appsTableContainer.style.display = "none";

  try {
    const hours = userSettings.recentHours || 48;
    const res = await fetch(`/api/apps?recent_hours=${hours}`);
    const data = await res.json();
    allApps = data.applications || [];
    appStats = data.stats || {};
    prepareAppsData(allApps);
    updateStatsUI();
    const urlParams = new URLSearchParams(window.location.search);
    const qParam = urlParams.get("q");
    if (qParam && !currentSearchTerm) {
      searchInput.value = qParam;
      currentSearchTerm = qParam.toLowerCase().trim();
      clearSearchBtn.style.display = "flex";
    }
    if (urlParams.has("hidden")) {
      const hVal = (urlParams.get("hidden") || "").toLowerCase().trim();
      if (toggleHidden) {
        toggleHidden.checked = hVal === "1" || hVal === "true" || hVal === "yes" || hVal === "on";
      }
    } else if (toggleHidden) {
      toggleHidden.checked = Boolean(userSettings.defaultShowHidden);
    }
    updatePinHiddenUI();
    renderApplications();
    updateSortHeaderUI();
  } catch (err) {
    showToast("Error loading application catalog");
  } finally {
    loadingSpinner.style.display = "none";
  }
}

function formatRelativeTime(epoch) {
  if (!epoch) return "";
  const now = Math.floor(Date.now() / 1000);
  const diff = now - epoch;
  if (diff < 0) return "just now";
  if (diff < 60) return `${diff}s ago`;
  const mins = Math.floor(diff / 60);
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;
  const years = Math.floor(days / 365);
  return `${years}y ago`;
}

function formatLocalDateTime(epoch) {
  if (!epoch) return "";
  const d = new Date(epoch * 1000);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function updateLastScanUI() {
  if (!lastScanIndicator) return;
  const ts = Number(appStats.last_scan_timestamp || 0);
  const dateStr = appStats.last_scan_date || (ts > 0 ? formatLocalDateTime(ts) : "");
  if (!dateStr) {
    lastScanIndicator.textContent = "";
    lastScanIndicator.title = "Last scan time";
    return;
  }
  lastScanIndicator.textContent = `Last scan: ${dateStr}`;
  const rel = ts > 0 ? formatRelativeTime(Math.floor(ts)) : "";
  const relSuffix = rel ? ` (${rel})` : "";
  lastScanIndicator.title = `Last scanned: ${dateStr}${relSuffix}\nAutomatic scans: 5m after reboot, daily at 18:00`;
}

// Update counters in tabs
function updateStatsUI() {
  updateLastScanUI();
  const countAll = document.getElementById("count-all");
  if (countAll) countAll.textContent = appStats.total ?? allApps.length;
  const countRecent = document.getElementById("count-recent");
  if (countRecent) countRecent.textContent = appStats.recently_updated ?? 0;
  const countMenu = document.getElementById("count-menu");
  if (countMenu) countMenu.textContent = appStats.in_menu ?? 0;
  const countLocal = document.getElementById("count-local");
  if (countLocal) countLocal.textContent = appStats.local_tool ?? 0;
  const repoPkgMgr = document.getElementById("repo-pkg-mgr");
  if (repoPkgMgr && appStats.distro && appStats.distro.pkg_manager_label) {
    repoPkgMgr.textContent = appStats.distro.pkg_manager_label;
  }
  const autoExportNativeLabel = document.getElementById("auto-export-native-label");
  if (autoExportNativeLabel && appStats.distro && appStats.distro.pkg_manager_label) {
    autoExportNativeLabel.textContent = `Native Repositories (${appStats.distro.pkg_manager_label})`;
  }
  const countRpm = document.getElementById("count-rpm");
  if (countRpm) countRpm.textContent = appStats.repo_system ?? appStats.repo_rpm ?? 0;
  const countFlatpak = document.getElementById("count-flatpak");
  if (countFlatpak) countFlatpak.textContent = appStats.flatpak ?? 0;
  const countAppimage = document.getElementById("count-appimage");
  if (countAppimage) countAppimage.textContent = appStats.appimage ?? 0;
  const countSteam = document.getElementById("count-steam");
  if (countSteam) countSteam.textContent = appStats.steam ?? 0;
  const countUnmanaged = document.getElementById("count-unmanaged");
  if (countUnmanaged) countUnmanaged.textContent = appStats.unmanaged ?? 0;
  const countHidden = document.getElementById("count-hidden");
  if (countHidden) countHidden.textContent = appStats.hidden ?? 0;
  requestAnimationFrame(() => updateSlidingPill(null, false));
}

// Filter and sort applications
function getFilteredApps() {
  const showHidden = toggleHidden ? toggleHidden.checked : false;

  return allApps.filter((app) => {
    const isHiddenHelper = typeof app.is_helper === "boolean" ? app.is_helper : !app.in_menu;

    // Source / Menu Filter
    if (currentSourceFilter === "recently_updated") {
      if (!app.is_recent_update) return false;
      if (!showHidden && isHiddenHelper) return false;
    } else if (currentSourceFilter === "hidden") {
      if (app.in_menu) return false;
    } else if (currentSourceFilter === "in_menu") {
      if (!app.in_menu) return false;
    } else if (currentSourceFilter === "repo_system" || currentSourceFilter === "repo_rpm") {
      if (!app.source_type.startsWith("repo_")) {
        return false;
      }
      if (!showHidden && isHiddenHelper) {
        return false;
      }
    } else {
      if (currentSourceFilter !== "all" && app.source_type !== currentSourceFilter) {
        return false;
      }
      if (!showHidden && isHiddenHelper) {
        return false;
      }
    }

    // Category Filter
    if (currentCategoryFilter === "__multiple__") {
      const menuCats = Array.isArray(app.menu_categories) && app.menu_categories.length > 0 ? app.menu_categories : [];
      if (menuCats.length < 2) return false;
    } else if (currentCategoryFilter !== "all") {
      if (app.primary_category !== currentCategoryFilter) return false;
    }

    // Text Search Filter
    if (currentSearchTerm) {
      if (!app._searchIndex || !app._searchIndex.includes(currentSearchTerm)) {
        return false;
      }
    }

    return true;
  }).sort((a, b) => {
    if (currentSort === "name_asc") {
      return SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "name_desc") {
      return SORT_TEXT_COLLATOR.compare(b.name, a.name);
    } else if (currentSort === "source" || currentSort === "source_asc") {
      return SORT_TEXT_COLLATOR.compare(a.source_label, b.source_label) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "source_desc") {
      return SORT_TEXT_COLLATOR.compare(b.source_label, a.source_label) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "pkg" || currentSort === "pkg_asc") {
      return SORT_TEXT_COLLATOR.compare(a.package_name || "", b.package_name || "") || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "pkg_desc") {
      return SORT_TEXT_COLLATOR.compare(b.package_name || "", a.package_name || "") || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "updated_desc") {
      return (b.install_time || 0) - (a.install_time || 0) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "updated_asc") {
      return (a.install_time || 0) - (b.install_time || 0) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "version_desc") {
      return SORT_VERSION_COLLATOR.compare(b.package_version || "", a.package_version || "") || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "version_asc") {
      return SORT_VERSION_COLLATOR.compare(a.package_version || "", b.package_version || "") || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "last_used_desc") {
      return (b.last_used_time || 0) - (a.last_used_time || 0) || (b.launch_count || 0) - (a.launch_count || 0) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "last_used_asc") {
      const aTime = a.last_used_time || Number.MAX_SAFE_INTEGER;
      const bTime = b.last_used_time || Number.MAX_SAFE_INTEGER;
      return aTime - bTime || (a.launch_count || 0) - (b.launch_count || 0) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "launches_desc") {
      return (b.launch_count || 0) - (a.launch_count || 0) || (b.last_used_time || 0) - (a.last_used_time || 0) || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "category_asc" || currentSort === "menu_asc") {
      return SORT_TEXT_COLLATOR.compare(a.primary_category || "Other", b.primary_category || "Other") || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    } else if (currentSort === "category_desc" || currentSort === "menu_desc") {
      return SORT_TEXT_COLLATOR.compare(b.primary_category || "Other", a.primary_category || "Other") || SORT_TEXT_COLLATOR.compare(a.name, b.name);
    }
    return 0;
  });
}

function updateSortHeaderUI() {
  const headers = document.querySelectorAll(".apps-table th.sortable");
  headers.forEach((th) => {
    th.classList.remove("sorted-asc", "sorted-desc");
    const key = th.dataset.sortKey;

    if (key === "name") {
      if (currentSort === "name_asc") th.classList.add("sorted-asc");
      else if (currentSort === "name_desc") th.classList.add("sorted-desc");
    } else if (key === "updated") {
      if (currentSort === "updated_desc") th.classList.add("sorted-desc");
      else if (currentSort === "updated_asc") th.classList.add("sorted-asc");
    } else if (key === "version") {
      if (currentSort === "version_desc") th.classList.add("sorted-desc");
      else if (currentSort === "version_asc") th.classList.add("sorted-asc");
    } else if (key === "source") {
      if (currentSort === "source" || currentSort === "source_asc") th.classList.add("sorted-asc");
      else if (currentSort === "source_desc") th.classList.add("sorted-desc");
    } else if (key === "pkg") {
      if (currentSort === "pkg" || currentSort === "pkg_asc") th.classList.add("sorted-asc");
      else if (currentSort === "pkg_desc") th.classList.add("sorted-desc");
    } else if (key === "usage") {
      if (currentSort === "last_used_desc" || currentSort === "launches_desc") th.classList.add("sorted-desc");
      else if (currentSort === "last_used_asc") th.classList.add("sorted-asc");
    } else if (key === "category" || key === "menu") {
      if (currentSort === "category_asc" || currentSort === "menu_asc") th.classList.add("sorted-asc");
      else if (currentSort === "category_desc" || currentSort === "menu_desc") th.classList.add("sorted-desc");
    }
  });

  if (sortBy) {
    const opt = sortBy.querySelector(`option[value="${currentSort}"]`);
    if (opt) {
      sortBy.value = currentSort;
    } else if (currentSort === "source_asc") {
      sortBy.value = "source";
    } else if (currentSort === "pkg_asc") {
      sortBy.value = "pkg";
    }
  }
}

function handleColumnHeaderClick(e) {
  const th = e.target.closest("th.sortable");
  if (!th) return;

  const key = th.dataset.sortKey;
  if (!key) return;

  let nextSort = "name_asc";

  if (key === "name") {
    // Cycle: name_asc -> name_desc -> name_asc (reset)
    if (currentSort === "name_asc") nextSort = "name_desc";
    else nextSort = "name_asc";
  } else if (key === "updated") {
    // Cycle: updated_desc -> updated_asc -> name_asc (reset)
    if (currentSort === "updated_desc") nextSort = "updated_asc";
    else if (currentSort === "updated_asc") nextSort = "name_asc";
    else nextSort = "updated_desc";
  } else if (key === "version") {
    // Cycle: version_desc -> version_asc -> name_asc (reset)
    if (currentSort === "version_desc") nextSort = "version_asc";
    else if (currentSort === "version_asc") nextSort = "name_asc";
    else nextSort = "version_desc";
  } else if (key === "source") {
    // Cycle: source_asc -> source_desc -> name_asc (reset)
    if (currentSort === "source" || currentSort === "source_asc") nextSort = "source_desc";
    else if (currentSort === "source_desc") nextSort = "name_asc";
    else nextSort = "source_asc";
  } else if (key === "pkg") {
    // Cycle: pkg_asc -> pkg_desc -> name_asc (reset)
    if (currentSort === "pkg" || currentSort === "pkg_asc") nextSort = "pkg_desc";
    else if (currentSort === "pkg_desc") nextSort = "name_asc";
    else nextSort = "pkg_asc";
  } else if (key === "usage") {
    // Cycle: last_used_desc -> last_used_asc -> name_asc (reset)
    if (currentSort === "last_used_desc" || currentSort === "launches_desc") nextSort = "last_used_asc";
    else if (currentSort === "last_used_asc") nextSort = "name_asc";
    else nextSort = "last_used_desc";
  } else if (key === "category" || key === "menu") {
    // Cycle: category_asc -> category_desc -> name_asc (reset)
    if (currentSort === "category_asc" || currentSort === "menu_asc") nextSort = "category_desc";
    else if (currentSort === "category_desc" || currentSort === "menu_desc") nextSort = "name_asc";
    else nextSort = "category_asc";
  }

  currentSort = nextSort;
  resetScrollPosition();
  renderApplications();
  updateSortHeaderUI();
}

// Render the application list
function renderApplications() {
  const filtered = getFilteredApps();
  currentRenderedApps = filtered;

  if (filtered.length === 0) {
    emptyState.style.display = "flex";
    appsGrid.style.display = "none";
    appsTableContainer.style.display = "none";
    return;
  }

  emptyState.style.display = "none";

  if (currentViewMode === "cards") {
    appsGrid.style.display = "grid";
    appsTableContainer.style.display = "none";
    renderCards(filtered);
  } else {
    appsGrid.style.display = "none";
    appsTableContainer.style.display = "block";
    renderTable(filtered);
  }
}

// Render cards
function renderCards(apps) {
  appsGrid.innerHTML = "";
  const fragment = document.createDocumentFragment();

  apps.forEach((app, idx) => {
    const card = document.createElement("div");
    card.className = [
      "app-card",
      app.is_recent_update ? "card-recently-updated" : "",
      app.is_helper ? "card-hidden" : (!app.in_menu ? "card-off-menu" : ""),
    ].filter(Boolean).join(" ");
    card.dataset.index = idx;

    const iconUrl = getAppIconUrl(app);
    const imgLoadAttr = idx < 25 ? 'fetchpriority="high"' : 'loading="lazy"';

    const badgeClass = `badge-source-${app.source_type}`;
    const menuBadgeClass = app.in_menu ? "badge-menu" : (app.is_helper ? "badge-hidden" : "badge-off-menu");
    const menuBadgeText = app.in_menu ? "In Menu" : (app.is_helper ? "Helper" : "Off Menu");

    const versionSizeStr = [app.package_version, app.installed_size].filter(Boolean).join(" • ");

    // Build unified, consistent subtitle across all cards
    const subtitle = app.generic_name
      ? (app.comment && app.comment !== app.generic_name ? `${app.generic_name} — ${app.comment}` : app.generic_name)
      : (app.comment || "");

    const recentHoursLabel = formatRecentHoursBadge(getEffectiveRecentHours());

    card.innerHTML = `
      <div>
        <div class="card-top">
          <img class="app-icon" src="${iconUrl}" alt="" width="38" height="38" decoding="async" ${imgLoadAttr} onerror="this.onerror=null;this.src=FALLBACK_ICON_DATA_URI">
          <div class="card-header-info">
            <div class="card-title-row">
              <h3 class="app-name" title="${escapeHtml(app.name)}">${escapeHtml(app.name)}</h3>
              ${app.package_version ? `<span class="badge badge-version${app.is_recent_update ? ' recent-version' : ''}" title="Version ${escapeHtml(app.package_version)}">v${escapeHtml(app.package_version)}</span>` : ""}
            </div>
            <div class="app-subtitle" title="${escapeHtml(subtitle || app.name)}">${escapeHtml(subtitle || "")}</div>
            <div class="card-badges">
              <span class="badge ${badgeClass}">${escapeHtml(app.source_label)}</span>
              <span class="badge ${menuBadgeClass}">${menuBadgeText}</span>
              ${(() => {
                if (!app.primary_category) return "";
                const primCat = app.primary_category;
                const isHiddenCat = primCat === "Hidden";
                const menuCats = Array.isArray(app.menu_categories) && app.menu_categories.length > 0 ? app.menu_categories : [primCat];
                const extraCount = menuCats.length - 1;
                const rawTags = Array.isArray(app.categories) && app.categories.length > 0 ? app.categories.join(", ") : "";
                const tooltip = isHiddenCat
                  ? `Category: Hidden (Helper Entry)${rawTags ? ` • Desktop Tags: ${rawTags}` : ""}`
                  : `${app.in_menu ? "Menu Category" : "Category (Off Menu)"}: ${primCat}${extraCount > 0 ? ` (In Menu: ${menuCats.join(", ")})` : ""}`;
                const catBadgeClass = isHiddenCat ? "badge badge-category-hidden" : "badge badge-unmanaged";
                return `
                  <div class="category-badge-group" title="${escapeHtml(tooltip)}">
                    <span class="${catBadgeClass}">${escapeHtml(primCat)}</span>
                    ${extraCount > 0 ? `<span class="category-badge-count" title="${escapeHtml("In Menu: " + menuCats.join(", "))}">+${extraCount}</span>` : ""}
                  </div>
                `;
              })()}
              ${app.is_recent_update ? `<span class="badge badge-recent-update" title="Updated within last ${escapeHtml(recentHoursLabel)}">Updated</span>` : ""}
            </div>
          </div>
        </div>
      </div>

      <div>
        <div class="card-package-row">
          <div class="pkg-label-group">
            <span class="pkg-tag">Pkg:</span>
            <span class="pkg-name-code" title="${escapeHtml(app.package_name || "")}">
              ${escapeHtml(app.package_name || "N/A")}
            </span>
          </div>
          ${app.package_name ? `
            <button class="copy-icon-btn btn-copy-pkg" title="Copy package name">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </button>
          ` : ""}
        </div>

        ${app.uninstall_command ? `
          <div class="card-uninstall-block" style="margin-top: 6px;">
            <code class="uninstall-code" title="${escapeHtml(app.uninstall_command)}">${escapeHtml(app.uninstall_command)}</code>
            <button class="copy-cmd-btn btn-copy-cmd">Copy</button>
          </div>
        ` : ""}

        <div class="card-footer">
          <div class="card-footer-left">
            <span class="meta-size-ver">${escapeHtml(versionSizeStr)}</span>
            ${app.install_date ? `
              <div class="card-update-meta">
                <span class="card-update-time" title="Installed / Updated: ${escapeHtml(app.install_date)}">Updated: ${escapeHtml(app.install_date)}${app.install_time ? ` (${formatRelativeTime(app.install_time)})` : ""}</span>
                ${app.version_transition ? `<span class="card-transition-text" title="${escapeHtml(app.version_transition)}">${escapeHtml(app.version_transition)}</span>` : ""}
              </div>
            ` : ""}
            ${app.launch_count > 0 || app.last_used_date ? `
              <div class="card-usage-meta" style="font-size: 11px; color: var(--text-muted); margin-top: 3px; display: flex; align-items: center; gap: 6px;">
                <span>Last opened: ${app.last_used_date ? escapeHtml(app.last_used_date.split(" ")[0]) : "Recorded"}</span>
                ${app.launch_count > 0 ? `<span class="badge badge-usage" style="font-size: 9.5px; padding: 0 5px;">${app.launch_count}x</span>` : ""}
              </div>
            ` : ""}
          </div>
          <button class="btn btn-outline btn-sm btn-inspect">Inspect</button>
        </div>
      </div>
    `;

    fragment.appendChild(card);
  });

  appsGrid.appendChild(fragment);
}

// Render table view
function renderTable(apps) {
  appsTableBody.innerHTML = "";
  const fragment = document.createDocumentFragment();

  apps.forEach((app, idx) => {
    const tr = document.createElement("tr");
    const rowClasses = [
      app.is_recent_update ? "table-row-recent" : "",
      app.is_helper ? "table-row-hidden" : (!app.in_menu ? "table-row-off-menu" : ""),
    ].filter(Boolean);
    if (rowClasses.length > 0) {
      tr.className = rowClasses.join(" ");
    }
    tr.dataset.index = idx;

    const iconUrl = getAppIconUrl(app);
    const imgLoadAttr = idx < 25 ? 'fetchpriority="high"' : 'loading="lazy"';

    const badgeClass = `badge-source-${app.source_type}`;

    let updatedCellHtml = `<span style="color: var(--text-muted);">-</span>`;
    if (app.install_date) {
      const relTime = app.install_time ? formatRelativeTime(app.install_time) : "";
      const updateTitle = [
        `Installed / Updated: ${app.install_date}`,
        app.version_transition ? `Transition: ${app.version_transition}` : "",
        app.update_action ? `Action: ${app.update_action}` : ""
      ].filter(Boolean).join(" • ");

      const datePart = app.install_date.split(" ")[0];

      updatedCellHtml = `
        <div class="table-updated-cell" title="${escapeHtml(updateTitle)}">
          <div class="table-update-date">${escapeHtml(datePart)}</div>
          <div class="table-update-rel${app.is_recent_update ? ' recent' : ''}">${escapeHtml(relTime || "")}</div>
        </div>
      `;
    }

    const versionHtml = app.package_version
      ? `<code class="table-version-code${app.is_recent_update ? ' recent-version' : ''}" title="${escapeHtml(app.package_version)}">${escapeHtml(app.package_version)}</code>`
      : `<span style="color: var(--text-muted);">-</span>`;

    let usageCellHtml = `<span style="color: var(--text-muted);">-</span>`;
    if (app.last_used_date || app.launch_count > 0) {
      const lastUsedDatePart = app.last_used_date ? app.last_used_date.split(" ")[0] : "Recorded";
      const relUsage = app.last_used_time ? formatRelativeTime(app.last_used_time) : "";
      const launchBadge = app.launch_count > 0
        ? `<span class="badge badge-usage" title="${app.launch_count} total launches">${app.launch_count}x</span>`
        : "";
      const usageTitle = [
        app.last_used_date ? `Last opened: ${app.last_used_date}` : "",
        app.launch_count > 0 ? `Total launches: ${app.launch_count}` : ""
      ].filter(Boolean).join(" • ");

      usageCellHtml = `
        <div class="table-usage-cell" title="${escapeHtml(usageTitle)}">
          <div class="table-usage-date-row">
            <span class="table-usage-date">${escapeHtml(lastUsedDatePart)}</span>
            ${launchBadge}
          </div>
          ${relUsage ? `<div class="table-usage-rel">${escapeHtml(relUsage)}</div>` : ""}
        </div>
      `;
    }

    const recentHoursLabel = formatRecentHoursBadge(getEffectiveRecentHours());

    tr.innerHTML = `
      <td class="col-icon">
        <img class="table-icon" src="${iconUrl}" alt="" width="32" height="32" decoding="async" ${imgLoadAttr} onerror="this.onerror=null;this.src=FALLBACK_ICON_DATA_URI">
      </td>
      <td class="col-app-name">
        <div class="table-app-title-row">
          <strong class="table-app-name" title="${escapeHtml(app.name)}">${escapeHtml(app.name)}</strong>
          ${app.is_recent_update ? `<span class="badge badge-recent-update" style="font-size: 9px; padding: 1px 5px; flex-shrink: 0;" title="Updated within last ${escapeHtml(recentHoursLabel)}">Updated</span>` : ""}
        </div>
        <div class="table-app-generic" title="${escapeHtml(app.generic_name || app.comment || "")}">${escapeHtml(app.generic_name || app.comment || "")}</div>
      </td>
      <td class="col-last-updated">
        ${updatedCellHtml}
      </td>
      <td class="col-version">
        ${versionHtml}
      </td>
      <td class="col-install-type">
        <span class="badge ${badgeClass}">${escapeHtml(app.source_label)}</span>
      </td>
      <td class="col-uninstall-cmd">
        ${app.uninstall_command ? `
          <div class="table-cmd-cell">
            <code class="table-cmd-code" title="${escapeHtml(app.uninstall_command)}">${escapeHtml(app.uninstall_command)}</code>
            <button class="copy-cmd-btn btn-table-copy" title="Copy uninstall command">Copy</button>
          </div>
        ` : `<span style="color: var(--text-muted);">-</span>`}
      </td>
      <td class="col-usage">
        ${usageCellHtml}
      </td>
      <td class="col-category col-menu-status">
        ${(() => {
          const primCat = app.primary_category || "Other";
          const isHiddenCat = primCat === "Hidden";
          const menuCats = Array.isArray(app.menu_categories) && app.menu_categories.length > 0 ? app.menu_categories : (app.primary_category ? [app.primary_category] : []);
          const extraCount = menuCats.length - 1;
          const rawTags = Array.isArray(app.categories) && app.categories.length > 0 ? app.categories.join(", ") : "";
          const tooltip = isHiddenCat
            ? `Category: Hidden (Helper Entry)${rawTags ? ` • Desktop Tags: ${rawTags}` : ""}`
            : `Category: ${primCat}${extraCount > 0 ? ` (In Menu: ${menuCats.join(", ")})` : ""}${app.in_menu ? " • In Menu" : " • Off Menu"}`;
          const catBadgeClass = isHiddenCat ? "category-badge category-badge-hidden" : "category-badge";
          return `
            <div class="category-badge-group" title="${escapeHtml(tooltip)}">
              <span class="${catBadgeClass}">${escapeHtml(primCat)}</span>
              ${extraCount > 0 ? `<span class="category-badge-count" title="${escapeHtml("In Menu: " + menuCats.join(", "))}">+${extraCount}</span>` : ""}
            </div>
          `;
        })()}
      </td>
      <td class="col-action">
        <button class="btn btn-sm btn-table-inspect" title="View application details and metadata">
          <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="16" x2="12" y2="12"></line>
            <line x1="12" y1="8" x2="12.01" y2="8"></line>
          </svg>
          <span>Details</span>
        </button>
      </td>
    `;

    fragment.appendChild(tr);
  });

  appsTableBody.appendChild(fragment);
}

// Open Detail Modal
function openModal(app) {
  activeModalApp = app;

  const iconUrl = getAppIconUrl(app);

  modalAppIcon.onerror = function () {
    this.onerror = null;
    this.src = FALLBACK_ICON_DATA_URI;
  };
  modalAppIcon.src = iconUrl;
  modalAppName.textContent = app.name;
  modalAppGeneric.textContent = app.generic_name || app.comment || "";
  modalSourceLabel.textContent = app.source_label;
  if (modalOriginRow && modalPackageOrigin) {
    if (app.repo_origin) {
      modalOriginRow.style.display = "flex";
      modalPackageOrigin.textContent = app.repo_origin;
    } else {
      modalOriginRow.style.display = "none";
      modalPackageOrigin.textContent = "";
    }
  }
  modalPackageName.textContent = app.package_name || "N/A";
  modalVersionArch.textContent = [app.package_version, app.package_arch].filter(Boolean).join(" / ") || "N/A";
  if (modalLastUpdated) {
    let updateText = app.install_date || "Unknown";
    if (app.install_time) {
      const relTime = formatRelativeTime(app.install_time);
      if (relTime) {
        updateText += ` (${relTime})`;
      }
    }
    if (app.is_recent_update) {
      updateText += ` — Updated within last ${formatRecentHoursBadge(getEffectiveRecentHours())}`;
    }
    modalLastUpdated.textContent = updateText;
  }
  if (modalLastUsed) {
    let lastUsedText = app.last_used_date || "Never / Unrecorded";
    if (app.last_used_time) {
      const relTime = formatRelativeTime(app.last_used_time);
      if (relTime) {
        lastUsedText += ` (${relTime})`;
      }
    }
    modalLastUsed.textContent = lastUsedText;
  }
  if (modalLaunchCount) {
    modalLaunchCount.textContent = app.launch_count > 0 ? `${app.launch_count} launches` : "0 (or launched via CLI / untracked)";
  }
  if (modalTransitionRow && modalVersionTransition) {
    if (app.version_transition) {
      modalTransitionRow.style.display = "flex";
      modalVersionTransition.textContent = app.version_transition + (app.update_action ? ` [${app.update_action}]` : "");
    } else {
      modalTransitionRow.style.display = "none";
      modalVersionTransition.textContent = "";
    }
  }
  modalSize.textContent = app.installed_size || "Unknown";
  modalMenuStatus.textContent = app.in_menu
    ? "Visible in Application Menu"
    : (app.is_helper ? "Hidden / Helper Application" : "Installed App (Hidden from Application Menu)");
  const menuCatsStr = app.is_helper
    ? "Category: Hidden (Not in menu)"
    : (app.menu_categories && app.menu_categories.length
        ? `Active Menu: ${app.menu_categories.join(", ")}`
        : (app.in_menu ? (app.primary_category || "Other") : `${app.primary_category || "Other"} (Off Menu)`));
  const rawCatsStr = app.categories && app.categories.length ? `Desktop Tags: ${app.categories.join(", ")}` : "";
  modalCategory.textContent = [menuCatsStr, rawCatsStr].filter(Boolean).join(" | ");
  modalExec.textContent = app.exec_command || "N/A";
  modalDesktopPath.textContent = app.desktop_path || "Standalone executable (no .desktop file)";
  modalUninstallCmd.textContent = app.uninstall_command || "No uninstall command available";
  modalUninstallNote.textContent = app.uninstall_note || "";

  // Reset raw file view
  rawDesktopContent.textContent = "";
  rawDesktopContent.style.display = "none";
  btnToggleRaw.textContent = "View File Contents";

  const rawSection = document.getElementById("modal-raw-container");
  if (!app.desktop_path) {
    rawSection.style.display = "none";
  } else {
    rawSection.style.display = "block";
  }

  detailModal.style.display = "flex";
}

function closeModal() {
  detailModal.style.display = "none";
  activeModalApp = null;
}

// Toast notification helper
let toastTimeout = null;
function showToast(message) {
  toast.textContent = message;
  toast.style.display = "block";
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.style.display = "none";
  }, 2800);
}

// Fallback copy implementation for non-secure contexts (e.g. LAN HTTP) or unsupported Clipboard API
function fallbackCopyText(text) {
  let success = false;
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "0";
  ta.style.left = "-9999px";
  ta.style.width = "2em";
  ta.style.height = "2em";
  ta.style.padding = "0";
  ta.style.border = "none";
  ta.style.outline = "none";
  ta.style.boxShadow = "none";
  ta.style.background = "transparent";

  const prevActive = document.activeElement;

  document.body.appendChild(ta);
  ta.focus({ preventScroll: true });
  ta.select();
  ta.setSelectionRange(0, ta.value.length);

  try {
    success = document.execCommand("copy");
  } catch (err) {
    console.warn("execCommand copy error:", err);
    success = false;
  }

  document.body.removeChild(ta);

  if (prevActive && typeof prevActive.focus === "function") {
    prevActive.focus({ preventScroll: true });
  }

  return success;
}

// Copy to clipboard helper
function copyToClipboard(text, successMsg, triggerBtn) {
  if (!text) {
    showToast("Nothing to copy");
    return;
  }

  function onCopied() {
    showToast(successMsg || "Copied to clipboard");
    if (triggerBtn && triggerBtn instanceof HTMLElement) {
      const origText = triggerBtn.textContent;
      const isIconOnly = triggerBtn.classList.contains("copy-icon-btn") || triggerBtn.querySelector("svg");
      triggerBtn.classList.add("btn-copied");
      if (!isIconOnly && origText && origText.trim()) {
        triggerBtn.textContent = "Copied!";
      }
      setTimeout(() => {
        triggerBtn.classList.remove("btn-copied");
        if (!isIconOnly && origText && origText.trim()) {
          triggerBtn.textContent = origText;
        }
      }, 1500);
    }
  }

  // Modern Clipboard API is only accessible in secure contexts (HTTPS or localhost)
  if (window.isSecureContext && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    navigator.clipboard.writeText(text)
      .then(() => {
        onCopied();
      })
      .catch((err) => {
        console.warn("navigator.clipboard.writeText rejected, attempting fallback:", err);
        if (fallbackCopyText(text)) {
          onCopied();
        } else {
          showToast("Failed to copy to clipboard");
        }
      });
  } else {
    // Non-secure context (e.g. LAN HTTP http://192.168.1.35:8765) or legacy browser
    if (fallbackCopyText(text)) {
      onCopied();
    } else {
      showToast("Unable to copy to clipboard");
    }
  }
}

// HTML escape helper
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ==========================================
// Settings, Theme & Customization Engine
// ==========================================

function loadSavedSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      userSettings = {
        themeId: parsed.themeId || "catppuccin",
        density: parsed.density || "standard",
        fontScale: typeof parsed.fontScale === "number" ? parsed.fontScale : 100,
        customColors: parsed.customColors || null,
        savedCustomThemes: parsed.savedCustomThemes || {},
        showServicesLink: Boolean(parsed.showServicesLink),
        openServicesInSameTab: Boolean(parsed.openServicesInSameTab),
        servicesDashboardUrl: parsed.servicesDashboardUrl || "http://localhost:5100",
        showGitHubBtn: parsed.showGitHubBtn !== undefined ? Boolean(parsed.showGitHubBtn) : true,
        checkForUpdates: parsed.checkForUpdates !== undefined ? Boolean(parsed.checkForUpdates) : true,
        recentHours: typeof parsed.recentHours === "number" && parsed.recentHours > 0 ? parsed.recentHours : 48,
        defaultShowHidden: Boolean(parsed.defaultShowHidden)
      };
    }
  } catch (err) {
    console.warn("Could not load saved settings:", err);
  }
}

function saveSettingsToStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(userSettings));
  } catch (err) {
    console.warn("Could not save settings:", err);
  }
}

function applyAllActiveSettings() {
  // Apply Theme
  if (userSettings.themeId === "custom" && userSettings.customColors) {
    applyThemeColors(userSettings.customColors);
  } else if (PRESET_THEMES[userSettings.themeId]) {
    applyThemeColors(PRESET_THEMES[userSettings.themeId].colors);
  } else if (userSettings.savedCustomThemes && userSettings.savedCustomThemes[userSettings.themeId]) {
    applyThemeColors(userSettings.savedCustomThemes[userSettings.themeId]);
  } else {
    applyThemeColors(PRESET_THEMES["catppuccin"].colors);
  }

  // Apply Density
  applyDensity(userSettings.density);

  // Apply Font Scale
  applyFontScale(userSettings.fontScale);

  // Apply Services Nav Link
  applyServicesNav();

  // Apply GitHub Nav Button
  applyGitHubNav();
}

function applyGitHubNav() {
  const link = document.getElementById("nav-github-link");
  if (link) {
    link.style.display = userSettings.showGitHubBtn ? "inline-flex" : "none";
  }
}

function syncCurrentVersionBadge() {
  fetch("/api/status", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      if (data && data.version) {
        const verText = data.version.startsWith("v") ? data.version : `v${data.version}`;
        const settingsVer = document.getElementById("settings-app-version");
        if (settingsVer) settingsVer.textContent = verText;
        const brandVer = document.getElementById("brand-app-version");
        if (brandVer) brandVer.textContent = verText;
      }
    })
    .catch(() => {});
}

function checkAppUpdatesAsync(force = false) {
  if (!userSettings.checkForUpdates) {
    clearUpdateIndicator();
    return;
  }

  const url = force ? "/api/check-update?force=1" : "/api/check-update";
  fetch(url)
    .then((r) => r.json())
    .then((data) => {
      appUpdateData = data;
      renderUpdateUI(data);
    })
    .catch((err) => {
      console.warn("Could not check for updates:", err);
    });
}

function renderUpdateUI(data) {
  if (data) {
    appUpdateData = data;
    if (data.current_version) {
      const verText = data.current_version.startsWith("v") ? data.current_version : `v${data.current_version}`;
      const settingsVer = document.getElementById("settings-app-version");
      if (settingsVer) {
        settingsVer.textContent = verText;
      }
      const brandVer = document.getElementById("brand-app-version");
      if (brandVer) {
        brandVer.textContent = verText;
      }
    }
  }
  const ghLink = document.getElementById("nav-github-link");
  const navBadge = document.getElementById("nav-update-badge");
  const statusBadge = document.getElementById("update-status-badge");
  const banner = document.getElementById("settings-update-banner");
  const bannerVer = document.getElementById("update-banner-version");
  const bannerLink = document.getElementById("update-banner-link");

  if (!userSettings.checkForUpdates) {
    clearUpdateIndicator();
    return;
  }

  if (data && data.has_update) {
    const cleanVer = data.latest_version.startsWith("v") ? data.latest_version : `v${data.latest_version}`;
    const dismissedVer = localStorage.getItem("appindex_dismissed_update_version");
    const isDismissed = Boolean(
      dismissedVer && (dismissedVer === data.latest_version || dismissedVer === cleanVer || `v${dismissedVer}` === cleanVer)
    );

    if (ghLink) {
      ghLink.classList.remove("has-update");
      ghLink.href = "https://github.com/PlasmaDrifter/AppIndex";
      ghLink.title = "GitHub Repository";
    }
    const btnSettings = document.getElementById("btn-settings");
    if (btnSettings) {
      btnSettings.title = isDismissed ? "Application Settings" : `Application Settings (Update ${data.latest_version} available)`;
    }
    if (navBadge) {
      navBadge.style.display = isDismissed ? "none" : "flex";
      navBadge.title = `Update available: ${data.latest_version}`;
    }
    if (statusBadge) {
      statusBadge.style.display = "inline-block";
      statusBadge.textContent = `${cleanVer} available`;
    }
    if (banner) {
      if (!isDismissed) {
        banner.style.display = "flex";
        if (bannerVer) bannerVer.textContent = cleanVer;
        if (bannerLink && data.release_url) bannerLink.href = data.release_url;
        const bannerCodeLink = document.getElementById("update-banner-code-link");
        if (bannerCodeLink) {
          bannerCodeLink.href = cleanVer ? `https://github.com/PlasmaDrifter/AppIndex/tree/${cleanVer}` : "https://github.com/PlasmaDrifter/AppIndex";
        }
      } else {
        banner.style.display = "none";
      }
    }
  } else {
    clearUpdateIndicator();
  }
}

function clearUpdateIndicator() {
  const ghLink = document.getElementById("nav-github-link");
  const navBadge = document.getElementById("nav-update-badge");
  const statusBadge = document.getElementById("update-status-badge");
  const banner = document.getElementById("settings-update-banner");
  const btnSettings = document.getElementById("btn-settings");

  if (btnSettings) {
    btnSettings.title = "Application Settings";
  }
  if (ghLink) {
    ghLink.classList.remove("has-update");
    ghLink.href = "https://github.com/PlasmaDrifter/AppIndex";
    ghLink.title = "GitHub Repository";
  }
  if (navBadge) {
    navBadge.style.display = "none";
  }
  if (statusBadge) {
    statusBadge.style.display = "none";
  }
  if (banner) {
    banner.style.display = "none";
  }
}

async function executeSelfUpdate() {
  const versionStr = appUpdateData && appUpdateData.latest_version ? ` to ${appUpdateData.latest_version}` : "";
  const confirmed = window.confirm(`Update AppIndex${versionStr}? The server will automatically download changes and restart.`);
  if (!confirmed) return;

  const btnApply = document.getElementById("btn-apply-update");
  const btnDismiss = document.getElementById("btn-dismiss-update-banner");
  const bannerMsg = document.querySelector(".update-banner-msg");
  const origBtnContent = btnApply ? btnApply.innerHTML : "Update Now";

  if (btnApply) {
    btnApply.disabled = true;
    btnApply.innerHTML = `<svg class="spin-loop" viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px; vertical-align: -2px;"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>Updating...`;
    btnApply.style.color = "var(--accent-orange, #f5a97f)";
    btnApply.style.borderColor = "var(--accent-orange, #f5a97f)";
    btnApply.style.cursor = "wait";
  }
  if (btnDismiss) {
    btnDismiss.style.display = "none";
  }

  const progressModal = document.getElementById("update-progress-modal");
  const progressTitle = document.getElementById("update-progress-title");
  const progressDesc = document.getElementById("update-progress-desc");

  if (progressModal) {
    progressModal.style.display = "flex";
  }

  try {
    const res = await fetch("/api/apply-update", { method: "POST" });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.detail || `Server returned error ${res.status}`);
    }

    if (progressTitle) progressTitle.textContent = "Restarting Server...";
    if (progressDesc) progressDesc.textContent = "Application updated. Waiting for server to come back online...";

    await new Promise((r) => setTimeout(r, 2000));

    let reconnected = false;
    for (let i = 0; i < 40; i++) {
      try {
        const ping = await fetch("/api/status", { cache: "no-store" });
        if (ping.ok) {
          reconnected = true;
          break;
        }
      } catch (_) {
        // Still restarting
      }
      await new Promise((r) => setTimeout(r, 750));
    }

    if (reconnected) {
      if (progressTitle) progressTitle.textContent = "Reloading...";
      if (progressDesc) progressDesc.textContent = "Update complete! Refreshing page...";
      localStorage.removeItem("appindex_dismissed_update_version");
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      if (progressDesc) {
        progressDesc.textContent = "Server took too long to respond. Please refresh manually or check your terminal.";
      }
      setTimeout(() => {
        if (progressModal) progressModal.style.display = "none";
        if (btnApply) {
          btnApply.disabled = false;
          btnApply.innerHTML = origBtnContent;
          btnApply.style.cursor = "pointer";
        }
        if (btnDismiss) {
          btnDismiss.style.display = "";
        }
      }, 5000);
    }
  } catch (err) {
    if (progressModal) progressModal.style.display = "none";
    if (btnApply) {
      btnApply.disabled = false;
      btnApply.innerHTML = origBtnContent;
      btnApply.style.cursor = "pointer";
    }
    if (btnDismiss) {
      btnDismiss.style.display = "";
    }
    alert(`Update failed: ${err.message}`);
  }
}

function applyServicesNav() {
  const link = document.getElementById("nav-services-link");
  if (!link) return;
  const show = Boolean(userSettings.showServicesLink);
  link.style.display = show ? "inline-flex" : "none";
  link.href = userSettings.servicesDashboardUrl || "http://localhost:5100";

  const arrow = link.querySelector(".nav-external-arrow");
  if (userSettings.openServicesInSameTab) {
    link.target = "_self";
    link.removeAttribute("rel");
    if (arrow) arrow.style.display = "none";
  } else {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    if (arrow) arrow.style.display = "";
  }
}

function applyThemeColors(colorsObj) {
  if (!colorsObj) return;
  const root = document.documentElement;
  const savedFontScale = root.style.getPropertyValue("--font-scale");
  root.removeAttribute("style");
  if (savedFontScale) {
    root.style.setProperty("--font-scale", savedFontScale);
  }
  for (const [key, val] of Object.entries(colorsObj)) {
    root.style.setProperty(key, val);
  }
}

function applyDensity(density) {
  if (!document.body) return;
  document.body.classList.remove("density-compact", "density-standard", "density-spacious");
  document.body.classList.add("density-" + (density || "standard"));
  requestAnimationFrame(() => updateSlidingPill(null, false));
}

function applyFontScale(scaleVal) {
  const scale = (scaleVal || 100) / 100;
  document.documentElement.style.setProperty("--font-scale", scale.toString());
  requestAnimationFrame(() => updateSlidingPill(null, false));
}

let activeColorPicker = {
  activeButton: null,
  inputId: null,
  varName: null,
  originalColor: "#8AADF4",
  baseColor: "#8AADF4",
  currentColor: "#8AADF4",
  shade: 50
};

function initInAppColorPicker() {
  const popover = document.getElementById("appindex-color-popover");
  const cancelBtn = document.getElementById("colorPopoverCancel");
  const doneBtn = document.getElementById("colorPopoverDone");
  const titleEl = document.getElementById("colorPopoverTitle");
  const previewDot = document.getElementById("pickerPreviewDot");
  const slider = document.getElementById("customShadeSlider");
  const hexInput = document.getElementById("customHexInput");
  const chips = popover ? popover.querySelectorAll(".color-chip") : [];

  if (!popover) return;

  function closePopover() {
    popover.classList.add("hidden");
    if (activeColorPicker.activeButton) {
      activeColorPicker.activeButton.classList.remove("active");
      activeColorPicker.activeButton = null;
    }
  }

  function cancelAndRevert() {
    if (activeColorPicker.originalColor) {
      applyActiveColor(activeColorPicker.originalColor, activeColorPicker.originalColor, 50);
    }
    closePopover();
  }

  if (cancelBtn) {
    cancelBtn.addEventListener("click", cancelAndRevert);
  }

  if (doneBtn) {
    doneBtn.addEventListener("click", closePopover);
  }

  function openPopover(btn) {
    if (activeColorPicker.activeButton) {
      activeColorPicker.activeButton.classList.remove("active");
    }

    activeColorPicker.activeButton = btn;
    btn.classList.add("active");

    const inputId = btn.dataset.inputId;
    const varName = btn.dataset.var;
    const label = btn.dataset.label || "Color Picker";
    const input = document.getElementById(inputId);

    let currentVal = input ? input.value : "";
    if (!currentVal) {
      currentVal = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    }
    currentVal = normalizeHex(currentVal);

    activeColorPicker.inputId = inputId;
    activeColorPicker.varName = varName;
    activeColorPicker.originalColor = currentVal;
    activeColorPicker.baseColor = currentVal;
    activeColorPicker.currentColor = currentVal;
    activeColorPicker.shade = 50;

    if (titleEl) titleEl.textContent = label;
    if (previewDot) previewDot.style.backgroundColor = currentVal;
    if (slider) {
      slider.value = 50;
      slider.style.background = `linear-gradient(to right, #000000 0%, ${currentVal} 50%, #ffffff 100%)`;
    }
    if (hexInput) hexInput.value = currentVal.replace(/^#/, "").toUpperCase();

    // Sync active chip
    const cleanLower = currentVal.toLowerCase();
    chips.forEach((c) => {
      c.classList.toggle("active", (c.dataset.color || "").toLowerCase() === cleanLower);
    });

    // Anchor popover to button using getBoundingClientRect()
    popover.classList.remove("hidden");
    const rect = btn.getBoundingClientRect();
    const popoverWidth = 340;
    const popoverHeight = 130;

    // Center horizontally on the trigger button
    let left = rect.left + (rect.width / 2) - (popoverWidth / 2);
    if (left + popoverWidth > window.innerWidth - 12) {
      left = window.innerWidth - popoverWidth - 12;
    }
    if (left < 12) left = 12;

    let top = rect.bottom + 6;
    if (top + popoverHeight > window.innerHeight - 12) {
      top = Math.max(12, rect.top - popoverHeight - 6);
    }

    popover.style.top = `${top}px`;
    popover.style.left = `${left}px`;
  }

  function applyActiveColor(newHex, baseColor, shadeVal) {
    const cleanHex = normalizeHex(newHex);
    activeColorPicker.currentColor = cleanHex;
    if (baseColor) activeColorPicker.baseColor = normalizeHex(baseColor);
    if (shadeVal !== undefined) activeColorPicker.shade = shadeVal;

    // Update popover UI
    if (previewDot) previewDot.style.backgroundColor = cleanHex;
    if (hexInput && document.activeElement !== hexInput) {
      hexInput.value = cleanHex.replace(/^#/, "").toUpperCase();
    }
    if (slider && baseColor) {
      slider.style.background = `linear-gradient(to right, #000000 0%, ${normalizeHex(baseColor)} 50%, #ffffff 100%)`;
      if (document.activeElement !== slider && shadeVal !== undefined) {
        slider.value = shadeVal;
      }
    }

    // Update target swatch in Theme Builder
    if (activeColorPicker.inputId) {
      const targetInput = document.getElementById(activeColorPicker.inputId);
      const hexSpanId = "hex-" + activeColorPicker.inputId.replace("color-", "");
      const targetHex = document.getElementById(hexSpanId);
      const targetPreview = document.getElementById("preview-" + activeColorPicker.inputId);

      if (targetInput) targetInput.value = cleanHex;
      if (targetHex) targetHex.textContent = cleanHex.toUpperCase();
      if (targetPreview) targetPreview.style.backgroundColor = cleanHex;
    }

    // Apply live to :root and settings
    if (activeColorPicker.varName) {
      document.documentElement.style.setProperty(activeColorPicker.varName, cleanHex);
      if (activeColorPicker.varName === "--bg-card") {
        document.documentElement.style.setProperty("--bg-card-hover", cleanHex);
      }
      if (!userSettings.customColors) {
        userSettings.customColors = {};
      }
      userSettings.customColors[activeColorPicker.varName] = cleanHex;
      userSettings.themeId = "custom";
      saveSettingsToStorage();

      const presetsGrid = document.getElementById("theme-presets-grid");
      if (presetsGrid) {
        presetsGrid.querySelectorAll(".theme-preset-card").forEach((c) => c.classList.remove("active"));
      }
    }
  }

  // Bind swatch buttons
  document.querySelectorAll(".swatch-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (activeColorPicker.activeButton === btn && !popover.classList.contains("hidden")) {
        closePopover();
      } else {
        openPopover(btn);
      }
    });
  });

  // Base chips click
  chips.forEach((chip) => {
    chip.addEventListener("click", (e) => {
      e.stopPropagation();
      const col = chip.dataset.color;
      chips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      applyActiveColor(col, col, 50);
    });
  });

  // Shade slider input
  if (slider) {
    slider.addEventListener("input", (e) => {
      const val = parseInt(e.target.value, 10);
      const shaded = computeShade(activeColorPicker.baseColor, val);
      applyActiveColor(shaded, activeColorPicker.baseColor, val);
    });
  }

  // Hex input
  if (hexInput) {
    hexInput.addEventListener("input", (e) => {
      let val = e.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
      e.target.value = val.toUpperCase();
      if (val.length === 6 || val.length === 3) {
        const fullHex = normalizeHex("#" + val);
        chips.forEach((c) => {
          c.classList.toggle("active", (c.dataset.color || "").toLowerCase() === fullHex.toLowerCase());
        });
        applyActiveColor(fullHex, fullHex, 50);
      }
    });
  }

  // Close on click outside
  document.addEventListener("pointerdown", (e) => {
    if (popover.classList.contains("hidden")) return;
    if (popover.contains(e.target) || (activeColorPicker.activeButton && activeColorPicker.activeButton.contains(e.target))) {
      return;
    }
    closePopover();
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !popover.classList.contains("hidden")) {
      e.stopImmediatePropagation();
      closePopover();
    }
  });

  // Close if Settings modal is closed
  const settingsModal = document.getElementById("settings-modal");
  if (settingsModal) {
    const observer = new MutationObserver(() => {
      if (settingsModal.style.display === "none") {
        closePopover();
      }
    });
    observer.observe(settingsModal, { attributes: true, attributeFilter: ["style"] });
  }
}

function initSettingsUI() {
  renderPresetThemeGrid();
  renderSavedCustomThemes();
  syncSettingsUI();
  bindSettingsInteractiveEvents();
}

function syncSettingsUI() {
  // Sync Density Buttons
  const selector = document.getElementById("density-selector");
  if (selector) {
    selector.querySelectorAll(".density-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.density === userSettings.density);
    });
  }

  // Sync Font Scale
  const slider = document.getElementById("font-scale-slider");
  const valBadge = document.getElementById("font-scale-value");
  if (slider) slider.value = userSettings.fontScale;
  if (valBadge) valBadge.textContent = userSettings.fontScale + "%";

  // Sync Color Pickers
  let currentColors = {};
  if (userSettings.themeId === "custom" && userSettings.customColors) {
    currentColors = userSettings.customColors;
  } else if (PRESET_THEMES[userSettings.themeId]) {
    currentColors = PRESET_THEMES[userSettings.themeId].colors;
  } else if (userSettings.savedCustomThemes && userSettings.savedCustomThemes[userSettings.themeId]) {
    currentColors = userSettings.savedCustomThemes[userSettings.themeId];
  } else {
    currentColors = PRESET_THEMES["catppuccin"].colors;
  }
  updateColorPickersUI(currentColors);

  // Highlight Active Theme Card
  const presetsGrid = document.getElementById("theme-presets-grid");
  if (presetsGrid) {
    presetsGrid.querySelectorAll(".theme-preset-card").forEach((card) => {
      card.classList.toggle("active", card.dataset.themeId === userSettings.themeId);
    });
  }

  // Sync Companion Tools (Services Dashboard)
  const toggleServices = document.getElementById("toggle-services-link");
  const toggleSameTab = document.getElementById("toggle-services-same-tab");
  const sameTabWrapper = document.getElementById("companion-same-tab-wrapper");
  const servicesUrlConfig = document.getElementById("services-url-config");
  const servicesUrlInput = document.getElementById("services-url-input");
  const toggleGitHub = document.getElementById("toggle-github-btn");
  const toggleUpdates = document.getElementById("toggle-check-updates");

  if (toggleGitHub) {
    toggleGitHub.checked = Boolean(userSettings.showGitHubBtn);
  }
  if (toggleUpdates) {
    toggleUpdates.checked = Boolean(userSettings.checkForUpdates);
  }
  const statusBadge = document.getElementById("update-status-badge");
  if (statusBadge) {
    if (userSettings.checkForUpdates && appUpdateData && appUpdateData.has_update) {
      statusBadge.style.display = "inline-block";
      const cleanVer = appUpdateData.latest_version.startsWith("v") ? appUpdateData.latest_version : `v${appUpdateData.latest_version}`;
      statusBadge.textContent = `${cleanVer} available`;
    } else {
      statusBadge.style.display = "none";
    }
  }

  const banner = document.getElementById("settings-update-banner");
  const bannerVer = document.getElementById("update-banner-version");
  const bannerLink = document.getElementById("update-banner-link");
  if (banner) {
    if (userSettings.checkForUpdates && appUpdateData && appUpdateData.has_update) {
      const cleanVer = appUpdateData.latest_version.startsWith("v") ? appUpdateData.latest_version : `v${appUpdateData.latest_version}`;
      const dismissedVer = localStorage.getItem("appindex_dismissed_update_version");
      const isDismissed = Boolean(
        dismissedVer && (dismissedVer === appUpdateData.latest_version || dismissedVer === cleanVer || `v${dismissedVer}` === cleanVer)
      );
      if (!isDismissed) {
        banner.style.display = "flex";
        if (bannerVer) bannerVer.textContent = cleanVer;
        if (bannerLink && appUpdateData.release_url) bannerLink.href = appUpdateData.release_url;
      } else {
        banner.style.display = "none";
      }
    } else {
      banner.style.display = "none";
    }
  }
  if (toggleServices) {
    toggleServices.checked = Boolean(userSettings.showServicesLink);
  }
  if (toggleSameTab) {
    toggleSameTab.checked = Boolean(userSettings.openServicesInSameTab);
  }
  if (sameTabWrapper) {
    if (userSettings.showServicesLink) {
      sameTabWrapper.classList.remove("toggle-disabled");
      if (toggleSameTab) toggleSameTab.disabled = false;
    } else {
      sameTabWrapper.classList.add("toggle-disabled");
      if (toggleSameTab) toggleSameTab.disabled = true;
    }
  }
  if (servicesUrlConfig) {
    servicesUrlConfig.style.display = userSettings.showServicesLink ? "flex" : "none";
  }
  if (servicesUrlInput) {
    servicesUrlInput.value = userSettings.servicesDashboardUrl || "http://localhost:5100";
  }

  // Sync Recent Hours Preset Buttons
  const recentHours = userSettings.recentHours || 48;
  const recentBadge = document.getElementById("recent-hours-badge");
  if (recentBadge) {
    recentBadge.textContent = formatRecentHoursBadge(recentHours);
  }
  const presetContainer = document.getElementById("recent-hours-presets");
  if (presetContainer) {
    presetContainer.querySelectorAll(".recent-hours-btn").forEach((btn) => {
      btn.classList.toggle("active", parseInt(btn.dataset.hours, 10) === recentHours);
    });
  }

  // Sync Pin Hidden Button
  updatePinHiddenUI();
}

function updatePinHiddenUI() {
  if (!btnPinHidden) return;
  const isPinned = Boolean(userSettings.defaultShowHidden);
  btnPinHidden.classList.toggle("active", isPinned);
  btnPinHidden.title = isPinned
    ? "Hidden apps pinned ON by default (click to unpin)"
    : "Pin: Always show hidden apps on startup";
  btnPinHidden.setAttribute("aria-pressed", isPinned ? "true" : "false");
}

function formatRecentHoursBadge(hours) {
  if (hours % 24 === 0) {
    const days = hours / 24;
    return days === 1 ? "24h (1d)" : `${hours}h (${days}d)`;
  }
  return `${hours} Hours`;
}

async function setRecentSoftwareHours(hours, showNotification = true) {
  const cleanHours = Math.max(1, Math.min(8760, parseInt(hours, 10) || 48));
  userSettings.recentHours = cleanHours;
  saveSettingsToStorage();
  syncSettingsUI();

  // Reload applications with the new threshold
  try {
    if (appsTableContainer) appsTableContainer.classList.add("table-dimmed");
    if (appsGrid) appsGrid.classList.add("table-dimmed");
    const res = await fetch(`/api/apps?recent_hours=${cleanHours}`);
    const data = await res.json();
    allApps = data.applications || [];
    appStats = data.stats || {};
    prepareAppsData(allApps);
    updateStatsUI();
    renderApplications();
    if (showNotification) {
      showToast(`Recent software threshold set to ${formatRecentHoursBadge(cleanHours)}`);
    }
  } catch (err) {
    console.error("Failed to update software threshold:", err);
    showToast("Failed to update software threshold");
  } finally {
    if (appsTableContainer) appsTableContainer.classList.remove("table-dimmed");
    if (appsGrid) appsGrid.classList.remove("table-dimmed");
  }
}

function renderPresetThemeGrid() {
  const presetsGrid = document.getElementById("theme-presets-grid");
  if (!presetsGrid) return;
  presetsGrid.innerHTML = "";

  Object.entries(PRESET_THEMES).forEach(([themeId, theme]) => {
    const card = document.createElement("div");
    card.className = "theme-preset-card" + (userSettings.themeId === themeId ? " active" : "");
    card.dataset.themeId = themeId;

    const swatchesHtml = theme.swatches
      .map((hex) => `<span class="theme-swatch-circle" style="background-color: ${hex};"></span>`)
      .join("");

    card.innerHTML = `
      <div class="theme-swatches">${swatchesHtml}</div>
      <span class="theme-name" title="${theme.name}">${theme.name}</span>
    `;

    card.addEventListener("click", () => {
      userSettings.themeId = themeId;
      userSettings.customColors = null;
      applyThemeColors(theme.colors);
      updateColorPickersUI(theme.colors);
      saveSettingsToStorage();
      syncSettingsUI();
      showToast(`Applied ${theme.name}`);
    });

    presetsGrid.appendChild(card);
  });
}

function computeShade(baseHex, val) {
  let hex = (baseHex || "#8AADF4").replace(/^#/, "");
  if (hex.length === 3) {
    hex = hex.split("").map((c) => c + c).join("");
  }
  const num = parseInt(hex, 16);
  if (isNaN(num)) return "#8AADF4";

  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;

  let outR, outG, outB;
  if (val <= 50) {
    const factor = val / 50;
    outR = Math.round(r * factor);
    outG = Math.round(g * factor);
    outB = Math.round(b * factor);
  } else {
    const factor = (val - 50) / 50;
    outR = Math.round(r + (255 - r) * factor);
    outG = Math.round(g + (255 - g) * factor);
    outB = Math.round(b + (255 - b) * factor);
  }

  const toHex = (n) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
  return `#${toHex(outR)}${toHex(outG)}${toHex(outB)}`.toUpperCase();
}

function updateColorPickersUI(colorsObj) {
  COLOR_PICKER_MAP.forEach(({ inputId, hexId, varName }) => {
    const input = document.getElementById(inputId);
    const hexSpan = document.getElementById(hexId);
    const preview = document.getElementById("preview-" + inputId);
    if (!input) return;

    let hexVal = colorsObj[varName];
    if (!hexVal) {
      hexVal = getComputedStyle(document.documentElement).getPropertyValue(varName).trim();
    }
    hexVal = normalizeHex(hexVal);

    input.value = hexVal;
    if (preview) preview.style.backgroundColor = hexVal;
    if (hexSpan) hexSpan.textContent = hexVal.toUpperCase();
  });
}

function normalizeHex(colorStr) {
  if (!colorStr) return "#000000";
  colorStr = colorStr.trim();
  if (colorStr.startsWith("#") && (colorStr.length === 7 || colorStr.length === 4)) {
    if (colorStr.length === 4) {
      return "#" + colorStr[1] + colorStr[1] + colorStr[2] + colorStr[2] + colorStr[3] + colorStr[3];
    }
    return colorStr;
  }
  const match = colorStr.match(/\d+/g);
  if (match && match.length >= 3) {
    const r = parseInt(match[0], 10).toString(16).padStart(2, "0");
    const g = parseInt(match[1], 10).toString(16).padStart(2, "0");
    const b = parseInt(match[2], 10).toString(16).padStart(2, "0");
    return `#${r}${g}${b}`;
  }
  return "#000000";
}

function renderSavedCustomThemes() {
  const customSection = document.getElementById("saved-custom-themes-section");
  const list = document.getElementById("saved-themes-list");
  if (!list || !customSection) return;
  const names = Object.keys(userSettings.savedCustomThemes || {});

  if (names.length === 0) {
    customSection.style.display = "none";
    list.innerHTML = "";
    return;
  }

  customSection.style.display = "block";
  list.innerHTML = "";

  names.forEach((name) => {
    const chip = document.createElement("div");
    chip.className = "saved-theme-chip" + (userSettings.themeId === name ? " active" : "");

    chip.innerHTML = `
      <button class="saved-theme-apply-btn">${escapeHtml(name)}</button>
      <button class="saved-theme-del-btn" title="Delete theme">&times;</button>
    `;

    chip.querySelector(".saved-theme-apply-btn").addEventListener("click", () => {
      userSettings.themeId = name;
      userSettings.customColors = null;
      const themeColors = userSettings.savedCustomThemes[name];
      applyThemeColors(themeColors);
      updateColorPickersUI(themeColors);
      saveSettingsToStorage();
      syncSettingsUI();
      renderSavedCustomThemes();
      showToast(`Applied custom theme: ${name}`);
    });

    chip.querySelector(".saved-theme-del-btn").addEventListener("click", (e) => {
      e.stopPropagation();
      delete userSettings.savedCustomThemes[name];
      if (userSettings.themeId === name) {
        userSettings.themeId = "catppuccin";
        applyThemeColors(PRESET_THEMES["catppuccin"].colors);
      }
      saveSettingsToStorage();
      syncSettingsUI();
      renderSavedCustomThemes();
      showToast(`Deleted theme: ${name}`);
    });

    list.appendChild(chip);
  });
}

function bindSettingsInteractiveEvents() {
  // Density selector buttons
  const selector = document.getElementById("density-selector");
  if (selector) {
    selector.querySelectorAll(".density-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const density = btn.dataset.density;
        userSettings.density = density;
        applyDensity(density);
        saveSettingsToStorage();
        syncSettingsUI();
      });
    });
  }

  // Font scale slider
  const slider = document.getElementById("font-scale-slider");
  const valBadge = document.getElementById("font-scale-value");
  if (slider) {
    slider.addEventListener("input", (e) => {
      const val = parseInt(e.target.value, 10);
      userSettings.fontScale = val;
      applyFontScale(val);
      if (valBadge) valBadge.textContent = val + "%";
      saveSettingsToStorage();
    });
  }

  // Quick tick buttons
  document.querySelectorAll(".tick-btn").forEach((tick) => {
    tick.addEventListener("click", () => {
      const val = parseInt(tick.dataset.val, 10);
      userSettings.fontScale = val;
      applyFontScale(val);
      if (slider) slider.value = val;
      if (valBadge) valBadge.textContent = val + "%";
      saveSettingsToStorage();
    });
  });

  // In-App Bidirectional Shade Color Picker
  initInAppColorPicker();

  // Save custom theme button
  const btnSaveTheme = document.getElementById("btn-save-custom-theme");
  const nameInput = document.getElementById("custom-theme-name");
  if (btnSaveTheme && nameInput) {
    btnSaveTheme.addEventListener("click", () => {
      const name = nameInput.value.trim();
      if (!name) {
        showToast("Please enter a name for the custom theme");
        nameInput.focus();
        return;
      }

      const colors = {};
      COLOR_PICKER_MAP.forEach(({ inputId, varName }) => {
        const input = document.getElementById(inputId);
        if (input) colors[varName] = input.value;
      });

      // Include hover
      colors["--bg-card-hover"] = colors["--bg-card"];

      userSettings.savedCustomThemes[name] = colors;
      userSettings.themeId = name;
      userSettings.customColors = null;
      nameInput.value = "";

      saveSettingsToStorage();
      syncSettingsUI();
      renderSavedCustomThemes();
      showToast(`Custom theme "${name}" saved!`);
    });
  }

  // Reset to default button
  const btnReset = document.getElementById("btn-reset-theme");
  if (btnReset) {
    btnReset.addEventListener("click", () => {
      userSettings.themeId = "catppuccin";
      userSettings.density = "standard";
      userSettings.fontScale = 100;
      userSettings.customColors = null;
      userSettings.showGitHubBtn = true;
      userSettings.checkForUpdates = true;
      userSettings.showServicesLink = false;
      userSettings.openServicesInSameTab = false;
      userSettings.servicesDashboardUrl = "http://localhost:5100";
      userSettings.recentHours = 48;

      localStorage.removeItem("appindex_dismissed_update_version");
      applyAllActiveSettings();
      syncSettingsUI();
      saveSettingsToStorage();
      if (userSettings.checkForUpdates) {
        checkAppUpdatesAsync();
      }
      showToast("Reset all settings to default");
    });
  }

  // Settings Update Banner Clear
  const btnDismissBanner = document.getElementById("btn-dismiss-update-banner");
  if (btnDismissBanner) {
    btnDismissBanner.addEventListener("click", () => {
      const banner = document.getElementById("settings-update-banner");
      if (banner) banner.style.display = "none";

      const navBadge = document.getElementById("nav-update-badge");
      if (navBadge) navBadge.style.display = "none";

      const btnSettings = document.getElementById("btn-settings");
      if (btnSettings) btnSettings.title = "Application Settings";

      const ghLink = document.getElementById("nav-github-link");
      if (ghLink) {
        ghLink.classList.remove("has-update");
        ghLink.href = "https://github.com/PlasmaDrifter/AppIndex";
        ghLink.title = "GitHub Repository";
      }

      if (appUpdateData && appUpdateData.latest_version) {
        localStorage.setItem("appindex_dismissed_update_version", appUpdateData.latest_version);
      }
      showToast("Update notification cleared");
    });
  }

  // Settings Update Banner Apply (Self-Update)
  const btnApplyUpdate = document.getElementById("btn-apply-update");
  if (btnApplyUpdate) {
    btnApplyUpdate.addEventListener("click", () => {
      executeSelfUpdate();
    });
  }

  // Navigation Links & Updates
  const toggleGitHub = document.getElementById("toggle-github-btn");
  const toggleUpdates = document.getElementById("toggle-check-updates");

  if (toggleGitHub) {
    toggleGitHub.addEventListener("change", (e) => {
      userSettings.showGitHubBtn = e.target.checked;
      applyGitHubNav();
      saveSettingsToStorage();
    });
  }

  if (toggleUpdates) {
    toggleUpdates.addEventListener("change", (e) => {
      userSettings.checkForUpdates = e.target.checked;
      saveSettingsToStorage();
      if (e.target.checked) {
        checkAppUpdatesAsync();
      } else {
        clearUpdateIndicator();
      }
    });
  }

  // Companion Tools (Services Dashboard)
  const toggleServices = document.getElementById("toggle-services-link");
  const toggleSameTab = document.getElementById("toggle-services-same-tab");
  const sameTabWrapper = document.getElementById("companion-same-tab-wrapper");
  const servicesUrlConfig = document.getElementById("services-url-config");
  const servicesUrlInput = document.getElementById("services-url-input");
  const btnResetUrl = document.getElementById("btn-reset-services-url");
  const helpBtn = document.getElementById("services-help-btn");
  const helpPopover = document.getElementById("services-help-popover");

  if (toggleServices) {
    toggleServices.addEventListener("change", (e) => {
      userSettings.showServicesLink = e.target.checked;
      if (servicesUrlConfig) {
        servicesUrlConfig.style.display = e.target.checked ? "flex" : "none";
      }
      if (sameTabWrapper) {
        if (e.target.checked) {
          sameTabWrapper.classList.remove("toggle-disabled");
          if (toggleSameTab) toggleSameTab.disabled = false;
        } else {
          sameTabWrapper.classList.add("toggle-disabled");
          if (toggleSameTab) toggleSameTab.disabled = true;
        }
      }
      applyServicesNav();
      saveSettingsToStorage();
    });
  }

  if (toggleSameTab) {
    toggleSameTab.addEventListener("change", (e) => {
      userSettings.openServicesInSameTab = e.target.checked;
      applyServicesNav();
      saveSettingsToStorage();
    });
  }

  if (servicesUrlInput) {
    const handleUrlChange = () => {
      let val = servicesUrlInput.value.trim();
      if (!val) {
        val = "http://localhost:5100";
        servicesUrlInput.value = val;
      }
      userSettings.servicesDashboardUrl = val;
      applyServicesNav();
      saveSettingsToStorage();
    };
    servicesUrlInput.addEventListener("change", handleUrlChange);
    servicesUrlInput.addEventListener("blur", handleUrlChange);
  }

  if (btnResetUrl && servicesUrlInput) {
    btnResetUrl.addEventListener("click", () => {
      servicesUrlInput.value = "http://localhost:5100";
      userSettings.servicesDashboardUrl = "http://localhost:5100";
      applyServicesNav();
      saveSettingsToStorage();
      showToast("Reset Services URL to default");
    });
  }

  const setupPopover = (btnId, popoverId) => {
    const btn = document.getElementById(btnId);
    const popover = document.getElementById(popoverId);
    if (!btn || !popover) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isVisible = popover.style.display === "block";

      document.querySelectorAll(".help-popover").forEach((p) => (p.style.display = "none"));
      document.querySelectorAll(".help-circle-btn").forEach((b) => b.classList.remove("active"));

      popover.style.display = isVisible ? "none" : "block";
      btn.classList.toggle("active", !isVisible);
    });
  };

  setupPopover("services-help-btn", "services-help-popover");
  setupPopover("github-help-btn", "github-help-popover");

  document.addEventListener("click", (e) => {
    document.querySelectorAll(".help-popover").forEach((popover) => {
      if (!popover.contains(e.target)) {
        popover.style.display = "none";
      }
    });
    document.querySelectorAll(".help-circle-btn").forEach((btn) => {
      if (!btn.contains(e.target)) {
        btn.classList.remove("active");
      }
    });
  });

  // Recent Hours presets
  const presetsContainer = document.getElementById("recent-hours-presets");
  if (presetsContainer) {
    presetsContainer.querySelectorAll(".recent-hours-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hours = parseInt(btn.dataset.hours, 10);
        setRecentSoftwareHours(hours);
      });
    });
  }
}

function openSettingsModal() {
  const modal = document.getElementById("settings-modal");
  if (modal) {
    document.querySelectorAll(".help-popover").forEach((p) => (p.style.display = "none"));
    document.querySelectorAll(".help-circle-btn").forEach((b) => b.classList.remove("active"));

    syncSettingsUI();
    modal.style.display = "flex";
  }
}

function closeSettingsModal() {
  const modal = document.getElementById("settings-modal");
  if (modal) {
    document.querySelectorAll(".help-popover").forEach((p) => (p.style.display = "none"));
    document.querySelectorAll(".help-circle-btn").forEach((b) => b.classList.remove("active"));

    modal.style.display = "none";
  }
}

// ==========================================
// Custom Export Options Logic
// ==========================================

const EXPORT_CONFIG_STORAGE_KEY = "appindex_export_default_config";
const FACTORY_EXPORT_CONFIG = {
  format: "csv",
  sources: [
    "repo_rpm,repo_pacman,repo_apt,repo_dpkg",
    "flatpak",
    "appimage",
    "steam",
    "local_tool",
    "unmanaged,web_app"
  ],
  visibility: "all",
  fields: ["name", "source_label", "package_name"]
};

function getCurrentExportConfig() {
  const format = document.querySelector('input[name="export-format"]:checked')?.value || "csv";
  const sources = Array.from(document.querySelectorAll('input[name="export-source"]:checked')).map((cb) => cb.value);
  const visibility = document.querySelector('input[name="export-visibility"]:checked')?.value || "all";
  const fields = Array.from(document.querySelectorAll('input[name="export-field"]:checked')).map((cb) => cb.value);
  return { format, sources, visibility, fields };
}

function getSavedExportConfig() {
  try {
    const raw = localStorage.getItem(EXPORT_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        return {
          format: parsed.format === "json" ? "json" : "csv",
          sources: Array.isArray(parsed.sources) ? parsed.sources : FACTORY_EXPORT_CONFIG.sources,
          visibility: ["all", "in_menu", "hidden"].includes(parsed.visibility) ? parsed.visibility : "all",
          fields: Array.isArray(parsed.fields) && parsed.fields.length > 0 ? parsed.fields : FACTORY_EXPORT_CONFIG.fields
        };
      }
    }
    const legacyFieldsRaw = localStorage.getItem("appindex_export_default_fields");
    if (legacyFieldsRaw) {
      const parsedFields = JSON.parse(legacyFieldsRaw);
      if (Array.isArray(parsedFields) && parsedFields.length > 0) {
        return { ...FACTORY_EXPORT_CONFIG, fields: parsedFields };
      }
    }
  } catch (err) {
    console.warn("Could not load export default configuration:", err);
  }
  return FACTORY_EXPORT_CONFIG;
}

function updateExportPresetStatus() {
  const statusEl = document.getElementById("export-preset-status");
  if (!statusEl) return;
  const isCustom = localStorage.getItem(EXPORT_CONFIG_STORAGE_KEY) !== null || localStorage.getItem("appindex_export_default_fields") !== null;
  if (isCustom) {
    statusEl.textContent = "Custom Defaults Active";
    statusEl.classList.add("custom");
  } else {
    statusEl.textContent = "Built-in Defaults";
    statusEl.classList.remove("custom");
  }
}

function applyExportConfig(config) {
  // 1. Format
  const targetFormat = config.format || "csv";
  document.querySelectorAll('input[name="export-format"]').forEach((radio) => {
    radio.checked = radio.value === targetFormat;
    const card = radio.closest(".export-format-card");
    if (card) {
      card.classList.toggle("active", radio.checked);
    }
  });

  // 2. Sources
  const sourceSet = new Set(config.sources || []);
  document.querySelectorAll('input[name="export-source"]').forEach((cb) => {
    cb.checked = sourceSet.has(cb.value);
  });

  // 3. Visibility
  const targetVis = config.visibility || "all";
  document.querySelectorAll('input[name="export-visibility"]').forEach((radio) => {
    radio.checked = radio.value === targetVis;
  });

  // 4. Fields
  const fieldSet = new Set(config.fields || []);
  document.querySelectorAll('input[name="export-field"]').forEach((cb) => {
    cb.checked = fieldSet.has(cb.value);
  });

  updateExportSummary();
  updateExportPresetStatus();
}

function switchExportModalTab(tab) {
  const manualTab = document.getElementById("tab-btn-export-manual");
  const autoTab = document.getElementById("tab-btn-export-auto");
  const manualView = document.getElementById("export-manual-view");
  const autoView = document.getElementById("export-auto-view");

  if (tab === "auto") {
    if (manualTab) manualTab.classList.remove("active");
    if (autoTab) autoTab.classList.add("active");
    if (manualView) manualView.style.display = "none";
    if (autoView) autoView.style.display = "block";
    loadAutoExportConfig();
  } else {
    if (manualTab) manualTab.classList.add("active");
    if (autoTab) autoTab.classList.remove("active");
    if (manualView) manualView.style.display = "block";
    if (autoView) autoView.style.display = "none";
  }
}

function openExportModal(defaultTab = "manual") {
  const modal = document.getElementById("export-modal");
  if (modal) {
    modal.style.display = "flex";
    switchExportModalTab(defaultTab);
    try {
      const config = getSavedExportConfig();
      applyExportConfig(config);
    } catch (err) {
      console.error("Error opening export modal:", err);
    }
    loadAutoExportConfig();
  }
}

function closeExportModal() {
  const modal = document.getElementById("export-modal");
  if (modal) {
    modal.style.display = "none";
  }
}

function getExportFilterState() {
  const format = document.querySelector('input[name="export-format"]:checked')?.value || "csv";

  const sourceCheckboxes = document.querySelectorAll('input[name="export-source"]:checked');
  const selectedSources = [];
  sourceCheckboxes.forEach((cb) => {
    cb.value.split(",").forEach((s) => {
      const trimmed = s.trim().toLowerCase();
      if (trimmed && !selectedSources.includes(trimmed)) selectedSources.push(trimmed);
    });
  });

  const visibility = document.querySelector('input[name="export-visibility"]:checked')?.value || "all";

  const fieldCheckboxes = document.querySelectorAll('input[name="export-field"]:checked');
  const selectedFields = Array.from(fieldCheckboxes).map((cb) => cb.value);

  return { format, selectedSources, visibility, selectedFields };
}

function updateExportSummary() {
  const { format, selectedSources, visibility, selectedFields } = getExportFilterState();

  let matchingCount = 0;
  if (Array.isArray(allApps)) {
    allApps.forEach((app) => {
      const src = (app.source_type || "").toLowerCase();
      if (!selectedSources.includes(src)) return;
      if (visibility === "in_menu" && !app.in_menu) return;
      if (visibility === "hidden" && app.in_menu) return;
      matchingCount++;
    });
  }

  const summaryEl = document.getElementById("export-summary-text");
  const btnLabelEl = document.getElementById("export-btn-label");
  const doExportBtn = document.getElementById("btn-do-export");

  if (summaryEl) {
    summaryEl.textContent = `Will export ${matchingCount} application${matchingCount === 1 ? "" : "s"} with ${selectedFields.length} field${selectedFields.length === 1 ? "" : "s"} as ${format.toUpperCase()}`;
  }
  if (btnLabelEl) {
    btnLabelEl.textContent = `Download ${format.toUpperCase()}`;
  }
  if (doExportBtn) {
    doExportBtn.disabled = matchingCount === 0 || selectedFields.length === 0;
  }
}

function executeCustomExport() {
  const { format, selectedSources, visibility, selectedFields } = getExportFilterState();
  if (selectedFields.length === 0) {
    showToast("Please select at least one field to export");
    return;
  }
  if (selectedSources.length === 0) {
    showToast("Please select at least one package source to export");
    return;
  }

  const params = new URLSearchParams();
  params.set("format", format);
  params.set("fields", selectedFields.join(","));
  params.set("sources", selectedSources.join(","));
  params.set("visibility", visibility);

  const exportUrl = `/api/export?${params.toString()}`;
  const filename = `installed_apps.${format}`;

  const link = document.createElement("a");
  link.href = exportUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  closeExportModal();
  showToast(`Downloading custom ${format.toUpperCase()} export...`);
}

// ==========================================
// Automated Application Export Logic
// ==========================================

let currentAutoExportConfig = null;

async function loadAutoExportConfig() {
  try {
    const res = await fetch("/api/auto-export");
    if (res.ok) {
      currentAutoExportConfig = await res.json();
      syncAutoExportUI(currentAutoExportConfig);
    }
  } catch (err) {
    console.warn("Could not load auto-export config:", err);
  }
}

function syncAutoExportUI(cfg) {
  if (!cfg) return;

  const toggle = document.getElementById("toggle-auto-export");
  const panel = document.getElementById("auto-export-config-panel");
  if (toggle) {
    toggle.checked = Boolean(cfg.enabled);
  }
  if (panel) {
    panel.style.display = cfg.enabled ? "flex" : "none";
  }

  const freqSel = document.getElementById("auto-export-frequency");
  if (freqSel && cfg.frequency) {
    freqSel.value = cfg.frequency;
  }

  const formatSel = document.getElementById("auto-export-format");
  if (formatSel && cfg.format) {
    formatSel.value = cfg.format;
  }

  const patternSel = document.getElementById("auto-export-pattern");
  if (patternSel && cfg.filename_pattern) {
    patternSel.value = cfg.filename_pattern;
  }

  const pruneSel = document.getElementById("auto-export-prune");
  if (pruneSel && cfg.max_retained_entries !== undefined) {
    pruneSel.value = String(cfg.max_retained_entries);
  }

  const destInput = document.getElementById("auto-export-dest");
  if (destInput && cfg.destination_dir) {
    destInput.value = cfg.destination_dir;
  }

  // Sources (expand both backend source_type strings and UI shorthand keys)
  const srcBuckets = new Set();
  (cfg.sources || []).forEach((item) => {
    String(item)
      .split(",")
      .forEach((sub) => {
        const bucket = getSourceBucketKey(sub);
        if (bucket) srcBuckets.add(bucket);
      });
  });
  document.querySelectorAll('input[name="auto-export-source"]').forEach((cb) => {
    cb.checked = srcBuckets.has(getSourceBucketKey(cb.value));
  });

  // Visibility
  const vis = cfg.visibility || "all";
  document.querySelectorAll('input[name="auto-export-visibility"]').forEach((radio) => {
    radio.checked = radio.value === vis;
  });

  // Fields
  const fieldSet = new Set(cfg.fields || []);
  document.querySelectorAll('input[name="auto-export-field"]').forEach((cb) => {
    cb.checked = fieldSet.has(cb.value);
  });

  // Status card
  const lastRunEl = document.getElementById("auto-export-last-run");
  const retainedCountEl = document.getElementById("auto-export-retained-count");
  const fileRow = document.getElementById("auto-export-file-row");
  const fileEl = document.getElementById("auto-export-last-file");

  if (lastRunEl) {
    if (cfg.last_run_timestamp && cfg.last_run_date) {
      const statusText = cfg.last_run_status === "success" ? "Success" : (cfg.last_run_status || "Completed");
      lastRunEl.textContent = `${cfg.last_run_date} (${statusText} — ${cfg.last_run_count || 0} apps)`;
    } else {
      lastRunEl.textContent = "Never executed";
    }
  }

  if (retainedCountEl && cfg.retained_file_count !== undefined) {
    const count = cfg.retained_file_count || 0;
    retainedCountEl.textContent = `${count} file${count === 1 ? "" : "s"}`;
  }

  if (fileRow && fileEl) {
    if (cfg.last_run_file) {
      fileRow.style.display = "flex";
      fileEl.textContent = cfg.last_run_file;
    } else {
      fileRow.style.display = "none";
    }
  }
}

function collectAutoExportConfigFromUI() {
  const toggle = document.getElementById("toggle-auto-export");
  const freqSel = document.getElementById("auto-export-frequency");
  const formatSel = document.getElementById("auto-export-format");
  const patternSel = document.getElementById("auto-export-pattern");
  const pruneSel = document.getElementById("auto-export-prune");
  const destInput = document.getElementById("auto-export-dest");

  const sources = Array.from(document.querySelectorAll('input[name="auto-export-source"]:checked')).map((cb) => cb.value);
  const visibility = document.querySelector('input[name="auto-export-visibility"]:checked')?.value || "all";
  const fields = Array.from(document.querySelectorAll('input[name="auto-export-field"]:checked')).map((cb) => cb.value);

  const maxRetained = pruneSel ? parseInt(pruneSel.value, 10) : 10;

  return {
    enabled: toggle ? toggle.checked : false,
    frequency: freqSel ? freqSel.value : "daily",
    format: formatSel ? formatSel.value : "csv",
    filename_pattern: patternSel ? patternSel.value : "both",
    max_retained_entries: isNaN(maxRetained) ? 10 : maxRetained,
    destination_dir: destInput ? (destInput.value.trim() || "~/Documents/AppIndex_Exports") : "~/Documents/AppIndex_Exports",
    sources: sources.length > 0 ? sources : ["native", "flatpak", "appimage", "steam", "local", "unmanaged"],
    visibility: visibility,
    fields: fields.length > 0 ? fields : ["name", "source_label", "package_name", "package_version", "installed_size", "in_menu", "primary_category", "exec_command", "desktop_path", "uninstall_command"],
  };
}

function initAutoExportUI() {
  const toggle = document.getElementById("toggle-auto-export");
  const panel = document.getElementById("auto-export-config-panel");

  if (toggle && panel) {
    toggle.addEventListener("change", () => {
      panel.style.display = toggle.checked ? "flex" : "none";
    });
  }

  const btnDestDefault = document.getElementById("btn-auto-export-reset-dir");
  const destInput = document.getElementById("auto-export-dest");
  if (btnDestDefault && destInput) {
    btnDestDefault.addEventListener("click", () => {
      destInput.value = "~/Documents/AppIndex_Exports";
      showToast("Reset destination folder to default");
    });
  }

  // Sources shortcuts
  const btnSourcesAll = document.getElementById("btn-auto-export-src-all");
  const btnSourcesNone = document.getElementById("btn-auto-export-src-none");
  if (btnSourcesAll) {
    btnSourcesAll.addEventListener("click", () => {
      document.querySelectorAll('input[name="auto-export-source"]').forEach((cb) => (cb.checked = true));
    });
  }
  if (btnSourcesNone) {
    btnSourcesNone.addEventListener("click", () => {
      document.querySelectorAll('input[name="auto-export-source"]').forEach((cb) => (cb.checked = false));
    });
  }

  // Fields shortcuts
  const btnFieldsAll = document.getElementById("btn-auto-export-fields-all");
  const btnFieldsDefaults = document.getElementById("btn-auto-export-fields-default");
  const btnFieldsNone = document.getElementById("btn-auto-export-fields-none");
  if (btnFieldsAll) {
    btnFieldsAll.addEventListener("click", () => {
      document.querySelectorAll('input[name="auto-export-field"]').forEach((cb) => (cb.checked = true));
    });
  }
  if (btnFieldsDefaults) {
    btnFieldsDefaults.addEventListener("click", () => {
      document.querySelectorAll('input[name="auto-export-field"]').forEach((cb) => {
        cb.checked = cb.dataset.default === "true";
      });
    });
  }
  if (btnFieldsNone) {
    btnFieldsNone.addEventListener("click", () => {
      document.querySelectorAll('input[name="auto-export-field"]').forEach((cb) => (cb.checked = false));
    });
  }

  // Save button
  const btnSave = document.getElementById("btn-save-auto-export");
  if (btnSave) {
    btnSave.addEventListener("click", async () => {
      const cfg = collectAutoExportConfigFromUI();
      try {
        btnSave.disabled = true;
        btnSave.textContent = "Saving...";
        const res = await fetch("/api/auto-export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cfg),
        });
        if (!res.ok) throw new Error("HTTP error " + res.status);
        const data = await res.json();
        currentAutoExportConfig = data.config;
        syncAutoExportUI(currentAutoExportConfig);
        showToast("Auto-export settings saved successfully");
      } catch (err) {
        console.error("Failed to save auto-export config:", err);
        showToast("Failed to save auto-export settings");
      } finally {
        btnSave.disabled = false;
        btnSave.textContent = "Save Schedule";
      }
    });
  }

  // Test Export button
  const btnTest = document.getElementById("btn-test-auto-export");
  if (btnTest) {
    btnTest.addEventListener("click", async () => {
      try {
        btnTest.disabled = true;
        btnTest.textContent = "Exporting...";
        showToast("Generating auto-export file...");

        // Save current settings first before running test
        const cfg = collectAutoExportConfigFromUI();
        await fetch("/api/auto-export", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(cfg),
        });

        const res = await fetch("/api/auto-export/run-now", { method: "POST" });
        if (!res.ok) throw new Error("HTTP error " + res.status);
        const data = await res.json();
        if (data.success) {
          syncAutoExportUI(data.config);
          showToast(`Exported ${data.count} apps to ${data.file_path}`);
        } else {
          showToast(`Export error: ${data.message}`);
        }
      } catch (err) {
        console.error("Failed to run test export:", err);
        showToast("Failed to run test export");
      } finally {
        btnTest.disabled = false;
        btnTest.textContent = "Test Export Now";
      }
    });
  }

  // Tab switching in Export Modal
  const tabManual = document.getElementById("tab-btn-export-manual");
  if (tabManual) {
    tabManual.addEventListener("click", () => switchExportModalTab("manual"));
  }
  const tabAuto = document.getElementById("tab-btn-export-auto");
  if (tabAuto) {
    tabAuto.addEventListener("click", () => switchExportModalTab("auto"));
  }

  // Cancel / Close button in Auto-Export tab
  const btnCancelAutoExport = document.getElementById("auto-export-cancel-btn");
  if (btnCancelAutoExport) {
    btnCancelAutoExport.addEventListener("click", () => closeExportModal());
  }

  loadAutoExportConfig();
}
