/* ==========================================================================
   Black Fawn Reseller Accounting Dashboard Logic (v2.5)
   - 2026 Split IRS Mileage ($0.725 H1 / $0.76 H2)
   - Exact 2026 Marketplace Fees (fixed fees, Poshmark <$15, FB $0.80 min)
   - Goodwill Bins / Bulk Lot Cost Splitter
   - Returns (Line 2), Beginning Inventory (Line 33), Personal Use (Line 36b)
   - 1099-K Gross-vs-Net Reconciliation
   - Receipt Photo Vault + Lightbox
   - White-Label Custom Logo + Full Live Color Theme Studio
   - Easy 5-Step Interactive Tutorial
   - Email Alerts (Direct SMTP + 1-Click Mail App + iPhone/iPad .ics Calendar)
   ========================================================================== */

(() => {
  "use strict";

  const LOCAL_STORAGE_KEY = "blackfawn_reseller_dashboard_v25";

  const DEFAULT_PLATFORM_FEES = {
    vinted: 0.0,
    depop: 0.033,
    etsy: 0.095,
    facebook: 0.1,
    ebay: 0.136,
    poshmark: 0.2,
    mercari: 0.1,
    whatnot: 0.109,
    local: 0.0,
  };

  const PLATFORM_LABELS = {
    vinted: "Vinted",
    depop: "Depop",
    etsy: "Etsy",
    facebook: "Facebook",
    ebay: "eBay",
    poshmark: "Poshmark",
    mercari: "Mercari",
    whatnot: "Whatnot Live",
    local: "Local / Cash",
  };

  const SEASONS = {
    january: "Winter (New Year & Winter Clearance)",
    february: "Winter (Valentine's Day & Gifts)",
    march: "Spring (St. Patrick's & Spring Break)",
    april: "Spring (Easter & Spring Decor)",
    may: "Spring (Mother's Day & Graduation)",
    june: "Summer (Father's Day & Summer Vintage)",
    july: "Summer (4th of July & Summer Apparel)",
    august: "Summer (Back to School & Dorm Decor)",
    september: "Fall (Early Fall & Sweaters)",
    october: "Fall (Halloween & Autumn Decor)",
    november: "Fall (Thanksgiving & Holiday Prep)",
    december: "Winter (Christmas & Gift Rush)",
  };

  const THEME_PRESETS = [
    {
      id: "black-fawn",
      name: "Black Fawn Forest",
      colors: { forest: "#183129", copper: "#B86B43", bg: "#F6F2EA", surface: "#FFFFFF", profit: "#177854", ink: "#1C2320" },
      vibe: { banner_style: "botanical", sticker_pack: "none", font_style: "editorial", card_radius: "soft", bg_pattern: "solid", dark_mode: false },
    },
    {
      id: "carbon-steel",
      name: "Carbon & Steel (Tech / Auto)",
      colors: { forest: "#242C36", copper: "#547AA5", bg: "#F1F3F6", surface: "#FFFFFF", profit: "#1B7A56", ink: "#181E25" },
      vibe: { banner_style: "steel", sticker_pack: "none", font_style: "modern", card_radius: "sharp", bg_pattern: "solid", dark_mode: false },
    },
    {
      id: "obsidian-pro",
      name: "Obsidian Pro (Dark Mode)",
      colors: { forest: "#283442", copper: "#6492BD", bg: "#15191E", surface: "#1F252C", profit: "#2FB17F", ink: "#E6EBF0" },
      vibe: { banner_style: "steel", sticker_pack: "none", font_style: "modern", card_radius: "sharp", bg_pattern: "solid", dark_mode: true },
    },
    {
      id: "nordic-minimal",
      name: "Nordic Navy Minimal",
      colors: { forest: "#22324A", copper: "#6B829E", bg: "#F4F6F9", surface: "#FFFFFF", profit: "#1D7A58", ink: "#182230" },
      vibe: { banner_style: "navy", sticker_pack: "none", font_style: "modern", card_radius: "sharp", bg_pattern: "solid", dark_mode: false },
    },
    {
      id: "bookshop-oak",
      name: "Bookshop Oak (Books / Media)",
      colors: { forest: "#47352A", copper: "#AE7D51", bg: "#F7F3EC", surface: "#FFFFFF", profit: "#237353", ink: "#28201B" },
      vibe: { banner_style: "coffee", sticker_pack: "none", font_style: "editorial", card_radius: "soft", bg_pattern: "solid", dark_mode: false },
    },
    {
      id: "soft-sage",
      name: "Soft Sage & Linen",
      colors: { forest: "#4A6655", copper: "#B49272", bg: "#F6F5EF", surface: "#FFFFFF", profit: "#2B7A57", ink: "#242D28" },
      vibe: { banner_style: "matcha", sticker_pack: "none", font_style: "cozy", card_radius: "soft", bg_pattern: "solid", dark_mode: false },
    },
    {
      id: "dusty-rose",
      name: "Dusty Rose (Muted)",
      colors: { forest: "#7E5060", copper: "#BD8898", bg: "#FAF6F7", surface: "#FFFFFF", profit: "#277A5A", ink: "#2E2126" },
      vibe: { banner_style: "coquette", sticker_pack: "none", font_style: "editorial", card_radius: "soft", bg_pattern: "solid", dark_mode: false },
    },
    {
      id: "soft-wisteria",
      name: "Soft Wisteria (Muted)",
      colors: { forest: "#544D73", copper: "#8F85B3", bg: "#F7F6FA", surface: "#FFFFFF", profit: "#26785A", ink: "#242130" },
      vibe: { banner_style: "lavender", sticker_pack: "none", font_style: "cozy", card_radius: "soft", bg_pattern: "solid", dark_mode: false },
    },
  ];

  const STICKER_PACKS = {
    none: { badge: "", burst: ["✨", "💸", "🎉", "⭐"] },
    woodland: { badge: "🦌✨", burst: ["🦌", "✨", "🍂", "💸", "🌿"] },
    bows: { badge: "🎀✨", burst: ["🎀", "🩷", "✨", "🛍️", "💸"] },
    matcha: { badge: "🍵✨", burst: ["🍵", "🌿", "✨", "💚", "💸"] },
    florals: { badge: "🌸✨", burst: ["🌸", "🌷", "✨", "🌼", "💸"] },
    cherry: { badge: "🍒✨", burst: ["🍒", "⭐", "✨", "❤️", "💸"] },
    y2k: { badge: "🦋✨", burst: ["🦋", "💫", "✨", "🩵", "💸"] },
  };

  const CUTE_MANTRAS = [
    "Every thrift find is a little treasure — keep shining!",
    "One cute flip at a time builds your dream business!",
    "Good vibes, great finds, and stress-free taxes!",
    "Curated with love, priced for real profit!",
    "Your eye for vintage is your superpower!",
    "Small consistent listings create big monthly paydays!",
    "Turning secondhand gems into first-class freedom!",
  ];

  const DEFAULT_VIBE = {
    greeting_name: "Autumn",
    shop_mantra: "Every thrift find is a little treasure — keep shining!",
    show_hero_banner: true,
    show_stage_quote: true,
    auto_stage_quote: true,
    banner_style: "botanical",
    custom_banner: "",
    sticker_pack: "woodland",
    font_style: "editorial",
    card_radius: "soft",
    bg_pattern: "solid",
    monthly_goal: 500,
    show_goal_widget: true,
    show_shop_care: true,
    auto_shop_care: true,
    goal_companion: "fawn",
    sale_celebration: true,
    dark_mode: false,
    care_date: "",
    care_checks: [],
    care_notes: {},
    custom_tasks: [],
  };

  const DEFAULT_THEME_COLORS = { forest: "#183129", copper: "#B86B43", bg: "#F6F2EA", surface: "#FFFFFF", profit: "#177854", ink: "#1C2320" };

  const DEFAULT_ALERTS = {
    alert_email: "",
    quarterly_reminders: true,
    weekly_digest: false,
    alert_1099k: true,
    tax_jar_threshold: 250,
    smtp_host: "smtp.gmail.com",
    smtp_port: 587,
    smtp_user: "",
    smtp_password: "",
    smtp_password_set: false,
    smtp_use_ssl: false,
  };

  const DEFAULT_PAYOUT_SPLIT = {
    enabled: true,
    owner_pct: 45,
    reinvest_pct: 30,
    tax_pct: 25,
    team_pct: 0,
  };

  const DEFAULT_SETTINGS = {
    business_name: "Black Fawn Trading LLC",
    owner_name: "Autumn Dalman",
    tax_year: 2026,
    estimated_tax_rate: 0.25,
    mileage_rate: 0.76,
    auto_2026_mileage: true,
    beginning_inventory: 0,
    state_1099k_threshold: 20000,
    home_total_sqft: 1800,
    office_sqft: 180,
    internet_business_pct: 40,
    phone_business_pct: 30,
    home_office_method: "auto",
    platform_fees: { ...DEFAULT_PLATFORM_FEES },
    custom_logo: "",
    theme_preset: "black-fawn",
    theme_colors: { ...DEFAULT_THEME_COLORS },
    vibe: { ...DEFAULT_VIBE },
    alerts: { ...DEFAULT_ALERTS },
    payout_split: { ...DEFAULT_PAYOUT_SPLIT },
    tutorial_seen: false,
  };

  const TUTORIAL_STEPS = [
    {
      icon: "📸",
      title: "1. Snap & Add Thrifted Items",
      view: "inventory",
      body: "Tap '+ Add Item w/ Photo' to take a picture right from your iPhone or iPad camera. Enter your buy cost, optional prep/repair cost, and weight in ounces—the dashboard automatically picks your shipping label tier and calculates exact 2026 marketplace fees.",
      tips: [
        "Use 'In Stock' for unphotographed items, 'Listed' once posted, and tap 'Mark Sold' when an item sells.",
        "If an order is refunded later, switch status to 'Returned / Refunded' so IRS Line 2 stays accurate.",
      ],
    },
    {
      icon: "🧺",
      title: "2. Split Multi-Item Thrift Hauls in Seconds",
      view: "inventory",
      body: "Bought several items on one Goodwill receipt, a garage sale box, or an estate lot? Open 'Split Multi-Item Haul', enter the total receipt paid and how many pieces you got, and batch-add every item with exact IRS COGS split automatically.",
      tips: [
        "Paste item names one per line or leave blank to auto-number them and rename later.",
        "Unsold items stay in Ending Inventory until the year they sell—just like IRS Schedule C Part III requires.",
      ],
    },
    {
      icon: "🧾",
      title: "3. Save Fading Receipts & Home-Office Write-Offs",
      view: "writeoffs",
      body: "Thermal receipts from thrift stores and Walmart fade blank fast. Attach a receipt photo right when you log supplies or utility bills! Plus, enter your Home Sq Ft and dedicated Inventory Room Sq Ft to compare Form 8829 Actual % vs. IRS Simplified ($5/sq ft).",
      tips: [
        "Log monthly Internet & Phone bills under Line 25 with your business-use percentage.",
        "Tap any 🧾 Receipt badge later to view the full-size photo anytime.",
      ],
    },
    {
      icon: "🚗",
      title: "4. Track Gas Mileage at 2026 IRS Split Rates",
      view: "mileage",
      body: "Every trip to Goodwill, estate sales, or the Post Office lowers your tax bill. Tap a quick destination chip, enter one-way miles, check 'Round Trip ×2', and the app auto-applies the 2026 IRS split rate ($0.725/mi Jan–Jun, $0.76/mi Jul–Dec).",
      tips: [
        "Every logged trip displays both the IRS deduction AND estimated tax dollars knocked off.",
      ],
    },
    {
      icon: "🎨",
      title: "5. Customize Logo & Colors, Set Alerts & Export Taxes",
      view: "customize",
      body: "Make this dashboard truly yours in Brand & Alerts! Upload your own business logo, change colors on everything, add IRS quarterly tax alarms to your iPhone Calendar (.ics), set up email alerts, and export a 1-click IRS Schedule C CSV or printable PDF at tax time.",
      tips: [
        "Your uploaded logo even prints on your IRS Schedule C Cheat-Sheet header!",
        "Re-open this tutorial anytime by clicking '?' in the sidebar or top bar.",
      ],
    },
  ];

  let state = {
    items: [],
    supplies: [],
    utilities: [],
    mileage: [],
    receipts: [],
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
  };

  let useBackend = false;
  let activeView = "overview";
  let statusFilter = "all";
  let vaultFilter = "all";
  let pendingPhotoDataUrl = "";
  let clearExistingPhoto = false;
  let shippingManuallyEdited = false;
  let pendingSupReceiptDataUrl = "";
  let pendingUtilReceiptDataUrl = "";
  let pendingItemReceiptDataUrl = "";
  let pendingLotReceiptDataUrl = "";
  let pendingShoeboxPhotoDataUrl = "";
  let tutorialStepIdx = 0;
  let activeStoryItem = null;
  let calcMode = "test"; // test | goal

  const $ = (id) => document.getElementById(id);
  const ic = (name, cls = "") => (window.BF_ICON ? window.BF_ICON(name, cls) : "");

  // ---------- Helpers ----------

  function money(n) {
    const val = Number(n) || 0;
    const sign = val < 0 ? "-" : "";
    return `${sign}$${Math.abs(val).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function round2(n) {
    return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
  }

  function round1(n) {
    return Math.round((Number(n) + Number.EPSILON) * 10) / 10;
  }

  function todayStr() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function currentMonthStr() {
    return todayStr().slice(0, 7);
  }

  function monthNameFromDate(dateStr) {
    if (!dateStr || dateStr.length < 7) return "";
    const monthNum = parseInt(dateStr.slice(5, 7), 10);
    const names = [
      "january", "february", "march", "april", "may", "june",
      "july", "august", "september", "october", "november", "december",
    ];
    return names[monthNum - 1] || "";
  }

  function shippingTierForWeight(oz) {
    const w = Math.max(0, Number(oz) || 0);
    if (w <= 4) return { tier: "Extra Small (Under 4 oz)", cost: 4.25 };
    if (w <= 8) return { tier: "Small (4 to 8 oz)", cost: 4.85 };
    if (w <= 16) return { tier: "Medium (Under 1 lb)", cost: 5.75 };
    return { tier: "Large (Over 1 lb)", cost: 7.95 };
  }

  function mileageRateForDate(dateStr, settings = state.settings) {
    if (settings.auto_2026_mileage !== false && dateStr && dateStr.length >= 10) {
      const d = dateStr.slice(0, 10);
      if (d >= "2026-01-01" && d <= "2026-06-30") return 0.725;
      if (d >= "2026-07-01" && d <= "2026-12-31") return 0.76;
      if (d >= "2025-01-01" && d <= "2025-12-31") return 0.70;
    }
    return Number(settings.mileage_rate) || 0.76;
  }

  function calculatePlatformFee(platform, soldPrice, shippingCost, buyerPaidShipping) {
    const fees = state.settings.platform_fees || DEFAULT_PLATFORM_FEES;
    const p = (platform || "ebay").toLowerCase();
    const sale = Math.max(0, Number(soldPrice) || 0);
    const ship = buyerPaidShipping ? Math.max(0, Number(shippingCost) || 0) : 0;
    const orderTotal = sale + ship;

    if (sale <= 0) return { rate: Number(fees[p] ?? 0), dollars: 0, note: "" };

    if (p === "ebay") {
      const rate = Number(fees.ebay ?? 0.136);
      const fixed = sale <= 10 ? 0.30 : 0.40;
      return { rate, dollars: round2(orderTotal * rate + fixed), note: `13.6% + $${fixed.toFixed(2)}` };
    }
    if (p === "etsy") {
      const rate = Number(fees.etsy ?? 0.095);
      return { rate, dollars: round2(orderTotal * rate + 0.45), note: "9.5% + $0.45" };
    }
    if (p === "depop") {
      const rate = Number(fees.depop ?? 0.033);
      return { rate, dollars: round2(orderTotal * rate + 0.45), note: "3.3% + $0.45" };
    }
    if (p === "poshmark") {
      if (sale < 15) return { rate: round2(2.95 / sale), dollars: 2.95, note: "Flat $2.95 (<$15)" };
      const rate = Number(fees.poshmark ?? 0.20);
      return { rate, dollars: round2(sale * rate), note: "20%" };
    }
    if (p === "facebook") {
      const rate = Number(fees.facebook ?? 0.10);
      const dollars = round2(Math.max(0.80, orderTotal * rate));
      return { rate, dollars, note: dollars === 0.80 ? "$0.80 min" : "10%" };
    }
    if (p === "mercari") {
      const rate = Number(fees.mercari ?? 0.10);
      return { rate, dollars: round2(orderTotal * rate), note: "10% flat" };
    }
    if (p === "whatnot") {
      const commission = sale * 0.08;
      const processing = orderTotal * 0.029 + 0.30;
      return { rate: 0.109, dollars: round2(commission + processing), note: "8% + 2.9% + $0.30" };
    }
    const rate = Number(fees[p] ?? 0);
    return { rate, dollars: round2(sale * rate), note: rate === 0 ? "0% fee" : `${(rate * 100).toFixed(1)}%` };
  }

  function uid(prefix) {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}${Date.now().toString(36).slice(-4)}`;
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3000);
  }

  // ---------- Live Color Theme Engine ----------

  function hexToRgb(hex) {
    const clean = String(hex || "").replace("#", "");
    if (clean.length !== 6) return { r: 24, g: 49, b: 41 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16),
    };
  }

  function mixHex(hex1, hex2, weight) {
    const a = hexToRgb(hex1);
    const b = hexToRgb(hex2);
    const r = Math.round(a.r * (1 - weight) + b.r * weight);
    const g = Math.round(a.g * (1 - weight) + b.g * weight);
    const bl = Math.round(a.b * (1 - weight) + b.b * weight);
    return "#" + [r, g, bl].map((v) => v.toString(16).padStart(2, "0")).join("");
  }

  function isHexDark(hex) {
    const { r, g, b } = hexToRgb(hex);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.42;
  }

  function applyThemeColors(colors, forceDark = false) {
    const raw = { ...DEFAULT_THEME_COLORS, ...(colors || {}) };
    const bgIsAlreadyDark = isHexDark(raw.bg);
    const isDark = Boolean(forceDark || bgIsAlreadyDark);

    // If user flipped quick Dark Mode on while using a light preset, shift canvas to Candlelit Cocoa
    const c =
      isDark && !bgIsAlreadyDark
        ? {
            ...raw,
            bg: "#181412",
            surface: "#231D1A",
            ink: "#F5ECE2",
            profit: "#62C799",
          }
        : raw;

    const root = document.documentElement.style;
    root.setProperty("--forest", c.forest);
    root.setProperty("--forest-2", mixHex(c.forest, "#FFFFFF", 0.14));
    root.setProperty("--forest-soft", isDark ? mixHex(c.surface, c.copper, 0.16) : mixHex(c.forest, "#FFFFFF", 0.89));
    root.setProperty("--copper", c.copper);
    root.setProperty("--copper-soft", isDark ? mixHex(c.surface, c.copper, 0.2) : mixHex(c.copper, "#FFFFFF", 0.90));
    root.setProperty("--bg", c.bg);
    root.setProperty("--bg-subtle", isDark ? mixHex(c.bg, "#FFFFFF", 0.08) : mixHex(c.bg, c.ink, 0.06));
    root.setProperty("--surface", c.surface);
    root.setProperty("--surface-warm", isDark ? mixHex(c.surface, "#FFFFFF", 0.05) : mixHex(c.surface, c.bg, 0.35));
    root.setProperty("--border", isDark ? mixHex(c.surface, "#FFFFFF", 0.13) : mixHex(c.bg, c.ink, 0.13));
    root.setProperty("--border-strong", isDark ? mixHex(c.surface, "#FFFFFF", 0.24) : mixHex(c.bg, c.ink, 0.23));
    root.setProperty("--profit", c.profit);
    root.setProperty("--profit-bg", isDark ? mixHex(c.surface, c.profit, 0.2) : mixHex(c.profit, "#FFFFFF", 0.88));
    root.setProperty("--ink", c.ink);
    root.setProperty("--ink-2", isDark ? mixHex(c.ink, c.surface, 0.22) : mixHex(c.ink, c.surface, 0.26));
    root.setProperty("--muted", isDark ? mixHex(c.ink, c.surface, 0.44) : mixHex(c.ink, c.surface, 0.48));

    const metaTheme = $("metaThemeColor");
    if (metaTheme) metaTheme.setAttribute("content", isDark ? c.bg : c.forest);
  }

  function applyVibeStyles(vibe) {
    const v = { ...DEFAULT_VIBE, ...(vibe || {}) };
    const b = document.body;
    b.classList.remove("font-editorial", "font-cozy", "font-modern");
    b.classList.add(`font-${v.font_style || "editorial"}`);

    b.classList.remove("radius-sharp", "radius-soft", "radius-pillowy");
    b.classList.add(`radius-${v.card_radius || "soft"}`);

    b.classList.remove("bg-solid", "bg-dots", "bg-gingham", "bg-grid");
    b.classList.add(`bg-${v.bg_pattern || "solid"}`);

    const isDark = Boolean(v.dark_mode || isHexDark(state.settings.theme_colors?.bg));
    b.classList.toggle("dark-candlelit", isDark);
    const moonIcon = isDark ? "☀️" : "🌙";
    if ($("sidebarDarkModeBtn")) $("sidebarDarkModeBtn").textContent = moonIcon;
    if ($("mobileDarkModeBtn")) $("mobileDarkModeBtn").textContent = moonIcon;
  }

  function triggerSaleCelebration(force = false) {
    const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
    if (!force && !v.sale_celebration) return;
    const layer = $("confettiLayer");
    if (!layer) return;
    const pack = STICKER_PACKS[v.sticker_pack] || STICKER_PACKS.woodland;
    const icons = pack.burst;
    layer.innerHTML = "";
    for (let i = 0; i < 24; i++) {
      const span = document.createElement("span");
      span.className = "confetti-piece";
      span.textContent = icons[i % icons.length];
      span.style.left = `${4 + Math.random() * 92}%`;
      span.style.animationDelay = `${(Math.random() * 0.45).toFixed(2)}s`;
      span.style.fontSize = `${1.15 + Math.random() * 0.7}rem`;
      layer.appendChild(span);
    }
    setTimeout(() => {
      layer.innerHTML = "";
    }, 2500);
  }

  let bloomSelectedPeriod = "";

  const GOAL_STAGE_UNLOCKS = {
    fawn: [
      { at: 0, title: "Quiet Woodland Meadow", unlock: "Mossy Meadow" },
      { at: 1, title: "Clear Woodland Brook", unlock: "Woodland Stream" },
      { at: 15, title: "Wild Berries & Clover", unlock: "Sweet Wild Berries" },
      { at: 30, title: "Baby Black Fawn Arrived!", unlock: "Baby Black Fawn" },
      { at: 45, title: "Signature Golden Spots!", unlock: "4 Golden Fawn Spots & Tail" },
      { at: 60, title: "Woodland Flower Garland", unlock: "Flower Collar & Smile" },
      { at: 75, title: "Golden Antlers & Butterfly", unlock: "Golden Antlers & Butterfly" },
      { at: 100, title: "Black Fawn — Goal Crushed!", unlock: "Starlight Crown & Halo" },
    ],
    flower: [
      { at: 0, title: "Planted Seed", unlock: "Smiling Pot & Seed" },
      { at: 1, title: "Green Stem Sprouted", unlock: "Green Stem" },
      { at: 15, title: "First Leaf Unfurled", unlock: "Left Leaf" },
      { at: 30, title: "Second Leaf Unfurled", unlock: "Right Leaf" },
      { at: 45, title: "Sunny Center Formed", unlock: "Smiling Flower Center" },
      { at: 60, title: "First Petals Opened", unlock: "First 3 Petals" },
      { at: 75, title: "Full Petal Ring", unlock: "All 6 Golden Petals" },
      { at: 100, title: "Full Golden Bloom!", unlock: "Golden Halo & Sparkles" },
    ],
    dog: [
      { at: 0, title: "Empty Food Dish", unlock: "Food Dish Ready" },
      { at: 1, title: "Fresh Water Bowl", unlock: "Blue Water Bowl" },
      { at: 15, title: "Crunchy Kibble Scooped", unlock: "Crunchy Kibble" },
      { at: 30, title: "Baby Pug Arrived!", unlock: "Chubby Baby Pug" },
      { at: 45, title: "Curly Tail & Happy Pug", unlock: "Growing Pug + Curly Tail" },
      { at: 60, title: "Red Collar & Gold Tag", unlock: "Red Collar & Gold Tag" },
      { at: 75, title: "Giant Treat Bone!", unlock: "Crunchy Treat Bone" },
      { at: 100, title: "Pug King — Goal Crushed!", unlock: "Heart & Gold Crown" },
    ],
    cat: [
      { at: 0, title: "Plush Empty Cushion", unlock: "Soft Cushion" },
      { at: 1, title: "Warm Milk Saucer", unlock: "Milk Saucer" },
      { at: 15, title: "Cozy Yarn Ball", unlock: "Yarn Ball Toy" },
      { at: 30, title: "Kawaii Kitten Arrived!", unlock: "Chubby Baby Kitten" },
      { at: 45, title: "Ribbon Collar & Bell", unlock: "Ribbon Collar & Bell" },
      { at: 60, title: "Happy Purring Cat", unlock: "Curled Tail & Purr Smile" },
      { at: 75, title: "Golden Fish Treat!", unlock: "Golden Fish Treat" },
      { at: 100, title: "Purr-fect Goal Crushed!", unlock: "Heart & Royal Crown" },
    ],
    tree: [
      { at: 0, title: "Planted Acorn", unlock: "Acorn in Soil" },
      { at: 1, title: "Sapling Trunk Rising", unlock: "Oak Trunk" },
      { at: 15, title: "First Branch & Leaves", unlock: "Left Branch" },
      { at: 30, title: "Second Branch Growing", unlock: "Right Branch" },
      { at: 45, title: "Upper Canopy Forming", unlock: "Canopy Center" },
      { at: 60, title: "Lush Full Oak Crown", unlock: "Full Leafy Crown" },
      { at: 75, title: "Woodland Bird Perched", unlock: "Woodland Bluebird" },
      { at: 100, title: "Mighty Oak in Bloom!", unlock: "Golden Blossoms" },
    ],
  };

  function getCompanionStageInfo(companion, pct) {
    const key = GOAL_STAGE_UNLOCKS[companion] ? companion : "flower";
    const steps = GOAL_STAGE_UNLOCKS[key];
    let cur = steps[0];
    let next = null;
    for (let i = 0; i < steps.length; i++) {
      if (pct >= steps[i].at) {
        cur = steps[i];
        next = steps[i + 1] || null;
      }
    }
    return { key, stageTitle: cur.title, nextPct: next ? next.at : null, nextUnlock: next ? next.unlock : null };
  }

  // Piece-by-piece progressive builder for all 8 Goal Companions (4 Cute/Cozy + 4 Builds/Gear)
  function buildGoalCompanion(companion, pct) {
    const p = Math.max(0, Math.min(100, Number(pct) || 0));
    const info = getCompanionStageInfo(companion, p);
    const key = info.key;

    // 0. SIGNATURE SUPER-CUTE BLACK FAWN (Meadow -> Woodland Brook -> Wild Berries -> Baby Black Fawn -> 4 Signature Golden Spots -> Floral Garland -> Golden Antlers & Butterfly -> Starlight Crown)
    if (key === "fawn") {
      let layers = `
        <ellipse cx="80" cy="144" rx="64" ry="9" fill="var(--border-strong)" opacity="0.32" />
        <!-- Soft Woodland Meadow Hill -->
        <path d="M14 136 Q80 116 146 136 L146 148 L14 148 Z" fill="#6E9970" opacity="0.72" />
        <path d="M24 138 Q80 123 136 138" fill="none" stroke="#4D7851" stroke-width="1.6" opacity="0.5" />
        <!-- Tiny Meadow Grass Tufts -->
        <path d="M30 136 Q28 128 24 127 M30 136 Q33 128 36 127" fill="none" stroke="#3D6B44" stroke-width="1.8" stroke-linecap="round" />
        <path d="M128 136 Q126 128 122 127 M128 136 Q131 128 134 127" fill="none" stroke="#3D6B44" stroke-width="1.8" stroke-linecap="round" />
      `;
      if (p >= 1) {
        layers += `
          <!-- Sparkling Woodland Brook (Left) -->
          <ellipse cx="38" cy="136" rx="22" ry="6.5" fill="#8CCAE2" stroke="#3A6E82" stroke-width="1.5" />
          <path d="M26 135 Q36 132.5 47 135.5" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity="0.85" />
        `;
      }
      if (p >= 15) {
        layers += `
          <!-- Wild Berries & Clover Patch (Right) -->
          <ellipse cx="122" cy="133" rx="14" ry="8" fill="#3B7A54" stroke="#183129" stroke-width="1.5" />
          <circle cx="116" cy="131" r="3" fill="#D95D67" />
          <circle cx="123" cy="128" r="3.2" fill="#E87A5D" />
          <circle cx="129" cy="132" r="2.8" fill="#D95D67" />
          <circle cx="115" cy="130" r="0.9" fill="#FFFFFF" opacity="0.8" />
          <circle cx="122" cy="127" r="0.9" fill="#FFFFFF" opacity="0.8" />
        `;
      }
      if (p >= 30 && p < 45) {
        layers += `
          <!-- Tiny Cute Baby Black Fawn -->
          <ellipse cx="80" cy="112" rx="18" ry="13" fill="#2A2D32" stroke="#141619" stroke-width="2.1" />
          <!-- Delicate Little Legs & Hooves -->
          <rect x="67" y="118" width="5" height="16" rx="2.5" fill="#23262A" stroke="#141619" stroke-width="1.6" />
          <rect x="88" y="118" width="5" height="16" rx="2.5" fill="#23262A" stroke="#141619" stroke-width="1.6" />
          <rect x="67" y="130" width="5" height="4" rx="1.5" fill="#D4A359" />
          <rect x="88" y="130" width="5" height="4" rx="1.5" fill="#D4A359" />
          <!-- Baby Fawn Head + Oversized Soft Ears -->
          <ellipse cx="62" cy="79" rx="10" ry="5.5" fill="#2A2D32" stroke="#141619" stroke-width="1.9" transform="rotate(-24 62 79)" />
          <ellipse cx="62" cy="79" rx="6" ry="2.8" fill="#F2B8C2" transform="rotate(-24 62 79)" />
          <ellipse cx="98" cy="79" rx="10" ry="5.5" fill="#2A2D32" stroke="#141619" stroke-width="1.9" transform="rotate(24 98 79)" />
          <ellipse cx="98" cy="79" rx="6" ry="2.8" fill="#F2B8C2" transform="rotate(24 98 79)" />
          <ellipse cx="80" cy="88" rx="17" ry="15" fill="#30343A" stroke="#141619" stroke-width="2.1" />
          <ellipse cx="80" cy="94" rx="8.5" ry="6" fill="#E8D8C3" opacity="0.92" />
          <!-- Big Glossy Kawaii Eyes -->
          <circle cx="72" cy="86" r="4.2" fill="#111315" />
          <circle cx="70.6" cy="84.5" r="1.6" fill="#FFFFFF" />
          <circle cx="73.4" cy="87.4" r="0.8" fill="#FFFFFF" />
          <circle cx="88" cy="86" r="4.2" fill="#111315" />
          <circle cx="86.6" cy="84.5" r="1.6" fill="#FFFFFF" />
          <circle cx="89.4" cy="87.4" r="0.8" fill="#FFFFFF" />
          <ellipse cx="66.5" cy="91.5" rx="3" ry="1.7" fill="#F4A5AE" opacity="0.88" />
          <ellipse cx="93.5" cy="91.5" rx="3" ry="1.7" fill="#F4A5AE" opacity="0.88" />
          <ellipse cx="80" cy="92.5" rx="3.2" ry="2.2" fill="#181A1D" />
          <path d="M77.5 96.5 Q80 98.8 82.5 96.5" fill="none" stroke="#2D3A34" stroke-width="1.5" stroke-linecap="round" />
        `;
      }
      if (p >= 45) {
        layers += `
          <!-- Fluffy Cream Fawn Tail -->
          <ellipse cx="106" cy="103" rx="6.5" ry="9" fill="#FAF0E2" stroke="#141619" stroke-width="1.8" transform="rotate(28 106 103)" class="svg-float" />
          <!-- Graceful Chubby Black Fawn Body & Legs -->
          <rect x="61" y="114" width="6.5" height="22" rx="3.2" fill="#23262A" stroke="#141619" stroke-width="1.8" />
          <rect x="72" y="116" width="6.5" height="20" rx="3.2" fill="#2A2D32" stroke="#141619" stroke-width="1.8" />
          <rect x="84" y="116" width="6.5" height="20" rx="3.2" fill="#2A2D32" stroke="#141619" stroke-width="1.8" />
          <rect x="94" y="114" width="6.5" height="22" rx="3.2" fill="#23262A" stroke="#141619" stroke-width="1.8" />
          <rect x="61" y="131" width="6.5" height="5" rx="1.8" fill="#D4A359" />
          <rect x="72" y="131" width="6.5" height="5" rx="1.8" fill="#D4A359" />
          <rect x="84" y="131" width="6.5" height="5" rx="1.8" fill="#D4A359" />
          <rect x="94" y="131" width="6.5" height="5" rx="1.8" fill="#D4A359" />
          <ellipse cx="81" cy="106" rx="25" ry="17" fill="#2A2D32" stroke="#141619" stroke-width="2.3" />
          <!-- Soft Cream Chest -->
          <ellipse cx="69" cy="107" rx="9" ry="11" fill="#F2E4D2" opacity="0.92" />
          <!-- 4 Signature Warm Golden Black Fawn Spots! -->
          <circle cx="84" cy="99" r="3.4" fill="#F4C76B" />
          <circle cx="94" cy="101" r="3.1" fill="#F4C76B" />
          <circle cx="88" cy="108" r="2.8" fill="#F4C76B" />
          <circle cx="97" cy="109" r="2.4" fill="#F4C76B" />
          <!-- Graceful Neck -->
          <path d="M62 84 L74 84 L76 102 L61 102 Z" fill="#2A2D32" />
          <!-- Adorable Plush Black Fawn Head + Big Soft Ears -->
          <ellipse cx="48" cy="59" rx="12" ry="6.2" fill="#2A2D32" stroke="#141619" stroke-width="2.1" transform="rotate(-26 48 59)" />
          <ellipse cx="48" cy="59" rx="7.2" ry="3.2" fill="#F2B8C2" transform="rotate(-26 48 59)" />
          <ellipse cx="90" cy="59" rx="12" ry="6.2" fill="#2A2D32" stroke="#141619" stroke-width="2.1" transform="rotate(26 90 59)" />
          <ellipse cx="90" cy="59" rx="7.2" ry="3.2" fill="#F2B8C2" transform="rotate(26 90 59)" />
          <ellipse cx="69" cy="69" rx="20" ry="18" fill="#30343A" stroke="#141619" stroke-width="2.3" />
          <!-- Cream Muzzle Patch -->
          <ellipse cx="69" cy="76.5" rx="10" ry="7" fill="#F2E4D2" />
          <!-- Big Glossy Sparkling Fawn Eyes -->
          <circle cx="60" cy="67" r="4.8" fill="#101214" />
          <circle cx="58.4" cy="65.2" r="1.9" fill="#FFFFFF" />
          <circle cx="61.5" cy="68.8" r="0.9" fill="#FFFFFF" />
          <circle cx="78" cy="67" r="4.8" fill="#101214" />
          <circle cx="76.4" cy="65.2" r="1.9" fill="#FFFFFF" />
          <circle cx="79.5" cy="68.8" r="0.9" fill="#FFFFFF" />
          <!-- Rosy Cheeks & Cute Nose -->
          <ellipse cx="53.5" cy="73.5" rx="3.8" ry="2.2" fill="#F4A5AE" opacity="0.88" />
          <ellipse cx="84.5" cy="73.5" rx="3.8" ry="2.2" fill="#F4A5AE" opacity="0.88" />
          <ellipse cx="69" cy="74" rx="3.8" ry="2.6" fill="#181A1D" />
          <path d="M65.5 78.5 Q69 81.5 72.5 78.5" fill="none" stroke="#2D3A34" stroke-width="1.7" stroke-linecap="round" />
        `;
      }
      if (p >= 60) {
        layers += `
          <!-- Copper Ribbon & Woodland Flower Garland -->
          <path d="M58 87 Q69 94 80 87" fill="none" stroke="#B86B43" stroke-width="4.5" stroke-linecap="round" />
          <circle cx="69" cy="92.5" r="4.2" fill="#FDE68A" stroke="#B86B43" stroke-width="1.3" />
          <circle cx="69" cy="92.5" r="1.7" fill="#D97706" />
          <circle cx="62" cy="90.5" r="2.6" fill="#F6B2BE" />
          <circle cx="76" cy="90.5" r="2.6" fill="#F6B2BE" />
        `;
      }
      if (p >= 75) {
        layers += `
          <!-- Delicate Golden-Tipped Sprouting Antlers -->
          <path d="M61 52 Q56 41 59 32 M57 42 Q50 40 48 35" fill="none" stroke="#D4A359" stroke-width="3.2" stroke-linecap="round" />
          <path d="M77 52 Q82 41 79 32 M81 42 Q88 40 90 35" fill="none" stroke="#D4A359" stroke-width="3.2" stroke-linecap="round" />
          <!-- Fluttering Golden Woodland Butterfly -->
          <g transform="translate(118 52)" class="svg-float">
            <ellipse cx="-5" cy="-3" rx="6" ry="4.5" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.2" transform="rotate(-20 -5 -3)" />
            <ellipse cx="5" cy="-3" rx="6" ry="4.5" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.2" transform="rotate(20 5 -3)" />
            <ellipse cx="-4" cy="3" rx="4.2" ry="3.2" fill="#FDE68A" stroke="#9A6B16" stroke-width="1.1" />
            <ellipse cx="4" cy="3" rx="4.2" ry="3.2" fill="#FDE68A" stroke="#9A6B16" stroke-width="1.1" />
            <line x1="0" y1="-5" x2="0" y2="6" stroke="#2D3A34" stroke-width="1.8" stroke-linecap="round" />
          </g>
        `;
      }
      if (p >= 100) {
        layers = `
          <circle cx="75" cy="78" r="52" fill="#FDE68A" opacity="0.22" class="svg-float" />
          ${layers}
          <!-- Royal Starlight Crown + Golden Sparkles -->
          <polygon points="62,51 64,41 69,46 74,41 76,51" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.6" stroke-linejoin="round" class="svg-float" />
          <path d="M124 24 L126 29 L131 31 L126 33 L124 38 L122 33 L117 31 L122 29 Z" fill="#F4B942" class="svg-float" />
          <path d="M32 30 L33.8 34 L38 35.5 L33.8 37 L32 41 L30.2 37 L26 35.5 L30.2 34 Z" fill="#F4B942" class="svg-float" />
        `;
      }
      return { ...info, svg: `<svg viewBox="0 0 160 160" role="img" aria-label="Black Fawn: ${escapeHtml(info.stageTitle)}">${layers}</svg>` };
    }

    // 1. SUPER CUTE GOLDEN FLOWER (Smiling Kawaii Pot -> Stem -> Left Leaf -> Right Leaf -> Cute Center -> Petals -> Full Bloom)
    if (key === "flower") {
      let layers = `
        <ellipse cx="80" cy="145" rx="44" ry="7" fill="var(--border-strong)" opacity="0.4" />
        <ellipse cx="80" cy="108" rx="34" ry="7" fill="#6D4C41" />
        <!-- Cute Terracotta Pot w/ Rosy Cheeks & Happy Face -->
        <path d="M48 108 L57 142 Q80 148 103 142 L112 108 Z" fill="#D9825B" stroke="#2D3A34" stroke-width="2.4" stroke-linejoin="round" />
        <rect x="42" y="99" width="76" height="13" rx="6.5" fill="#E69570" stroke="#2D3A34" stroke-width="2.4" />
        <path d="M51 104 L74 104" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity="0.45" />
        <!-- Kawaii Pot Face -->
        <circle cx="70" cy="124" r="2.6" fill="#2D3A34" />
        <circle cx="69.2" cy="123.1" r="0.9" fill="#FFFFFF" />
        <circle cx="90" cy="124" r="2.6" fill="#2D3A34" />
        <circle cx="89.2" cy="123.1" r="0.9" fill="#FFFFFF" />
        <ellipse cx="63" cy="127.5" rx="4" ry="2.3" fill="#F4A5AE" opacity="0.85" />
        <ellipse cx="97" cy="127.5" rx="4" ry="2.3" fill="#F4A5AE" opacity="0.85" />
        <path d="M76 127 Q80 131 84 127" fill="none" stroke="#2D3A34" stroke-width="2" stroke-linecap="round" />
        <!-- Planted Seed -->
        <ellipse cx="80" cy="105" rx="7.5" ry="4.5" fill="#9C6F44" stroke="#5D4037" stroke-width="1.5" />
      `;
      if (p >= 1) {
        layers += `<path d="M80 104 Q77 78 80 46" fill="none" stroke="#2E9D67" stroke-width="5" stroke-linecap="round" />`;
      }
      if (p >= 15) {
        layers += `
          <path d="M79 86 Q52 79 54 61 Q76 64 79 86 Z" fill="#35B375" stroke="#1A6A44" stroke-width="1.8" />
          <path d="M74 80 Q63 72 59 66" fill="none" stroke="#A7F3D0" stroke-width="1.5" stroke-linecap="round" />
        `;
      }
      if (p >= 30) {
        layers += `
          <path d="M80 76 Q108 69 106 51 Q84 54 80 76 Z" fill="#2FA36A" stroke="#1A6A44" stroke-width="1.8" />
          <path d="M86 70 Q97 62 101 56" fill="none" stroke="#A7F3D0" stroke-width="1.5" stroke-linecap="round" />
        `;
      }
      if (p >= 60) {
        layers += `
          <circle cx="80" cy="23" r="12" fill="#F6B86C" stroke="#B86B43" stroke-width="1.8" />
          <circle cx="62" cy="34" r="12" fill="#F6B86C" stroke="#B86B43" stroke-width="1.8" />
          <circle cx="98" cy="34" r="12" fill="#F6B86C" stroke="#B86B43" stroke-width="1.8" />
        `;
      }
      if (p >= 75) {
        layers += `
          <circle cx="63" cy="53" r="12" fill="#F2A45A" stroke="#B86B43" stroke-width="1.8" />
          <circle cx="97" cy="53" r="12" fill="#F2A45A" stroke="#B86B43" stroke-width="1.8" />
          <circle cx="80" cy="60" r="12" fill="#F2A45A" stroke="#B86B43" stroke-width="1.8" />
        `;
      }
      if (p >= 45) {
        layers += `
          <!-- Cute Smiling Golden Center -->
          <circle cx="80" cy="42" r="13.5" fill="#FDE68A" stroke="#D97706" stroke-width="2.2" />
          <circle cx="75.5" cy="40.5" r="2.2" fill="#2D3A34" />
          <circle cx="74.8" cy="39.8" r="0.8" fill="#FFFFFF" />
          <circle cx="84.5" cy="40.5" r="2.2" fill="#2D3A34" />
          <circle cx="83.8" cy="39.8" r="0.8" fill="#FFFFFF" />
          <ellipse cx="72" cy="43.5" rx="2.6" ry="1.5" fill="#F4A5AE" />
          <ellipse cx="88" cy="43.5" rx="2.6" ry="1.5" fill="#F4A5AE" />
          <path d="M77.5 44.5 Q80 47.5 82.5 44.5" fill="none" stroke="#2D3A34" stroke-width="1.8" stroke-linecap="round" />
        `;
      }
      if (p >= 100) {
        layers = `
          <circle cx="80" cy="42" r="38" fill="#FDE68A" opacity="0.28" class="svg-float" />
          ${layers}
          <path d="M122 20 L124 25 L129 27 L124 29 L122 34 L120 29 L115 27 L120 25 Z" fill="#F4B942" class="svg-float" />
          <path d="M36 26 L38 30 L42 31.5 L38 33 L36 37 L34 33 L30 31.5 L34 30 Z" fill="#F4B942" class="svg-float" />
        `;
      }
      return { ...info, svg: `<svg viewBox="0 0 160 160" role="img" aria-label="Golden Flower: ${escapeHtml(info.stageTitle)}">${layers}</svg>` };
    }

    // 2. SUPER CUTE CHUBBY PUG (Food Dish -> Water Bowl -> Kibble -> Baby Pug -> Curly Tail & Growing Pug -> Red Collar -> Giant Bone -> Crown & Heart)
    if (key === "dog") {
      let layers = `
        <ellipse cx="80" cy="144" rx="64" ry="9" fill="var(--border-strong)" opacity="0.35" />
        <rect x="20" y="128" width="120" height="14" rx="7" fill="#EFE4D6" stroke="#2D3A34" stroke-width="2" />
        <!-- Food Bowl (Right) -->
        <path d="M100 123 L105 137 L133 137 L138 123 Z" fill="#E07A5F" stroke="#2D3A34" stroke-width="2" stroke-linejoin="round" />
        <ellipse cx="119" cy="123" rx="19" ry="4.5" fill="#F4E5D8" stroke="#2D3A34" stroke-width="1.8" />
      `;
      if (p >= 1) {
        layers += `
          <!-- Water Bowl (Left) -->
          <path d="M22 123 L27 137 L55 137 L60 123 Z" fill="#64A6BD" stroke="#2D3A34" stroke-width="2" stroke-linejoin="round" />
          <ellipse cx="41" cy="123" rx="19" ry="4.5" fill="#B5E2F5" stroke="#2D3A34" stroke-width="1.8" />
          <path d="M34 123 Q41 121 48 123" fill="none" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" opacity="0.8" />
        `;
      }
      if (p >= 15) {
        layers += `
          <!-- Crunchy Kibble Mound -->
          <circle cx="111" cy="122" r="3.6" fill="#8B5A2B" />
          <circle cx="119" cy="119.5" r="4" fill="#9E6A38" />
          <circle cx="127" cy="122" r="3.6" fill="#7A4C22" />
          <circle cx="115" cy="124" r="3.2" fill="#9E6A38" />
          <circle cx="123" cy="124" r="3.2" fill="#8B5A2B" />
        `;
      }
      if (p >= 30 && p < 45) {
        layers += `
          <!-- Tiny Chubby Baby Pug -->
          <ellipse cx="80" cy="110" rx="18" ry="14" fill="#ECD3B0" stroke="#2D3A34" stroke-width="2.2" />
          <ellipse cx="72" cy="123" rx="5.5" ry="3.6" fill="#ECD3B0" stroke="#2D3A34" stroke-width="1.8" />
          <ellipse cx="88" cy="123" rx="5.5" ry="3.6" fill="#ECD3B0" stroke="#2D3A34" stroke-width="1.8" />
          <!-- Pug Round Head + Dark Floppy Ears -->
          <circle cx="80" cy="87" r="17" fill="#F2DEC1" stroke="#2D3A34" stroke-width="2.2" />
          <path d="M64 81 Q57 88 62 96 Q67 93 68 85 Z" fill="#4A372D" stroke="#2D3A34" stroke-width="1.8" />
          <path d="M96 81 Q103 88 98 96 Q93 93 92 85 Z" fill="#4A372D" stroke="#2D3A34" stroke-width="1.8" />
          <!-- Dark Pug Muzzle + Forehead Wrinkle -->
          <path d="M75 77 Q80 79 85 77" fill="none" stroke="#B69570" stroke-width="1.6" stroke-linecap="round" />
          <ellipse cx="80" cy="93" rx="8.5" ry="6.2" fill="#4A372D" />
          <!-- Big Glossy Kawaii Pug Eyes -->
          <circle cx="71" cy="86" r="4.3" fill="#1E1E1E" />
          <circle cx="69.6" cy="84.4" r="1.6" fill="#FFFFFF" />
          <circle cx="72.4" cy="87.5" r="0.8" fill="#FFFFFF" />
          <circle cx="89" cy="86" r="4.3" fill="#1E1E1E" />
          <circle cx="87.6" cy="84.4" r="1.6" fill="#FFFFFF" />
          <circle cx="90.4" cy="87.5" r="0.8" fill="#FFFFFF" />
          <ellipse cx="66" cy="92" rx="3" ry="1.7" fill="#F4A5AE" opacity="0.85" />
          <ellipse cx="94" cy="92" rx="3" ry="1.7" fill="#F4A5AE" opacity="0.85" />
          <ellipse cx="80" cy="91" rx="3.2" ry="2.2" fill="#1E1E1E" />
          <path d="M77 95.5 Q80 98 83 95.5" fill="none" stroke="#F4A5AE" stroke-width="1.6" stroke-linecap="round" />
        `;
      }
      if (p >= 45) {
        layers += `
          <!-- Adorable Cinnamon-Roll Curly Pug Tail! -->
          <path d="M101 104 Q118 96 112 85 Q106 80 104 88 Q103 93 108 93" fill="none" stroke="#DEC19A" stroke-width="6.5" stroke-linecap="round" class="svg-float" />
          <path d="M101 104 Q118 96 112 85 Q106 80 104 88" fill="none" stroke="#2D3A34" stroke-width="2" stroke-linecap="round" class="svg-float" />
          <!-- Chubby Seated Pug Body -->
          <ellipse cx="80" cy="102" rx="25" ry="22" fill="#ECD3B0" stroke="#2D3A34" stroke-width="2.4" />
          <ellipse cx="80" cy="106" rx="14" ry="14" fill="#FAF0E2" />
          <!-- Cute Paws -->
          <ellipse cx="67" cy="122" rx="7" ry="4.5" fill="#F2DEC1" stroke="#2D3A34" stroke-width="2.1" />
          <ellipse cx="93" cy="122" rx="7" ry="4.5" fill="#F2DEC1" stroke="#2D3A34" stroke-width="2.1" />
          <!-- Big Plush Pug Head -->
          <ellipse cx="80" cy="69" rx="24" ry="21" fill="#F2DEC1" stroke="#2D3A34" stroke-width="2.4" />
          <!-- Velvety Dark Pug Ears -->
          <path d="M58 60 Q48 69 55 81 Q62 77 63 66 Z" fill="#4A372D" stroke="#2D3A34" stroke-width="2.2" stroke-linejoin="round" />
          <path d="M102 60 Q112 69 105 81 Q98 77 97 66 Z" fill="#4A372D" stroke="#2D3A34" stroke-width="2.2" stroke-linejoin="round" />
          <!-- Cute Forehead Wrinkles -->
          <path d="M73 56 Q80 58.5 87 56 M76 59.5 Q80 61 84 59.5" fill="none" stroke="#B69570" stroke-width="1.8" stroke-linecap="round" />
          <!-- Dark Pug Snout Mask -->
          <ellipse cx="80" cy="76.5" rx="11.5" ry="8.5" fill="#4A372D" />
          <!-- Giant Glossy Puppy Eyes -->
          <circle cx="67.5" cy="67.5" r="5.5" fill="#1B1B1B" />
          <circle cx="65.7" cy="65.5" r="2.1" fill="#FFFFFF" />
          <circle cx="69.3" cy="69.5" r="1" fill="#FFFFFF" />
          <circle cx="92.5" cy="67.5" r="5.5" fill="#1B1B1B" />
          <circle cx="90.7" cy="65.5" r="2.1" fill="#FFFFFF" />
          <circle cx="94.3" cy="69.5" r="1" fill="#FFFFFF" />
          <!-- Rosy Cheeks -->
          <ellipse cx="62" cy="75" rx="4.2" ry="2.4" fill="#F4A5AE" opacity="0.88" />
          <ellipse cx="98" cy="75" rx="4.2" ry="2.4" fill="#F4A5AE" opacity="0.88" />
          <!-- Button Nose & Happy Pug Tongue -->
          <ellipse cx="80" cy="73.5" rx="4.5" ry="3.1" fill="#1B1B1B" />
          <path d="M75.5 78 Q80 81.5 84.5 78" fill="none" stroke="#221712" stroke-width="1.8" stroke-linecap="round" />
          <path d="M77 79.5 Q80 86.5 83 79.5 Z" fill="#F28492" stroke="#B54958" stroke-width="1.1" />
        `;
      }
      if (p >= 60) {
        layers += `
          <!-- Bright Red Collar & Shiny Gold Tag -->
          <path d="M62 88 Q80 96 98 88" fill="none" stroke="#D64545" stroke-width="5.5" stroke-linecap="round" />
          <circle cx="80" cy="95.5" r="4.8" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.5" />
          <circle cx="78.8" cy="94.3" r="1.2" fill="#FFF9DB" />
        `;
      }
      if (p >= 75) {
        layers += `
          <!-- Giant Crunchy Treat Bone -->
          <g transform="translate(80 133)">
            <rect x="-15" y="-4" width="30" height="8" rx="3.5" fill="#FFFDF7" stroke="#2D3A34" stroke-width="1.8" />
            <circle cx="-15" cy="-3.5" r="4.3" fill="#FFFDF7" stroke="#2D3A34" stroke-width="1.8" />
            <circle cx="-15" cy="3.5" r="4.3" fill="#FFFDF7" stroke="#2D3A34" stroke-width="1.8" />
            <circle cx="15" cy="-3.5" r="4.3" fill="#FFFDF7" stroke="#2D3A34" stroke-width="1.8" />
            <circle cx="15" cy="3.5" r="4.3" fill="#FFFDF7" stroke="#2D3A34" stroke-width="1.8" />
          </g>
        `;
      }
      if (p >= 100) {
        layers += `
          <!-- Royal Mini Crown + Floating Heart -->
          <polygon points="71,48 73,37 80,43 87,37 89,48" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.8" stroke-linejoin="round" class="svg-float" />
          <path d="M117 36 C117 31 110 29 109 34 C108 38 113 42 117 45 C121 42 126 38 125 34 C124 29 117 31 117 36 Z" fill="#E85D75" class="svg-float" />
          <path d="M40 38 L42 42.5 L46.5 44 L42 45.5 L40 50 L38 45.5 L33.5 44 L38 42.5 Z" fill="#F4B942" class="svg-float" />
        `;
      }
      return { ...info, svg: `<svg viewBox="0 0 160 160" role="img" aria-label="Chubby Pug: ${escapeHtml(info.stageTitle)}">${layers}</svg>` };
    }

    // 3. SUPER CUTE KAWAII COZY CAT (Plush Cushion -> Milk Saucer -> Yarn Ball -> Baby Kitten -> Ribbon Collar & Bell -> Purring Cat -> Fish Treat -> Crown & Heart)
    if (key === "cat") {
      let layers = `
        <ellipse cx="80" cy="143" rx="58" ry="8" fill="var(--border-strong)" opacity="0.35" />
        <!-- Plush Cushion -->
        <ellipse cx="80" cy="129" rx="45" ry="13.5" fill="#D9825B" stroke="#2D3A34" stroke-width="2.2" />
        <ellipse cx="80" cy="125" rx="34" ry="8" fill="#F0B092" opacity="0.65" />
      `;
      if (p >= 1) {
        layers += `
          <!-- Milk Saucer -->
          <ellipse cx="31" cy="135" rx="16" ry="5.5" fill="#F7F1E8" stroke="#2D3A34" stroke-width="1.8" />
          <ellipse cx="31" cy="133.5" rx="11" ry="3.2" fill="#FFFFFF" />
        `;
      }
      if (p >= 15) {
        layers += `
          <!-- Mint Yarn Ball -->
          <circle cx="129" cy="131" r="10.5" fill="#82B39A" stroke="#2D3A34" stroke-width="1.8" />
          <path d="M122 128 Q129 135 136 127 M123 135 Q130 129 137 135 M137 137 Q146 142 150 135" fill="none" stroke="#2D3A34" stroke-width="1.4" stroke-linecap="round" />
        `;
      }
      if (p >= 30 && p < 45) {
        layers += `
          <!-- Tiny Plush Cream Calico Kitten -->
          <ellipse cx="80" cy="113" rx="17" ry="13" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2.2" />
          <ellipse cx="89" cy="112" rx="6" ry="5" fill="#E8A46B" opacity="0.85" />
          <circle cx="80" cy="91" r="15" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2.2" />
          <polygon points="67,83 70,70 77,78" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2" stroke-linejoin="round" />
          <polygon points="93,83 90,70 83,78" fill="#E8A46B" stroke="#2D3A34" stroke-width="2" stroke-linejoin="round" />
          <polygon points="69.5,81 71.5,74 75.5,79" fill="#F6B2BE" />
          <polygon points="90.5,81 88.5,74 84.5,79" fill="#F6B2BE" />
          <!-- Big Kawaii Sparkle Eyes -->
          <circle cx="73.5" cy="90" r="3.8" fill="#1E1E1E" />
          <circle cx="72.3" cy="88.6" r="1.4" fill="#FFFFFF" />
          <circle cx="86.5" cy="90" r="3.8" fill="#1E1E1E" />
          <circle cx="85.3" cy="88.6" r="1.4" fill="#FFFFFF" />
          <ellipse cx="68.5" cy="94" rx="2.8" ry="1.6" fill="#F4A5AE" />
          <ellipse cx="91.5" cy="94" rx="2.8" ry="1.6" fill="#F4A5AE" />
          <polygon points="78.2,93 81.8,93 80,95.2" fill="#F28492" />
          <path d="M76.5 96.5 Q78.3 98.5 80 96.2 Q81.7 98.5 83.5 96.5" fill="none" stroke="#2D3A34" stroke-width="1.5" stroke-linecap="round" />
        `;
      }
      if (p >= 45) {
        layers += `
          <!-- Swishing Striped Tail -->
          <path d="M100 114 Q124 108 119 86 Q116 76 108 81" fill="none" stroke="#E8A46B" stroke-width="7.5" stroke-linecap="round" class="svg-float" />
          <path d="M100 114 Q124 108 119 86 Q116 76 108 81" fill="none" stroke="#2D3A34" stroke-width="2.2" stroke-linecap="round" class="svg-float" />
          <!-- Plush Chubby Cream Calico Body -->
          <ellipse cx="80" cy="103" rx="24" ry="21" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2.4" />
          <ellipse cx="93" cy="103" rx="9" ry="8" fill="#E8A46B" opacity="0.82" />
          <ellipse cx="67" cy="109" rx="6" ry="5" fill="#6F5E53" opacity="0.55" />
          <!-- Cute Little Paws -->
          <ellipse cx="70" cy="122" rx="6.5" ry="4.2" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2" />
          <ellipse cx="90" cy="122" rx="6.5" ry="4.2" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2" />
          <!-- Oversized Kawaii Cat Head & Soft Ears -->
          <polygon points="60,64 63,41 75,55" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2.3" stroke-linejoin="round" />
          <polygon points="100,64 97,41 85,55" fill="#E8A46B" stroke="#2D3A34" stroke-width="2.3" stroke-linejoin="round" />
          <polygon points="63.5,61 65.5,48 72.5,56" fill="#F6B2BE" />
          <polygon points="96.5,61 94.5,48 87.5,56" fill="#F6B2BE" />
          <ellipse cx="80" cy="70" rx="22" ry="19.5" fill="#FFF5E8" stroke="#2D3A34" stroke-width="2.4" />
          <!-- Calico Forehead Patch -->
          <path d="M84 51 Q98 54 100 66 Q90 66 84 58 Z" fill="#E8A46B" opacity="0.82" />
          <!-- Whiskers -->
          <path d="M53 71 L64 72 M54 76 L64 75.5 M96 72 L107 71 M96 75.5 L106 76" stroke="#2D3A34" stroke-width="1.6" stroke-linecap="round" />
          <!-- Rosy Cheeks & Cute :3 Mouth -->
          <ellipse cx="65" cy="75.5" rx="4.2" ry="2.4" fill="#F4A5AE" opacity="0.9" />
          <ellipse cx="95" cy="75.5" rx="4.2" ry="2.4" fill="#F4A5AE" opacity="0.9" />
          <polygon points="77.5,73 82.5,73 80,76" fill="#F28492" />
          <path d="M74.5 78 Q77.3 81 80 77.5 Q82.7 81 85.5 78" fill="none" stroke="#2D3A34" stroke-width="1.8" stroke-linecap="round" />
          <!-- Ribbon Collar & Gold Bell -->
          <path d="M64 87 Q80 94 96 87" fill="none" stroke="#E86F82" stroke-width="5" stroke-linecap="round" />
          <circle cx="80" cy="94" r="4.5" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.5" />
          <circle cx="78.8" cy="92.8" r="1.2" fill="#FFF9DB" />
        `;
      }
      if (p >= 60) {
        layers += `
          <!-- Joyful Happy Purr Eyes -->
          <path d="M66 69 Q71 63 76 69" fill="none" stroke="#2D3A34" stroke-width="2.5" stroke-linecap="round" />
          <path d="M84 69 Q89 63 94 69" fill="none" stroke="#2D3A34" stroke-width="2.5" stroke-linecap="round" />
        `;
      } else if (p >= 45) {
        layers += `
          <!-- Oversized Glossy Kitten Eyes -->
          <circle cx="71" cy="68.5" r="5" fill="#1B1B1B" />
          <circle cx="69.3" cy="66.7" r="1.9" fill="#FFFFFF" />
          <circle cx="72.7" cy="70.2" r="0.9" fill="#FFFFFF" />
          <circle cx="89" cy="68.5" r="5" fill="#1B1B1B" />
          <circle cx="87.3" cy="66.7" r="1.9" fill="#FFFFFF" />
          <circle cx="90.7" cy="70.2" r="0.9" fill="#FFFFFF" />
        `;
      }
      if (p >= 75) {
        layers += `
          <!-- Golden Fish Treat -->
          <g transform="translate(80 130)">
            <ellipse cx="0" cy="0" rx="11.5" ry="5.5" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.8" />
            <polygon points="9.5,0 17,-5.5 17,5.5" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.6" stroke-linejoin="round" />
            <circle cx="-5.5" cy="-1" r="1.3" fill="#1B1B1B" />
          </g>
        `;
      }
      if (p >= 100) {
        layers += `
          <polygon points="71,48 73,37 80,43 87,37 89,48" fill="#F8C84A" stroke="#9A6B16" stroke-width="1.8" stroke-linejoin="round" class="svg-float" />
          <path d="M118 36 C118 31 111 29 110 34 C109 38 114 42 118 45 C122 42 127 38 126 34 C125 29 118 31 118 36 Z" fill="#E85D75" class="svg-float" />
          <path d="M38 38 L40 42.5 L44.5 44 L40 45.5 L38 50 L36 45.5 L31.5 44 L36 42.5 Z" fill="#F4B942" class="svg-float" />
        `;
      }
      return { ...info, svg: `<svg viewBox="0 0 160 160" role="img" aria-label="Kawaii Cozy Cat: ${escapeHtml(info.stageTitle)}">${layers}</svg>` };
    }

    // 4. WOODLAND OAK TREE (default fallback)
    let layers = `
      <path d="M20 140 Q80 118 140 140 L140 148 L20 148 Z" fill="#7FA07A" opacity="0.55" />
      <ellipse cx="80" cy="134" rx="10" ry="4" fill="#5D4037" opacity="0.5" />
      <ellipse cx="80" cy="131" rx="6" ry="7" fill="#A97447" stroke="#5D4037" stroke-width="1.6" />
      <path d="M74 127 Q80 121 86 127 Z" fill="#5D4037" />
    `;
    if (p >= 1) {
      layers += `<path d="M75 134 Q77 104 76 74 L84 74 Q83 104 85 134 Z" fill="#7D5434" stroke="#4E342E" stroke-width="1.8" />`;
    }
    if (p >= 15) {
      layers += `
        <path d="M77 96 Q60 88 52 78" fill="none" stroke="#7D5434" stroke-width="5" stroke-linecap="round" />
        <circle cx="48" cy="76" r="15" fill="#2A9464" />
      `;
    }
    if (p >= 30) {
      layers += `
        <path d="M83 92 Q100 84 108 74" fill="none" stroke="#7D5434" stroke-width="5" stroke-linecap="round" />
        <circle cx="112" cy="74" r="15" fill="#25865A" />
      `;
    }
    if (p >= 45) {
      layers += `<circle cx="80" cy="60" r="22" fill="#1E8A60" />`;
    }
    if (p >= 60) {
      layers += `
        <circle cx="58" cy="58" r="18" fill="#177854" />
        <circle cx="102" cy="58" r="18" fill="#177854" />
        <circle cx="80" cy="40" r="20" fill="#28A06D" />
      `;
    }
    if (p >= 75) {
      layers += `
        <ellipse cx="116" cy="56" rx="8" ry="6" fill="#5B9BD5" stroke="#183129" stroke-width="1.5" />
        <circle cx="122" cy="51" r="4.5" fill="#5B9BD5" stroke="#183129" stroke-width="1.5" />
        <polygon points="126,50 131,52 126,53" fill="#F4C44E" />
        <circle cx="123.5" cy="50" r="1" fill="#1C2320" />
      `;
    }
    if (p >= 100) {
      layers += `
        <circle cx="60" cy="54" r="4.5" fill="#FDE68A" class="svg-float" />
        <circle cx="80" cy="34" r="5" fill="#FDE68A" class="svg-float" />
        <circle cx="98" cy="54" r="4.5" fill="#FDE68A" class="svg-float" />
        <circle cx="72" cy="68" r="4" fill="#F6C667" class="svg-float" />
        <circle cx="90" cy="68" r="4" fill="#F6C667" class="svg-float" />
        <path d="M36 28 L38 33 L43 35 L38 37 L36 42 L34 37 L29 35 L34 33 Z" fill="#E5A93C" class="svg-float" />
      `;
    }
    return { ...info, svg: `<svg viewBox="0 0 160 160" role="img" aria-label="Woodland Oak Tree: ${escapeHtml(info.stageTitle)}">${layers}</svg>` };
  }

  function renderGoalCompanionPreview() {
    const comp = $("vibeGoalCompanion")?.value || "flower";
    const pct = Number($("vibeGoalPreviewRange")?.value ?? 55);
    const built = buildGoalCompanion(comp, pct);
    $("vibePreviewPctLabel").textContent = `${pct}%`;
    $("vibePreviewStageLabel").textContent = built.stageTitle;
    $("vibeCompanionPreviewArt").innerHTML = built.svg;
    $("vibePreviewNextUnlock").textContent = built.nextPct
      ? `Next unlock at ${built.nextPct}%: ${built.nextUnlock}`
      : `100% Complete — All 8 pieces unlocked!`;
  }

  function syncCozyStripLayout(v) {
    const showGoal = v.show_goal_widget !== false;
    const showCare = v.show_shop_care !== false;
    $("goalCompanionCard").hidden = !showGoal;
    $("shopCareCard").hidden = !showCare;
    $("cozyStripGrid").hidden = !showGoal && !showCare;
    $("cozyStripGrid").classList.toggle("is-single", showGoal !== showCare);
  }

  function renderBloomingGoal(monthlyGoal) {
    const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
    syncCozyStripLayout(v);
    if (v.show_goal_widget === false) return;

    const companion = GOAL_STAGE_UNLOCKS[v.goal_companion] ? v.goal_companion : "flower";
    const curYm = currentMonthStr();
    const byYm = {};
    let totalAllSales = 0;
    state.items.forEach((i) => {
      if (i.status === "sold") {
        const amt = Number(i.sold_price) || 0;
        totalAllSales += amt;
        if (i.sale_date && i.sale_date.length >= 7) {
          const ym = i.sale_date.slice(0, 7);
          byYm[ym] = round2((byYm[ym] || 0) + amt);
        }
      }
    });
    totalAllSales = round2(totalAllSales);

    const monthSet = new Set([curYm, ...Object.keys(byYm)]);
    const monthsSorted = Array.from(monthSet).sort((a, b) => b.localeCompare(a));

    const formatYmLong = (ym) => {
      const [y, m] = ym.split("-");
      return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
    };
    const formatYmShort = (ym) => {
      const [y, m] = ym.split("-");
      return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
    };

    if (!bloomSelectedPeriod || (bloomSelectedPeriod !== "all" && !monthSet.has(bloomSelectedPeriod))) {
      bloomSelectedPeriod = curYm;
    }

    const sel = $("bloomMonthSelect");
    sel.innerHTML = [
      `<option value="all">All Months (${state.settings.tax_year || 2026} Total · ${money(totalAllSales)})</option>`,
      ...monthsSorted.map((ym) => {
        const amt = byYm[ym] || 0;
        const tag = ym === curYm ? " (This Month)" : "";
        return `<option value="${ym}">${formatYmLong(ym)}${tag} · ${money(amt)}</option>`;
      }),
    ].join("");
    sel.value = bloomSelectedPeriod;

    const isAll = bloomSelectedPeriod === "all";
    const activeMonthsCount = Math.max(1, Object.keys(byYm).length);
    const periodSales = isAll ? totalAllSales : round2(byYm[bloomSelectedPeriod] || 0);
    const periodGoal = isAll ? round2(monthlyGoal * activeMonthsCount) : monthlyGoal;
    const periodName = isAll ? `All ${activeMonthsCount} Active Months` : formatYmLong(bloomSelectedPeriod);

    $("bloomMonthKicker").textContent = isAll
      ? `ALL MONTHS SALES GOAL (${activeMonthsCount} MO × ${money(monthlyGoal)})`
      : `${formatYmLong(bloomSelectedPeriod).toUpperCase()} SALES GOAL`;

    const pct = Math.min(100, Math.round((periodSales / Math.max(1, periodGoal)) * 100));
    const rawPct = Math.round((periodSales / Math.max(1, periodGoal)) * 100);
    $("livingGoalPct").textContent = `${rawPct}%`;

    const built = buildGoalCompanion(companion, pct);
    $("bloomStageTitle").textContent = built.stageTitle;
    $("goalBloomArt").innerHTML = built.svg;

    if (built.nextPct !== null) {
      const targetAtNext = round2((built.nextPct / 100) * periodGoal);
      const dollarsNeeded = round2(Math.max(1, targetAtNext - periodSales));
      $("bloomNextUnlock").textContent = `Next unlock at ${built.nextPct}%: ${built.nextUnlock} (${money(dollarsNeeded)} more in sales)`;
    } else {
      $("bloomNextUnlock").textContent = `All 8 pieces unlocked — ${periodName} goal crushed!`;
    }

    $("goalBloomCaption").textContent =
      pct === 0
        ? `${money(periodSales)} / ${money(periodGoal)} sold in ${periodName}`
        : pct >= 100
        ? `${money(periodSales)} / ${money(periodGoal)} sold in ${periodName}`
        : `${money(periodSales)} / ${money(periodGoal)} in ${periodName} · ${money(Math.max(0, periodGoal - periodSales))} to 100%`;

    const summaryMonths = Object.entries(byYm)
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 4)
      .map(([ym, total]) => `${formatYmShort(ym)}: ${money(total)}${total >= monthlyGoal ? " ★" : ""}`);
    $("bloomRecentMonths").textContent = summaryMonths.length
      ? summaryMonths.join(" · ")
      : `Monthly goal: ${money(monthlyGoal)} (tap Edit Goal anytime)`;
  }

  function getBusinessStageQuote(s) {
    const shelfPotential = s.listedAskingValue > 0 ? s.listedAskingValue : s.endingInventory;
    // Stage 1: Day One (No sales yet)
    if (s.soldCount === 0) {
      if (s.unsoldCount > 0) {
        return `Every successful shop starts here — you already have ${s.unsoldCount} items (${money(shelfPotential)} potential sales) lined up. List a few more and your first sale is right around the corner!`;
      }
      return "Every big reselling business started at $0. Snap your first few finds, get them listed, and let momentum do the heavy lifting.";
    }
    // Stage 2: Startup Grind (Haven't broken even on gear + inventory yet)
    if (s.allInCashFlow < 0) {
      const left = money(Math.abs(s.allInCashFlow));
      return `The first month is the hardest — most people quit right before they break even! You're only ${left} away from paying off all your gear & stock, with ${money(shelfPotential)} still on your shelves ready to sell.`;
    }
    // Stage 3: Freshly Broke Even ($0 to $250 ahead all-in)
    if (s.allInCashFlow < 250) {
      return `Don't underestimate +${money(s.allInCashFlow)} ahead — you ALREADY paid off 100% of your ${money(s.totalSuppliesSpend)} startup gear AND ${money(s.endingInventory)} of stock still sitting on your shelves (${money(shelfPotential)} potential sales)! Most businesses take a year to break even — you did it!`;
    }
    // Stage 4: Building Real Take-Home Momentum ($250 to $1,000)
    if (s.allInCashFlow < 1000) {
      return `Startup costs are in the rearview mirror! Every sale from here builds real take-home income on top of ${money(s.endingInventory)} in paid-for inventory. Stay consistent and watch it stack.`;
    }
    // Stage 5: Profit Engine Rolling ($1,000 to $5,000)
    if (s.allInCashFlow < 5000) {
      return `Your shop is a real profit engine — +${money(s.allInCashFlow)} ahead all-in with ${money(s.realCashProfit)} profit on sold items. Lean into your highest-margin items and log every write-off!`;
    }
    // Stage 6: Pro Reseller Scaling ($5,000+)
    return `You built something serious — +${money(s.allInCashFlow)} ahead all-in across ${s.soldCount} orders shipped! Protect your time by focusing on higher-dollar flips and keeping your tax jar ready.`;
  }

  function renderShopStory(s) {
    const year = state.settings.tax_year || 2026;
    const biz = state.settings.business_name || "Your Shop";
    $("shopStoryKicker").textContent = `${biz.toUpperCase()} · ${year} SHOP STORY`;

    if (s.soldCount === 0 && state.items.length === 0) {
      $("shopStoryText").innerHTML =
        `Your boutique ledger is fresh and ready! Snap <strong>1 thrifted find</strong> or split a <strong>Goodwill Bins haul</strong> — every sale will automatically fill your Glass Tax Jar and help your monthly flower bloom.`;
      return;
    }

    if (s.soldCount === 0) {
      $("shopStoryText").innerHTML =
        `You have <strong>${s.unsoldCount} curated ${s.unsoldCount === 1 ? "piece" : "pieces"}</strong> (${money(s.endingInventory)} in stock) ready to sell. Your write-offs are already lined up to save an estimated <span class="story-profit-hi">${money(s.taxesSavedByWriteoffs)}</span> in taxes!`;
      return;
    }

    const sold = state.items.filter((i) => i.status === "sold");
    const byPlat = {};
    sold.forEach((i) => {
      const p = i.platform || "other";
      byPlat[p] = (byPlat[p] || 0) + itemNetProfit(i);
    });
    const topPlatEntry = Object.entries(byPlat).sort((a, b) => b[1] - a[1])[0];
    const topPlatName = topPlatEntry ? PLATFORM_LABELS[topPlatEntry[0]] || topPlatEntry[0] : "your shop";

    $("shopStoryText").innerHTML =
      `You've flipped <strong>${s.soldCount} ${s.soldCount === 1 ? "treasure" : "treasures"}</strong> for <span class="story-profit-hi">${money(s.realCashProfit)}</span> in real cash profit (<strong>${money(s.allInCashFlow)}</strong> all-in bank cash after paying upfront for unsold stock). <strong>${escapeHtml(topPlatName)}</strong> is your top earner, and you have <strong>${money(s.endingInventory)}</strong> in active stock ready to sell.`;
  }

  function renderShopCare(s) {
    const today = todayStr();
    const curYm = currentMonthStr();
    const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
    syncCozyStripLayout(v);
    if (v.show_shop_care === false) return;

    const checked = v.care_date === today && Array.isArray(v.care_checks) ? v.care_checks : [];
    const notesToday = v.care_date === today && v.care_notes && typeof v.care_notes === "object" ? v.care_notes : {};
    const customTasks = Array.isArray(v.custom_tasks) ? v.custom_tasks : [];
    const includeSmart = v.auto_shop_care !== false;

    const rituals = [];
    if (includeSmart) {
      // Marketing-smart daily micro-goals (small consistent batches boost marketplace algorithms!)
      const needsPhotos = state.items.filter(
        (i) => (i.status === "in_stock" || i.status === "listed") && (i.photos_status === "N" || i.photos_status === "NU")
      ).length;
      const inStockCount = state.items.filter((i) => i.status === "in_stock").length;
      const singlePlatHighVal = state.items.filter((i) => {
        if (i.status !== "listed") return false;
        const ask = Number(i.list_price) || 0;
        const cross = String(i.cross_listed || "");
        return ask >= 20 && !cross.includes(",");
      }).length;
      const missingShip = state.items.filter(
        (i) => i.status === "sold" && (i.platform || "").toLowerCase() !== "local" && !i.ship_date && !i.tracking_num
      ).length;
      const monthMiles = state.mileage
        .filter((m) => String(m.date || "").startsWith(curYm))
        .reduce((acc, m) => acc + (Number(m.miles) || 0), 0);

      if (needsPhotos > 0) {
        const batch = Math.min(5, needsPhotos);
        rituals.push({
          id: "smart-photos",
          text: `Snap photos of ${batch} ${batch === 1 ? "item" : "items"} today (${needsPhotos} in queue — small daily batches beat burnout)`,
          goto: "inventory",
          filterStatus: "all",
        });
      }
      if (inStockCount > 0) {
        const drop = Math.min(3, inStockCount);
        rituals.push({
          id: "smart-list",
          text: `List ${drop} fresh ${drop === 1 ? "item" : "items"} today (${inStockCount} in stock — daily drops boost platform algorithms!)`,
          goto: "inventory",
          filterStatus: "in_stock",
        });
      }
      if (singlePlatHighVal > 0) {
        rituals.push({
          id: "smart-crosslist",
          text: `Cross-list 1–2 $20+ items to a 2nd app (${singlePlatHighVal} single-platform gems ready for more eyeballs)`,
          goto: "inventory",
          filterStatus: "listed",
        });
      }
      if (missingShip > 0 && rituals.length < 4) {
        rituals.push({
          id: "smart-ship",
          text: `Confirm tracking on ${missingShip} sold ${missingShip === 1 ? "order" : "orders"} (keeps seller rating high)`,
          goto: "inventory",
          filterStatus: "sold",
        });
      }
      if (monthMiles === 0 && rituals.length < 4) {
        rituals.push({
          id: "smart-miles",
          text: "Log this month's thrift & Post Office miles ($0.76/mi write-off)",
          goto: "mileage",
        });
      }
      if (rituals.length < 3) {
        rituals.push({
          id: "snap-receipt",
          text: "Snap paper thrift or USPS receipts before the ink fades",
          goto: "writeoffs",
        });
      }
      if (s.estimatedTax > 0 && rituals.length < 4) {
        rituals.push({
          id: "check-tax",
          text: `Review Est. Tax to Set Aside (${money(s.estimatedTax)})`,
          goto: "taxes",
        });
      }
    }

    // Append user's own custom daily tasks (displays every day, resets checkmarks each morning)
    customTasks.forEach((ct) => {
      rituals.push({
        id: ct.id,
        text: ct.text,
        custom: true,
      });
    });

    const doneCount = rituals.filter((r) => checked.includes(r.id)).length;
    $("careProgressPill").textContent = `${doneCount} / ${rituals.length}`;

    if (!rituals.length) {
      $("shopCareList").innerHTML = `<div class="muted-sm" style="padding:10px 4px;">No daily tasks yet — add your own daily checklist items below!</div>`;
      return;
    }

    $("shopCareList").innerHTML = rituals
      .map((r) => {
        const isDone = checked.includes(r.id);
        const loggedNote = notesToday[r.id] || "";
        const displayText = loggedNote && !r.custom ? loggedNote : r.text;
        const editBtn = `<button class="care-go-btn" type="button" data-edit-care-task="${escapeHtml(r.id)}" data-care-custom="${r.custom ? "1" : "0"}" data-care-cur="${escapeHtml(displayText)}" title="${r.custom ? "Edit daily task" : "Log what you actually did today"}">Edit</button>`;
        const actionBit = r.custom
          ? `${editBtn}<button class="row-del-btn" type="button" data-del-care-task="${escapeHtml(r.id)}" title="Remove daily task">✕</button>`
          : `${editBtn}<button class="care-go-btn" type="button" data-goto="${r.goto}"${r.filterStatus ? ` data-filter-status="${r.filterStatus}"` : ""}>Go →</button>`;
        return `
          <div class="care-item ${isDone ? "done" : ""}">
            <button class="care-check-btn" type="button" data-toggle-care="${escapeHtml(r.id)}" aria-pressed="${isDone}">✓</button>
            <div class="care-text">
              ${escapeHtml(displayText)}
              ${loggedNote && !r.custom ? `<div class="muted-sm" style="font-size:0.75rem;">Logged today (goal: ${escapeHtml(r.text)})</div>` : ""}
            </div>
            <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">${actionBit}</div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Shareable "What Sold!" Boutique Story Card Studio ----------

  function loadImageObj(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || "").split(/\s+/);
    const lines = [];
    let current = "";
    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    return lines.slice(0, 2);
  }

  async function renderStoryCardCanvas() {
    if (!activeStoryItem) return;
    const item = activeStoryItem;
    const canvas = $("storyCanvas");
    const ctx = canvas.getContext("2d");
    const W = 1080;
    const H = 1920;

    const c = { ...DEFAULT_THEME_COLORS, ...(state.settings.theme_colors || {}) };
    const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
    const pack = STICKER_PACKS[v.sticker_pack] || STICKER_PACKS.woodland;
    const hideCosts = $("storyHideCosts").checked;
    const showWatermark = $("storyShowWatermark").checked;
    const tagline = $("storyCustomTagline").value.trim() || "Found thrifting & off to a new home!";
    const biz = state.settings.business_name || "Black Fawn Trading LLC";

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, c.bg);
    grad.addColorStop(1, mixHex(c.bg, c.copper, 0.14));
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = mixHex(c.copper, "#FFFFFF", 0.72);
    ctx.beginPath();
    ctx.arc(960, 180, 240, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = mixHex(c.forest, "#FFFFFF", 0.84);
    ctx.beginPath();
    ctx.arc(120, 1740, 280, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = mixHex(c.forest, c.bg, 0.65);
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 46);
    ctx.stroke();

    const logoImg = await loadImageObj(state.settings.custom_logo || "icon.svg");
    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, 480, 118, 120, 120, 30);
      ctx.clip();
      ctx.drawImage(logoImg, 480, 118, 120, 120);
      ctx.restore();
    }

    ctx.fillStyle = c.forest;
    ctx.textAlign = "center";
    ctx.font = "700 34px Georgia, serif";
    ctx.fillText(biz.toUpperCase(), W / 2, 292);

    drawRoundedRect(ctx, W / 2 - 190, 326, 380, 68, 34);
    ctx.fillStyle = c.forest;
    ctx.fill();
    ctx.fillStyle = "#FAF6EE";
    ctx.font = "700 30px -apple-system, BlinkMacSystemFont, sans-serif";
    const platLabel = PLATFORM_LABELS[item.platform] || item.platform;
    ctx.fillText(`SOLD ON ${platLabel.toUpperCase()} ${pack.badge ? pack.badge.slice(0, 2) : "✨"}`, W / 2, 370);

    const cardX = 110;
    const cardY = 444;
    const cardW = W - 220;
    const cardH = 920;
    ctx.save();
    ctx.shadowColor = "rgba(24, 49, 41, 0.16)";
    ctx.shadowBlur = 45;
    ctx.shadowOffsetY = 20;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 42);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.restore();

    const imgPad = 36;
    const photoX = cardX + imgPad;
    const photoY = cardY + imgPad;
    const photoW = cardW - imgPad * 2;
    const photoH = 660;
    const itemImg = await loadImageObj(item.photo_path);

    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 28);
    ctx.clip();
    if (itemImg) {
      const scale = Math.max(photoW / itemImg.width, photoH / itemImg.height);
      const dw = itemImg.width * scale;
      const dh = itemImg.height * scale;
      ctx.drawImage(itemImg, photoX + (photoW - dw) / 2, photoY + (photoH - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = mixHex(c.bg, c.copper, 0.18);
      ctx.fillRect(photoX, photoY, photoW, photoH);
      ctx.fillStyle = c.forest;
      ctx.font = "140px sans-serif";
      ctx.fillText("🛍️", W / 2, photoY + 350);
      ctx.font = "600 34px Georgia, serif";
      ctx.fillText("Curated Secondhand Find", W / 2, photoY + 430);
    }
    ctx.restore();

    ctx.fillStyle = c.ink;
    ctx.font = "700 44px Georgia, serif";
    const titleLines = wrapCanvasText(ctx, item.name, photoW - 20);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, photoY + photoH + 78 + idx * 54);
    });

    ctx.fillStyle = mixHex(c.ink, "#FFFFFF", 0.42);
    ctx.font = "italic 30px Georgia, serif";
    ctx.fillText(tagline, W / 2, cardY + cardH - 42);

    const statY = 1412;
    drawRoundedRect(ctx, 110, statY, W - 220, 270, 36);
    ctx.fillStyle = "#FFFFFF";
    ctx.fill();
    ctx.strokeStyle = mixHex(c.forest, "#FFFFFF", 0.72);
    ctx.lineWidth = 3;
    ctx.stroke();

    if (hideCosts) {
      ctx.fillStyle = c.copper;
      ctx.font = "700 28px -apple-system, sans-serif";
      ctx.fillText("SOLD PRICE", W / 2, statY + 86);
      ctx.fillStyle = c.forest;
      ctx.font = "800 108px -apple-system, sans-serif";
      ctx.fillText(money(item.sold_price), W / 2, statY + 206);
    } else {
      const basis = itemBasis(item);
      const profit = itemNetProfit(item);
      const cols = [
        { label: "FOUND FOR", val: money(basis), color: c.ink },
        { label: "SOLD FOR", val: money(item.sold_price), color: c.forest },
        { label: "TRUE PROFIT", val: money(profit), color: c.profit },
      ];
      cols.forEach((col, i) => {
        const cx = 110 + ((W - 220) / 3) * (i + 0.5);
        ctx.fillStyle = mixHex(c.ink, "#FFFFFF", 0.45);
        ctx.font = "700 24px -apple-system, sans-serif";
        ctx.fillText(col.label, cx, statY + 94);
        ctx.fillStyle = col.color;
        ctx.font = "800 58px -apple-system, sans-serif";
        ctx.fillText(col.val, cx, statY + 178);
      });
    }

    if (showWatermark) {
      ctx.fillStyle = mixHex(c.ink, "#FFFFFF", 0.42);
      ctx.font = "600 26px -apple-system, sans-serif";
      ctx.fillText("Tracked with Black Fawn Reseller Studio ✨", W / 2, H - 105);
    }
  }

  function openStoryCardModal(item) {
    activeStoryItem = item;
    $("storyCustomTagline").value = "Found thrifting & off to a new home!";
    $("storyHideCosts").checked = false;
    $("storyModalBackdrop").hidden = false;
    renderStoryCardCanvas();
  }

  function closeStoryCardModal() {
    $("storyModalBackdrop").hidden = true;
    activeStoryItem = null;
  }

  // ---------- Monthly / Yearly "Shop Wrapped" 9:16 Card Generator ----------

  function computeSellerPersona(items, summary) {
    const sold = items.filter((i) => i.status === "sold");
    const whatnotCount = sold.filter((i) => i.platform === "whatnot").length;
    const lotCount = items.filter((i) => Boolean(i.lot_name)).length;
    const totalActive = items.filter((i) => i.status !== "personal_use").length;
    const str = totalActive > 0 ? Math.round((sold.length / totalActive) * 100) : 0;

    if (whatnotCount >= 2) return { title: "Live Show Superstar", emoji: "🎙️✨" };
    if (lotCount >= 4) return { title: "Bins & Bargains Queen", emoji: "🧺👑" };
    if (str >= 60 && sold.length >= 3) return { title: "Fast-Flip Boutique Boss", emoji: "⚡🛍️" };
    if (summary.taxesSavedByWriteoffs >= 50) return { title: "Savvy Tax-Write-Off Pro", emoji: "💎🧾" };
    if (sold.length >= 1) return { title: "Vintage Treasure Hunter", emoji: "🎀✨" };
    return { title: "Rising Boutique Curator", emoji: "🌸✨" };
  }

  async function renderWrappedCanvas() {
    const canvas = $("wrappedCanvas");
    const ctx = canvas.getContext("2d");
    const W = 1080;
    const H = 1920;

    const period = $("wrappedPeriodSelect").value;
    const hideDollars = $("wrappedHideDollars").checked;
    const c = { ...DEFAULT_THEME_COLORS, ...(state.settings.theme_colors || {}) };
    const biz = state.settings.business_name || "Black Fawn Trading LLC";
    const year = state.settings.tax_year || 2026;
    const curMonth = currentMonthStr();
    const periodLabel = period === "month" ? new Date().toLocaleDateString("en-US", { month: "long", year: "numeric" }).toUpperCase() : `${year} SHOP WRAPPED`;

    const scopedItems =
      period === "month"
        ? state.items.filter((i) => String(i.sale_date || i.purchase_date || "").startsWith(curMonth))
        : state.items;
    const sold = scopedItems.filter((i) => i.status === "sold");
    const summary = computeSummary();
    const totalEligible = scopedItems.filter((i) => i.status !== "personal_use").length;
    const strPct = totalEligible > 0 ? Math.round((sold.length / totalEligible) * 100) : 0;

    let biggest = null;
    sold.forEach((it) => {
      if (!biggest || (Number(it.sold_price) || 0) > (Number(biggest.sold_price) || 0)) biggest = it;
    });

    const byPlat = {};
    sold.forEach((i) => {
      const p = i.platform || "other";
      byPlat[p] = (byPlat[p] || 0) + itemNetProfit(i);
    });
    const topPlatEntry = Object.entries(byPlat).sort((a, b) => b[1] - a[1])[0];
    const topPlatName = topPlatEntry ? PLATFORM_LABELS[topPlatEntry[0]] || topPlatEntry[0] : "Multi-Platform";

    const persona = computeSellerPersona(scopedItems, summary);

    // Rich Editorial Gradient Background
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, c.forest);
    grad.addColorStop(0.55, mixHex(c.forest, c.copper, 0.35));
    grad.addColorStop(1, c.copper);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Soft Glowing Orbs
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    ctx.beginPath();
    ctx.arc(930, 260, 260, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(140, 1620, 300, 0, Math.PI * 2);
    ctx.fill();

    // Inner Frame
    ctx.strokeStyle = "rgba(255,255,255,0.28)";
    ctx.lineWidth = 4;
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 46);
    ctx.stroke();

    // Logo
    const logoImg = await loadImageObj(state.settings.custom_logo || "icon.svg");
    if (logoImg) {
      ctx.save();
      drawRoundedRect(ctx, 476, 118, 128, 128, 32);
      ctx.clip();
      ctx.drawImage(logoImg, 476, 118, 128, 128);
      ctx.restore();
    }

    ctx.textAlign = "center";
    ctx.fillStyle = "#FDE68A";
    ctx.font = "800 30px -apple-system, sans-serif";
    ctx.fillText(periodLabel, W / 2, 304);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "700 54px Georgia, serif";
    ctx.fillText(biz, W / 2, 378);

    // Persona Hero Pill Card
    drawRoundedRect(ctx, 110, 440, W - 220, 250, 40);
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.fill();
    ctx.fillStyle = c.copper;
    ctx.font = "700 26px -apple-system, sans-serif";
    ctx.fillText("YOUR SHOP PERSONA", W / 2, 508);
    ctx.fillStyle = c.forest;
    ctx.font = "800 52px Georgia, serif";
    ctx.fillText(`${persona.title} ${persona.emoji}`, W / 2, 594);
    ctx.fillStyle = mixHex(c.ink, "#FFFFFF", 0.35);
    ctx.font = "600 28px -apple-system, sans-serif";
    ctx.fillText(`Sell-Through Rate: ${strPct}% · Top Shop: ${topPlatName}`, W / 2, 650);

    // 4 Stat Tiles (2x2 Grid)
    const revPeriod = round2(sold.reduce((acc, i) => acc + (Number(i.sold_price) || 0), 0));
    const profitPeriod = round2(sold.reduce((acc, i) => acc + itemNetProfit(i), 0));
    const tiles = [
      { label: "TREASURES FLIPPED", val: `${sold.length}`, sub: `${totalEligible} total curated` },
      { label: "SELL-THROUGH RATE", val: `${strPct}%`, sub: "Inventory velocity" },
      {
        label: hideDollars ? "TOP PLATFORM" : "PERIOD PROFIT",
        val: hideDollars ? topPlatName : money(profitPeriod),
        sub: hideDollars ? "Best performer" : `From ${money(revPeriod)} sales`,
      },
      {
        label: hideDollars ? "MILES DRIVEN" : "TAXES SAVED",
        val: hideDollars ? `${summary.totalMiles} mi` : money(summary.taxesSavedByWriteoffs),
        sub: hideDollars ? "Thrift & Post Office" : "Via smart write-offs",
      },
    ];

    tiles.forEach((t, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const tx = 110 + col * 448;
      const ty = 740 + row * 310;
      drawRoundedRect(ctx, tx, ty, 412, 274, 34);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.3)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = "#FDE68A";
      ctx.font = "700 24px -apple-system, sans-serif";
      ctx.fillText(t.label, tx + 206, ty + 72);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "800 66px -apple-system, sans-serif";
      ctx.fillText(t.val, tx + 206, ty + 166);
      ctx.fillStyle = "rgba(255,255,255,0.85)";
      ctx.font = "500 24px -apple-system, sans-serif";
      ctx.fillText(t.sub, tx + 206, ty + 224);
    });

    // Biggest Single Flip Highlight Card
    drawRoundedRect(ctx, 110, 1380, W - 220, 270, 38);
    ctx.fillStyle = "rgba(255,255,255,0.96)";
    ctx.fill();
    ctx.fillStyle = c.copper;
    ctx.font = "700 26px -apple-system, sans-serif";
    ctx.fillText("BIGGEST SINGLE FLIP 🏆", W / 2, 1446);
    if (biggest) {
      ctx.fillStyle = c.ink;
      ctx.font = "700 42px Georgia, serif";
      const lines = wrapCanvasText(ctx, biggest.name, W - 300);
      ctx.fillText(lines[0] || biggest.name, W / 2, 1516);
      ctx.fillStyle = c.profit;
      ctx.font = "800 54px -apple-system, sans-serif";
      ctx.fillText(
        hideDollars ? `Sold on ${PLATFORM_LABELS[biggest.platform] || biggest.platform}! ✨` : `Sold for ${money(biggest.sold_price)} · +${money(itemNetProfit(biggest))} Profit`,
        W / 2,
        1598
      );
    } else {
      ctx.fillStyle = c.forest;
      ctx.font = "700 40px Georgia, serif";
      ctx.fillText("Your first big flip is coming soon! ✨", W / 2, 1544);
    }

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "600 26px -apple-system, sans-serif";
    ctx.fillText("Tracked with Black Fawn Reseller Studio ✨", W / 2, H - 108);
  }

  function openWrappedModal() {
    $("wrappedModalBackdrop").hidden = false;
    renderWrappedCanvas();
  }

  function closeWrappedModal() {
    $("wrappedModalBackdrop").hidden = true;
  }

  const PLATFORM_MATCH_GUIDE = {
    womens_fashion: {
      best: ["poshmark", "mercari"],
      headline: "Best Match: Poshmark (2nd: Mercari)",
      tip: "Poshmark's flat 5 lb shipping & fashion crowd sell brand-name shoes, handbags, and clothes faster. Price +20% high for Offers to Likers!",
    },
    y2k_vintage: {
      best: ["depop", "ebay"],
      headline: "Best Match: Depop (2nd: eBay)",
      tip: "Depop has 0% US seller commission and Gen Z buyers hunting vintage tees, denim & Y2K. Styled flat-lay or try-on photos win!",
    },
    vintage_home: {
      best: ["etsy", "ebay"],
      headline: "Best Match: Etsy (2nd: eBay)",
      tip: "Etsy buyers pay boutique prices for authenticated vintage (20+ years old) Pyrex, jewelry, and home decor.",
    },
    everyday_kids: {
      best: ["vinted", "mercari"],
      headline: "Best Match: Vinted (2nd: Mercari)",
      tip: "Vinted has $0 seller fees — ideal for clearing everyday mall clothes and kids/baby bundles fast!",
    },
    electronics_mens: {
      best: ["ebay", "mercari"],
      headline: "Best Match: eBay (2nd: Mercari)",
      tip: "eBay works like a giant search engine — buyers type exact brand/model numbers with high intent to buy.",
    },
    auto_parts: {
      best: ["ebay", "local"],
      headline: "Best Match: eBay Motors (2nd: Facebook Local for Heavy Parts)",
      tip: "List OEM part numbers in the title on eBay for nationwide buyers — or use Facebook Local Pickup ($0 fees) for heavy wheels, bumpers, and transmissions.",
    },
    books_media: {
      best: ["ebay", "mercari"],
      headline: "Best Match: eBay w/ USPS Media Mail (2nd: Mercari)",
      tip: "Scan the ISBN barcode to check sold comps — USPS Media Mail keeps shipping super cheap for books, textbooks, and vinyl.",
    },
    collectibles_live: {
      best: ["whatnot", "ebay"],
      headline: "Best Match: Whatnot Live (2nd: eBay)",
      tip: "Live auctions spark bidding wars on cards, sneakers, toys, and bulk thrift clearouts.",
    },
    bulky_local: {
      best: ["local", "facebook"],
      headline: "Best Match: Facebook Local Pickup ($0 fees)",
      tip: "Skip heavy shipping boxes completely — sell local cash/Venmo pickup for $0 fees!",
    },
  };

  // ---------- "Price It Right" Profit & Valuation Calculator ----------

  function evaluateFlipPrice(listPrice, buyCost, prepCost, shipCost, buyerPaysShip, platform, taxRate) {
    const totalCost = round2((Number(buyCost) || 0) + (Number(prepCost) || 0));
    const sellerShip = buyerPaysShip ? 0 : round2(Number(shipCost) || 0);
    const fee = calculatePlatformFee(platform, listPrice, shipCost, buyerPaysShip);
    const preTaxProfit = round2(listPrice - totalCost - fee.dollars - sellerShip);
    const taxSetAside = round2(Math.max(0, preTaxProfit) * taxRate);
    const takeHome = round2(preTaxProfit - taxSetAside);
    return {
      listPrice: round2(listPrice),
      totalCost,
      sellerShip,
      feeDollars: fee.dollars,
      feeNote: fee.note,
      preTaxProfit,
      taxSetAside,
      takeHome,
    };
  }

  function solvePriceForTakeHome(targetTakeHome, buyCost, prepCost, shipCost, buyerPaysShip, platform, taxRate) {
    let lo = 0.5;
    let hi = 10000;
    for (let i = 0; i < 42; i++) {
      const mid = (lo + hi) / 2;
      const res = evaluateFlipPrice(mid, buyCost, prepCost, shipCost, buyerPaysShip, platform, taxRate);
      if (res.takeHome >= targetTakeHome) hi = mid;
      else lo = mid;
    }
    return Math.ceil(hi * 100) / 100;
  }

  function openPriceCalcModal() {
    $("priceCalcBackdrop").hidden = false;
    renderPriceCalculator();
    setTimeout(() => {
      if (calcMode === "test") $("calcListPrice").focus();
      else $("calcDesiredProfit").focus();
    }, 60);
  }

  function closePriceCalcModal() {
    $("priceCalcBackdrop").hidden = true;
  }

  function renderPriceCalculator() {
    const buy = Math.max(0, Number($("calcBuyCost").value) || 0);
    const prep = Math.max(0, Number($("calcPrepCost").value) || 0);
    const weight = Math.max(0, Number($("calcWeightOz").value) || 0);
    const platform = $("calcPlatform").value;
    const buyerPays = $("calcBuyerPaysShip").checked;
    const taxRate = Math.max(0, Number(state.settings.estimated_tax_rate) || 0.25);

    const tier = shippingTierForWeight(weight);
    $("calcShippingLabelText").textContent = `${tier.tier} — Est. ${money(tier.cost)}`;

    // Smart Platform Match Banner
    const itemType = $("calcItemType").value;
    const matchInfo = PLATFORM_MATCH_GUIDE[itemType] || null;
    const matchBanner = $("calcMatchBanner");
    if (matchInfo) {
      const topPlat = matchInfo.best[0];
      matchBanner.hidden = false;
      matchBanner.innerHTML = `
        <div style="flex:1; min-width:200px;">
          <strong style="color:var(--forest);">${ic("trend")} ${escapeHtml(matchInfo.headline)}</strong>
          <div class="muted-sm">${escapeHtml(matchInfo.tip)}</div>
        </div>
        ${
          platform !== topPlat
            ? `<button type="button" class="btn btn-outline btn-sm" data-use-match-plat="${topPlat}">Use ${escapeHtml(PLATFORM_LABELS[topPlat] || topPlat)}</button>`
            : `<span class="pill pill-profit">✓ Selected</span>`
        }
      `;
    } else {
      matchBanner.hidden = true;
    }

    $("calcTestInputRow").hidden = calcMode !== "test";
    $("calcGoalInputRow").hidden = calcMode !== "goal";

    let listPrice = Math.max(0, Number($("calcListPrice").value) || 0);
    const desiredProfit = Math.max(0, Number($("calcDesiredProfit").value) || 25);

    if (calcMode === "goal") {
      listPrice = solvePriceForTakeHome(desiredProfit, buy, prep, tier.cost, buyerPays, platform, taxRate);
    }

    const r = evaluateFlipPrice(listPrice, buy, prep, tier.cost, buyerPays, platform, taxRate);
    const hero = $("calcResultHero");

    let verdictBadge = "";
    let isWarn = false;
    if (r.takeHome <= 0) {
      verdictBadge = `<span class="pill pill-spend">${ic("alert")} Losing Money — Raise Price</span>`;
      isWarn = true;
    } else if (r.takeHome < 8) {
      verdictBadge = `<span class="pill pill-amber">${ic("alert")} Thin Profit — Worth Raising?</span>`;
      isWarn = true;
    } else if (r.takeHome < 20) {
      verdictBadge = `<span class="pill pill-forest">${ic("shield")} Solid Fair Flip</span>`;
    } else {
      verdictBadge = `<span class="pill pill-profit">${ic("sparkles")} Great Profitable Price!</span>`;
    }

    hero.classList.toggle("is-warn", isWarn);

    // 20% buyer offer cushion preview
    const offer20Price = round2(listPrice * 0.8);
    const offer20Res = evaluateFlipPrice(offer20Price, buy, prep, tier.cost, buyerPays, platform, taxRate);

    const headlineLabel =
      calcMode === "goal"
        ? `List it at ${money(listPrice)} on ${PLATFORM_LABELS[platform] || platform}`
        : `What You Actually Keep (After Fees & Taxes)`;
    const headlineBig = calcMode === "goal" ? money(listPrice) : money(r.takeHome);
    const headlineSub =
      calcMode === "goal"
        ? `At ${money(listPrice)}, you keep ${money(r.takeHome)} clean in your pocket after fees, shipping & ${Math.round(taxRate * 100)}% tax.`
        : `Listing at ${money(listPrice)} on ${PLATFORM_LABELS[platform] || platform} (${Math.round(taxRate * 100)}% tax reserve included).`;

    hero.innerHTML = `
      <div class="calc-hero-top">
        <div>
          <div class="item-metric-label">${escapeHtml(headlineLabel)}</div>
          <div class="calc-big-num num">${escapeHtml(headlineBig)}</div>
          <div class="muted-sm">${escapeHtml(headlineSub)}</div>
        </div>
        ${verdictBadge}
      </div>
      <div class="calc-breakdown-row">
        <div><span class="muted-sm">Item + Cleaning</span><strong class="num">-${money(r.totalCost)}</strong></div>
        <div><span class="muted-sm">Selling Fee</span><strong class="num" style="color:var(--spend)">-${money(r.feeDollars)}</strong></div>
        <div><span class="muted-sm">Your Shipping</span><strong class="num">-${money(r.sellerShip)}</strong></div>
        <div><span class="muted-sm">Tax Set-Aside</span><strong class="num" style="color:var(--copper)">-${money(r.taxSetAside)}</strong></div>
      </div>
      <div class="calc-offer-cushion">
        ${ic("bulb")} <strong>Buyer Offer Check:</strong> If someone offers 20% off (${money(offer20Price)}), you'd still keep <strong class="num" style="color:${offer20Res.takeHome > 0 ? "var(--profit)" : "var(--spend)"}">${money(offer20Res.takeHome)}</strong> after fees &amp; taxes.
      </div>
    `;

    // 3-Step Smart Price Ladder
    const breakEven = solvePriceForTakeHome(0.01, buy, prep, tier.cost, buyerPays, platform, taxRate);
    const goalTarget = calcMode === "goal" ? desiredProfit : Math.max(15, round2(r.totalCost * 2));
    const goalPrice = solvePriceForTakeHome(goalTarget, buy, prep, tier.cost, buyerPays, platform, taxRate);
    const offerReadyPrice = round2(goalPrice / 0.8);

    $("calcPriceLadder").innerHTML = `
      <button type="button" class="calc-ladder-tile" data-apply-calc-price="${breakEven.toFixed(2)}">
        <div class="lt-label">Break-Even Floor</div>
        <div class="lt-price num">${money(breakEven)}</div>
        <div class="lt-sub">Never go below this</div>
      </button>
      <button type="button" class="calc-ladder-tile" data-apply-calc-price="${goalPrice.toFixed(2)}">
        <div class="lt-label">Target Profit (${money(goalTarget)})</div>
        <div class="lt-price num">${money(goalPrice)}</div>
        <div class="lt-sub">Tap to test this price</div>
      </button>
      <button type="button" class="calc-ladder-tile" data-apply-calc-price="${offerReadyPrice.toFixed(2)}">
        <div class="lt-label">Offer-Ready (+20%)</div>
        <div class="lt-price num">${money(offerReadyPrice)}</div>
        <div class="lt-sub">Room to accept 20% offers</div>
      </button>
    `;

    // Compare across all major platforms
    const platformsToCompare = ["vinted", "depop", "mercari", "etsy", "facebook", "whatnot", "ebay", "poshmark", "local"];
    const ranked = platformsToCompare
      .map((p) => {
        const res = evaluateFlipPrice(listPrice, buy, prep, tier.cost, buyerPays, p, taxRate);
        return { p, ...res };
      })
      .sort((a, b) => b.takeHome - a.takeHome);

    const bestNonLocal = ranked.find((x) => x.p !== "local")?.p || ranked[0].p;
    const matchSet = new Set(matchInfo ? matchInfo.best : []);
    $("calcPlatformCompare").innerHTML = ranked
      .map((row) => {
        const isBest = row.p === bestNonLocal;
        const isSel = row.p === platform;
        const isCatMatch = matchSet.has(row.p);
        return `
          <div class="calc-comp-row ${isBest ? "is-best" : ""} ${isSel ? "is-selected" : ""}">
            <div>
              <strong>${escapeHtml(PLATFORM_LABELS[row.p] || row.p)}</strong>
              ${isCatMatch ? '<span class="pill pill-amber" style="margin-left:6px;">${ic("trend")} Best Fit</span>' : ""}
              ${isBest ? '<span class="pill pill-profit" style="margin-left:6px;">★ Pays Most Online</span>' : ""}
              <div class="muted-sm">Fee: -${money(row.feeDollars)} · Tax: -${money(row.taxSetAside)}</div>
            </div>
            <div style="text-align:right;">
              <strong class="num" style="font-size:1rem; color:${row.takeHome >= 0 ? "var(--profit)" : "var(--spend)"}">${money(row.takeHome)}</strong>
              <div class="muted-sm">you keep</div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ---------- Accounting & IRS Schedule C Engine ----------

  function getHomeOfficePct(settings = state.settings) {
    const home = Math.max(1, Number(settings.home_total_sqft) || 1800);
    const office = Math.max(0, Number(settings.office_sqft) || 0);
    return Math.min(100, (office / home) * 100);
  }

  function itemBasis(it) {
    return round2((Number(it.buy_cost) || 0) + (Number(it.prep_cost) || 0));
  }

  function itemNetProfit(item) {
    if (item.status !== "sold") return 0;
    const ship = item.buyer_paid_shipping ? 0 : Number(item.shipping_cost) || 0;
    return round2((Number(item.sold_price) || 0) - itemBasis(item) - (Number(item.fee_dollars) || 0) - ship);
  }

  let overviewPeriod = "cur_year";

  function resolveOverviewPeriod(spec) {
    const now = new Date();
    const curY = now.getFullYear();
    const curM = now.getMonth() + 1;
    const curQ = Math.floor((curM - 1) / 3) + 1;
    const taxY = Number(state.settings.tax_year) || curY;

    if (!spec || spec === "all") {
      return { spec: "all", kind: "all", label: "All Time", proration: 1, match: () => true };
    }
    if (spec === "cur_year") {
      const yStr = String(taxY);
      return {
        spec,
        kind: "year",
        label: `${taxY} Full Year`,
        proration: 1,
        match: (d) => String(d || "").startsWith(`${yStr}-`),
      };
    }
    if (spec === "cur_quarter") {
      const qMonths = [0, 1, 2].map((o) => `${curY}-${String((curQ - 1) * 3 + 1 + o).padStart(2, "0")}`);
      return {
        spec,
        kind: "quarter",
        label: `Q${curQ} ${curY}`,
        proration: 0.25,
        match: (d) => qMonths.some((ym) => String(d || "").startsWith(ym)),
      };
    }
    if (spec === "cur_month") {
      const ym = `${curY}-${String(curM).padStart(2, "0")}`;
      const lbl = new Date(curY, curM - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" });
      return {
        spec,
        kind: "month",
        label: lbl,
        proration: 1 / 12,
        match: (d) => String(d || "").startsWith(ym),
      };
    }
    if (spec.startsWith("Q:")) {
      const [yStr, qStr] = spec.slice(2).split("-");
      const y = Number(yStr) || taxY;
      const q = Number(qStr) || 1;
      const qMonths = [0, 1, 2].map((o) => `${y}-${String((q - 1) * 3 + 1 + o).padStart(2, "0")}`);
      return {
        spec,
        kind: "quarter",
        label: `Q${q} ${y}`,
        proration: 0.25,
        match: (d) => qMonths.some((ym) => String(d || "").startsWith(ym)),
      };
    }
    if (spec.startsWith("M:")) {
      const ym = spec.slice(2);
      const [yStr, mStr] = ym.split("-");
      const lbl = new Date(Number(yStr) || taxY, (Number(mStr) || 1) - 1, 1).toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
      return {
        spec,
        kind: "month",
        label: lbl,
        proration: 1 / 12,
        match: (d) => String(d || "").startsWith(ym),
      };
    }
    return { spec: "all", kind: "all", label: "All Time", proration: 1, match: () => true };
  }

  function computeSummary(periodSpec = "all") {
    const s = state.settings;
    const pInfo = resolveOverviewPeriod(periodSpec);
    const isScoped = pInfo.kind === "month" || pInfo.kind === "quarter";
    const taxRate = Math.max(0, Number(s.estimated_tax_rate) || 0.25);
    const officeSqft = Math.max(0, Number(s.office_sqft) || 0);
    const homeOfficePct = getHomeOfficePct(s);
    const beginningInventory = round2(Math.max(0, Number(s.beginning_inventory) || 0));

    const soldItems = state.items.filter((i) => i.status === "sold" && pInfo.match(i.sale_date || i.purchase_date));
    const returnedItems = state.items.filter((i) => i.status === "returned" && pInfo.match(i.sale_date || i.purchase_date));
    const unsoldItems = state.items.filter((i) => i.status === "in_stock" || i.status === "listed");
    const personalItems = state.items.filter((i) => i.status === "personal_use" && pInfo.match(i.purchase_date));
    const periodBoughtBizItems = state.items.filter(
      (i) => i.status !== "personal_use" && pInfo.match(i.purchase_date)
    );
    const periodSupplies = state.supplies.filter((x) => pInfo.match(x.date));
    const periodUtilities = state.utilities.filter((u) => pInfo.match(u.month));
    const periodMileage = state.mileage.filter((m) => pInfo.match(m.date));

    const grossSales = round2(
      soldItems.reduce((acc, i) => acc + (Number(i.sold_price) || 0), 0) +
        returnedItems.reduce((acc, i) => acc + (Number(i.sold_price) || 0), 0)
    );
    const line2Returns = round2(
      returnedItems.reduce((acc, i) => acc + (Number(i.refund_amount || i.sold_price) || 0), 0)
    );
    const line3NetSales = round2(grossSales - line2Returns);

    const marketplaceOrders = [...soldItems, ...returnedItems].filter(
      (i) => (i.platform || "").toLowerCase() !== "local"
    );
    const est1099kGross = round2(
      marketplaceOrders.reduce(
        (acc, i) => acc + (Number(i.sold_price) || 0) + (i.buyer_paid_shipping ? Number(i.shipping_cost) || 0 : 0),
        0
      )
    );
    const est1099kTxns = marketplaceOrders.length;

    const cogs = round2(soldItems.reduce((acc, i) => acc + itemBasis(i), 0));
    const endingInventory = round2(unsoldItems.reduce((acc, i) => acc + itemBasis(i), 0));
    const personalUseWithdrawn = round2(personalItems.reduce((acc, i) => acc + itemBasis(i), 0));
    const totalInventorySpend = round2(
      (isScoped ? periodBoughtBizItems : state.items).reduce((acc, i) => acc + itemBasis(i), 0)
    );

    const platformFees = round2(soldItems.reduce((acc, i) => acc + (Number(i.fee_dollars) || 0), 0));
    const itemSellerShipping = round2(
      soldItems.reduce((acc, i) => acc + (!i.buyer_paid_shipping ? Number(i.shipping_cost) || 0 : 0), 0)
    );

    const postageSupplies = round2(
      periodSupplies
        .filter((x) => x.category === "Postage & Extra Shipping")
        .reduce((acc, x) => acc + (Number(x.amount) || 0), 0)
    );
    const line24aTravel = round2(
      periodSupplies
        .filter((x) => x.category === "Overnight Sourcing Travel")
        .reduce((acc, x) => acc + (Number(x.amount) || 0), 0)
    );
    const line24bMealsGross = round2(
      periodSupplies
        .filter((x) => x.category === "Business Meal (50% Deductible)")
        .reduce((acc, x) => acc + (Number(x.amount) || 0), 0)
    );
    const line24bMealsDeductible = round2(line24bMealsGross * 0.5);
    const specialCats = new Set([
      "Postage & Extra Shipping",
      "Overnight Sourcing Travel",
      "Business Meal (50% Deductible)",
    ]);
    const nonPostageSupplies = round2(
      periodSupplies
        .filter((x) => !specialCats.has(x.category))
        .reduce((acc, x) => acc + (Number(x.amount) || 0), 0)
    );
    const totalSuppliesSpend = round2(postageSupplies + nonPostageSupplies + line24aTravel + line24bMealsGross);
    const totalShippingPostage = round2(itemSellerShipping + postageSupplies);

    const internetPhoneDeduction = round2(
      periodUtilities
        .filter((u) => u.bill_type === "internet" || u.bill_type === "phone")
        .reduce((acc, u) => acc + (Number(u.deductible_amount) || 0), 0)
    );
    const electricActualDeduction = round2(
      periodUtilities
        .filter((u) => u.bill_type === "electric" || u.bill_type === "other_utility")
        .reduce((acc, u) => acc + (Number(u.deductible_amount) || 0), 0)
    );
    const simplifiedHomeOffice = round2(Math.min(officeSqft, 300) * 5 * pInfo.proration);

    const pref = s.home_office_method || "auto";
    let homeOfficeDeduction = 0;
    let homeOfficeMethodUsed = "";
    if (pref === "actual") {
      homeOfficeDeduction = electricActualDeduction;
      homeOfficeMethodUsed = "Actual Form 8829 (%)";
    } else if (pref === "simplified") {
      homeOfficeDeduction = simplifiedHomeOffice;
      homeOfficeMethodUsed = "IRS Simplified ($5/sq ft)";
    } else if (electricActualDeduction >= simplifiedHomeOffice) {
      homeOfficeDeduction = electricActualDeduction;
      homeOfficeMethodUsed = "Actual Form 8829 (%)";
    } else {
      homeOfficeDeduction = simplifiedHomeOffice;
      homeOfficeMethodUsed = "IRS Simplified ($5/sq ft)";
    }

    const totalMiles = round1(periodMileage.reduce((acc, m) => acc + (Number(m.miles) || 0), 0));
    const mileageDeduction = round2(periodMileage.reduce((acc, m) => acc + (Number(m.deduction_amount) || 0), 0));

    // Real cash flow (what actually left/entered your bank) vs IRS paper write-offs
    const businessInventorySpend = isScoped
      ? round2(periodBoughtBizItems.reduce((acc, i) => acc + itemBasis(i), 0))
      : round2(cogs + endingInventory);
    const cashOperatingExpenses = round2(platformFees + totalShippingPostage + totalSuppliesSpend);
    const totalCashOut = round2(businessInventorySpend + cashOperatingExpenses);
    const grossProfit = round2(line3NetSales - cogs);
    const realCashProfit = round2(line3NetSales - cogs - cashOperatingExpenses);
    const allInCashFlow = round2(line3NetSales - totalCashOut);

    // IRS Schedule C Line 28 (expenses before Home Office) & Line 29 (Tentative Profit)
    const line28Expenses = round2(
      mileageDeduction +
        platformFees +
        nonPostageSupplies +
        line24aTravel +
        line24bMealsDeductible +
        internetPhoneDeduction +
        totalShippingPostage
    );
    const tentativeProfitLine29 = round2(grossProfit - line28Expenses);

    // Per IRS Pub 587 / Schedule C Line 30, Home Office cannot push taxable profit below $0
    const homeOfficeEligible = homeOfficeDeduction;
    homeOfficeDeduction = round2(Math.min(homeOfficeEligible, Math.max(0, tentativeProfitLine29)));

    const paperWriteoffs = round2(mileageDeduction + internetPhoneDeduction + homeOfficeDeduction);
    const totalOperatingExpenses = round2(line28Expenses + homeOfficeDeduction);
    const netBusinessProfit = round2(tentativeProfitLine29 - homeOfficeDeduction);
    const taxableProfit = Math.max(0, netBusinessProfit);
    const estimatedTax = round2(taxableProfit * taxRate);
    const taxesSavedByWriteoffs = round2(Math.min(Math.max(0, grossProfit), totalOperatingExpenses) * taxRate);
    const totalMoneySpent = totalCashOut;
    const listedAskingValue = round2(
      unsoldItems.reduce((acc, i) => acc + (Number(i.list_price) || 0), 0)
    );

    return {
      periodLabel: pInfo.label,
      periodKind: pInfo.kind,
      scopedSoldItems: soldItems,
      soldCount: soldItems.length,
      returnedCount: returnedItems.length,
      unsoldCount: unsoldItems.length,
      personalCount: personalItems.length,
      grossSales,
      line2Returns,
      line3NetSales,
      beginningInventory,
      personalUseWithdrawn,
      cogs,
      endingInventory,
      listedAskingValue,
      totalInventorySpend,
      businessInventorySpend,
      totalSuppliesSpend,
      cashOperatingExpenses,
      totalCashOut,
      totalMoneySpent,
      realCashProfit,
      allInCashFlow,
      paperWriteoffs,
      grossProfit,
      line9Mileage: mileageDeduction,
      totalMiles,
      line10PlatformFees: platformFees,
      line22Supplies: nonPostageSupplies,
      line24aTravel,
      line24bMealsGross,
      line24bMealsDeductible,
      line25InternetPhone: internetPhoneDeduction,
      line27aShippingPostage: totalShippingPostage,
      line28Expenses,
      tentativeProfitLine29,
      line30HomeOffice: homeOfficeDeduction,
      homeOfficeEligible,
      homeOfficeActual: electricActualDeduction,
      homeOfficeSimplified: simplifiedHomeOffice,
      homeOfficePct: round2(homeOfficePct),
      homeOfficeMethodUsed,
      totalOperatingExpenses,
      netBusinessProfit,
      taxableProfit,
      estimatedTax,
      taxesSavedByWriteoffs,
      taxRate,
      taxBySale: soldItems.length ? round2(estimatedTax / soldItems.length) : 0,
      taxQuarterly: round2(estimatedTax / 4),
      taxYearly: estimatedTax,
      est1099kGross,
      est1099kTxns,
    };
  }

  // ---------- Persistence Layer ----------

  function mergeSettings(raw) {
    const merged = { ...JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), ...(raw || {}) };
    merged.platform_fees = { ...DEFAULT_PLATFORM_FEES, ...(raw?.platform_fees || {}) };
    merged.theme_colors = { ...DEFAULT_THEME_COLORS, ...(raw?.theme_colors || {}) };
    merged.vibe = { ...DEFAULT_VIBE, ...(raw?.vibe || {}) };
    merged.alerts = { ...DEFAULT_ALERTS, ...(raw?.alerts || {}) };
    merged.payout_split = { ...DEFAULT_PAYOUT_SPLIT, ...(raw?.payout_split || {}) };
    return merged;
  }

  function saveLocalState() {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      console.warn("Local storage error:", err);
    }
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        state = {
          items: Array.isArray(parsed.items) ? parsed.items : [],
          supplies: Array.isArray(parsed.supplies) ? parsed.supplies : [],
          utilities: Array.isArray(parsed.utilities) ? parsed.utilities : [],
          mileage: Array.isArray(parsed.mileage) ? parsed.mileage : [],
          receipts: Array.isArray(parsed.receipts) ? parsed.receipts : [],
          settings: mergeSettings(parsed.settings),
        };
      }
    } catch (err) {
      console.warn("Local load error:", err);
    }
  }

  async function apiRequest(url, options = {}) {
    if (window.BF_RESELLER_CLOUD && window.BF_RESELLER_CLOUD.isCloudMode()) {
      return window.BF_RESELLER_CLOUD.cloudApi(url, options);
    }
    const res = await fetch(url, {
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    if (!res.ok) {
      let errMsg = `Request failed (${res.status})`;
      try {
        const j = await res.json();
        if (j.error) errMsg = j.error;
      } catch (_) {}
      throw new Error(errMsg);
    }
    return res.json();
  }

  async function initStorage() {
    if (window.BF_RESELLER_CLOUD && window.BF_RESELLER_CLOUD.isCloudMode()) {
      const mem = await window.BF_RESELLER_CLOUD.initSession();
      if (!mem) {
        $("resellerAuthGate").hidden = false;
        return false;
      }
      useBackend = true;
      const remote = await apiRequest("/api/state");
      state = {
        items: remote.items || [],
        supplies: remote.supplies || [],
        utilities: remote.utilities || [],
        mileage: remote.mileage || [],
        receipts: remote.receipts || [],
        settings: mergeSettings(remote.settings),
      };
      updateSyncBadge(true);
      if ($("storageStatusText")) $("storageStatusText").textContent = "Cloud Synced";
      if ($("mobileSyncLabel")) $("mobileSyncLabel").textContent = "Live Cloud Sync";
      if ($("sidebarCloudShareBtn")) $("sidebarCloudShareBtn").style.display = "inline-flex";
      if ($("mobileCloudShareBtn")) $("mobileCloudShareBtn").style.display = "inline-flex";
      window.BF_RESELLER_CLOUD.startRealtime(() => refreshFromServer());
      return true;
    }

    const h = window.location.hostname;
    const isLocalHost =
      window.location.protocol !== "file:" &&
      (h === "localhost" || h === "127.0.0.1" || h.startsWith("192.168.") || h.startsWith("10.") || h.endsWith(".local"));
    if (isLocalHost) {
      try {
        const health = await apiRequest("/api/health");
        if (health && health.ok) {
          useBackend = true;
          const remote = await apiRequest("/api/state");
          state = {
            items: remote.items || [],
            supplies: remote.supplies || [],
            utilities: remote.utilities || [],
            mileage: remote.mileage || [],
            receipts: remote.receipts || [],
            settings: mergeSettings(remote.settings),
          };
          updateSyncBadge(true);
          return true;
        }
      } catch (_) {}
    }
    useBackend = false;
    loadLocalState();
    updateSyncBadge(false);
    if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    return true;
  }

  function updateSyncBadge(online) {
    const badge = $("storageStatusBadge");
    const text = $("storageStatusText");
    const mobile = $("mobileSyncLabel");
    if (online) {
      badge.classList.remove("offline");
      text.textContent = "Saved & Synced";
      mobile.textContent = "Saved on Your Computer";
    } else {
      badge.classList.add("offline");
      text.textContent = "Saved on This Device";
      mobile.textContent = "Saved on This Device";
    }
  }

  async function refreshFromServer() {
    if (!useBackend) {
      saveLocalState();
      renderAll();
      return;
    }
    const remote = await apiRequest("/api/state");
    state = {
      items: remote.items || [],
      supplies: remote.supplies || [],
      utilities: remote.utilities || [],
      mileage: remote.mileage || [],
      receipts: remote.receipts || [],
      settings: mergeSettings(remote.settings),
    };
    renderAll();
  }

  // ---------- CRUD Operations ----------

  async function saveItem(payload, editId = null) {
    if (useBackend) {
      if (editId) {
        await apiRequest(`/api/items/${encodeURIComponent(editId)}`, { method: "PUT", body: JSON.stringify(payload) });
      } else {
        await apiRequest("/api/items", { method: "POST", body: JSON.stringify(payload) });
      }
      await refreshFromServer();
      return;
    }

    const tierInfo = shippingTierForWeight(payload.weight_oz);
    const shipCost = payload.shipping_cost !== "" ? round2(payload.shipping_cost) : tierInfo.cost;
    const status = payload.status || "in_stock";
    const soldPrice = status === "sold" || status === "returned" ? round2(payload.sold_price) : 0;
    const feeCalc =
      status === "sold"
        ? calculatePlatformFee(payload.platform, soldPrice, shipCost, Boolean(payload.buyer_paid_shipping))
        : { rate: 0, dollars: 0 };
    const saleDate = status === "sold" || status === "returned" ? payload.sale_date || todayStr() : "";
    const saleMonth = monthNameFromDate(saleDate);
    const now = new Date().toISOString();

    const record = {
      id: editId || uid("itm"),
      name: payload.name,
      photo_path: payload.clear_photo ? "" : payload.photo_path || "",
      category: payload.category || "Vintage & Apparel",
      buy_cost: round2(payload.buy_cost),
      prep_cost: round2(payload.prep_cost || 0),
      weight_oz: round1(payload.weight_oz),
      shipping_tier: tierInfo.tier,
      shipping_cost: shipCost,
      buyer_paid_shipping: payload.buyer_paid_shipping ? 1 : 0,
      platform: payload.platform,
      fee_rate: feeCalc.rate,
      fee_dollars: feeCalc.dollars,
      status,
      sold_price: soldPrice,
      refund_amount: status === "returned" ? round2(payload.refund_amount || soldPrice) : 0,
      lot_name: payload.lot_name || "",
      storage_location: payload.storage_location || "",
      receipt_path: payload.receipt_path || "",
      purchase_date: payload.purchase_date || todayStr(),
      sale_date: saleDate,
      sale_month: saleMonth,
      season_note: SEASONS[saleMonth] || "",
      notes: payload.notes || "",
      created_at: now,
      updated_at: now,
    };

    const idx = state.items.findIndex((i) => i.id === record.id);
    if (idx >= 0) {
      record.created_at = state.items[idx].created_at;
      if (!payload.clear_photo && !payload.photo_path) record.photo_path = state.items[idx].photo_path;
      state.items[idx] = record;
    } else {
      state.items.unshift(record);
    }
    saveLocalState();
    renderAll();
  }

  async function saveBulkLot(itemsPayload, receiptPath = "", lotName = "") {
    if (useBackend) {
      await apiRequest("/api/items/bulk-lot", {
        method: "POST",
        body: JSON.stringify({ items: itemsPayload, receipt_path: receiptPath, lot_name: lotName }),
      });
      await refreshFromServer();
      return;
    }
    for (const item of itemsPayload) {
      await saveItem({ ...item, receipt_path: receiptPath || item.receipt_path || "" });
    }
    if (receiptPath) {
      await addReceipt({
        date: itemsPayload[0]?.purchase_date || todayStr(),
        store: lotName || "Goodwill / Bulk Haul",
        receipt_type: "goodwill",
        amount: round2(itemsPayload.reduce((a, i) => a + (Number(i.buy_cost) || 0), 0)),
        receipt_path: receiptPath,
        notes: `Bulk lot split across ${itemsPayload.length} items`,
      });
    }
  }

  async function deleteItem(id) {
    if (useBackend) {
      await apiRequest(`/api/items/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshFromServer();
      return;
    }
    state.items = state.items.filter((i) => i.id !== id);
    saveLocalState();
    renderAll();
  }

  async function addSupply(payload) {
    if (useBackend) {
      await apiRequest("/api/supplies", { method: "POST", body: JSON.stringify(payload) });
      await refreshFromServer();
      return;
    }
    state.supplies.unshift({
      id: uid("sup"),
      ...payload,
      amount: round2(payload.amount),
      created_at: new Date().toISOString(),
    });
    saveLocalState();
    renderAll();
  }

  async function deleteSupply(id) {
    if (useBackend) {
      await apiRequest(`/api/supplies/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshFromServer();
      return;
    }
    state.supplies = state.supplies.filter((s) => s.id !== id);
    saveLocalState();
    renderAll();
  }

  async function addUtility(payload) {
    if (useBackend) {
      await apiRequest("/api/utilities", { method: "POST", body: JSON.stringify(payload) });
      await refreshFromServer();
      return;
    }
    const pct = Math.min(100, Math.max(0, Number(payload.business_pct) || 0));
    const total = round2(payload.total_bill);
    state.utilities.unshift({
      id: uid("utl"),
      ...payload,
      total_bill: total,
      business_pct: round2(pct),
      deductible_amount: round2(total * (pct / 100)),
      created_at: new Date().toISOString(),
    });
    saveLocalState();
    renderAll();
  }

  async function deleteUtility(id) {
    if (useBackend) {
      await apiRequest(`/api/utilities/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshFromServer();
      return;
    }
    state.utilities = state.utilities.filter((u) => u.id !== id);
    saveLocalState();
    renderAll();
  }

  async function addMileage(payload) {
    if (useBackend) {
      await apiRequest("/api/mileage", { method: "POST", body: JSON.stringify(payload) });
      await refreshFromServer();
      return;
    }
    const rate = mileageRateForDate(payload.date);
    const miles = round1(payload.miles);
    state.mileage.unshift({
      id: uid("mil"),
      ...payload,
      miles,
      rate_per_mile: rate,
      deduction_amount: round2(miles * rate),
      created_at: new Date().toISOString(),
    });
    saveLocalState();
    renderAll();
  }

  async function deleteMileage(id) {
    if (useBackend) {
      await apiRequest(`/api/mileage/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshFromServer();
      return;
    }
    state.mileage = state.mileage.filter((m) => m.id !== id);
    saveLocalState();
    renderAll();
  }

  async function addReceipt(payload) {
    if (useBackend) {
      await apiRequest("/api/receipts", { method: "POST", body: JSON.stringify(payload) });
      await refreshFromServer();
      return;
    }
    state.receipts.unshift({
      id: uid("rcp"),
      ...payload,
      amount: round2(payload.amount || 0),
      created_at: new Date().toISOString(),
    });
    saveLocalState();
    renderAll();
  }

  async function deleteReceipt(id) {
    if (useBackend) {
      await apiRequest(`/api/receipts/${encodeURIComponent(id)}`, { method: "DELETE" });
      await refreshFromServer();
      return;
    }
    state.receipts = state.receipts.filter((r) => r.id !== id);
    saveLocalState();
    renderAll();
  }

  async function updateSettings(partial) {
    // Apply optimistically right away so themes/colors NEVER snap back or lag!
    state.settings = mergeSettings({ ...state.settings, ...partial });
    applyThemeColors(state.settings.theme_colors, Boolean(state.settings.vibe?.dark_mode));
    applyVibeStyles(state.settings.vibe);

    if (useBackend) {
      try {
        const updated = await apiRequest("/api/settings", { method: "PUT", body: JSON.stringify(partial) });
        // Preserve newly applied client theme/vibe keys if an older server instance didn't know them yet
        state.settings = mergeSettings({
          ...state.settings,
          ...(updated || {}),
          theme_preset: partial.theme_preset ?? updated?.theme_preset ?? state.settings.theme_preset,
          theme_colors: partial.theme_colors ?? updated?.theme_colors ?? state.settings.theme_colors,
          vibe: partial.vibe ? { ...state.settings.vibe, ...partial.vibe } : updated?.vibe ?? state.settings.vibe,
        });
        saveLocalState();
        renderAll();
        return;
      } catch (err) {
        console.warn("Settings API sync fallback:", err);
      }
    }

    if ("home_total_sqft" in partial || "office_sqft" in partial) {
      const pct = round2(getHomeOfficePct(state.settings));
      state.utilities = state.utilities.map((u) => {
        if (u.bill_type === "electric" || u.bill_type === "other_utility") {
          return { ...u, business_pct: pct, deductible_amount: round2((Number(u.total_bill) || 0) * (pct / 100)) };
        }
        return u;
      });
    }
    saveLocalState();
    renderAll();
  }

  async function uploadCustomLogo(dataUrl) {
    if (useBackend) {
      await apiRequest("/api/logo", { method: "POST", body: JSON.stringify({ image: dataUrl }) });
      await refreshFromServer();
      return;
    }
    state.settings.custom_logo = dataUrl;
    saveLocalState();
    renderAll();
  }

  async function uploadCustomBanner(dataUrl) {
    if (useBackend) {
      await apiRequest("/api/banner", { method: "POST", body: JSON.stringify({ image: dataUrl }) });
      await refreshFromServer();
      return;
    }
    state.settings.vibe = {
      ...DEFAULT_VIBE,
      ...(state.settings.vibe || {}),
      custom_banner: dataUrl,
      banner_style: dataUrl ? "custom" : "botanical",
    };
    saveLocalState();
    renderAll();
  }

  // ---------- Image Resize & Compression ----------

  function compressImageFile(file, maxDim = 1100) {
    return new Promise((resolve, reject) => {
      if (file.type === "image/svg+xml") {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("Failed to read SVG."));
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(file);
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error("Failed to read image."));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error("Unsupported image file."));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width >= height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);
          const outMime = file.type === "image/png" ? "image/png" : "image/jpeg";
          resolve(canvas.toDataURL(outMime, 0.82));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  // ---------- Navigation ----------

  function switchView(viewName) {
    activeView = viewName;
    document.querySelectorAll(".view").forEach((el) => {
      el.classList.toggle("active", el.id === `view-${viewName}`);
    });
    document.querySelectorAll(".nav-item, .bnav-item").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // ---------- In-App Alert Center ----------

  function getNextQuarterlyDeadline() {
    const now = new Date();
    const y = now.getFullYear();
    const deadlines = [
      { label: "Q1 (Form 1040-ES)", date: new Date(y, 3, 15) },
      { label: "Q2 (Form 1040-ES)", date: new Date(y, 5, 15) },
      { label: "Q3 (Form 1040-ES)", date: new Date(y, 8, 15) },
      { label: "Q4 (Form 1040-ES)", date: new Date(y + 1, 0, 15) },
    ];
    for (const d of deadlines) {
      const diffDays = Math.ceil((d.date - now) / (1000 * 60 * 60 * 24));
      if (diffDays >= 0) return { ...d, daysLeft: diffDays };
    }
    return { label: "Q1 (Form 1040-ES)", date: new Date(y + 1, 3, 15), daysLeft: 90 };
  }

  // ---------- Render All Views ----------

  function renderAll() {
    applyThemeColors(state.settings.theme_colors, Boolean(state.settings.vibe?.dark_mode));
    applyVibeStyles(state.settings.vibe);
    const summary = computeSummary();
    renderChrome(summary);
    renderOverview(summary);
    renderInventory();
    renderWriteOffs(summary);
    renderMileage(summary);
    renderTaxes(summary);
    renderCustomizeStudio();
  }

  function renderChrome(summary) {
    const biz = state.settings.business_name || "Black Fawn Trading LLC";
    const logoSrc = state.settings.custom_logo || "icon.svg";

    $("sidebarBusinessName").textContent = biz.replace(/\s+LLC$/i, "");
    $("mobileBusinessName").textContent = biz;
    $("sidebarTaxYear").textContent = `Tax Year ${state.settings.tax_year || 2026}`;
    $("navInventoryCount").textContent = String(state.items.length);

    ["sidebarLogoImg", "mobileLogoImg", "sheetLogoImg", "brandLogoPreview"].forEach((id) => {
      const el = $(id);
      if (el) el.src = logoSrc;
    });

    $("demoDataBtn").hidden =
      state.items.length > 0 || state.supplies.length > 0 || state.mileage.length > 0;
  }

  let trendChartMode = "bars"; // "bars" | "breakeven"

  function renderMonthlyTrendChart() {
    const byYm = {};
    const ensure = (ym) => {
      if (!byYm[ym]) byYm[ym] = { ym, sales: 0, spent: 0 };
      return byYm[ym];
    };

    state.items.forEach((i) => {
      if (i.status === "sold") {
        const sm = String(i.sale_date || i.purchase_date || "").slice(0, 7);
        if (sm.length === 7) {
          ensure(sm).sales += Number(i.sold_price) || 0;
          ensure(sm).spent += (Number(i.fee_dollars) || 0) + (!i.buyer_paid_shipping ? Number(i.shipping_cost) || 0 : 0);
        }
      }
      if (i.status !== "personal_use") {
        const pm = String(i.purchase_date || "").slice(0, 7);
        if (pm.length === 7) {
          ensure(pm).spent += itemBasis(i);
        }
      }
    });
    state.supplies.forEach((x) => {
      const dm = String(x.date || "").slice(0, 7);
      if (dm.length === 7) ensure(dm).spent += Number(x.amount) || 0;
    });

    const curYm = currentMonthStr();
    ensure(curYm);
    const months = Object.values(byYm).sort((a, b) => a.ym.localeCompare(b.ym));

    if (!months.length) {
      $("monthlyTrendChart").innerHTML = `<div class="empty-state">Add items or sales to see your monthly ups &amp; downs!</div>`;
      $("monthlyTrendChips").innerHTML = "";
      return;
    }

    let running = 0;
    const series = months.map((m) => {
      const sales = round2(m.sales);
      const spent = round2(m.spent);
      const net = round2(sales - spent);
      running = round2(running + net);
      const [y, mo] = m.ym.split("-");
      const label = new Date(Number(y), Number(mo) - 1, 1).toLocaleDateString("en-US", { month: "short", year: "2-digit" });
      return { ym: m.ym, label, sales, spent, net, running };
    });

    $("trendModePills").querySelectorAll("[data-trend-mode]").forEach((b) => {
      b.classList.toggle("active", b.dataset.trendMode === trendChartMode);
    });

    const tc = { ...DEFAULT_THEME_COLORS, ...(state.settings.theme_colors || {}) };
    const colSales = tc.profit || "#177854";
    const colSpent = tc.copper || "#B86B43";
    const colLine = tc.forest || "#183129";
    const colLoss = "#B9382C";
    const colGrid = "#E2DAD0";
    const colMuted = "#6B726E";

    const W = 720;
    const H = 205;
    const padL = 54;
    const padR = 24;
    const padT = 26;
    const padB = 32;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const stepX = plotW / Math.max(1, series.length);

    if (trendChartMode === "bars") {
      $("trendChartSub").innerHTML = `<i class="trend-dot" style="background:${colSales};"></i>Sales &nbsp;·&nbsp; <i class="trend-dot" style="background:${colSpent};"></i>Total Spent &nbsp;—&nbsp; Click any month to filter.`;
      const maxVal = Math.max(100, ...series.map((d) => Math.max(d.sales, d.spent))) * 1.18;
      const yOf = (v) => padT + ((maxVal - v) / maxVal) * plotH;
      const baseY = yOf(0);
      const barW = Math.min(34, Math.max(16, stepX * 0.28));

      const gridSvg = [maxVal * 0.85, maxVal * 0.42, 0]
        .map((gv) => {
          const y = yOf(gv);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${colGrid}" stroke-width="1" />
            <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="600" fill="${colMuted}">$${Math.round(gv)}</text>
          `;
        })
        .join("");

      const barsSvg = series
        .map((d, idx) => {
          const cx = padL + stepX * (idx + 0.5);
          const sH = Math.max(0, baseY - yOf(d.sales));
          const eH = Math.max(0, baseY - yOf(d.spent));
          const isSel = overviewPeriod === `M:${d.ym}` || (overviewPeriod === "cur_month" && d.ym === curYm);
          return `
            <g data-chart-month="${d.ym}" style="cursor:pointer;">
              ${isSel ? `<rect x="${(cx - stepX * 0.42).toFixed(1)}" y="${padT - 8}" width="${(stepX * 0.84).toFixed(1)}" height="${plotH + 8}" rx="10" fill="${colLine}" opacity="0.07" />` : ""}
              <rect x="${(cx - barW - 3).toFixed(1)}" y="${(baseY - sH).toFixed(1)}" width="${barW.toFixed(1)}" height="${sH.toFixed(1)}" rx="5" fill="${colSales}" />
              ${d.sales > 0 ? `<text x="${(cx - barW / 2 - 3).toFixed(1)}" y="${(baseY - sH - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="800" fill="${colSales}">$${Math.round(d.sales)}</text>` : ""}
              <rect x="${(cx + 3).toFixed(1)}" y="${(baseY - eH).toFixed(1)}" width="${barW.toFixed(1)}" height="${eH.toFixed(1)}" rx="5" fill="${colSpent}" opacity="0.88" />
              ${d.spent > 0 ? `<text x="${(cx + barW / 2 + 3).toFixed(1)}" y="${(baseY - eH - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${colSpent}">$${Math.round(d.spent)}</text>` : ""}
              <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="${isSel ? "800" : "600"}" fill="${isSel ? colLine : colMuted}">${d.label}</text>
            </g>
          `;
        })
        .join("");

      $("monthlyTrendChart").innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;height:auto;min-height:175px;max-height:225px;display:block;" role="img" aria-label="Monthly sales versus spending bar chart">
          ${gridSvg}
          ${barsSvg}
        </svg>
      `;
    } else {
      $("trendChartSub").innerHTML = `<i class="trend-dot" style="background:${colLine};border-radius:999px;"></i>Running total cash over time — crossing above the dashed $0 line means all startup costs are paid back!`;
      const vals = [0, ...series.map((d) => d.running)];
      const maxVal = Math.max(100, ...vals) * 1.25;
      const minVal = Math.min(-100, ...vals) * 1.2;
      const span = Math.max(1, maxVal - minVal);
      const yOf = (v) => padT + ((maxVal - v) / span) * plotH;
      const zeroY = yOf(0);

      const gridSvg = `
        <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="${colLine}" stroke-width="1.6" stroke-dasharray="6 4" opacity="0.7" />
        <text x="${padL - 8}" y="${(zeroY + 4).toFixed(1)}" text-anchor="end" font-size="11" font-weight="800" fill="${colLine}">$0</text>
        <text x="${W - padR}" y="${(zeroY - 6).toFixed(1)}" text-anchor="end" font-size="10" font-weight="700" fill="${colLine}" opacity="0.75">Break-Even Line</text>
      `;

      const linePts = series.map((d, idx) => `${(padL + stepX * (idx + 0.5)).toFixed(1)},${yOf(d.running).toFixed(1)}`).join(" ");
      const dotsSvg = series
        .map((d, idx) => {
          const cx = padL + stepX * (idx + 0.5);
          const cy = yOf(d.running);
          const sign = d.running > 0 ? "+" : "";
          const lblY = cy < padT + 20 ? cy + 18 : cy - 11;
          const isSel = overviewPeriod === `M:${d.ym}` || (overviewPeriod === "cur_month" && d.ym === curYm);
          const dotColor = d.running >= 0 ? colSales : colLoss;
          return `
            <g data-chart-month="${d.ym}" style="cursor:pointer;">
              <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6" fill="${dotColor}" stroke="#FFFFFF" stroke-width="2.2" />
              <text x="${cx.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="middle" font-size="11.5" font-weight="800" fill="${dotColor}">${sign}$${Math.round(d.running)}</text>
              <text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="12" font-weight="${isSel ? "800" : "600"}" fill="${isSel ? colLine : colMuted}">${d.label}</text>
            </g>
          `;
        })
        .join("");

      $("monthlyTrendChart").innerHTML = `
        <svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="width:100%;height:auto;min-height:175px;max-height:225px;display:block;" role="img" aria-label="Cumulative break-even journey line chart">
          ${gridSvg}
          <polyline points="${linePts}" fill="none" stroke="${colLine}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
          ${dotsSvg}
        </svg>
      `;
    }

    // Ultra-clean 1-line month switcher chips underneath
    $("monthlyTrendChips").innerHTML = series
      .map((d) => {
        const isSel = overviewPeriod === `M:${d.ym}` || (overviewPeriod === "cur_month" && d.ym === curYm);
        const val = trendChartMode === "bars" ? d.net : d.running;
        const sign = val > 0 ? "+" : "";
        const sub = trendChartMode === "bars" ? "Month net" : "Running total";
        return `
          <button type="button" class="trend-month-chip ${isSel ? "active" : ""}" data-chart-month="${d.ym}">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <strong style="font-size:0.84rem;">${escapeHtml(d.label)}</strong>
              <span class="num" style="font-size:0.84rem;font-weight:800;color:${val >= 0 ? "var(--profit)" : "var(--spend)"};">${sign}${money(val)}</span>
            </div>
            <div class="muted-sm" style="font-size:0.74rem;margin-top:2px;">${sub}</div>
          </button>
        `;
      })
      .join("");
  }

  function renderOverviewPeriodControls(ov) {
    const taxY = Number(state.settings.tax_year) || new Date().getFullYear();
    const ymSet = new Set([currentMonthStr()]);
    state.items.forEach((i) => {
      if (i.sale_date && i.sale_date.length >= 7) ymSet.add(i.sale_date.slice(0, 7));
      if (i.purchase_date && i.purchase_date.length >= 7) ymSet.add(i.purchase_date.slice(0, 7));
    });
    state.supplies.forEach((x) => {
      if (x.date && x.date.length >= 7) ymSet.add(x.date.slice(0, 7));
    });
    state.mileage.forEach((m) => {
      if (m.date && m.date.length >= 7) ymSet.add(m.date.slice(0, 7));
    });
    const months = Array.from(ymSet).sort((a, b) => b.localeCompare(a));

    const sel = $("overviewPeriodSelect");
    const optKey = `${taxY}|${months.join(",")}`;
    if (sel.dataset.optKey !== optKey) {
      sel.dataset.optKey = optKey;
      sel.innerHTML = `
        <option value="">Jump to Month or Quarter...</option>
        <optgroup label="Quarters (${taxY})">
          <option value="Q:${taxY}-4">Q4 ${taxY} (Oct – Dec)</option>
          <option value="Q:${taxY}-3">Q3 ${taxY} (Jul – Sep)</option>
          <option value="Q:${taxY}-2">Q2 ${taxY} (Apr – Jun)</option>
          <option value="Q:${taxY}-1">Q1 ${taxY} (Jan – Mar)</option>
        </optgroup>
        <optgroup label="Specific Months">
          ${months
            .map((ym) => {
              const [y, m] = ym.split("-");
              const lbl = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              });
              return `<option value="M:${ym}">${lbl}</option>`;
            })
            .join("")}
        </optgroup>
      `;
    }
    sel.value = overviewPeriod.startsWith("M:") || overviewPeriod.startsWith("Q:") ? overviewPeriod : "";

    $("overviewPeriodPills").querySelectorAll("[data-ov-period]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.ovPeriod === overviewPeriod);
    });
    $("overviewPeriodBadge").textContent = ov.periodLabel;
    $("flowPeriodNote").textContent = `Showing ${ov.periodLabel}`;

    const splitSel = $("splitPeriodSelect");
    if (splitSel.dataset.optKey !== optKey) {
      splitSel.dataset.optKey = optKey;
      splitSel.innerHTML = `
        <option value="cur_month">This Month</option>
        <option value="cur_quarter">This Quarter</option>
        <option value="cur_year">${taxY} Full Year</option>
        <option value="all">All Time</option>
        <optgroup label="Quarters (${taxY})">
          <option value="Q:${taxY}-4">Q4 ${taxY}</option>
          <option value="Q:${taxY}-3">Q3 ${taxY}</option>
          <option value="Q:${taxY}-2">Q2 ${taxY}</option>
          <option value="Q:${taxY}-1">Q1 ${taxY}</option>
        </optgroup>
        <optgroup label="Specific Months">
          ${months
            .map((ym) => {
              const [y, m] = ym.split("-");
              const lbl = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
              });
              return `<option value="M:${ym}">${lbl}</option>`;
            })
            .join("")}
        </optgroup>
      `;
    }
    splitSel.value = overviewPeriod;
  }

  function renderOverview(fullSummary) {
    // Compute scoped summary for Overview KPIs, Money Splitter, Money In/Out, Platforms & Write-Offs
    const ov = computeSummary(overviewPeriod);
    renderOverviewPeriodControls(ov);

    // Render Hero Greeting & Smart Business-Stage Coach (grounded in overall shop health!)
    const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
    const hero = $("vibeHeroBanner");
    hero.hidden = v.show_hero_banner === false;
    if (!hero.hidden) {
      hero.className = "vibe-hero no-print";
      if (v.banner_style === "custom" && v.custom_banner) {
        hero.style.backgroundImage = `url("${v.custom_banner}")`;
      } else {
        hero.style.backgroundImage = "";
        hero.classList.add(`banner-${v.banner_style || "botanical"}`);
      }

      const hour = new Date().getHours();
      const timeWord = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
      const pack = STICKER_PACKS[v.sticker_pack] || STICKER_PACKS.woodland;
      const who = (v.greeting_name || "").trim();
      $("vibeGreetingText").textContent = `${timeWord}${who ? `, ${who}` : ""}${pack.badge ? ` ${pack.badge}` : ""}`;
      const mantraEl = $("vibeMantraText");
      const showQuote = v.show_stage_quote !== false;
      mantraEl.hidden = !showQuote;
      if (showQuote) {
        if (v.auto_stage_quote !== false) {
          mantraEl.textContent = getBusinessStageQuote(fullSummary);
        } else {
          mantraEl.textContent = v.shop_mantra || DEFAULT_VIBE.shop_mantra;
        }
      }
    }

    // Render Editorial Shop Story, Goal Companion & Smart Shop Care
    renderShopStory(fullSummary);
    renderBloomingGoal(Math.max(1, Number(v.monthly_goal) || 500));
    renderShopCare(fullSummary);

    const s = ov;
    $("kpiGrossSales").textContent = money(s.line3NetSales);
    $("kpiGrossSalesMeta").textContent = s.periodKind === "month" || s.periodKind === "quarter"
      ? `${s.soldCount} sold in ${s.periodLabel}`
      : s.listedAskingValue > 0
      ? `${s.soldCount} sold · ${money(s.listedAskingValue)} listed (${s.unsoldCount} unsold)`
      : `${s.soldCount} sold · ${money(s.endingInventory)} on shelves (${s.unsoldCount})`;

    $("kpiMoneySpent").textContent = money(s.totalCashOut);
    $("kpiMoneySpentMeta").textContent = `Stock ${money(s.businessInventorySpend)} · Supplies ${money(s.totalSuppliesSpend)} · Fees ${money(s.line10PlatformFees + s.line27aShippingPostage)}`;

    const profitCard = $("kpiNetProfit").closest(".kpi-card");
    const isMonthOrQ = s.periodKind === "month" || s.periodKind === "quarter";
    $("kpiNetProfitLabel").textContent = isMonthOrQ ? `3. ${s.periodLabel} Take-Home Cash` : "3. Take-Home Cash";
    $("kpiNetProfit").textContent = s.allInCashFlow > 0 ? `+${money(s.allInCashFlow)}` : money(s.allInCashFlow);
    profitCard.classList.toggle("is-loss", s.allInCashFlow < 0);
    if (isMonthOrQ) {
      const ytdSign = fullSummary.allInCashFlow > 0 ? "+" : "";
      $("kpiNetProfitMeta").textContent = `Overall Take-Home: ${ytdSign}${money(fullSummary.allInCashFlow)} · Sold profit: ${money(s.realCashProfit)}`;
    } else {
      $("kpiNetProfitMeta").textContent = s.allInCashFlow >= 0
        ? `All startup & stock paid back! Sold profit: ${money(s.realCashProfit)}`
        : `${money(Math.abs(s.allInCashFlow))} left to pay off startup stock & gear`;
    }

    $("kpiTaxJar").textContent = money(s.estimatedTax);
    $("kpiTaxJarMeta").textContent = s.paperWriteoffs > 0
      ? `On ${money(s.taxableProfit)} IRS taxable profit (after ${money(s.paperWriteoffs)} write-offs)`
      : `On ${money(s.taxableProfit)} IRS sold-item profit · Drops w/ miles & room`;
    renderPayoutSplitter(s);
    renderMonthlyTrendChart();

    const margin = s.line3NetSales > 0 ? Math.round((s.realCashProfit / s.line3NetSales) * 100) : 0;
    $("overviewMarginBadge").textContent = `Sold Margin ${margin}%`;

    const maxBar = Math.max(s.grossSales, s.totalCashOut, s.totalOperatingExpenses, 1);
    const flows = [
      { label: "1. Total Sales", amount: s.line3NetSales, cls: "sales" },
      { label: "2. Total Spent — Stock, Supplies & Fees", amount: s.totalCashOut, cls: "cogs" },
      { label: "3. Take-Home Cash (Sales − Total Spent)", amount: s.allInCashFlow, cls: s.allInCashFlow >= 0 ? "profit" : "loss" },
      { label: "Profit on Sold Items Only (IRS Basis Before Miles/Room)", amount: s.realCashProfit, cls: s.realCashProfit >= 0 ? "profit" : "loss" },
      { label: "IRS Paper Tax Write-Offs (Mileage, Room & Bills)", amount: s.paperWriteoffs, cls: "writeoff" },
      { label: "IRS Taxable Profit (Line 31 — Only What You Pay Tax On)", amount: s.taxableProfit, cls: "sales" },
    ];
    $("moneyFlowBars").innerHTML = flows
      .map((f) => {
        const pct = Math.min(100, Math.max(2, Math.round((Math.abs(f.amount) / maxBar) * 100)));
        return `
          <div class="flow-row">
            <div class="flow-row-top">
              <span>${escapeHtml(f.label)}</span>
              <span class="num">${money(f.amount)}</span>
            </div>
            <div class="flow-track">
              <div class="flow-fill ${f.cls}" style="width:${f.amount === 0 ? 0 : pct}%"></div>
            </div>
          </div>
        `;
      })
      .join("");

    const sold = s.scopedSoldItems || state.items.filter((i) => i.status === "sold");
    if (!sold.length) {
      $("platformBreakdown").innerHTML = `<div class="empty-state"><div class="empty-ico">${ic("tag", "bf-ic-xl")}</div>No sold items in <strong>${escapeHtml(s.periodLabel)}</strong> yet. Pick another timeframe above or mark an item Sold!</div>`;
    } else {
      const grouped = {};
      sold.forEach((it) => {
        const p = it.platform || "other";
        if (!grouped[p]) grouped[p] = { count: 0, rev: 0, fees: 0, profit: 0 };
        grouped[p].count += 1;
        grouped[p].rev += Number(it.sold_price) || 0;
        grouped[p].fees += Number(it.fee_dollars) || 0;
        grouped[p].profit += itemNetProfit(it);
      });
      $("platformBreakdown").innerHTML = Object.entries(grouped)
        .sort((a, b) => b[1].profit - a[1].profit)
        .map(([p, d]) => `
          <div class="platform-row">
            <div>
              <div class="platform-name">${escapeHtml(PLATFORM_LABELS[p] || p)}</div>
              <div class="platform-sub">${d.count} ${d.count === 1 ? "sale" : "sales"} · Fees ${money(d.fees)}</div>
            </div>
            <div class="platform-nums">
              <div class="num" style="font-weight:800; color:var(--profit)">${money(d.profit)} profit</div>
              <div class="platform-sub num">${money(d.rev)} sales</div>
            </div>
          </div>
        `)
        .join("");
    }

    if (!state.items.length) {
      $("recentItemsList").innerHTML = `<div class="empty-state"><div class="empty-ico">${ic("camera", "bf-ic-xl")}</div>Tap <strong>+ Add Item w/ Photo</strong> or <strong>Split Bin / Lot</strong> to log your first thrift finds!</div>`;
    } else {
      $("recentItemsList").innerHTML = state.items
        .slice(0, 5)
        .map((it) => {
          const thumb = it.photo_path
            ? `<img src="${escapeHtml(it.photo_path)}" class="mini-thumb" alt="" />`
            : `<div class="mini-thumb">${ic("tag", "bf-ic-md")}</div>`;
          const statusMap = {
            sold: `<span class="pill pill-profit">Sold ${money(it.sold_price)}</span>`,
            listed: `<span class="pill pill-amber">Listed</span>`,
            returned: `<span class="pill pill-spend">Returned</span>`,
            personal_use: `<span class="pill pill-neutral">Personal</span>`,
            in_stock: `<span class="pill pill-neutral">In Stock</span>`,
          };
          return `
            <div class="mini-item" data-edit-item="${escapeHtml(it.id)}">
              ${thumb}
              <div class="mini-info">
                <div class="mini-title">${escapeHtml(it.name)}</div>
                <div class="mini-meta">Paid ${money(itemBasis(it))} · ${escapeHtml(PLATFORM_LABELS[it.platform] || it.platform)}${it.lot_name ? ` · ${escapeHtml(it.lot_name)}` : ""}</div>
              </div>
              ${statusMap[it.status] || statusMap.in_stock}
            </div>
          `;
        })
        .join("");
    }

    $("writeoffHighlights").innerHTML = `
      <div class="highlight-tile">
        <div class="hl-label">Supplies (Line 22)</div>
        <div class="hl-val num">${money(s.line22Supplies)}</div>
      </div>
      <div class="highlight-tile">
        <div class="hl-label">Home Office (Line 30)</div>
        <div class="hl-val num">${money(s.line30HomeOffice)}</div>
      </div>
      <div class="highlight-tile">
        <div class="hl-label">Internet &amp; Phone (Line 25)</div>
        <div class="hl-val num">${money(s.line25InternetPhone)}</div>
      </div>
      <div class="highlight-tile">
        <div class="hl-label">2026 Mileage (Line 9)</div>
        <div class="hl-val num">${money(s.line9Mileage)}</div>
      </div>
    `;
  }

  function daysSince(dateStr) {
    if (!dateStr) return 0;
    const d = new Date(dateStr.slice(0, 10) + "T12:00:00");
    if (Number.isNaN(d.getTime())) return 0;
    return Math.max(0, Math.floor((Date.now() - d.getTime()) / (1000 * 60 * 60 * 24)));
  }

  function renderInventory() {
    const query = ($("inventorySearch").value || "").trim().toLowerCase();
    const platFilter = $("inventoryPlatformFilter").value;

    // Live Sell-Through Rate (STR %) pill
    const eligible = state.items.filter((i) => i.status !== "personal_use");
    const soldCount = eligible.filter((i) => i.status === "sold").length;
    const strPct = eligible.length ? Math.round((soldCount / eligible.length) * 100) : 0;
    $("inventoryStrPill").textContent = `Sold: ${strPct}% of items (${soldCount}/${eligible.length})`;

    const filtered = state.items.filter((it) => {
      if (statusFilter !== "all" && it.status !== statusFilter) return false;
      if (platFilter !== "all") {
        const cross = String(it.cross_listed || "").toLowerCase();
        if (it.platform !== platFilter && !cross.includes(platFilter)) return false;
      }
      if (query) {
        const hay = `${it.sku_id || ""} ${it.name} ${it.category} ${it.size_spec || ""} ${it.cross_listed || ""} ${it.tracking_num || ""} ${it.notes} ${it.lot_name || ""} ${it.storage_location || ""} ${it.season_note} ${it.platform}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const grid = $("inventoryGrid");
    if (!filtered.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <div class="empty-ico">${ic("bag", "bf-ic-xl")}</div>
          <p><strong>No items match this filter.</strong></p>
          <p>Tap <strong>+ Add Item w/ Photo</strong> or <strong>Split Bin / Lot</strong> to add inventory.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered
      .map((it) => {
        const photoHtml = it.photo_path
          ? `<img src="${escapeHtml(it.photo_path)}" alt="${escapeHtml(it.name)}" loading="lazy" />`
          : `<div class="item-photo-empty"><span>${ic("camera", "bf-ic-lg")}</span>Tap to add photo</div>`;

        const statusBadgeMap = {
          sold: `<span class="pill pill-profit item-status-badge">Sold</span>`,
          listed: `<span class="pill pill-amber item-status-badge">Listed</span>`,
          returned: `<span class="pill pill-spend item-status-badge">Returned</span>`,
          personal_use: `<span class="pill pill-neutral item-status-badge">Personal / Donated</span>`,
          in_stock: `<span class="pill pill-neutral item-status-badge">In Stock</span>`,
        };

        const profit = itemNetProfit(it);
        const basis = itemBasis(it);
        const shipNote = it.buyer_paid_shipping
          ? `${it.weight_oz || 0} oz · Buyer pays ${money(it.shipping_cost)}`
          : `${it.weight_oz || 0} oz · You pay ${money(it.shipping_cost)}`;

        let metricsHtml = "";
        if (it.status === "sold") {
          metricsHtml = `
            <div class="item-metrics">
              <div><div class="item-metric-label">Total Paid</div><div class="item-metric-val num">${money(basis)}</div></div>
              <div><div class="item-metric-label">Sold For</div><div class="item-metric-val num">${money(it.sold_price)}</div></div>
              <div><div class="item-metric-label">Selling Fee</div><div class="item-metric-val num">-${money(it.fee_dollars)}</div></div>
              <div><div class="item-metric-label">Month Sold</div><div class="item-metric-val" style="font-size:0.78rem; text-transform:capitalize;">${escapeHtml(it.sale_month || "—")}</div></div>
            </div>
            <div class="item-profit-banner ${profit < 0 ? "is-loss" : ""}">
              <span>What You Made</span>
              <span class="num">${money(profit)}</span>
            </div>
          `;
        } else if (it.status === "returned") {
          metricsHtml = `
            <div class="item-metrics">
              <div><div class="item-metric-label">Orig. Sale</div><div class="item-metric-val num">${money(it.sold_price)}</div></div>
              <div><div class="item-metric-label">Refunded</div><div class="item-metric-val num" style="color:var(--spend)">-${money(it.refund_amount || it.sold_price)}</div></div>
            </div>
          `;
        } else {
          metricsHtml = `
            <div class="item-metrics">
              <div><div class="item-metric-label">Total Paid</div><div class="item-metric-val num">${money(basis)}</div></div>
              <div><div class="item-metric-label">List Price</div><div class="item-metric-val num">${it.list_price > 0 ? money(it.list_price) : "—"}</div></div>
              <div><div class="item-metric-label">Est. Shipping</div><div class="item-metric-val num">${money(it.shipping_cost)}</div></div>
            </div>
          `;
        }

        const ageDays = it.status === "in_stock" || it.status === "listed" ? daysSince(it.purchase_date) : 0;
        const binPill = it.storage_location ? `<span class="bin-tag-pill">${ic("pin")} ${escapeHtml(it.storage_location)}</span>` : "";
        const photoNeedPill = (it.photos_status === "N" || it.photos_status === "NU") && it.status !== "sold" && it.status !== "personal_use"
          ? `<span class="stale-nudge-pill">${it.photos_status === "NU" ? "Photos: Needs Upload" : "Needs Photos"}</span>`
          : "";
        const trackPill = it.tracking_num ? `<span class="bin-tag-pill">Track: ${escapeHtml(it.tracking_num.slice(-8))}</span>` : "";
        const stalePill = ageDays >= 45 ? `<span class="stale-nudge-pill">${ageDays}d — try an offer or bundle!</span>` : "";
        const platLabel = it.status === "sold"
          ? (PLATFORM_LABELS[it.platform] || it.platform)
          : (it.cross_listed || PLATFORM_LABELS[it.platform] || it.platform);

        return `
          <article class="item-card">
            <div class="item-photo-wrap" data-edit-item="${escapeHtml(it.id)}">
              ${photoHtml}
              ${statusBadgeMap[it.status] || statusBadgeMap.in_stock}
              <span class="item-platform-badge">${escapeHtml(platLabel)}</span>
            </div>
            <div class="item-body">
              <h3 class="item-title">${it.sku_id ? `<span style="color:var(--muted);font-size:0.78rem;margin-right:4px;">#${escapeHtml(it.sku_id)}</span>` : ""}${escapeHtml(it.name)}</h3>
              <div class="item-tier-line">${it.size_spec ? `${escapeHtml(it.size_spec)} · ` : ""}${escapeHtml(shipNote)}${it.lot_name ? ` · ${ic("box")} ${escapeHtml(it.lot_name)}` : ""}</div>
              ${binPill || photoNeedPill || trackPill || stalePill ? `<div style="display:flex; gap:6px; flex-wrap:wrap;">${binPill}${photoNeedPill}${trackPill}${stalePill}</div>` : ""}
              ${metricsHtml}
              <div class="item-actions">
                <button class="btn btn-outline btn-sm" data-edit-item="${escapeHtml(it.id)}" type="button">Edit</button>
                ${
                  it.status === "in_stock" || it.status === "listed"
                    ? `<button class="btn btn-primary btn-sm" data-mark-sold="${escapeHtml(it.id)}" type="button">Mark Sold</button>`
                    : it.status === "sold"
                    ? `<button class="btn btn-accent btn-sm" data-share-flip="${escapeHtml(it.id)}" type="button">${ic("sparkles")} Share Flip</button>`
                    : ""
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function collectUnifiedReceipts() {
    const unified = [];
    const seenPaths = new Set();

    // 1. Standalone Shoebox Receipts (Goodwill hauls, USPS drop-off slips, etc.)
    (state.receipts || []).forEach((r) => {
      if (r.receipt_path) seenPaths.add(r.receipt_path);
      unified.push({
        id: r.id,
        deletable: true,
        folder: r.receipt_type || "goodwill",
        date: r.date || "",
        store: r.store || "Receipt",
        amount: Number(r.amount) || 0,
        notes: r.notes || "",
        receipt_path: r.receipt_path || "",
        sourceTag: r.receipt_type === "usps" ? "USPS" : r.receipt_type === "goodwill" ? "Goodwill / Thrift" : "Receipt Folder",
      });
    });

    // 2. Supplies, USPS Postage, Overnight Travel & Meals with receipts
    (state.supplies || []).forEach((sup) => {
      if (!sup.receipt_path) return;
      let folder = "supplies";
      let sourceTag = "Supply";
      if (sup.category === "Postage & Extra Shipping") {
        folder = "usps";
        sourceTag = "Postage (L27a)";
      } else if (sup.category === "Overnight Sourcing Travel" || sup.category === "Business Meal (50% Deductible)") {
        folder = "meal";
        sourceTag = sup.category.includes("Meal") ? "Meal (50% L24b)" : "Travel (L24a)";
      }
      unified.push({
        id: sup.id,
        deletable: false,
        folder,
        date: sup.date || "",
        store: sup.vendor ? `${sup.vendor} — ${sup.description}` : sup.description,
        amount: Number(sup.amount) || 0,
        notes: sup.category,
        receipt_path: sup.receipt_path,
        sourceTag,
      });
    });

    // 3. Utility Bills with bill photos
    (state.utilities || []).forEach((u) => {
      if (!u.receipt_path) return;
      unified.push({
        id: u.id,
        deletable: false,
        folder: "utilities",
        date: u.month ? `${u.month}-01` : "",
        store: u.provider ? `${u.provider} (${u.bill_type})` : `${u.bill_type} bill`,
        amount: Number(u.total_bill) || 0,
        notes: `${u.business_pct}% deductible (${money(u.deductible_amount)})`,
        receipt_path: u.receipt_path,
        sourceTag: "Utility Bill",
      });
    });

    // 4. Individual Items with Goodwill/store receipts (avoid duplicating shared bulk-lot receipt)
    (state.items || []).forEach((it) => {
      if (!it.receipt_path || seenPaths.has(it.receipt_path)) return;
      seenPaths.add(it.receipt_path);
      unified.push({
        id: it.id,
        deletable: false,
        folder: "goodwill",
        date: it.purchase_date || "",
        store: it.lot_name ? `${it.lot_name} — ${it.name}` : it.name,
        amount: Number(it.buy_cost) || 0,
        notes: "Inventory COGS proof",
        receipt_path: it.receipt_path,
        sourceTag: "Item Receipt",
      });
    });

    return unified.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }

  function renderReceiptVault() {
    const all = collectUnifiedReceipts();
    $("shoeboxCountBadge").textContent = `${all.length} ${all.length === 1 ? "Receipt" : "Receipts"} Filed`;

    const monthVal = ($("vaultMonthFilter").value || "").trim();
    const q = ($("vaultSearchInput").value || "").trim().toLowerCase();

    const filtered = all.filter((r) => {
      if (vaultFilter !== "all" && r.folder !== vaultFilter) return false;
      if (monthVal && !String(r.date || "").startsWith(monthVal)) return false;
      if (q) {
        const hay = `${r.store} ${r.notes} ${r.sourceTag} ${r.date}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const grid = $("receiptVaultGrid");
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-ico">${ic("receipt", "bf-ic-xl")}</div>No receipts in this folder yet. Snap your Goodwill &amp; USPS receipts above so they never fade!</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((r) => {
        const thumb = r.receipt_path
          ? `<img src="${escapeHtml(r.receipt_path)}" alt="${escapeHtml(r.store)}" loading="lazy" />`
          : `<div style="text-align:center;color:var(--muted);font-size:0.8rem;"><div style="margin-bottom:4px;">${ic("receipt", "bf-ic-lg")}</div>Logged Receipt</div>`;
        return `
          <article class="rcpt-card">
            <div class="rcpt-thumb-wrap" ${
              r.receipt_path
                ? `data-view-receipt="${escapeHtml(r.receipt_path)}" data-receipt-title="${escapeHtml(r.store)} (${escapeHtml(r.date)})"`
                : ""
            }>
              ${thumb}
              <span class="rcpt-type-tag">${escapeHtml(r.sourceTag)}</span>
            </div>
            <div class="rcpt-body">
              <div class="rcpt-store">${escapeHtml(r.store)}</div>
              <div class="rcpt-meta">${escapeHtml(r.date || "—")}${r.notes ? ` · ${escapeHtml(r.notes)}` : ""}</div>
              <div class="rcpt-foot">
                <strong class="num" style="color:var(--forest);">${r.amount > 0 ? money(r.amount) : "Saved Receipt"}</strong>
                ${
                  r.deletable
                    ? `<button class="row-del-btn" data-del-receipt="${escapeHtml(r.id)}" title="Delete receipt" type="button">✕</button>`
                    : `<span class="muted-sm">Linked</span>`
                }
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderWriteOffs(s) {
    renderReceiptVault();
    $("woSuppliesTotal").textContent = money(s.totalSuppliesSpend);
    $("woSuppliesMeta").textContent = `Line 22 ${money(s.line22Supplies)} · Postage ${money(s.line27aShippingPostage)} · Meals/Travel ${money(round2(s.line24aTravel + s.line24bMealsDeductible))}`;

    $("woHomeOfficeTotal").textContent = money(s.line30HomeOffice);
    $("woHomeOfficeMeta").textContent = `Using ${s.homeOfficeMethodUsed}`;

    $("woInternetTotal").textContent = money(s.line25InternetPhone);
    $("woInternetMeta").textContent = `Saves ~${money(s.line25InternetPhone * s.taxRate)} in taxes`;

    $("setHomeSqft").value = state.settings.home_total_sqft;
    $("setOfficeSqft").value = state.settings.office_sqft;
    $("setHomeOfficeMethod").value = state.settings.home_office_method || "auto";
    $("homeOfficePctBadge").textContent = `${s.homeOfficePct.toFixed(1)}% Business Home Use`;

    const actualWins = s.homeOfficeActual > s.homeOfficeSimplified;
    const officeSqft = Number(state.settings.office_sqft) || 0;
    $("homeOfficeCompare").innerHTML = `
      <div class="compare-card ${!actualWins ? "winner" : ""}">
        <div class="compare-title">
          <span>IRS Simplified ($5 / sq ft — Easiest)</span>
          ${!actualWins ? '<span class="pill pill-profit">★ Recommended</span>' : ""}
        </div>
        <div class="compare-amount num">${money(s.homeOfficeSimplified)}</div>
        <div class="muted-sm">${
          officeSqft > 0
            ? `${Math.min(officeSqft, 300)} sq ft × $5/sq ft (max $1,500/yr) — zero monthly electric bills needed!`
            : `Enter your storage/work bedroom sq ft above (e.g. 10×12 = 120 sq ft → $600/yr) — no electric bills needed!`
        }</div>
      </div>
      <div class="compare-card ${actualWins ? "winner" : ""}">
        <div class="compare-title">
          <span>Actual Form 8829 (Electric × ${s.homeOfficePct.toFixed(1)}%)</span>
          ${actualWins ? '<span class="pill pill-profit">★ Bigger Write-Off</span>' : ""}
        </div>
        <div class="compare-amount num">${money(s.homeOfficeActual)}</div>
        <div class="muted-sm">Optional: only log monthly electric bills if you want to test whether Actual % beats $5/sq ft.</div>
      </div>
    `;

    if (!state.utilities.length) {
      $("utilitiesList").innerHTML = `<div class="empty-state">Log your monthly Electric, Internet, or Phone bills above to calculate legal percentage write-offs.</div>`;
    } else {
      const typeNames = {
        electric: "Electric Bill (Form 8829)",
        internet: "Internet Bill (Line 25)",
        phone: "Phone Bill (Line 25)",
        other_utility: "Home Utility (Form 8829)",
      };
      $("utilitiesList").innerHTML = state.utilities
        .map((u) => {
          const saved = round2((Number(u.deductible_amount) || 0) * s.taxRate);
          const rcptBtn = u.receipt_path
            ? `<button class="receipt-chip-btn" type="button" data-view-receipt="${escapeHtml(u.receipt_path)}" data-receipt-title="${escapeHtml(typeNames[u.bill_type] || "Utility Bill")} (${escapeHtml(u.month)})">🧾 View Bill</button>`
            : "";
          return `
            <div class="ledger-row">
              <div class="ledger-main">
                <div class="ledger-title">${escapeHtml(typeNames[u.bill_type] || u.bill_type)} ${u.provider ? `· ${escapeHtml(u.provider)}` : ""} ${rcptBtn}</div>
                <div class="ledger-sub">${escapeHtml(u.month)} · Full Bill ${money(u.total_bill)} × ${Number(u.business_pct).toFixed(1)}% business use</div>
              </div>
              <div class="ledger-right">
                <div>
                  <div class="ledger-amount num">${money(u.deductible_amount)}</div>
                  <div class="ledger-sub-green">Saves ~${money(saved)} tax</div>
                </div>
                <button class="row-del-btn" data-del-utility="${escapeHtml(u.id)}" title="Delete bill" type="button">✕</button>
              </div>
            </div>
          `;
        })
        .join("");
    }

    if (!state.supplies.length) {
      $("suppliesList").innerHTML = `<div class="empty-state">No write-offs logged yet. Add shipping supplies, USPS counter postage, overnight sourcing travel, or qualifying 50% business meals above!</div>`;
    } else {
      $("suppliesList").innerHTML = state.supplies
        .map((sup) => {
          const isMeal = sup.category === "Business Meal (50% Deductible)";
          const deductible = isMeal ? round2((Number(sup.amount) || 0) * 0.5) : Number(sup.amount) || 0;
          const saved = round2(deductible * s.taxRate);
          const rcptBtn = sup.receipt_path
            ? `<button class="receipt-chip-btn" type="button" data-view-receipt="${escapeHtml(sup.receipt_path)}" data-receipt-title="${escapeHtml(sup.description)} (${escapeHtml(sup.date)})">🧾 View Receipt</button>`
            : "";
          const oneTimeTag = sup.is_one_time
            ? `<span class="badge badge-in_stock" style="font-size:10px;padding:1px 6px;margin-left:4px;">One-Time Gear</span>`
            : "";
          const orderBit = sup.order_number ? ` · Order #${escapeHtml(sup.order_number)}` : "";
          const noteBit = sup.notes ? ` · ${escapeHtml(sup.notes)}` : "";
          return `
            <div class="ledger-row">
              <div class="ledger-main">
                <div class="ledger-title">${escapeHtml(sup.description)} ${oneTimeTag} ${rcptBtn}</div>
                <div class="ledger-sub">${escapeHtml(sup.date)} · ${escapeHtml(sup.category)}${sup.vendor ? ` · ${escapeHtml(sup.vendor)}` : ""}${orderBit}${noteBit}${isMeal ? ` · 50% IRS Deductible: ${money(deductible)}` : ""}</div>
              </div>
              <div class="ledger-right">
                <div>
                  <div class="ledger-amount num">${money(deductible)}</div>
                  <div class="ledger-sub-green">Saves ~${money(saved)} tax</div>
                </div>
                <button class="row-del-btn" data-del-supply="${escapeHtml(sup.id)}" title="Delete supply" type="button">✕</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  function renderMileage(s) {
    const selectedDate = $("milDate").value || todayStr();
    const activeRate = mileageRateForDate(selectedDate);
    $("milTotalMiles").textContent = `${s.totalMiles.toFixed(1)} mi`;
    $("milRateMeta").textContent = state.settings.auto_2026_mileage !== false
      ? "Auto 2026 IRS Split: $0.725 (Jan–Jun) · $0.76 (Jul–Dec)"
      : `Custom Rate: $${Number(state.settings.mileage_rate || 0.76).toFixed(3)} / mile`;
    $("milActiveRateBadge").textContent = `Rate for ${selectedDate}: $${activeRate.toFixed(3)}/mi`;
    $("milTotalDeduction").textContent = money(s.line9Mileage);
    $("milTaxSaved").textContent = money(s.line9Mileage * s.taxRate);

    if (!state.mileage.length) {
      $("mileageList").innerHTML = `<div class="empty-state"><div class="empty-ico">${ic("car", "bf-ic-xl")}</div>No trips logged yet. Tap <strong>Goodwill</strong>, <strong>Goodwill Bins</strong>, or <strong>Post Office</strong> above!</div>`;
    } else {
      $("mileageList").innerHTML = state.mileage
        .map((m) => {
          const taxSaved = round2((Number(m.deduction_amount) || 0) * s.taxRate);
          return `
            <div class="ledger-row">
              <div class="ledger-main">
                <div class="ledger-title">${escapeHtml(m.destination)} ${m.round_trip ? '<span class="pill pill-neutral">Round Trip</span>' : ""}</div>
                <div class="ledger-sub">${escapeHtml(m.date)} · ${escapeHtml(m.purpose)} · ${Number(m.miles).toFixed(1)} mi × $${Number(m.rate_per_mile).toFixed(3)}/mi</div>
              </div>
              <div class="ledger-right">
                <div>
                  <div class="ledger-amount num">${money(m.deduction_amount)}</div>
                  <div class="ledger-sub-green">Knocks ~${money(taxSaved)} off taxes</div>
                </div>
                <button class="row-del-btn" data-del-mileage="${escapeHtml(m.id)}" title="Delete trip" type="button">✕</button>
              </div>
            </div>
          `;
        })
        .join("");
    }
  }

  function renderTaxes(s) {
    $("taxSavedHero").textContent = money(s.taxesSavedByWriteoffs);
    $("taxSavedSub").textContent = `From ${money(s.totalOperatingExpenses)} in deductible platform fees, shipping, supplies, internet/phone %, home office, and 2026 mileage.`;

    $("setTaxRate").value = Math.round(s.taxRate * 100);
    $("setBegInventory").value = Number(state.settings.beginning_inventory || 0);

    $("taxOptBySale").textContent = money(s.taxBySale);
    $("taxOptBySaleMeta").textContent = s.soldCount
      ? `Across ${s.soldCount} sold items — tuck this into your Tax Jar per sale`
      : "Sell your first item to see per-sale tax set-aside";

    $("taxOptQuarterly").textContent = money(s.taxQuarterly);
    $("taxOptYearly").textContent = money(s.taxYearly);
    $("taxOptYearlyMeta").textContent = `Based on ${money(s.taxableProfit)} True Taxable Profit (${Math.round(s.taxRate * 100)}% rate)`;

    // 1099-K Reconciliation Box
    const fedPct = Math.min(100, Math.round((s.est1099kGross / 20000) * 100));
    const txnPct = Math.min(100, Math.round((s.est1099kTxns / 200) * 100));
    const crossedFed = s.est1099kGross > 20000 && s.est1099kTxns > 200;
    const stateLimit = Number(state.settings.state_1099k_threshold) || 20000;
    const crossedState = s.est1099kGross >= stateLimit;

    const kBadge = $("badge1099kStatus");
    if (crossedFed) {
      kBadge.className = "pill pill-spend";
      kBadge.textContent = "Federal 1099-K Triggered";
    } else if (crossedState && stateLimit < 20000) {
      kBadge.className = "pill pill-amber";
      kBadge.textContent = `State Alert ($${stateLimit.toLocaleString()}) Reached`;
    } else {
      kBadge.className = "pill pill-forest";
      kBadge.textContent = `${fedPct}% of Federal $20k`;
    }

    $("reconcile1099kBox").innerHTML = `
      <div class="k1099-tile">
        <div class="item-metric-label">Est. 1099-K Gross Payments</div>
        <div class="k1099-val num">${money(s.est1099kGross)}</div>
        <div class="flow-track"><div class="flow-fill sales" style="width:${fedPct}%"></div></div>
        <div class="muted-sm">${fedPct}% of $20,000 federal rule (includes buyer shipping)</div>
      </div>
      <div class="k1099-tile">
        <div class="item-metric-label">Marketplace Transactions</div>
        <div class="k1099-val num">${s.est1099kTxns} / 200</div>
        <div class="flow-track"><div class="flow-fill writeoff" style="width:${txnPct}%"></div></div>
        <div class="muted-sm">Federal 1099-K requires BOTH &gt;$20k AND &gt;200 orders</div>
      </div>
      <div class="k1099-tile">
        <div class="item-metric-label">Actual Taxable Profit (Line 31)</div>
        <div class="k1099-val num" style="color:var(--profit)">${money(s.taxableProfit)}</div>
        <div class="muted-sm">You only pay taxes on THIS number—never on gross 1099-K!</div>
      </div>
    `;

    // Printable Schedule C Cheat-Sheet
    const biz = state.settings.business_name || "Black Fawn Trading LLC";
    const year = state.settings.tax_year || 2026;
    $("sheetBusinessTitle").textContent = `${biz} — Tax Year ${year}`;
    $("sheetGeneratedDate").textContent = `Updated ${todayStr()}`;

    const rows = [
      { box: "Line 1", cat: "Gross Receipts or Sales", note: `${s.soldCount} sold + ${s.returnedCount} returned orders`, amount: s.grossSales, cls: "" },
      { box: "Line 2", cat: "Returns and Allowances (Refunds)", note: `${s.returnedCount} refunded orders subtracted from Gross Sales`, amount: -s.line2Returns, cls: "" },
      { box: "Line 3", cat: "Net Sales (Line 1 minus Line 2)", note: "Reconciles gross 1099-K orders against refunds", amount: s.line3NetSales, cls: "row-subtotal" },
      {
        box: "Part III / Line 4",
        cat: "Cost of Goods Sold (Sold Items + Prep COGS)",
        note: `Beg. Inv (L33): ${money(s.beginningInventory)} · Ending Unsold (L41): ${money(s.endingInventory)} (${s.unsoldCount}) · Personal Use (L36b): ${money(s.personalUseWithdrawn)}`,
        amount: -s.cogs,
        cls: "",
      },
      { box: "Line 5 / 7", cat: "Gross Profit", note: "Net Sales minus Sold Item COGS", amount: s.grossProfit, cls: "row-subtotal" },
      { box: "Line 9", cat: "Car & Truck Expenses (2026 Mileage)", note: `${s.totalMiles.toFixed(1)} miles ($0.725 H1 / $0.76 H2 2026)`, amount: -s.line9Mileage, cls: "" },
      { box: "Line 10", cat: "Commissions & Fees (Platform Fees)", note: "Exact 2026 eBay, Etsy, Depop, Poshmark, Mercari, FB fees", amount: -s.line10PlatformFees, cls: "" },
      { box: "Line 22", cat: "Supplies & Business Materials", note: "Polymailers, boxes, tape, labels, racks, LLC fees", amount: -s.line22Supplies, cls: "" },
      { box: "Line 24a", cat: "Travel (Overnight Sourcing Hotels/Flights)", note: "100% deductible overnight buying trips away from tax home", amount: -s.line24aTravel, cls: "" },
      { box: "Line 24b", cat: "Deductible Business Meals (Auto 50% Rule)", note: `50% of ${money(s.line24bMealsGross)} qualifying overnight travel / business meeting meals`, amount: -s.line24bMealsDeductible, cls: "" },
      { box: "Line 25", cat: "Utilities (Internet & Phone Business %)", note: "Business-use percentage of monthly internet & phone bills", amount: -s.line25InternetPhone, cls: "" },
      { box: "Line 27a", cat: "Other Expenses — Shipping & Postage", note: "Seller-paid shipping labels & extra postage", amount: -s.line27aShippingPostage, cls: "" },
      {
        box: "Line 30 / Form 8829",
        cat: "Business Use of Home (Home Office & Electric %)",
        note: `Method: ${s.homeOfficeMethodUsed} · Actual ${money(s.homeOfficeActual)} (${s.homeOfficePct.toFixed(1)}%) vs Simplified ${money(s.homeOfficeSimplified)}${s.homeOfficeEligible > s.line30HomeOffice ? ` (IRS-capped at Line 29 profit ${money(Math.max(0, s.tentativeProfitLine29))})` : ""}`,
        amount: -s.line30HomeOffice,
        cls: "",
      },
      { box: "Line 28 + 30", cat: "Total Deductible Expenses / Write-Offs", note: `Saves an estimated ${money(s.taxesSavedByWriteoffs)} in taxes`, amount: -s.totalOperatingExpenses, cls: "row-subtotal" },
      {
        box: "Line 31",
        cat: "Net Profit (or Loss) — True Taxable Profit",
        note: `Est. Tax Reserve (${Math.round(s.taxRate * 100)}%): ${money(s.estimatedTax)}/yr · ${money(s.taxQuarterly)}/qtr`,
        amount: s.netBusinessProfit,
        cls: "row-total",
      },
    ];

    $("scheduleCTableBody").innerHTML = rows
      .map(
        (r) => `
          <tr class="${r.cls}">
            <td><span class="line-badge">${escapeHtml(r.box)}</span></td>
            <td><strong>${escapeHtml(r.cat)}</strong></td>
            <td style="color:var(--ink-2); font-size:0.84rem;">${escapeHtml(r.note)}</td>
            <td class="num-col">${money(r.amount)}</td>
          </tr>
        `
      )
      .join("");
  }

  function renderCustomizeStudio() {
    $("setBusinessName").value = state.settings.business_name || "";
    $("setTaxYear").value = state.settings.tax_year || 2026;
    $("setState1099k").value = state.settings.state_1099k_threshold ?? 20000;
    $("setAuto2026Mileage").checked = state.settings.auto_2026_mileage !== false;

    const currentPreset = state.settings.theme_preset || "black-fawn";
    $("themePresetsGrid").innerHTML = THEME_PRESETS.map((p) => `
      <button type="button" class="preset-card ${p.id === currentPreset ? "active" : ""}" data-preset-id="${p.id}">
        <div class="preset-swatches">
          <span class="preset-dot" style="background:${p.colors.forest}"></span>
          <span class="preset-dot" style="background:${p.colors.copper}"></span>
          <span class="preset-dot" style="background:${p.colors.bg}"></span>
          <span class="preset-dot" style="background:${p.colors.profit}"></span>
        </div>
        <div class="preset-name">${escapeHtml(p.name)}</div>
      </button>
    `).join("");

    const tc = state.settings.theme_colors || DEFAULT_THEME_COLORS;
    const map = [
      ["forest", "colorForest", "colorForestHex"],
      ["copper", "colorCopper", "colorCopperHex"],
      ["bg", "colorBg", "colorBgHex"],
      ["surface", "colorSurface", "colorSurfaceHex"],
      ["profit", "colorProfit", "colorProfitHex"],
      ["ink", "colorInk", "colorInkHex"],
    ];
    map.forEach(([key, inputId, hexId]) => {
      const val = tc[key] || DEFAULT_THEME_COLORS[key];
      $(inputId).value = val;
      $(hexId).textContent = val.toUpperCase();
    });

    const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
    $("vibeGreetingName").value = v.greeting_name || "";
    $("vibeShopMantra").value = v.shop_mantra || "";
    $("vibeMonthlyGoal").value = v.monthly_goal ?? 500;
    $("vibeStickerPack").value = v.sticker_pack || "woodland";
    $("vibeFontStyle").value = v.font_style || "editorial";
    $("vibeCardRadius").value = v.card_radius || "soft";
    $("vibeBgPattern").value = v.bg_pattern || "solid";
    $("vibeBannerStyle").value = v.banner_style || "botanical";
    $("vibeShowBanner").checked = v.show_hero_banner !== false;
    $("vibeShowQuote").checked = v.show_stage_quote !== false;
    $("vibeAutoStageQuote").checked = v.auto_stage_quote !== false;
    $("vibeShowGoalWidget").checked = v.show_goal_widget !== false;
    $("vibeShowShopCare").checked = v.show_shop_care !== false;
    $("vibeAutoShopCare").checked = v.auto_shop_care !== false;
    $("vibeGoalCompanion").value = GOAL_STAGE_UNLOCKS[v.goal_companion] ? v.goal_companion : "flower";
    renderGoalCompanionPreview();
    $("vibeSaleCelebration").checked = v.sale_celebration !== false;
    $("vibeDarkMode").checked = Boolean(v.dark_mode);

    const al = state.settings.alerts || DEFAULT_ALERTS;
    $("alertEmail").value = al.alert_email || "";
    $("alertTaxJarThreshold").value = al.tax_jar_threshold ?? 250;
    $("alertQuarterly").checked = al.quarterly_reminders !== false;
    $("alert1099k").checked = al.alert_1099k !== false;
    $("alertWeekly").checked = Boolean(al.weekly_digest);
    $("smtpHost").value = al.smtp_host || "smtp.gmail.com";
    $("smtpPort").value = al.smtp_port || 587;
    $("smtpUser").value = al.smtp_user || "";
    $("smtpPassword").placeholder = al.smtp_password_set
      ? "•••••••••••• (Saved — leave blank to keep)"
      : "16-char App Password";
  }

  // ---------- Tutorial Modal ----------

  function openTutorial(step = 0) {
    tutorialStepIdx = step;
    renderTutorialStep();
    $("tutorialBackdrop").hidden = false;
  }

  function closeTutorial() {
    $("tutorialBackdrop").hidden = true;
    if (!state.settings.tutorial_seen) {
      updateSettings({ tutorial_seen: true });
    }
  }

  function renderTutorialStep() {
    const step = TUTORIAL_STEPS[tutorialStepIdx];
    $("tutorialStepBadge").textContent = `STEP ${tutorialStepIdx + 1} OF ${TUTORIAL_STEPS.length}`;
    $("tutorialTitle").textContent = step.title;
    $("tutorialIcon").textContent = step.icon;
    $("tutorialBody").textContent = step.body;
    $("tutorialTips").innerHTML = `<ul>${step.tips.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>`;

    $("tutorialDots").innerHTML = TUTORIAL_STEPS.map(
      (_, idx) => `<button type="button" class="tut-dot ${idx === tutorialStepIdx ? "active" : ""}" data-tut-step="${idx}" aria-label="Step ${idx + 1}"></button>`
    ).join("");

    $("tutorialPrevBtn").hidden = tutorialStepIdx === 0;
    $("tutorialNextBtn").textContent = tutorialStepIdx === TUTORIAL_STEPS.length - 1 ? "Finish ✓" : "Next →";
  }

  // ---------- Goodwill Bins / Bulk Lot Splitter Modal ----------

  function openLotModal() {
    pendingLotReceiptDataUrl = "";
    $("lotReceiptInput").value = "";
    $("lotReceiptLabel").childNodes[0].textContent = "Snap Haul Receipt Photo ";
    $("lotNameInput").value = "";
    $("lotDateInput").value = todayStr();
    $("lotTotalCost").value = "";
    $("lotItemCount").value = "6";
    $("lotNamesText").value = "";
    $("lotPlatform").value = "ebay";
    $("lotStorageLocation").value = "";
    $("lotWeightOz").value = "12";
    updateLotSplitPreview();
    $("lotModalBackdrop").hidden = false;
    setTimeout(() => $("lotNameInput").focus(), 60);
  }

  function closeLotModal() {
    $("lotModalBackdrop").hidden = true;
  }

  function getLotNamesList() {
    const raw = ($("lotNamesText").value || "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean);
    if (raw.length > 0) return raw;
    const count = Math.max(1, Math.min(100, parseInt($("lotItemCount").value, 10) || 1));
    const lotLabel = ($("lotNameInput").value || "Bin Find").trim();
    return Array.from({ length: count }, (_, idx) => `${lotLabel} #${idx + 1}`);
  }

  function updateLotSplitPreview() {
    const total = Number($("lotTotalCost").value) || 0;
    const names = getLotNamesList();
    const count = names.length;
    if (total <= 0) {
      $("lotSplitPreview").textContent = "Enter total receipt & item count to see cost per item.";
      return;
    }
    const perItem = round2(total / count);
    $("lotSplitPreview").textContent = `Splitting ${money(total)} across ${count} items = ${money(perItem)} paid per item.`;
  }

  // ---------- Item Modal Logic ----------

  function openItemModal(editItem = null, forceSold = false) {
    pendingPhotoDataUrl = "";
    pendingItemReceiptDataUrl = "";
    clearExistingPhoto = false;
    shippingManuallyEdited = Boolean(editItem);
    $("itemReceiptInput").value = "";
    $("itemReceiptLabel").childNodes[0].textContent = editItem && editItem.receipt_path ? "Replace Store Receipt " : "Attach Goodwill / Store Receipt ";
    const viewRcptBtn = $("itemViewReceiptBtn");
    if (editItem && editItem.receipt_path) {
      viewRcptBtn.hidden = false;
      viewRcptBtn.dataset.viewReceipt = editItem.receipt_path;
      viewRcptBtn.dataset.receiptTitle = `${editItem.name} — Purchase Receipt`;
    } else {
      viewRcptBtn.hidden = true;
      delete viewRcptBtn.dataset.viewReceipt;
    }

    $("itemModalTitle").textContent = editItem
      ? forceSold
        ? "Mark Item as Sold"
        : "Edit Thrifted Item"
      : "Add Thrifted Item";

    $("itemId").value = editItem ? editItem.id : "";
    $("itemName").value = editItem ? editItem.name : "";
    $("itemSkuId").value = editItem ? editItem.sku_id || "" : "";
    $("itemBuyCost").value = editItem ? editItem.buy_cost : "";
    $("itemListPrice").value = editItem && editItem.list_price ? editItem.list_price : "";
    $("itemSizeSpec").value = editItem ? editItem.size_spec || "" : "";
    $("itemCrossListed").value = editItem ? editItem.cross_listed || "" : "";
    $("itemPhotosStatus").value = editItem ? editItem.photos_status || "Y" : "Y";
    $("itemShipDate").value = editItem ? editItem.ship_date || "" : "";
    $("itemTrackingNum").value = editItem ? editItem.tracking_num || "" : "";
    $("itemArrivalDate").value = editItem ? editItem.arrival_date || "" : "";
    $("itemPrepCost").value = editItem && editItem.prep_cost ? editItem.prep_cost : "";
    $("itemWeightOz").value = editItem ? editItem.weight_oz : "";
    $("itemStorageLocation").value = editItem ? editItem.storage_location || "" : "";
    $("itemLotName").value = editItem ? editItem.lot_name || "" : "";
    $("itemShippingCost").value = editItem ? editItem.shipping_cost : "4.25";
    $("itemBuyerPaidShipping").checked = editItem ? Boolean(editItem.buyer_paid_shipping) : true;
    $("itemPlatform").value = editItem ? editItem.platform : "ebay";
    $("itemStatus").value = forceSold ? "sold" : editItem ? editItem.status : "in_stock";
    $("itemSoldPrice").value = editItem && editItem.sold_price ? editItem.sold_price : "";
    $("itemRefundAmount").value = editItem && editItem.refund_amount ? editItem.refund_amount : "";
    $("itemSaleDate").value = editItem && editItem.sale_date ? editItem.sale_date : todayStr();
    $("itemCategory").value = editItem ? editItem.category || "" : "";
    $("itemPurchaseDate").value = editItem && editItem.purchase_date ? editItem.purchase_date : todayStr();
    $("itemNotes").value = editItem ? editItem.notes || "" : "";

    $("deleteItemBtn").hidden = !editItem;
    const moreDetails = $("itemMoreDetails");
    if (moreDetails) {
      moreDetails.open = Boolean(
        editItem &&
          (editItem.storage_location || editItem.prep_cost || editItem.lot_name || editItem.notes || editItem.receipt_path)
      );
    }
    setModalPhotoPreview(editItem ? editItem.photo_path : "");
    updateModalShippingAndProfit();
    $("itemModalBackdrop").hidden = false;

    setTimeout(() => {
      if (forceSold) $("itemSoldPrice").focus();
      else if (!editItem) $("itemName").focus();
    }, 60);
  }

  function closeItemModal() {
    $("itemModalBackdrop").hidden = true;
    $("itemPhotoCamera").value = "";
    $("itemPhotoLibrary").value = "";
  }

  function setModalPhotoPreview(src) {
    const img = $("itemPhotoPreview");
    const placeholder = $("itemPhotoPlaceholder");
    const clearBtn = $("clearPhotoBtn");
    if (src) {
      img.src = src;
      img.hidden = false;
      placeholder.hidden = true;
      clearBtn.hidden = false;
    } else {
      img.src = "";
      img.hidden = true;
      placeholder.hidden = false;
      clearBtn.hidden = true;
    }
  }

  function updateModalShippingAndProfit() {
    const weight = Number($("itemWeightOz").value) || 0;
    const tierInfo = shippingTierForWeight(weight);
    $("itemTierDisplay").textContent = `${tierInfo.tier} — Est. ${money(tierInfo.cost)}`;
    if (!shippingManuallyEdited) {
      $("itemShippingCost").value = tierInfo.cost.toFixed(2);
    }

    const status = $("itemStatus").value;
    const showSoldBox = status === "sold" || status === "returned";
    $("soldFieldsBox").hidden = !showSoldBox;
    $("refundAmountField").hidden = status !== "returned";

    if (showSoldBox) {
      const buy = (Number($("itemBuyCost").value) || 0) + (Number($("itemPrepCost").value) || 0);
      const sold = Number($("itemSoldPrice").value) || 0;
      const shipCost = Number($("itemShippingCost").value) || 0;
      const buyerPaid = $("itemBuyerPaidShipping").checked;
      const platform = $("itemPlatform").value;
      const feeCalc = calculatePlatformFee(platform, sold, shipCost, buyerPaid);
      const sellerShip = buyerPaid ? 0 : shipCost;
      const net = round2(sold - buy - feeCalc.dollars - sellerShip);
      const taxJar = round2(Math.max(0, net) * (Number(state.settings.estimated_tax_rate) || 0.25));
      const mName = monthNameFromDate($("itemSaleDate").value || todayStr());
      const season = SEASONS[mName] || "";

      if (status === "returned") {
        const ref = Number($("itemRefundAmount").value) || sold;
        $("itemLiveProfitCard").innerHTML = `
          <div style="grid-column:1/-1;">
            <span class="muted-sm">IRS Schedule C Line 2 Handling</span>
            <strong class="num" style="color:var(--spend)">Line 1 Gross: ${money(sold)} · Line 2 Refund: -${money(ref)}</strong>
          </div>
        `;
      } else {
        $("itemLiveProfitCard").innerHTML = `
          <div>
            <span class="muted-sm">2026 Fee (${escapeHtml(feeCalc.note || "0%")})</span>
            <strong class="num" style="color:var(--spend)">-${money(feeCalc.dollars)}</strong>
          </div>
          <div>
            <span class="muted-sm">What You Actually Made</span>
            <strong class="num" style="color:${net >= 0 ? "var(--profit)" : "var(--spend)"}">${money(net)}</strong>
          </div>
          <div>
            <span class="muted-sm">Tax Jar Set-Aside</span>
            <strong class="num" style="color:var(--copper)">${money(taxJar)}</strong>
          </div>
          ${
            season
              ? `<div style="grid-column:1/-1; font-size:0.78rem; color:var(--forest-2); padding-top:4px; border-top:1px solid #EFE5CF;">Season Insight: <strong>${escapeHtml(season)}</strong></div>`
              : ""
          }
        `;
      }
    }
  }

  // ---------- Live Form Previews ----------

  function syncDefaultUtilPct() {
    const type = $("utilType").value;
    if (type === "electric" || type === "other_utility") {
      $("utilBusinessPct").value = getHomeOfficePct().toFixed(1);
    } else if (type === "internet") {
      $("utilBusinessPct").value = state.settings.internet_business_pct ?? 40;
    } else {
      $("utilBusinessPct").value = state.settings.phone_business_pct ?? 30;
    }
    updateUtilityPreview();
  }

  function updateUtilityPreview() {
    const bill = Number($("utilTotalBill").value) || 0;
    const pct = Math.min(100, Math.max(0, Number($("utilBusinessPct").value) || 0));
    const ded = round2(bill * (pct / 100));
    const saved = round2(ded * (Number(state.settings.estimated_tax_rate) || 0.25));
    $("utilPreviewStrip").textContent =
      bill > 0
        ? `Live IRS Write-Off: ${money(bill)} × ${pct}% = ${money(ded)} deductible (saves ~${money(saved)} in taxes!)`
        : "Enter a bill amount to preview your legal IRS write-off.";
  }

  function updateMileagePreview() {
    const dateVal = $("milDate").value || todayStr();
    const rate = mileageRateForDate(dateVal);
    $("milActiveRateBadge").textContent = `Rate for ${dateVal}: $${rate.toFixed(3)}/mi`;
    const rawMiles = Number($("milMiles").value) || 0;
    const roundTrip = $("milRoundTrip").checked;
    const totalMiles = round1(roundTrip ? rawMiles * 2 : rawMiles);
    const ded = round2(totalMiles * rate);
    const saved = round2(ded * (Number(state.settings.estimated_tax_rate) || 0.25));
    $("milPreviewStrip").textContent =
      rawMiles > 0
        ? `Live IRS Deduction: ${totalMiles.toFixed(1)} mi${roundTrip ? " (round trip)" : ""} × $${rate.toFixed(3)}/mi = ${money(ded)} write-off → knocks ~${money(saved)} off your taxes!`
        : "Enter miles to see your instant IRS tax deduction.";
  }

  // ---------- Exports, Mailto & Calendar (.ics) ----------

  function downloadScheduleCCsv() {
    if (useBackend) {
      window.location.href = "/api/export/schedule-c.csv";
      showToast("Downloading IRS Schedule C CSV...");
      return;
    }
    const s = computeSummary();
    const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [
      [`${(state.settings.business_name || "BLACK FAWN").toUpperCase()} — IRS SCHEDULE C & FORM 8829 EXPORT`],
      ["Tax Year", state.settings.tax_year],
      [],
      ["IRS Line", "Description", "Amount ($)", "Notes"],
      ["Line 1", "Gross Receipts or Sales", s.grossSales.toFixed(2), `${s.soldCount} sold, ${s.returnedCount} returned`],
      ["Line 2", "Returns & Allowances", s.line2Returns.toFixed(2), "Refunded orders"],
      ["Line 3", "Net Sales", s.line3NetSales.toFixed(2), ""],
      ["Part III / Line 4", "Cost of Goods Sold", s.cogs.toFixed(2), `Beg Inv: ${money(s.beginningInventory)} | End Inv: ${money(s.endingInventory)}`],
      ["Line 9", "2026 Mileage", s.line9Mileage.toFixed(2), `${s.totalMiles} miles`],
      ["Line 10", "Platform Fees", s.line10PlatformFees.toFixed(2), ""],
      ["Line 22", "Supplies", s.line22Supplies.toFixed(2), ""],
      ["Line 25", "Internet & Phone %", s.line25InternetPhone.toFixed(2), ""],
      ["Line 27a", "Shipping & Postage", s.line27aShippingPostage.toFixed(2), ""],
      ["Line 30 / Form 8829", "Home Office", s.line30HomeOffice.toFixed(2), s.homeOfficeMethodUsed],
      ["Line 31", "True Net Profit", s.netBusinessProfit.toFixed(2), `Est Tax: ${money(s.estimatedTax)}`],
    ];
    triggerBlobDownload("\uFEFF" + lines.map((r) => r.map(esc).join(",")).join("\n"), "text/csv;charset=utf-8", `IRS_ScheduleC_${state.settings.tax_year || 2026}_${todayStr()}.csv`);
    showToast("IRS Schedule C CSV downloaded!");
  }

  function downloadTaxCalendarIcs() {
    if (useBackend) {
      window.location.href = "/api/alerts/calendar.ics";
      showToast("Downloading IRS Tax Calendar (.ics)...");
      return;
    }
    const year = Number(state.settings.tax_year) || 2026;
    const biz = state.settings.business_name || "Black Fawn Trading LLC";
    const events = [
      [`${year}0415`, `Q1 IRS Tax Due (1040-ES) - ${biz}`],
      [`${year}0615`, `Q2 IRS Tax Due (1040-ES) - ${biz}`],
      [`${year}0915`, `Q3 IRS Tax Due (1040-ES) - ${biz}`],
      [`${year + 1}0115`, `Q4 IRS Tax Due (1040-ES) - ${biz}`],
    ];
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Black Fawn Tech//Tax Reminders//EN"];
    events.forEach(([dt, sum]) => {
      lines.push("BEGIN:VEVENT", `UID:bf-${dt}@local`, `DTSTART;VALUE=DATE:${dt}`, `SUMMARY:${sum}`, "BEGIN:VALARM", "TRIGGER:-P14D", "ACTION:DISPLAY", `DESCRIPTION:14-Day Reminder: ${sum}`, "END:VALARM", "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    triggerBlobDownload(lines.join("\r\n"), "text/calendar;charset=utf-8", `IRS_Tax_Reminders_${year}.ics`);
    showToast("Calendar reminders downloaded — tap to import on iPhone/iPad/Mac!");
  }

  function openMailtoSummary() {
    const s = computeSummary();
    const biz = state.settings.business_name || "Black Fawn Trading LLC";
    const year = state.settings.tax_year || 2026;
    const to = ($("alertEmail").value || state.settings.alerts?.alert_email || "").trim();
    const subject = `${biz} — ${year} Profit & Tax Jar Summary`;
    const body = [
      `${biz} — ${year} Reseller Accounting Snapshot`,
      `----------------------------------------`,
      `Line 1 Gross Sales:       ${money(s.grossSales)} (${s.soldCount} sold)`,
      `Line 2 Returns/Refunds:  -${money(s.line2Returns)}`,
      `Part III Sold Item COGS: -${money(s.cogs)} (Ending Inv: ${money(s.endingInventory)})`,
      `Line 9 Mileage:          -${money(s.line9Mileage)} (${s.totalMiles} mi)`,
      `Line 10 Platform Fees:   -${money(s.line10PlatformFees)}`,
      `Line 22 Supplies:        -${money(s.line22Supplies)}`,
      `Line 25 Internet/Phone:  -${money(s.line25InternetPhone)}`,
      `Line 27a Shipping:       -${money(s.line27aShippingPostage)}`,
      `Line 30 Home Office:     -${money(s.line30HomeOffice)} (${s.homeOfficeMethodUsed})`,
      `----------------------------------------`,
      `Line 31 TRUE NET PROFIT:  ${money(s.netBusinessProfit)}`,
      `Estimated Tax Jar (${Math.round(s.taxRate * 100)}%): ${money(s.estimatedTax)}`,
      `Quarterly (1040-ES):      ${money(s.taxQuarterly)}`,
      `Taxes Saved Write-Offs:   ${money(s.taxesSavedByWriteoffs)}`,
      `Est. 1099-K Gross:        ${money(s.est1099kGross)} (${s.est1099kTxns} orders)`,
    ].join("\n");
    window.location.href = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  function downloadBackupJson() {
    if (useBackend) {
      window.location.href = "/api/export/backup.json";
      showToast("Downloading full JSON backup...");
      return;
    }
    triggerBlobDownload(JSON.stringify(state, null, 2), "application/json", `blackfawn_backup_${todayStr()}.json`);
    showToast("Backup JSON downloaded!");
  }

  function triggerBlobDownload(content, mime, filename) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Sample Data Loader ----------

  async function loadSampleData() {
    const today = todayStr();
    const month = currentMonthStr();
    const sampleItems = [
      {
        name: "Vintage 90s Carhartt Chore Jacket",
        category: "Vintage Outerwear",
        buy_cost: 12.0,
        prep_cost: 3.5,
        weight_oz: 28,
        shipping_cost: 7.95,
        buyer_paid_shipping: true,
        platform: "ebay",
        status: "sold",
        sold_price: 88.0,
        purchase_date: today,
        sale_date: today,
        lot_name: "Goodwill Bins",
        notes: "Blanket lined, size L (+ $3.50 spot clean)",
      },
      {
        name: "Pyrex Pink Gooseberry Cinderella Bowl",
        category: "Vintage Kitchenware",
        buy_cost: 6.5,
        weight_oz: 22,
        shipping_cost: 7.95,
        buyer_paid_shipping: false,
        platform: "etsy",
        status: "sold",
        sold_price: 64.0,
        purchase_date: today,
        sale_date: today,
        notes: "Free shipping offer — double boxed",
      },
      {
        name: "Y2K Coach Soho Leather Shoulder Bag",
        category: "Handbags",
        buy_cost: 15.0,
        weight_oz: 14,
        shipping_cost: 5.75,
        buyer_paid_shipping: true,
        platform: "depop",
        status: "listed",
        sold_price: 0,
        purchase_date: today,
        notes: "Cleaned & conditioned leather",
      },
      {
        name: "Pendleton Wool Plaid Flannel Shirt",
        category: "Vintage Apparel",
        buy_cost: 7.0,
        weight_oz: 11,
        shipping_cost: 5.75,
        buyer_paid_shipping: true,
        platform: "poshmark",
        status: "in_stock",
        sold_price: 0,
        purchase_date: today,
        notes: "Needs steam & photos",
      },
    ];
    for (const it of sampleItems) await saveItem(it);
    await addSupply({ date: today, description: "100 Poly Mailers (10x13)", category: "Shipping Supplies", vendor: "Amazon", amount: 14.99 });
    await addSupply({ date: today, description: "Thermal Shipping Labels (500 Roll)", category: "Packaging & Labels", vendor: "Amazon", amount: 16.5 });
    await addUtility({ month, bill_type: "electric", provider: "OG&E Electric", total_bill: 165.0, business_pct: getHomeOfficePct() });
    await addUtility({ month, bill_type: "internet", provider: "Home Fiber Internet", total_bill: 85.0, business_pct: state.settings.internet_business_pct || 40 });
    await addMileage({ date: today, destination: "Goodwill Outlet Bins", purpose: "Thrift Sourcing", round_trip: true, miles: 18.4 });
    await addMileage({ date: today, destination: "USPS Post Office", purpose: "Shipping Drop-Off", round_trip: true, miles: 6.2 });
    showToast("Sample thrifting data loaded!");
  }

  function renderPayoutSplitter(s) {
    const ps = { ...DEFAULT_PAYOUT_SPLIT, ...(state.settings.payout_split || {}) };
    const enabled = ps.enabled !== false;
    $("payoutSplitterBody").style.display = enabled ? "block" : "none";
    $("btnTogglePayoutSplitter").textContent = enabled ? "Hide" : "Show";

    const oPct = Math.max(0, Number(ps.owner_pct ?? 45));
    const rPct = Math.max(0, Number(ps.reinvest_pct ?? 30));
    const tPct = Math.max(0, Number(ps.tax_pct ?? 25));
    const ePct = Math.max(0, Number(ps.team_pct ?? 0));
    const totalPct = Math.round((oPct + rPct + tPct + ePct) * 10) / 10;

    if (document.activeElement !== $("splitOwnerPct")) $("splitOwnerPct").value = oPct;
    if (document.activeElement !== $("splitReinvestPct")) $("splitReinvestPct").value = rPct;
    if (document.activeElement !== $("splitTaxPct")) $("splitTaxPct").value = tPct;
    if (document.activeElement !== $("splitTeamPct")) $("splitTeamPct").value = ePct;

    const pill = $("splitTotalPctPill");
    pill.textContent = totalPct === 100 ? "100%" : `${totalPct}% (Aim for 100%)`;
    pill.className = `pill num ${totalPct === 100 ? "pill-forest" : "pill-amber"}`;
    $("btnAutoBalanceSplit").style.display = totalPct === 100 ? "none" : "inline-flex";

    const customRaw = $("splitCustomAmount").value;
    const usingCustom = customRaw !== "" && !Number.isNaN(Number(customRaw));
    const cashAhead = Number(s?.allInCashFlow || 0);
    const baseAmt = usingCustom ? Math.max(0, Number(customRaw)) : Math.max(0, cashAhead);

    $("splitOwnerAmt").textContent = money((baseAmt * oPct) / 100);
    $("splitReinvestAmt").textContent = money((baseAmt * rPct) / 100);
    $("splitTaxAmt").textContent = money((baseAmt * tPct) / 100);
    $("splitTeamAmt").textContent = money((baseAmt * ePct) / 100);

    const denom = Math.max(totalPct, 1);
    $("splitStackedBar").innerHTML = `
      <div class="split-seg-owner" style="width:${(oPct / denom) * 100}%"></div>
      <div class="split-seg-reinvest" style="width:${(rPct / denom) * 100}%"></div>
      <div class="split-seg-tax" style="width:${(tPct / denom) * 100}%"></div>
      <div class="split-seg-team" style="width:${(ePct / denom) * 100}%"></div>`;

    $("splitBaseSummary").textContent = usingCustom
      ? `Splitting custom deposit of ${money(baseAmt)} — move each share cleanly when your payout hits!`
      : cashAhead > 0
      ? `Splitting your ${s?.periodLabel || "live"} Take-Home Cash (${money(baseAmt)}) — pure cash profit after stock & gear! Type any deposit above to split one payout.`
      : `Still ${money(Math.abs(cashAhead))} away from paying off stock & gear in ${s?.periodLabel || "this period"}. Type any single deposit above to split one payout.`;
  }

  function bindPayoutSplitterEvents() {
    const saveSplitFromInputs = () => {
      const next = {
        ...(state.settings.payout_split || DEFAULT_PAYOUT_SPLIT),
        owner_pct: Math.max(0, Math.min(100, Number($("splitOwnerPct").value || 0))),
        reinvest_pct: Math.max(0, Math.min(100, Number($("splitReinvestPct").value || 0))),
        tax_pct: Math.max(0, Math.min(100, Number($("splitTaxPct").value || 0))),
        team_pct: Math.max(0, Math.min(100, Number($("splitTeamPct").value || 0))),
      };
      updateSettings({ payout_split: next });
    };

    ["splitOwnerPct", "splitReinvestPct", "splitTaxPct", "splitTeamPct"].forEach((id) => {
      $(id).addEventListener("input", saveSplitFromInputs);
    });
    $("splitCustomAmount").addEventListener("input", () => renderPayoutSplitter(computeSummary(overviewPeriod)));

    $("btnTogglePayoutSplitter").addEventListener("click", () => {
      const cur = state.settings.payout_split || DEFAULT_PAYOUT_SPLIT;
      updateSettings({ payout_split: { ...cur, enabled: cur.enabled === false } });
    });

    $("btnAutoBalanceSplit").addEventListener("click", () => {
      const r = Number($("splitReinvestPct").value || 0);
      const t = Number($("splitTaxPct").value || 0);
      const e = Number($("splitTeamPct").value || 0);
      const rem = Math.max(0, 100 - (r + t + e));
      const scale = r + t + e > 100 ? 100 / (r + t + e) : 1;
      const next = {
        ...(state.settings.payout_split || DEFAULT_PAYOUT_SPLIT),
        owner_pct: scale < 1 ? 0 : Math.round(rem),
        reinvest_pct: Math.round(r * scale),
        tax_pct: Math.round(t * scale),
        team_pct: Math.round(e * scale),
      };
      const diff = 100 - (next.owner_pct + next.reinvest_pct + next.tax_pct + next.team_pct);
      next.owner_pct = Math.max(0, next.owner_pct + diff);
      updateSettings({ payout_split: next });
      showToast("Balanced to 100%!");
    });

    const PRESETS = {
      solo: { owner_pct: 45, reinvest_pct: 30, tax_pct: 25, team_pct: 0 },
      grow: { owner_pct: 30, reinvest_pct: 45, tax_pct: 25, team_pct: 0 },
      team: { owner_pct: 35, reinvest_pct: 25, tax_pct: 25, team_pct: 15 },
    };
    document.querySelectorAll("[data-split-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = PRESETS[btn.dataset.splitPreset];
        if (!p) return;
        updateSettings({ payout_split: { ...(state.settings.payout_split || DEFAULT_PAYOUT_SPLIT), ...p, enabled: true } });
        showToast("Updated payout split!");
      });
    });
  }

  // ---------- Event Wiring ----------

  function bindEvents() {
    bindPayoutSplitterEvents();
    document.querySelectorAll(".nav-item, .bnav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.addEventListener("click", (e) => {
      const gotoBtn = e.target.closest("[data-goto]");
      if (gotoBtn) {
        const targetView = gotoBtn.dataset.goto;
        switchView(targetView);
        const sub = gotoBtn.dataset.subtab;
        if (sub && targetView === "customize") {
          $("customizeSubTabs")?.querySelector(`[data-cust-tab="${sub}"]`)?.click();
        } else if (sub && targetView === "writeoffs") {
          $("writeoffSubTabs")?.querySelector(`[data-wo-tab="${sub}"]`)?.click();
        }
        const fStatus = gotoBtn.dataset.filterStatus;
        if (fStatus && targetView === "inventory") {
          $("statusFilterPills")?.querySelector(`[data-status="${fStatus}"]`)?.click();
        }
        return;
      }

      const actionBtn = e.target.closest("[data-action]");
      if (actionBtn) {
        if (actionBtn.dataset.action === "open-item-modal") openItemModal();
        if (actionBtn.dataset.action === "open-lot-modal") openLotModal();
        return;
      }

      const presetBtn = e.target.closest("[data-preset-id]");
      if (presetBtn) {
        const preset = THEME_PRESETS.find((p) => p.id === presetBtn.dataset.presetId);
        if (preset) {
          const nextVibe = {
            ...DEFAULT_VIBE,
            ...(state.settings.vibe || {}),
            ...(preset.vibe || {}),
          };
          applyThemeColors(preset.colors, Boolean(nextVibe.dark_mode));
          applyVibeStyles(nextVibe);
          updateSettings({
            theme_preset: preset.id,
            theme_colors: preset.colors,
            vibe: nextVibe,
          }).then(() => showToast(`Applied "${preset.name}" aesthetic!`));
        }
        return;
      }

      const rcptBtn = e.target.closest("[data-view-receipt]");
      if (rcptBtn) {
        $("receiptLightboxTitle").textContent = rcptBtn.dataset.receiptTitle || "Receipt Photo";
        $("receiptLightboxImg").src = rcptBtn.dataset.viewReceipt;
        $("receiptLightboxBackdrop").hidden = false;
        return;
      }

      const tutDot = e.target.closest("[data-tut-step]");
      if (tutDot) {
        tutorialStepIdx = Number(tutDot.dataset.tutStep) || 0;
        renderTutorialStep();
        return;
      }

      const editEl = e.target.closest("[data-edit-item]");
      if (editEl) {
        const it = state.items.find((x) => x.id === editEl.dataset.editItem);
        if (it) openItemModal(it, false);
        return;
      }

      const soldBtn = e.target.closest("[data-mark-sold]");
      if (soldBtn) {
        const it = state.items.find((x) => x.id === soldBtn.dataset.markSold);
        if (it) openItemModal(it, true);
        return;
      }

      const shareBtn = e.target.closest("[data-share-flip]");
      if (shareBtn) {
        const it = state.items.find((x) => x.id === shareBtn.dataset.shareFlip);
        if (it) openStoryCardModal(it);
        return;
      }

      const careBtn = e.target.closest("[data-toggle-care]");
      if (careBtn) {
        const id = careBtn.dataset.toggleCare;
        const today = todayStr();
        const curVibe = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
        const existing = curVibe.care_date === today && Array.isArray(curVibe.care_checks) ? [...curVibe.care_checks] : [];
        const idx = existing.indexOf(id);
        if (idx >= 0) existing.splice(idx, 1);
        else existing.push(id);
        updateSettings({ vibe: { ...curVibe, care_date: today, care_checks: existing } }).then(() => {
          const totalItems = $("shopCareList")?.querySelectorAll(".care-item").length || 0;
          if (totalItems > 0 && existing.length >= totalItems) {
            triggerSaleCelebration(false);
            showToast("All Shop Care tasks complete today!");
          }
        });
        return;
      }

      const editCareBtn = e.target.closest("[data-edit-care-task]");
      if (editCareBtn) {
        const id = editCareBtn.dataset.editCareTask;
        const isCustom = editCareBtn.dataset.careCustom === "1";
        const curText = editCareBtn.dataset.careCur || "";
        const label = isCustom
          ? "Edit your daily Shop Care task:"
          : "Log what you actually completed today (e.g. 'Snapped 3 items today!'):";
        const updated = prompt(label, curText);
        if (updated === null) return;
        const clean = updated.trim();
        const curVibe = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
        if (isCustom) {
          if (!clean) return;
          const nextTasks = (Array.isArray(curVibe.custom_tasks) ? curVibe.custom_tasks : []).map((t) =>
            t.id === id ? { ...t, text: clean } : t
          );
          updateSettings({ vibe: { ...curVibe, custom_tasks: nextTasks } }).then(() => showToast("Daily task updated!"));
        } else {
          const today = todayStr();
          const prevChecks = curVibe.care_date === today && Array.isArray(curVibe.care_checks) ? [...curVibe.care_checks] : [];
          const prevNotes = curVibe.care_date === today && curVibe.care_notes && typeof curVibe.care_notes === "object" ? { ...curVibe.care_notes } : {};
          if (clean) {
            prevNotes[id] = clean;
            if (!prevChecks.includes(id)) prevChecks.push(id);
          } else {
            delete prevNotes[id];
          }
          updateSettings({ vibe: { ...curVibe, care_date: today, care_checks: prevChecks, care_notes: prevNotes } }).then(() =>
            showToast(clean ? "Today's progress logged!" : "Reset to default task")
          );
        }
        return;
      }

      const delCareBtn = e.target.closest("[data-del-care-task]");
      if (delCareBtn) {
        const id = delCareBtn.dataset.delCareTask;
        const curVibe = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
        const nextTasks = (Array.isArray(curVibe.custom_tasks) ? curVibe.custom_tasks : []).filter((t) => t.id !== id);
        updateSettings({ vibe: { ...curVibe, custom_tasks: nextTasks } }).then(() => showToast("Custom task removed"));
        return;
      }

      const delSup = e.target.closest("[data-del-supply]");
      if (delSup) {
        if (confirm("Delete this supply expense?")) {
          deleteSupply(delSup.dataset.delSupply).then(() => showToast("Supply deleted"));
        }
        return;
      }

      const delUtil = e.target.closest("[data-del-utility]");
      if (delUtil) {
        if (confirm("Delete this utility bill?")) {
          deleteUtility(delUtil.dataset.delUtility).then(() => showToast("Utility bill deleted"));
        }
        return;
      }

      const delMil = e.target.closest("[data-del-mileage]");
      if (delMil) {
        if (confirm("Delete this mileage trip?")) {
          deleteMileage(delMil.dataset.delMileage).then(() => showToast("Mileage trip deleted"));
        }
        return;
      }

      const useMatchBtn = e.target.closest("[data-use-match-plat]");
      if (useMatchBtn) {
        $("calcPlatform").value = useMatchBtn.dataset.useMatchPlat;
        renderPriceCalculator();
        showToast(`Switched to ${PLATFORM_LABELS[useMatchBtn.dataset.useMatchPlat] || useMatchBtn.dataset.useMatchPlat}!`);
        return;
      }

      const calcPriceBtn = e.target.closest("[data-apply-calc-price]");
      if (calcPriceBtn) {
        calcMode = "test";
        $("calcModeTabs").querySelectorAll(".subtab-btn").forEach((b) => {
          b.classList.toggle("active", b.dataset.calcMode === "test");
        });
        $("calcListPrice").value = calcPriceBtn.dataset.applyCalcPrice;
        renderPriceCalculator();
        showToast(`Testing $${calcPriceBtn.dataset.applyCalcPrice}!`);
        return;
      }

      const delRcpt = e.target.closest("[data-del-receipt]");
      if (delRcpt) {
        if (confirm("Remove this receipt from your Shoebox?")) {
          deleteReceipt(delRcpt.dataset.delReceipt).then(() => showToast("Receipt removed"));
        }
      }
    });

    ["sidebarAddItemBtn", "mobileFabBtn", "overviewAddItemBtn", "inventoryAddBtn"].forEach((id) => {
      $(id).addEventListener("click", () => openItemModal());
    });
    ["overviewSplitLotBtn", "inventorySplitLotBtn"].forEach((id) => {
      $(id).addEventListener("click", () => openLotModal());
    });

    const switchWriteOffTab = (tabName) => {
      $("writeoffSubTabs").querySelectorAll(".subtab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.woTab === tabName);
      });
      document.querySelectorAll(".wo-panel").forEach((p) => {
        p.hidden = p.dataset.woPanel !== tabName;
      });
    };
    $("writeoffSubTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-wo-tab]");
      if (btn) switchWriteOffTab(btn.dataset.woTab);
    });

    const switchCustomizeTab = (tabName) => {
      $("customizeSubTabs").querySelectorAll(".subtab-btn").forEach((b) => {
        b.classList.toggle("active", b.dataset.custTab === tabName);
      });
      document.querySelectorAll(".cust-panel").forEach((p) => {
        p.hidden = p.dataset.custPanel !== tabName;
      });
    };
    $("customizeSubTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cust-tab]");
      if (btn) switchCustomizeTab(btn.dataset.custTab);
    });

    $("overviewSnapReceiptBtn").addEventListener("click", () => {
      switchView("writeoffs");
      switchWriteOffTab("shoebox");
      setTimeout(() => $("rcptStore").focus(), 120);
    });
    $("trendModePills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-trend-mode]");
      if (!btn) return;
      trendChartMode = btn.dataset.trendMode;
      renderMonthlyTrendChart();
    });
    $("monthlyTrendCard").addEventListener("click", (e) => {
      const mEl = e.target.closest("[data-chart-month]");
      if (!mEl) return;
      const ym = mEl.dataset.chartMonth;
      overviewPeriod = overviewPeriod === `M:${ym}` ? "cur_year" : `M:${ym}`;
      renderOverview(computeSummary());
    });
    $("overviewPeriodPills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-ov-period]");
      if (!btn) return;
      overviewPeriod = btn.dataset.ovPeriod;
      renderOverview(computeSummary());
    });
    $("splitPeriodSelect").addEventListener("change", (e) => {
      if (!e.target.value) return;
      overviewPeriod = e.target.value;
      renderOverview(computeSummary());
    });
    $("overviewPeriodSelect").addEventListener("change", (e) => {
      if (!e.target.value) return;
      overviewPeriod = e.target.value;
      renderOverview(computeSummary());
    });
    $("addCareTaskForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const text = $("newCareTaskInput").value.trim();
      if (!text) return;
      const curVibe = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
      const tasks = Array.isArray(curVibe.custom_tasks) ? [...curVibe.custom_tasks] : [];
      tasks.push({ id: `ct_${Date.now().toString(36)}`, text });
      $("newCareTaskInput").value = "";
      await updateSettings({ vibe: { ...curVibe, custom_tasks: tasks } });
      showToast("Task added to Shop Care!");
    });
    $("bloomMonthSelect").addEventListener("change", (e) => {
      bloomSelectedPeriod = e.target.value;
      const v = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
      renderBloomingGoal(Math.max(1, Number(v.monthly_goal) || 500));
    });
    $("editMonthlyGoalBtn").addEventListener("click", async () => {
      const cur = Math.max(1, Number(state.settings.vibe?.monthly_goal) || 500);
      const raw = prompt("Set your monthly sales goal ($):", String(cur));
      if (raw === null) return;
      const val = Math.max(10, Number(raw.replace(/[^0-9.]/g, "")) || cur);
      const nextVibe = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}), monthly_goal: val };
      await updateSettings({ vibe: nextVibe });
      showToast(`Monthly sales goal set to ${money(val)}!`);
    });
    ["sidebarTutorialBtn", "mobileTutorialBtn", "openTutorialFromBrandBtn"].forEach((id) => {
      $(id).addEventListener("click", () => openTutorial(0));
    });
    $("mobileCustomizeBtn").addEventListener("click", () => switchView("customize"));
    $("demoDataBtn").addEventListener("click", () => loadSampleData().catch((err) => showToast(err.message)));

    // Tutorial Controls
    $("closeTutorialBtn").addEventListener("click", closeTutorial);
    $("tutorialBackdrop").addEventListener("click", (e) => {
      if (e.target === $("tutorialBackdrop")) closeTutorial();
    });
    $("tutorialPrevBtn").addEventListener("click", () => {
      if (tutorialStepIdx > 0) {
        tutorialStepIdx -= 1;
        renderTutorialStep();
      }
    });
    $("tutorialNextBtn").addEventListener("click", () => {
      if (tutorialStepIdx < TUTORIAL_STEPS.length - 1) {
        tutorialStepIdx += 1;
        renderTutorialStep();
      } else {
        closeTutorial();
      }
    });
    $("tutorialJumpBtn").addEventListener("click", () => {
      const targetView = TUTORIAL_STEPS[tutorialStepIdx].view;
      closeTutorial();
      switchView(targetView);
    });

    const toggleCandlelitDark = () => {
      const curVibe = { ...DEFAULT_VIBE, ...(state.settings.vibe || {}) };
      const curBgDark = isHexDark(state.settings.theme_colors?.bg);
      const nextDark = !(curVibe.dark_mode || curBgDark);
      const nextVibe = { ...curVibe, dark_mode: nextDark };
      const nextColors = !nextDark && curBgDark ? DEFAULT_THEME_COLORS : state.settings.theme_colors;
      applyThemeColors(nextColors, nextDark);
      applyVibeStyles(nextVibe);
      updateSettings({ theme_colors: nextColors, vibe: nextVibe }).then(() =>
        showToast(nextDark ? "Dark Mode on" : "Light Mode on")
      );
    };
    $("sidebarDarkModeBtn").addEventListener("click", toggleCandlelitDark);
    $("mobileDarkModeBtn").addEventListener("click", toggleCandlelitDark);

    // Shareable Story Card Studio Controls
    $("closeStoryModalBtn").addEventListener("click", closeStoryCardModal);
    $("storyModalBackdrop").addEventListener("click", (e) => {
      if (e.target === $("storyModalBackdrop")) closeStoryCardModal();
    });
    ["storyCustomTagline", "storyHideCosts", "storyShowWatermark"].forEach((id) => {
      $(id).addEventListener("input", renderStoryCardCanvas);
      $(id).addEventListener("change", renderStoryCardCanvas);
    });
    $("storyDownloadPngBtn").addEventListener("click", () => {
      const canvas = $("storyCanvas");
      const safeName = (activeStoryItem?.name || "sold-flip").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32);
      const link = document.createElement("a");
      link.download = `WhatSold_${safeName}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Saved high-res 1080×1920 Story Card! ✨");
    });
    $("storyShareNativeBtn").addEventListener("click", () => {
      const canvas = $("storyCanvas");
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], "WhatSold_StoryCard.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `${state.settings.business_name || "My Shop"} — Just Sold!`,
              text: `Just sold ${activeStoryItem?.name || "a thrift find"}! ✨`,
              files: [file],
            });
            showToast("Shared! ✨");
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }
        // Desktop browser fallback: download PNG directly
        $("storyDownloadPngBtn").click();
      }, "image/png");
    });

    // Shop Wrapped Modal Controls
    $("openWrappedBtn").addEventListener("click", openWrappedModal);
    $("closeWrappedModalBtn").addEventListener("click", closeWrappedModal);
    $("wrappedModalBackdrop").addEventListener("click", (e) => {
      if (e.target === $("wrappedModalBackdrop")) closeWrappedModal();
    });
    ["wrappedPeriodSelect", "wrappedHideDollars"].forEach((id) => {
      $(id).addEventListener("change", renderWrappedCanvas);
    });
    $("wrappedDownloadPngBtn").addEventListener("click", () => {
      const canvas = $("wrappedCanvas");
      const link = document.createElement("a");
      link.download = `ShopWrapped_${todayStr()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      showToast("Saved high-res Shop Wrapped card! ✨");
    });
    $("wrappedShareNativeBtn").addEventListener("click", () => {
      const canvas = $("wrappedCanvas");
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        const file = new File([blob], "ShopWrapped.png", { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              title: `${state.settings.business_name || "My Shop"} — Shop Wrapped`,
              text: "My thrift shop recap! ✨",
              files: [file],
            });
            showToast("Shared! ✨");
            return;
          } catch (err) {
            if (err && err.name === "AbortError") return;
          }
        }
        $("wrappedDownloadPngBtn").click();
      }, "image/png");
    });

    // Price & Profit Calculator Controls
    ["overviewPriceCalcBtn", "inventoryPriceCalcBtn"].forEach((id) => {
      $(id).addEventListener("click", openPriceCalcModal);
    });
    ["closePriceCalcBtn", "closePriceCalcFooterBtn"].forEach((id) => {
      $(id).addEventListener("click", closePriceCalcModal);
    });
    $("priceCalcBackdrop").addEventListener("click", (e) => {
      if (e.target === $("priceCalcBackdrop")) closePriceCalcModal();
    });
    $("calcModeTabs").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-calc-mode]");
      if (!btn) return;
      calcMode = btn.dataset.calcMode;
      $("calcModeTabs").querySelectorAll(".subtab-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      renderPriceCalculator();
    });
    ["calcItemType", "calcBuyCost", "calcPrepCost", "calcWeightOz", "calcPlatform", "calcBuyerPaysShip", "calcListPrice", "calcDesiredProfit"].forEach((id) => {
      $(id).addEventListener("input", renderPriceCalculator);
      $(id).addEventListener("change", renderPriceCalculator);
    });
    $("calcSaveToInventoryBtn").addEventListener("click", () => {
      const buy = $("calcBuyCost").value;
      const prep = $("calcPrepCost").value;
      const weight = $("calcWeightOz").value;
      const platform = $("calcPlatform").value;
      const buyerPays = $("calcBuyerPaysShip").checked;
      closePriceCalcModal();
      openItemModal(null, false);
      $("itemBuyCost").value = buy;
      $("itemPrepCost").value = prep;
      $("itemWeightOz").value = weight;
      $("itemPlatform").value = platform;
      $("itemBuyerPaidShipping").checked = buyerPays;
      if (Number(prep) > 0) $("itemMoreDetails").open = true;
      shippingManuallyEdited = false;
      updateModalShippingAndProfit();
      showToast("Calculator numbers pre-filled — just add the item name & photo!");
    });

    // Receipt Lightbox
    $("closeLightboxBtn").addEventListener("click", () => {
      $("receiptLightboxBackdrop").hidden = true;
    });
    $("receiptLightboxBackdrop").addEventListener("click", (e) => {
      if (e.target === $("receiptLightboxBackdrop")) $("receiptLightboxBackdrop").hidden = true;
    });

    // Bulk Lot Splitter Modal
    $("closeLotModalBtn").addEventListener("click", closeLotModal);
    $("cancelLotBtn").addEventListener("click", closeLotModal);
    $("lotModalBackdrop").addEventListener("click", (e) => {
      if (e.target === $("lotModalBackdrop")) closeLotModal();
    });
    ["lotNameInput", "lotTotalCost", "lotItemCount", "lotNamesText"].forEach((id) => {
      $(id).addEventListener("input", updateLotSplitPreview);
    });
    $("lotForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const total = Number($("lotTotalCost").value) || 0;
      const lotName = $("lotNameInput").value.trim() || "Bulk Lot";
      const purchaseDate = $("lotDateInput").value || todayStr();
      const platform = $("lotPlatform").value;
      const storageLoc = $("lotStorageLocation").value.trim();
      const weightOz = Number($("lotWeightOz").value) || 12;
      const names = getLotNamesList();
      if (total <= 0 || !names.length) return;

      const basePerItem = Math.floor((total / names.length) * 100) / 100;
      let remainder = round2(total - basePerItem * names.length);

      const batch = names.map((nm, idx) => {
        const extra = idx === 0 ? remainder : 0;
        return {
          name: nm,
          buy_cost: round2(basePerItem + extra),
          prep_cost: 0,
          weight_oz: weightOz,
          buyer_paid_shipping: true,
          platform,
          status: "in_stock",
          lot_name: lotName,
          storage_location: storageLoc,
          purchase_date: purchaseDate,
          category: "Thrift Haul / Lot",
          notes: `Split from ${lotName} ($${total.toFixed(2)} ÷ ${names.length})`,
        };
      });

      try {
        await saveBulkLot(batch, pendingLotReceiptDataUrl, lotName);
        closeLotModal();
        switchView("inventory");
        showToast(
          pendingLotReceiptDataUrl
            ? `Added ${batch.length} split items + filed haul receipt in Shoebox! 🧾`
            : `Added ${batch.length} split items from "${lotName}"!`
        );
      } catch (err) {
        showToast(err.message || "Error adding bulk lot");
      }
    });

    // Inventory Filters
    $("statusFilterPills").addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-pill");
      if (!btn) return;
      statusFilter = btn.dataset.status;
      document.querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderInventory();
    });
    $("inventorySearch").addEventListener("input", renderInventory);
    $("inventoryPlatformFilter").addEventListener("change", renderInventory);

    // Item Modal events
    $("closeItemModalBtn").addEventListener("click", closeItemModal);
    $("cancelItemBtn").addEventListener("click", closeItemModal);
    $("itemModalBackdrop").addEventListener("click", (e) => {
      if (e.target === $("itemModalBackdrop")) closeItemModal();
    });

    const handlePhotoSelection = async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        showToast("Optimizing photo...");
        const compressed = await compressImageFile(file);
        pendingPhotoDataUrl = compressed;
        clearExistingPhoto = false;
        setModalPhotoPreview(compressed);
        showToast("Photo attached!");
      } catch (err) {
        showToast(err.message || "Could not load photo");
      }
    };
    $("itemPhotoCamera").addEventListener("change", handlePhotoSelection);
    $("itemPhotoLibrary").addEventListener("change", handlePhotoSelection);
    $("clearPhotoBtn").addEventListener("click", () => {
      pendingPhotoDataUrl = "";
      clearExistingPhoto = true;
      setModalPhotoPreview("");
    });

    $("itemWeightOz").addEventListener("input", () => {
      shippingManuallyEdited = false;
      updateModalShippingAndProfit();
    });
    $("itemShippingCost").addEventListener("input", () => {
      shippingManuallyEdited = true;
      updateModalShippingAndProfit();
    });
    [
      "itemBuyCost", "itemPrepCost", "itemBuyerPaidShipping",
      "itemPlatform", "itemStatus", "itemSoldPrice", "itemRefundAmount", "itemSaleDate",
    ].forEach((id) => {
      $(id).addEventListener("input", updateModalShippingAndProfit);
      $(id).addEventListener("change", updateModalShippingAndProfit);
    });

    $("itemForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const editId = $("itemId").value || null;
      const status = $("itemStatus").value;
      const soldPrice = Number($("itemSoldPrice").value) || 0;
      if ((status === "sold" || status === "returned") && soldPrice <= 0) {
        showToast("Please enter the Sold Price.");
        $("itemSoldPrice").focus();
        return;
      }

      const payload = {
        name: $("itemName").value.trim(),
        sku_id: $("itemSkuId").value.trim(),
        buy_cost: Number($("itemBuyCost").value) || 0,
        list_price: Number($("itemListPrice").value) || 0,
        size_spec: $("itemSizeSpec").value.trim(),
        cross_listed: $("itemCrossListed").value.trim(),
        photos_status: $("itemPhotosStatus").value,
        ship_date: $("itemShipDate").value,
        tracking_num: $("itemTrackingNum").value.trim(),
        arrival_date: $("itemArrivalDate").value,
        prep_cost: Number($("itemPrepCost").value) || 0,
        weight_oz: Number($("itemWeightOz").value) || 0,
        storage_location: $("itemStorageLocation").value.trim(),
        lot_name: $("itemLotName").value.trim(),
        shipping_cost: $("itemShippingCost").value,
        buyer_paid_shipping: $("itemBuyerPaidShipping").checked,
        platform: $("itemPlatform").value,
        status,
        sold_price: soldPrice,
        refund_amount: Number($("itemRefundAmount").value) || soldPrice,
        sale_date: $("itemSaleDate").value || todayStr(),
        category: $("itemCategory").value.trim() || "Vintage & Apparel",
        purchase_date: $("itemPurchaseDate").value || todayStr(),
        notes: $("itemNotes").value.trim(),
      };
      if (pendingPhotoDataUrl) {
        payload.photo_path = pendingPhotoDataUrl;
      } else if (clearExistingPhoto) {
        payload.photo_path = "";
        payload.clear_photo = true;
      }
      if (pendingItemReceiptDataUrl) {
        payload.receipt_path = pendingItemReceiptDataUrl;
      }

      try {
        const prevItem = editId ? state.items.find((x) => x.id === editId) : null;
        const newlySold = status === "sold" && (!prevItem || prevItem.status !== "sold");
        await saveItem(payload, editId);
        closeItemModal();
        if (newlySold) {
          triggerSaleCelebration(false);
          showToast("Woohoo! Sale logged — check your True Profit & Tax Jar!");
        } else {
          showToast(editId ? "Item updated!" : "Item added to inventory!");
        }
      } catch (err) {
        showToast(err.message || "Error saving item");
      }
    });

    $("deleteItemBtn").addEventListener("click", async () => {
      const id = $("itemId").value;
      if (!id) return;
      if (!confirm("Permanently delete this item?")) return;
      await deleteItem(id);
      closeItemModal();
      showToast("Item deleted");
    });

    // Home Office & Utility settings
    const saveHomeOfficeSettings = () => {
      updateSettings({
        home_total_sqft: Math.max(1, Number($("setHomeSqft").value) || 1800),
        office_sqft: Math.max(0, Number($("setOfficeSqft").value) || 0),
        home_office_method: $("setHomeOfficeMethod").value,
      }).then(() => {
        syncDefaultUtilPct();
        showToast("Home office write-off updated!");
      });
    };
    ["setHomeSqft", "setOfficeSqft", "setHomeOfficeMethod"].forEach((id) => {
      $(id).addEventListener("change", saveHomeOfficeSettings);
    });

    // Utility Form + Receipt Upload + Quick Business % Presets
    $("utilMonth").value = currentMonthStr();
    $("billPctPresets")?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-pct-preset]");
      if (!btn) return;
      const pct = Number(btn.dataset.pctPreset) || 25;
      $("utilBusinessPct").value = pct;
      updateUtilityPreview();
      updateSettings({ internet_business_pct: pct, phone_business_pct: pct });
      showToast(`Phone/Internet business % set to ${pct}%!`);
    });
    $("utilType").addEventListener("change", syncDefaultUtilPct);
    $("utilTotalBill").addEventListener("input", updateUtilityPreview);
    $("utilBusinessPct").addEventListener("input", updateUtilityPreview);
    $("utilReceiptInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pendingUtilReceiptDataUrl = await compressImageFile(file, 1200);
      $("utilReceiptLabel").childNodes[0].textContent = "✓ Bill Attached ";
      showToast("Utility bill photo ready!");
    });
    $("utilityForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await addUtility({
        month: $("utilMonth").value || currentMonthStr(),
        bill_type: $("utilType").value,
        provider: $("utilProvider").value.trim(),
        total_bill: Number($("utilTotalBill").value) || 0,
        business_pct: Number($("utilBusinessPct").value) || 0,
        receipt_path: pendingUtilReceiptDataUrl,
      });
      $("utilProvider").value = "";
      $("utilTotalBill").value = "";
      $("utilReceiptInput").value = "";
      pendingUtilReceiptDataUrl = "";
      $("utilReceiptLabel").childNodes[0].textContent = "🧾 Attach Bill ";
      updateUtilityPreview();
      showToast("Utility write-off added!");
    });

    // Item & Bulk Lot Receipt Photo Inputs
    $("itemReceiptInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pendingItemReceiptDataUrl = await compressImageFile(file, 1200);
      $("itemReceiptLabel").childNodes[0].textContent = "✓ Store Receipt Ready ";
      showToast("Purchase receipt attached — will appear in your Shoebox!");
    });
    $("lotReceiptInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pendingLotReceiptDataUrl = await compressImageFile(file, 1200);
      $("lotReceiptLabel").childNodes[0].textContent = "✓ Haul Receipt Ready ";
      showToast("Goodwill / Haul receipt ready!");
    });

    // Parking-Lot Quick-Snap Receipt Shoebox & Vault Filters
    $("rcptDate").value = todayStr();
    $("shoeboxPresets").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-rcpt-store]");
      if (!btn) return;
      $("rcptStore").value = btn.dataset.rcptStore;
      $("rcptType").value = btn.dataset.rcptType;
      $("rcptAmount").focus();
    });
    $("shoeboxPhotoInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pendingShoeboxPhotoDataUrl = await compressImageFile(file, 1300);
      $("shoeboxPhotoLabel").childNodes[0].textContent = "✓ Photo Ready ";
      showToast("Receipt photo snapped!");
    });
    $("shoeboxForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await addReceipt({
        date: $("rcptDate").value || todayStr(),
        store: $("rcptStore").value.trim(),
        receipt_type: $("rcptType").value,
        amount: Number($("rcptAmount").value) || 0,
        notes: $("rcptNotes").value.trim(),
        receipt_path: pendingShoeboxPhotoDataUrl,
      });
      $("rcptStore").value = "";
      $("rcptAmount").value = "";
      $("rcptNotes").value = "";
      $("shoeboxPhotoInput").value = "";
      pendingShoeboxPhotoDataUrl = "";
      $("shoeboxPhotoLabel").childNodes[0].textContent = "📸 Camera / Photo ";
      showToast("Receipt filed in your Shoebox! 🧾");
    });

    $("vaultFilterPills").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-vfilter]");
      if (!btn) return;
      vaultFilter = btn.dataset.vfilter;
      $("vaultFilterPills").querySelectorAll(".filter-pill").forEach((p) => p.classList.toggle("active", p === btn));
      renderReceiptVault();
    });
    $("vaultMonthFilter").addEventListener("change", renderReceiptVault);
    $("vaultSearchInput").addEventListener("input", renderReceiptVault);

    // Supply Form + Receipt Upload
    $("supDate").value = todayStr();
    $("supReceiptInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      pendingSupReceiptDataUrl = await compressImageFile(file, 1200);
      $("supReceiptLabel").childNodes[0].textContent = "✓ Receipt Ready ";
      showToast("Receipt photo ready!");
    });
    $("supplyForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await addSupply({
        date: $("supDate").value || todayStr(),
        description: $("supDesc").value.trim(),
        category: $("supCategory").value,
        vendor: $("supVendor").value.trim(),
        amount: Number($("supAmount").value) || 0,
        receipt_path: pendingSupReceiptDataUrl,
      });
      $("supDesc").value = "";
      $("supVendor").value = "";
      $("supAmount").value = "";
      $("supReceiptInput").value = "";
      pendingSupReceiptDataUrl = "";
      $("supReceiptLabel").childNodes[0].textContent = "🧾 Snap Receipt ";
      showToast("Supply write-off logged!");
    });

    // Mileage Form & Presets
    $("milDate").value = todayStr();
    $("mileagePresets").addEventListener("click", (e) => {
      const btn = e.target.closest(".chip-btn");
      if (!btn) return;
      $("milDest").value = btn.dataset.dest;
      $("milPurpose").value = btn.dataset.purpose;
      $("milMiles").focus();
    });
    ["milDate", "milMiles", "milRoundTrip"].forEach((id) => {
      $(id).addEventListener("input", updateMileagePreview);
      $(id).addEventListener("change", updateMileagePreview);
    });
    $("mileageForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const rawMiles = Number($("milMiles").value) || 0;
      const roundTrip = $("milRoundTrip").checked;
      const miles = round1(roundTrip ? rawMiles * 2 : rawMiles);
      await addMileage({
        date: $("milDate").value || todayStr(),
        destination: $("milDest").value.trim(),
        purpose: $("milPurpose").value,
        round_trip: roundTrip,
        miles,
      });
      $("milDest").value = "";
      $("milMiles").value = "";
      $("milRoundTrip").checked = false;
      updateMileagePreview();
      showToast(`Logged ${miles} business miles!`);
    });

    // Tax Settings
    $("setTaxRate").addEventListener("change", () => {
      const pct = Math.min(50, Math.max(5, Number($("setTaxRate").value) || 25));
      updateSettings({ estimated_tax_rate: pct / 100 }).then(() => showToast(`Tax rate set to ${pct}%`));
    });
    $("setBegInventory").addEventListener("change", () => {
      const val = Math.max(0, Number($("setBegInventory").value) || 0);
      updateSettings({ beginning_inventory: val }).then(() => showToast("Beginning Inventory updated!"));
    });

    // Brand Studio: Logo Upload & Reset
    $("brandLogoInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file, 512);
        await uploadCustomLogo(compressed);
        showToast("Custom business logo updated!");
      } catch (err) {
        showToast(err.message || "Could not upload logo");
      }
      e.target.value = "";
    });
    $("resetLogoBtn").addEventListener("click", async () => {
      await uploadCustomLogo("");
      showToast("Restored default logo");
    });

    $("saveProfileBtn").addEventListener("click", () => {
      updateSettings({
        business_name: $("setBusinessName").value.trim() || "Black Fawn Trading LLC",
        tax_year: Number($("setTaxYear").value) || 2026,
        state_1099k_threshold: Math.max(100, Number($("setState1099k").value) || 20000),
        auto_2026_mileage: $("setAuto2026Mileage").checked,
      }).then(() => showToast("Business profile saved!"));
    });

    // Custom Color Pickers (Live Preview + Save on Change)
    const colorMap = [
      ["forest", "colorForest", "colorForestHex"],
      ["copper", "colorCopper", "colorCopperHex"],
      ["bg", "colorBg", "colorBgHex"],
      ["surface", "colorSurface", "colorSurfaceHex"],
      ["profit", "colorProfit", "colorProfitHex"],
      ["ink", "colorInk", "colorInkHex"],
    ];
    const readColorPickers = () => {
      const out = {};
      colorMap.forEach(([key, inputId, hexId]) => {
        out[key] = $(inputId).value;
        $(hexId).textContent = $(inputId).value.toUpperCase();
      });
      return out;
    };
    colorMap.forEach(([, inputId]) => {
      $(inputId).addEventListener("input", () => {
        applyThemeColors(readColorPickers());
      });
      $(inputId).addEventListener("change", () => {
        updateSettings({ theme_preset: "custom", theme_colors: readColorPickers() }).then(() =>
          showToast("Custom colors saved!")
        );
      });
    });
    $("resetColorsBtn").addEventListener("click", () => {
      applyThemeColors(DEFAULT_THEME_COLORS);
      applyVibeStyles(DEFAULT_VIBE);
      updateSettings({ theme_preset: "black-fawn", theme_colors: DEFAULT_THEME_COLORS, vibe: DEFAULT_VIBE }).then(() =>
        showToast("Colors & aesthetic reset to default!")
      );
    });

    // Cute Aesthetics, Stickers, Fonts, Banner & Celebrations
    const readVibeForm = () => ({
      ...DEFAULT_VIBE,
      ...(state.settings.vibe || {}),
      greeting_name: $("vibeGreetingName").value.trim(),
      shop_mantra: $("vibeShopMantra").value.trim() || DEFAULT_VIBE.shop_mantra,
      monthly_goal: Math.max(0, Number($("vibeMonthlyGoal").value) || 500),
      sticker_pack: $("vibeStickerPack").value,
      font_style: $("vibeFontStyle").value,
      card_radius: $("vibeCardRadius").value,
      bg_pattern: $("vibeBgPattern").value,
      banner_style: $("vibeBannerStyle").value,
      show_hero_banner: $("vibeShowBanner").checked,
      show_stage_quote: $("vibeShowQuote").checked,
      auto_stage_quote: $("vibeAutoStageQuote").checked,
      show_goal_widget: $("vibeShowGoalWidget").checked,
      show_shop_care: $("vibeShowShopCare").checked,
      auto_shop_care: $("vibeAutoShopCare").checked,
      goal_companion: $("vibeGoalCompanion").value || "flower",
      sale_celebration: $("vibeSaleCelebration").checked,
      dark_mode: $("vibeDarkMode").checked,
    });

    $("vibeGoalPreviewRange").addEventListener("input", renderGoalCompanionPreview);
    ["vibeStickerPack", "vibeFontStyle", "vibeCardRadius", "vibeBgPattern", "vibeBannerStyle", "vibeShowBanner", "vibeShowQuote", "vibeAutoStageQuote", "vibeShowGoalWidget", "vibeShowShopCare", "vibeAutoShopCare", "vibeGoalCompanion", "vibeSaleCelebration", "vibeDarkMode"].forEach((id) => {
      $(id).addEventListener("change", () => {
        if (id === "vibeGoalCompanion") renderGoalCompanionPreview();
        const next = readVibeForm();
        applyVibeStyles(next);
        updateSettings({ vibe: next }).then(() => showToast("Settings & companion updated!"));
      });
    });

    $("saveVibeBtn").addEventListener("click", () => {
      const next = readVibeForm();
      applyVibeStyles(next);
      updateSettings({ vibe: next }).then(() => showToast("Cute aesthetic & goal saved ✨"));
    });

    $("shuffleMantraBtn").addEventListener("click", () => {
      const cur = $("vibeShopMantra").value;
      const pool = CUTE_MANTRAS.filter((m) => m !== cur);
      const pick = pool[Math.floor(Math.random() * pool.length)];
      $("vibeShopMantra").value = pick;
      const next = readVibeForm();
      updateSettings({ vibe: next }).then(() => showToast("New shop mantra set ✨"));
    });

    $("testConfettiBtn").addEventListener("click", () => {
      triggerSaleCelebration(true);
      showToast("Sale celebration preview! 🎉");
    });

    $("vibeBannerInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const compressed = await compressImageFile(file, 1400);
        await uploadCustomBanner(compressed);
        showToast("Custom cover banner uploaded! 🖼");
      } catch (err) {
        showToast(err.message || "Could not upload cover banner");
      }
      e.target.value = "";
    });

    $("clearBannerBtn").addEventListener("click", async () => {
      await uploadCustomBanner("");
      showToast("Cover banner reset");
    });

    // Email Alerts & Calendar
    $("mailtoSummaryBtn").addEventListener("click", openMailtoSummary);
    $("downloadIcsBtn").addEventListener("click", downloadTaxCalendarIcs);

    const readAlertForm = () => ({
      alert_email: $("alertEmail").value.trim(),
      tax_jar_threshold: Math.max(0, Number($("alertTaxJarThreshold").value) || 250),
      quarterly_reminders: $("alertQuarterly").checked,
      alert_1099k: $("alert1099k").checked,
      weekly_digest: $("alertWeekly").checked,
      smtp_host: $("smtpHost").value.trim() || "smtp.gmail.com",
      smtp_port: Number($("smtpPort").value) || 587,
      smtp_user: $("smtpUser").value.trim(),
      smtp_password: $("smtpPassword").value,
      smtp_use_ssl: Number($("smtpPort").value) === 465,
    });

    $("alertsForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      await updateSettings({ alerts: readAlertForm() });
      $("smtpPassword").value = "";
      showToast("Email alert preferences saved!");
    });

    $("sendTestEmailBtn").addEventListener("click", async () => {
      const alertsCfg = readAlertForm();
      if (!useBackend) {
        openMailtoSummary();
        showToast("Offline mode — opened pre-filled email in your Mail app!");
        return;
      }
      try {
        showToast("Sending snapshot email...");
        await updateSettings({ alerts: alertsCfg });
        const res = await apiRequest("/api/alerts/send", {
          method: "POST",
          body: JSON.stringify({ recipient: alertsCfg.alert_email, alerts: alertsCfg }),
        });
        $("smtpPassword").value = "";
        showToast(`Email sent to ${res.sent_to}!`);
      } catch (err) {
        showToast(err.message || "SMTP send failed — try Mail App button!");
      }
    });

    // Exports & Backup
    $("exportCsvBtn").addEventListener("click", downloadScheduleCCsv);
    $("printTaxBtn").addEventListener("click", () => {
      switchView("taxes");
      setTimeout(() => window.print(), 120);
    });
    $("downloadBackupBtn").addEventListener("click", downloadBackupJson);
    $("restoreBackupInput").addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (useBackend) {
          await apiRequest("/api/import", { method: "POST", body: JSON.stringify(data) });
          await refreshFromServer();
        } else {
          state = {
            items: data.items || [],
            supplies: data.supplies || [],
            utilities: data.utilities || [],
            mileage: data.mileage || [],
            receipts: data.receipts || [],
            settings: mergeSettings(data.settings),
          };
          saveLocalState();
          renderAll();
        }
        showToast("Backup restored!");
      } catch (err) {
        showToast("Invalid backup JSON file.");
      }
      e.target.value = "";
    });
  }

  // ---------- Cloud Auth & Shop Sharing Wiring ----------

  function bindResellerCloudUI() {
    if (!window.BF_RESELLER_CLOUD || !window.BF_RESELLER_CLOUD.isCloudMode()) return;
    let authMode = "in";
    const setMode = (m) => {
      authMode = m;
      $("rAuthTabIn").className = m === "in" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
      $("rAuthTabUp").className = m === "up" ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
      $("rAuthNameWrap").hidden = m !== "up";
      $("rAuthSubmitBtn").textContent = m === "up" ? "Create Account" : "Sign In";
      $("rAuthErr").style.display = "none";
      $("rAuthInfo").style.display = "none";
    };
    $("rAuthTabIn")?.addEventListener("click", () => setMode("in"));
    $("rAuthTabUp")?.addEventListener("click", () => setMode("up"));

    $("resellerAuthForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("rAuthErr");
      const infoEl = $("rAuthInfo");
      errEl.style.display = "none";
      infoEl.style.display = "none";
      const btn = $("rAuthSubmitBtn");
      btn.disabled = true;
      try {
        const email = $("rAuthEmail").value.trim();
        const pw = $("rAuthPassword").value;
        const name = $("rAuthName").value.trim();
        const res = authMode === "up"
          ? await window.BF_RESELLER_CLOUD.signUp(email, pw, name)
          : await window.BF_RESELLER_CLOUD.signIn(email, pw);
        if (res && res.needsEmailConfirm) {
          infoEl.textContent = "Account created! Check your email to confirm, then click Sign In.";
          infoEl.style.display = "block";
          setMode("in");
        } else {
          $("resellerAuthGate").hidden = true;
          await initStorage();
          syncDefaultUtilPct();
          updateMileagePreview();
          renderAll();
        }
      } catch (err) {
        errEl.textContent = err.message || "Sign in failed.";
        errEl.style.display = "block";
      } finally {
        btn.disabled = false;
      }
    });

    async function renderShareModal() {
      const mem = window.BF_RESELLER_CLOUD.getMembership();
      if (!mem) return;
      $("rShareUserLabel").textContent = `${mem.display_name || mem.email} (${mem.email})`;
      $("rShareRoleLabel").textContent = mem.role === "owner" ? "Shop Owner · Live Cloud Sync" : "Shared Member · Live Cloud Sync";
      const isOwner = mem.role === "owner";
      $("rShareOwnerBox").style.display = isOwner ? "flex" : "none";
      if (!isOwner) return;
      const { members, invites } = await window.BF_RESELLER_CLOUD.listSharing();
      $("rShareMembersList").innerHTML = members.map((m) => `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:8px;background:var(--surface);border:1px solid var(--border);">
          <div><strong>${escapeHtml(m.display_name || m.email)}</strong> <span class="muted-sm">(${escapeHtml(m.email)})</span></div>
          ${m.role === "owner" ? `<span class="badge">Owner</span>` : `<button class="btn btn-outline btn-sm" type="button" onclick="window._removeResellerMember('${escapeHtml(m.id)}')">Remove</button>`}
        </div>`).join("");
      $("rShareInvitesWrap").hidden = !invites.length;
      $("rShareInvitesList").innerHTML = invites.map((inv) => `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-radius:8px;background:var(--surface);border:1px solid var(--border);">
          <div><strong>${escapeHtml(inv.invited_email)}</strong> <span class="muted-sm">· Pending signup</span></div>
          <button class="btn btn-outline btn-sm" type="button" onclick="window._revokeResellerInvite('${escapeHtml(inv.id)}')">Cancel</button>
        </div>`).join("");
    }

    window._removeResellerMember = async (id) => {
      if (!confirm("Remove this member from your shop?")) return;
      await window.BF_RESELLER_CLOUD.removeMember(id);
      showToast("Member removed.");
      renderShareModal();
    };
    window._revokeResellerInvite = async (id) => {
      await window.BF_RESELLER_CLOUD.revokeInvite(id);
      showToast("Invite cancelled.");
      renderShareModal();
    };

    const openShare = async () => {
      $("resellerShareBackdrop").hidden = false;
      await renderShareModal();
    };
    $("sidebarCloudShareBtn")?.addEventListener("click", openShare);
    $("mobileCloudShareBtn")?.addEventListener("click", openShare);
    $("closeResellerShareBtn")?.addEventListener("click", () => { $("resellerShareBackdrop").hidden = true; });
    $("resellerShareBackdrop")?.addEventListener("click", (e) => {
      if (e.target === $("resellerShareBackdrop")) $("resellerShareBackdrop").hidden = true;
    });

    $("rCloudSignOutBtn")?.addEventListener("click", async () => {
      await window.BF_RESELLER_CLOUD.signOut();
      $("resellerShareBackdrop").hidden = true;
      $("resellerAuthGate").hidden = false;
    });

    $("rShareInviteForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        await window.BF_RESELLER_CLOUD.inviteMember($("rShareInviteEmail").value);
        $("rShareInviteEmail").value = "";
        showToast("Invite added! Have her open this link and tap Create Account.");
        await renderShareModal();
      } catch (err) {
        showToast(err.message || "Invite failed.");
      }
    });

    $("rCloudImportFile")?.addEventListener("change", async (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      try {
        showToast("Importing inventory to Cloud...");
        const data = JSON.parse(await f.text());
        await apiRequest("/api/import", { method: "POST", body: JSON.stringify(data) });
        await refreshFromServer();
        $("resellerShareBackdrop").hidden = true;
        showToast(`Imported ${(data.items || []).length} items to Cloud!`);
      } catch (err) {
        showToast("Import failed: " + (err.message || "Invalid JSON"));
      }
      e.target.value = "";
    });
  }

  // ---------- Boot ----------

  async function boot() {
    bindEvents();
    bindResellerCloudUI();
    const ready = await initStorage();
    if (!ready) return;
    syncDefaultUtilPct();
    updateMileagePreview();
    renderAll();
  }

  boot();
})();
