/* Black Fawn Craft Icon System — Hand-Crafted Duotone-Line SVG Library (Zero Generic Emojis) */
(() => {
  "use strict";

  const ICONS = {
    // Core Navigation & Actions
    home: '<path d="M3 10.5L12 3l9 7.5" /><path d="M5.5 9.5V20a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1V9.5" fill="currentColor" fill-opacity="0.12" /><path d="M9.5 21v-6h5v6" />',
    printer: '<path d="M6 9V3h12v6" /><rect x="6" y="14" width="12" height="7" rx="1" fill="currentColor" fill-opacity="0.14" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><circle cx="17.5" cy="12" r="0.8" fill="currentColor" />',
    clipboard: '<rect x="5" y="4" width="14" height="17" rx="2" fill="currentColor" fill-opacity="0.12" /><path d="M9 2.5h6v3H9z" /><path d="M9 11h6M9 15h4" />',
    calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2" fill="currentColor" fill-opacity="0.12" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" /><circle cx="8.5" cy="14" r="1" fill="currentColor" /><circle cx="12" cy="14" r="1" fill="currentColor" /><circle cx="15.5" cy="14" r="1" fill="currentColor" />',
    globe: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12" /><path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18M12 3a13.5 13.5 0 0 0 0 18" />',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" fill-opacity="0.14" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /><circle cx="12" cy="16" r="1.2" fill="currentColor" />',
    sun: '<circle cx="12" cy="12" r="4" fill="currentColor" fill-opacity="0.16" /><path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />',
    moon: '<path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a6.7 6.7 0 0 0 11 11z" fill="currentColor" fill-opacity="0.15" />',
    save: '<path d="M5 3h11l4 4v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="currentColor" fill-opacity="0.12" /><path d="M8 3v5h7V3M8 21v-7h8v7" />',
    upload: '<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />',
    download: '<path d="M12 4v12M7.5 11.5L12 16l4.5-4.5" /><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />',
    shield: '<path d="M12 2.5l7.5 3v6.2c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V5.5L12 2.5z" fill="currentColor" fill-opacity="0.14" /><path d="M9 12l2 2 4-4" />',
    alert: '<path d="M10.3 3.9L2.5 17.5a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" fill="currentColor" fill-opacity="0.14" /><path d="M12 9.5v4.2" /><circle cx="12" cy="16.8" r="0.9" fill="currentColor" />',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2" fill="currentColor" fill-opacity="0.14" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />',
    message: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.4 0-2.8-.3-4-.9L3 20.5l1.4-5A8.5 8.5 0 1 1 21 11.5z" fill="currentColor" fill-opacity="0.12" />',
    camera: '<path d="M4 8h3l1.8-2.5h6.4L17 8h3a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 20 20H4a1.5 1.5 0 0 1-1.5-1.5v-9A1.5 1.5 0 0 1 4 8z" fill="currentColor" fill-opacity="0.12" /><circle cx="12" cy="13.5" r="3.2" />',
    image: '<rect x="3" y="4" width="18" height="16" rx="2" fill="currentColor" fill-opacity="0.12" /><circle cx="8.5" cy="9.5" r="1.4" fill="currentColor" /><path d="M21 16l-5-5-6 6-2.5-2.5L3 19" />',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1.2a2.3 2.3 0 0 0 1.6-3.9 2.2 2.2 0 0 1 1.6-3.6H18a3 3 0 0 0 3-3A7.5 7.5 0 0 0 12 3z" fill="currentColor" fill-opacity="0.12" /><circle cx="7.8" cy="10.5" r="1" fill="currentColor" /><circle cx="10.8" cy="7.5" r="1" fill="currentColor" /><circle cx="14.8" cy="8" r="1" fill="currentColor" />',
    sparkles: '<path d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.9L12 3z" fill="currentColor" fill-opacity="0.16" /><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8.8-2z" />',
    key: '<circle cx="8" cy="14" r="4" fill="currentColor" fill-opacity="0.14" /><path d="M11 11l8.5-8.5M16.5 5.5l2.5 2.5M14 8l2 2" />',
    map: '<path d="M3 6.5l6-2.5 6 2.5 6-2.5v13.5l-6 2.5-6-2.5-6 2.5V6.5z" fill="currentColor" fill-opacity="0.12" /><path d="M9 4v13.5M15 6.5V20" />',
    clock: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12" /><path d="M12 7v5l3.5 2" />',
    chart: '<path d="M4 20h16" /><rect x="5.5" y="11" width="3" height="9" rx="0.8" fill="currentColor" fill-opacity="0.18" /><rect x="10.5" y="7" width="3" height="13" rx="0.8" fill="currentColor" fill-opacity="0.18" /><rect x="15.5" y="4" width="3" height="16" rx="0.8" fill="currentColor" fill-opacity="0.18" />',
    trend: '<path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" />',
    sliders: '<path d="M4 7h16M4 12h16M4 17h16" /><circle cx="9" cy="7" r="2" fill="currentColor" /><circle cx="15" cy="12" r="2" fill="currentColor" /><circle cx="10" cy="17" r="2" fill="currentColor" />',
    folder: '<path d="M3 6.5a2 2 0 0 1 2-2h4.2l2 2.5H19a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.5z" fill="currentColor" fill-opacity="0.14" />',
    layers: '<path d="M12 3L3 8l9 5 9-5-9-5z" fill="currentColor" fill-opacity="0.16" /><path d="M3 13l9 5 9-5M3 17.5l9 5 9-5" />',
    bolt: '<path d="M13 2.5L4.5 13h6.5l-1 8.5L19.5 11H13l0-8.5z" fill="currentColor" fill-opacity="0.16" />',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.2 1 2.1h5c0-.9.3-1.6 1-2.1A6 6 0 0 0 12 3z" fill="currentColor" fill-opacity="0.14" />',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11z" fill="currentColor" fill-opacity="0.14" /><circle cx="12" cy="10" r="2.2" />',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2" fill="currentColor" fill-opacity="0.12" /><path d="M3.5 6.5L12 13l8.5-6.5" />',
    box: '<path d="M12 2.8L3.5 7.2v9.6L12 21.2l8.5-4.4V7.2L12 2.8z" fill="currentColor" fill-opacity="0.12" /><path d="M3.5 7.2L12 11.8l8.5-4.6M12 11.8v9.4" />',

    // Finance, Taxes & Commerce
    receipt: '<path d="M5 3v18l2.3-1.6L9.7 21 12 19.4 14.3 21l2.4-1.6L19 21V3H5z" fill="currentColor" fill-opacity="0.12" /><path d="M8.5 8h7M8.5 12h7M8.5 16h4.5" />',
    dollar: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12" /><path d="M14.8 9.2c0-1.2-1.2-2.2-2.8-2.2s-2.8 1-2.8 2.2c0 2.6 5.6 1.6 5.6 4.6 0 1.3-1.2 2.2-2.8 2.2s-2.8-.9-2.8-2.2M12 5.5v13" />',
    wallet: '<rect x="3" y="6" width="18" height="13" rx="2" fill="currentColor" fill-opacity="0.12" /><path d="M16 12.5h5v3h-5a1.5 1.5 0 0 1 0-3z" /><path d="M6 6V4.5a1.5 1.5 0 0 1 1.5-1.5h9" />',
    car: '<path d="M5 11l2-5h10l2 5" /><rect x="3" y="11" width="18" height="6.5" rx="2" fill="currentColor" fill-opacity="0.14" /><circle cx="7" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /><path d="M6.5 14h2M15.5 14h2" />',
    heart: '<path d="M12 20.5s-7.5-4.8-9-9.2C1.7 7.6 4.4 4.5 7.8 4.5c1.9 0 3.3 1 4.2 2.3.9-1.3 2.3-2.3 4.2-2.3 3.4 0 6.1 3.1 4.8 6.8-1.5 4.4-9 9.2-9 9.2z" fill="currentColor" fill-opacity="0.16" />',
    landmark: '<path d="M3 9.5L12 4l9 5.5H3z" fill="currentColor" fill-opacity="0.15" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 19.5h18" />',
    tag: '<path d="M20.2 12.2l-8 8a2 2 0 0 1-2.8 0l-6-6A2 2 0 0 1 3 12.8V5a2 2 0 0 1 2-2h7.8a2 2 0 0 1 1.4.6l6 6a2 2 0 0 1 0 2.6z" fill="currentColor" fill-opacity="0.14" /><circle cx="7.8" cy="7.8" r="1.3" fill="currentColor" />',
    calculator: '<rect x="5" y="3" width="14" height="18" rx="2" fill="currentColor" fill-opacity="0.12" /><rect x="8" y="6" width="8" height="3.2" rx="0.6" /><circle cx="8.5" cy="13" r="0.8" fill="currentColor" /><circle cx="12" cy="13" r="0.8" fill="currentColor" /><circle cx="15.5" cy="13" r="0.8" fill="currentColor" /><circle cx="8.5" cy="16.5" r="0.8" fill="currentColor" /><circle cx="12" cy="16.5" r="0.8" fill="currentColor" /><circle cx="15.5" cy="16.5" r="0.8" fill="currentColor" />',
    cart: '<circle cx="9.5" cy="19.5" r="1.4" fill="currentColor" /><circle cx="17.5" cy="19.5" r="1.4" fill="currentColor" /><path d="M3 4h2.5l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.2a1.5 1.5 0 0 0 1.5-1.1L20.5 8H6.5" fill="currentColor" fill-opacity="0.12" />',
    store: '<path d="M3.5 9.5L5 4h14l1.5 5.5a2.5 2.5 0 0 1-4.5 1.5 2.5 2.5 0 0 1-4 0 2.5 2.5 0 0 1-4 0 2.5 2.5 0 0 1-4.5-1.5z" fill="currentColor" fill-opacity="0.14" /><path d="M5 12v8h14v-8M9.5 20v-5h5v5" />',
    bag: '<path d="M6 8h12l1.2 11.5a1.5 1.5 0 0 1-1.5 1.5H6.3a1.5 1.5 0 0 1-1.5-1.5L6 8z" fill="currentColor" fill-opacity="0.14" /><path d="M9 8V6a3 3 0 0 1 6 0v2" />',

    // Tactical SAR, K9 & UAS
    compass: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.12" /><polygon points="15.8,8.2 13.7,13.7 8.2,15.8 10.3,10.3" fill="currentColor" fill-opacity="0.28" />',
    users: '<circle cx="9" cy="8" r="3.2" fill="currentColor" fill-opacity="0.14" /><path d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" /><circle cx="16.5" cy="9" r="2.4" /><path d="M16.5 14.5c2 0 3.7 1.3 4.2 3.8" />',
    award: '<circle cx="12" cy="9" r="5.5" fill="currentColor" fill-opacity="0.15" /><path d="M9 13.8L7.5 21l4.5-2.2L16.5 21 15 13.8" />',
    dog: '<path d="M6.5 10.5L5 5.5l4.2 2.2h5.6L19 5.5l-1.5 5c.9 1.1 1.5 2.4 1.5 3.8 0 3.2-3.1 5.7-7 5.7s-7-2.5-7-5.7c0-1.4.6-2.7 1.5-3.8z" fill="currentColor" fill-opacity="0.14" /><circle cx="9.5" cy="12.5" r="0.9" fill="currentColor" /><circle cx="14.5" cy="12.5" r="0.9" fill="currentColor" /><path d="M10.5 15.6c.8.7 2.2.7 3 0" />',
    drone: '<circle cx="6" cy="6" r="2.5" fill="currentColor" fill-opacity="0.16" /><circle cx="18" cy="6" r="2.5" fill="currentColor" fill-opacity="0.16" /><circle cx="6" cy="18" r="2.5" fill="currentColor" fill-opacity="0.16" /><circle cx="18" cy="18" r="2.5" fill="currentColor" fill-opacity="0.16" /><path d="M8 8l2.5 2.5M16 8l-2.5 2.5M8 16l2.5-2.5M16 16l-2.5-2.5" /><rect x="10" y="10" width="4" height="4" rx="1" fill="currentColor" fill-opacity="0.25" />',
    toolbox: '<rect x="3" y="8" width="18" height="12" rx="2" fill="currentColor" fill-opacity="0.14" /><path d="M8.5 8V5.5A1.5 1.5 0 0 1 10 4h4a1.5 1.5 0 0 1 1.5 1.5V8M3 13h18M10 13v2.5h4V13" />',
    siren: '<path d="M6 17v-4a6 6 0 1 1 12 0v4" fill="currentColor" fill-opacity="0.16" /><rect x="4" y="17" width="16" height="3" rx="1" /><path d="M12 2.5v2M4.5 6.5l1.5 1.5M19.5 6.5L18 8" />',

    // Social Media (Crisp Minimal Marks)
    facebook: '<path d="M14.5 20v-7.5h2.6l.4-3h-3V7.6c0-.9.3-1.6 1.6-1.6h1.5V3.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 4v2.3H9v3h2.5V20h3z" fill="currentColor" fill-opacity="0.16" />',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5" fill="currentColor" fill-opacity="0.12" /><circle cx="12" cy="12" r="3.8" /><circle cx="17" cy="7" r="0.9" fill="currentColor" />',
    tiktok: '<path d="M14.5 4v10.2a3.6 3.6 0 1 1-2.6-3.4" /><path d="M14.5 4c.8 2.4 2.6 3.8 5 4" />',
    youtube: '<rect x="2.8" y="6" width="18.4" height="12" rx="3.2" fill="currentColor" fill-opacity="0.14" /><polygon points="10.2,9.3 15.5,12 10.2,14.7" fill="currentColor" />',
    x: '<path d="M4.5 4.5l15 15M19.5 4.5l-15 15" />',

    // Maker Studio (Bakery & Craft)
    bakery: '<path d="M5.5 11.5h13l-1.3 7.5a2 2 0 0 1-2 1.6H8.8a2 2 0 0 1-2-1.6l-1.3-7.5z" fill="currentColor" fill-opacity="0.15" /><path d="M5 11.5a3.5 3.5 0 0 1 2.2-6 4.2 4.2 0 0 1 9.6 0 3.5 3.5 0 0 1 2.2 6" />',
    craft: '<circle cx="12" cy="12" r="7.5" fill="currentColor" fill-opacity="0.13" /><path d="M6.5 9.5c3.5 1.8 7.5 1.8 11 0M6.5 14.5c3.5-1.8 7.5-1.8 11 0M9.5 5.2c1.2 4.2 1.2 9.4 0 13.6" />',
    candle: '<rect x="8" y="10" width="8" height="11" rx="1.5" fill="currentColor" fill-opacity="0.15" /><path d="M12 3c1.6 1.8 2.2 3.1 2.2 4.2a2.2 2.2 0 1 1-4.4 0C9.8 6.1 10.4 4.8 12 3z" fill="currentColor" fill-opacity="0.25" />',

    // PawStudio (Pet Sitter & Groomer)
    paw: '<ellipse cx="12" cy="15.2" rx="4.2" ry="3.5" fill="currentColor" fill-opacity="0.18" /><circle cx="6.5" cy="10.5" r="1.7" fill="currentColor" fill-opacity="0.2" /><circle cx="10" cy="7.5" r="1.7" fill="currentColor" fill-opacity="0.2" /><circle cx="14" cy="7.5" r="1.7" fill="currentColor" fill-opacity="0.2" /><circle cx="17.5" cy="10.5" r="1.7" fill="currentColor" fill-opacity="0.2" />',
    bath: '<path d="M4 12h16v2.5a4.5 4.5 0 0 1-4.5 4.5h-7A4.5 4.5 0 0 1 4 14.5V12z" fill="currentColor" fill-opacity="0.15" /><path d="M6 12V6.5a2.5 2.5 0 0 1 5 0v.5M7 19l-1 2M17 19l1 2" />',
    scissors: '<circle cx="6.5" cy="7.5" r="2.5" fill="currentColor" fill-opacity="0.14" /><circle cx="6.5" cy="16.5" r="2.5" fill="currentColor" fill-opacity="0.14" /><path d="M8.7 9L19.5 16.5M8.7 15L19.5 7.5" />',
    pill: '<path d="M8.5 5.5l10 10a4.2 4.2 0 0 1-6 6l-10-10a4.2 4.2 0 1 1 6-6z" fill="currentColor" fill-opacity="0.14" /><path d="M9.5 14.5l5-5" />',
    medical: '<rect x="3.5" y="5.5" width="17" height="14" rx="2" fill="currentColor" fill-opacity="0.14" /><path d="M9 5.5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.5M12 9.5v6M9 12.5h6" />',
    bowl: '<path d="M4 11h16l-1.5 6.5a2 2 0 0 1-2 1.5h-9a2 2 0 0 1-2-1.5L4 11z" fill="currentColor" fill-opacity="0.15" /><path d="M7.5 11c.5-2 2-3.2 4.5-3.2s4 1.2 4.5 3.2" />',
    syringe: '<path d="M18 3l3 3M16.5 4.5l3 3M14 7l3 3M6.5 14.5l7.5-7.5 3 3-7.5 7.5H6.5v-3z" fill="currentColor" fill-opacity="0.14" /><path d="M6.5 17.5L3 21" />',
    walk: '<circle cx="13.5" cy="4.8" r="1.8" fill="currentColor" fill-opacity="0.18" /><path d="M9.5 20.5l2-5.5 2.5 2.2v3.3M11.5 15l1.5-5.2-3.5 1.7-1.5 2.8M13 9.8l3 2.2 2.5-.5" />',
    droplet: '<path d="M12 3.5S6 10.2 6 14.5a6 6 0 0 0 12 0C18 10.2 12 3.5 12 3.5z" fill="currentColor" fill-opacity="0.16" />'
  };

  function renderIcon(name, extraClass = "") {
    const inner = ICONS[name] || ICONS.compass;
    const cls = extraClass ? `bf-ic ${extraClass}` : "bf-ic";
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
  }

  function hydrateIcons(root = document) {
    root.querySelectorAll("i[data-icon]").forEach((el) => {
      const name = el.getAttribute("data-icon");
      const cls = el.getAttribute("data-icon-class") || "";
      el.outerHTML = renderIcon(name, cls);
    });
  }

  window.BF_ICONS = ICONS;
  window.BF_ICON = renderIcon;
  window.BF_HYDRATE_ICONS = hydrateIcons;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => hydrateIcons());
  } else {
    hydrateIcons();
  }
})();
