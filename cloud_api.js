/* Black Fawn Reseller Accounting — Supabase Cloud Sync, Auth & Shared Workspace Engine */
(() => {
  "use strict";

  const SUPABASE_URL = "https://mwlujcrqvsxsqvlgzzrb.supabase.co";
  const SUPABASE_KEY = "sb_publishable_lxUxUwM2JLsEEpy5LgpMoA_Zi8ALNy7";

  const SEASONS = {
    January: "Winter", February: "Winter", March: "Spring", April: "Spring",
    May: "Spring", June: "Summer", July: "Summer", August: "Summer",
    September: "Fall", October: "Fall", November: "Fall", December: "Winter"
  };
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  function isLocalHost() {
    const h = window.location.hostname || "";
    return h === "localhost" || h === "127.0.0.1" || h.startsWith("192.168.") || h.startsWith("10.") || h.endsWith(".local");
  }

  function isCloudMode() {
    const qs = new URLSearchParams(window.location.search);
    if (qs.get("local") === "1") return false;
    if (qs.get("cloud") === "1") return true;
    return window.location.protocol !== "file:" && !isLocalHost();
  }

  let sb = null;
  let SESSION = null;
  let MEMBERSHIP = null; // { workspace_id, workspace_name, role, display_name, email }
  let RT_CHANNEL = null;
  let RT_TIMER = null;

  const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const round1 = (n) => Math.round((Number(n) || 0) * 10) / 10;
  const uid = (p = "id") => `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const nowIso = () => new Date().toISOString();
  const todayStr = () => new Date().toISOString().slice(0, 10);

  function monthNameFromDate(d) {
    if (!d || d.length < 7) return "";
    const m = Number(d.slice(5, 7));
    return m >= 1 && m <= 12 ? MONTHS[m - 1] : "";
  }

  function shippingTierForWeight(oz) {
    const w = Math.max(0, Number(oz) || 0);
    if (w <= 4) return { tier: "Extra Small (Under 4 oz)", cost: 4.25 };
    if (w <= 8) return { tier: "Small (4 to 8 oz)", cost: 4.85 };
    if (w <= 16) return { tier: "Medium (Under 1 lb)", cost: 5.75 };
    return { tier: "Large (Over 1 lb)", cost: 7.95 };
  }

  function mileageRateForDate(dateStr, settings = {}) {
    if (settings.auto_2026_mileage !== false && dateStr && dateStr.length >= 10) {
      const d = dateStr.slice(0, 10);
      if (d >= "2026-01-01" && d <= "2026-06-30") return 0.725;
      if (d >= "2026-07-01" && d <= "2026-12-31") return 0.76;
      if (d >= "2025-01-01" && d <= "2025-12-31") return 0.70;
    }
    return Number(settings.mileage_rate) || 0.76;
  }

  function calcPlatformFee(platform, soldPrice, shipCost, buyerPaidShipping) {
    const p = String(platform || "ebay").toLowerCase();
    const sale = Math.max(0, Number(soldPrice) || 0);
    const ship = buyerPaidShipping ? Math.max(0, Number(shipCost) || 0) : 0;
    const total = sale + ship;
    if (sale <= 0) return { rate: 0, dollars: 0 };
    if (p === "ebay") return { rate: 0.136, dollars: round2(total * 0.136 + (sale <= 10 ? 0.30 : 0.40)) };
    if (p === "etsy") return { rate: 0.095, dollars: round2(total * 0.095 + 0.45) };
    if (p === "depop") return { rate: 0.033, dollars: round2(total * 0.033 + 0.45) };
    if (p === "poshmark") return { rate: 0.20, dollars: sale < 15 ? 2.95 : round2(sale * 0.20) };
    if (p === "mercari") return { rate: 0.10, dollars: round2(total * 0.10) };
    if (p === "facebook") return { rate: 0.10, dollars: Math.max(0.80, round2(sale * 0.10)) };
    if (p === "vinted" || p === "local") return { rate: 0, dollars: 0 };
    return { rate: 0.10, dollars: round2(sale * 0.10) };
  }

  function getClient() {
    if (!sb) {
      if (!window.supabase || !window.supabase.createClient) {
        throw new Error("Supabase SDK failed to load. Check your internet connection.");
      }
      sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        }
      });
    }
    return sb;
  }

  function wid() {
    if (!MEMBERSHIP?.workspace_id) throw new Error("Not signed in to a workspace.");
    return MEMBERSHIP.workspace_id;
  }

  function must({ data, error }) {
    if (error) throw new Error(error.message || "Cloud database error");
    return data;
  }

  async function readSettingsMap() {
    const client = getClient();
    const { data } = await client.from("reseller_settings").select("key, value").eq("workspace_id", wid());
    const out = {};
    for (const r of data || []) out[r.key] = r.value;
    return out;
  }

  async function loadCloudState() {
    const client = getClient();
    const wId = wid();
    const [itemsRes, supRes, utilRes, milRes, rcpRes, setRes] = await Promise.all([
      client.from("items").select("*").eq("workspace_id", wId).order("updated_at", { ascending: false }),
      client.from("supplies").select("*").eq("workspace_id", wId).order("date", { ascending: false }),
      client.from("utilities").select("*").eq("workspace_id", wId).order("month", { ascending: false }),
      client.from("mileage").select("*").eq("workspace_id", wId).order("date", { ascending: false }),
      client.from("receipts").select("*").eq("workspace_id", wId).order("date", { ascending: false }),
      client.from("reseller_settings").select("key, value").eq("workspace_id", wId)
    ]);

    const settings = {};
    for (const r of setRes.data || []) settings[r.key] = r.value;

    const items = (itemsRes.data || []).map((r) => ({ ...r, buyer_paid_shipping: r.buyer_paid_shipping ? 1 : 0 }));
    const supplies = (supRes.data || []).map((r) => ({ ...r, is_one_time: r.is_one_time ? 1 : 0 }));
    const mileage = (milRes.data || []).map((r) => ({ ...r, round_trip: r.round_trip ? 1 : 0 }));

    return {
      items,
      supplies,
      utilities: utilRes.data || [],
      mileage,
      receipts: rcpRes.data || [],
      settings
    };
  }

  function normalizeItem(payload, editId = null, existing = null) {
    const tierInfo = shippingTierForWeight(payload.weight_oz);
    const shipCost = payload.shipping_cost !== "" && payload.shipping_cost !== undefined && payload.shipping_cost !== null
      ? round2(payload.shipping_cost)
      : tierInfo.cost;
    const status = payload.status || "in_stock";
    const soldPrice = status === "sold" || status === "returned" ? round2(payload.sold_price) : 0;
    const buyerPaid = payload.buyer_paid_shipping !== undefined ? !!payload.buyer_paid_shipping : true;
    const feeCalc = status === "sold"
      ? calcPlatformFee(payload.platform, soldPrice, shipCost, buyerPaid)
      : { rate: 0, dollars: 0 };
    const saleDate = status === "sold" || status === "returned" ? (payload.sale_date || todayStr()) : "";
    const saleMonth = monthNameFromDate(saleDate);
    const ts = nowIso();
    const photoPath = payload.clear_photo
      ? ""
      : (payload.photo_path || existing?.photo_path || "");

    return {
      id: editId || payload.id || uid("itm"),
      workspace_id: wid(),
      name: String(payload.name || "").trim(),
      photo_path: photoPath,
      category: payload.category || "Vintage & Apparel",
      buy_cost: round2(payload.buy_cost),
      prep_cost: round2(payload.prep_cost || 0),
      weight_oz: round1(payload.weight_oz),
      shipping_tier: payload.shipping_tier || tierInfo.tier,
      shipping_cost: shipCost,
      buyer_paid_shipping: buyerPaid,
      platform: payload.platform || "ebay",
      fee_rate: payload.fee_rate !== undefined && status !== "sold" ? Number(payload.fee_rate || 0) : feeCalc.rate,
      fee_dollars: payload.fee_dollars !== undefined && status !== "sold" ? round2(payload.fee_dollars) : feeCalc.dollars,
      status,
      sold_price: soldPrice,
      refund_amount: status === "returned" ? round2(payload.refund_amount || soldPrice) : 0,
      purchase_date: payload.purchase_date || todayStr(),
      sale_date: saleDate,
      sale_month: saleMonth,
      season_note: SEASONS[saleMonth] || "",
      lot_name: payload.lot_name || "",
      storage_location: payload.storage_location || "",
      receipt_path: payload.receipt_path ?? existing?.receipt_path ?? "",
      sku_id: payload.sku_id ?? existing?.sku_id ?? "",
      list_price: round2(payload.list_price ?? existing?.list_price ?? 0),
      cross_listed: payload.cross_listed ?? existing?.cross_listed ?? "",
      size_spec: payload.size_spec ?? existing?.size_spec ?? "",
      photos_status: payload.photos_status ?? existing?.photos_status ?? "Y",
      ship_date: payload.ship_date ?? existing?.ship_date ?? "",
      tracking_num: payload.tracking_num ?? existing?.tracking_num ?? "",
      arrival_date: payload.arrival_date ?? existing?.arrival_date ?? "",
      notes: payload.notes || "",
      updated_at: ts
    };
  }

  async function chunkedUpsert(table, rows, conflict = "id") {
    if (!rows.length) return;
    const client = getClient();
    const SIZE = 80;
    for (let i = 0; i < rows.length; i += SIZE) {
      must(await client.from(table).upsert(rows.slice(i, i + SIZE), { onConflict: conflict }));
    }
  }

  async function cloudApi(url, options = {}) {
    const client = getClient();
    const wId = wid();
    const method = (options.method || "GET").toUpperCase();
    const body = options.body ? (typeof options.body === "string" ? JSON.parse(options.body) : options.body) : null;
    const parsed = new URL(url, window.location.origin);
    const path = parsed.pathname;
    const ts = nowIso();

    if (method === "GET" && path === "/api/health") {
      return { ok: true, cloud: true };
    }
    if (method === "GET" && path === "/api/state") {
      return loadCloudState();
    }

    // ITEMS
    if (method === "POST" && path === "/api/items") {
      const rec = normalizeItem(body, null, null);
      must(await client.from("items").upsert(rec, { onConflict: "id" }));
      return rec;
    }
    if (method === "PUT" && path.startsWith("/api/items/")) {
      const id = decodeURIComponent(path.split("/").pop());
      const { data: existing } = await client.from("items").select("*").eq("id", id).eq("workspace_id", wId).maybeSingle();
      const rec = normalizeItem(body, id, existing);
      must(await client.from("items").upsert(rec, { onConflict: "id" }));
      return rec;
    }
    if (method === "POST" && path === "/api/items/bulk-lot") {
      const itemsList = Array.isArray(body?.items) ? body.items : [];
      const receiptPath = body?.receipt_path || "";
      const lotName = body?.lot_name || "";
      const rows = itemsList.map((it) => normalizeItem({ ...it, receipt_path: receiptPath || it.receipt_path || "", lot_name: lotName || it.lot_name || "" }));
      await chunkedUpsert("items", rows);
      if (receiptPath) {
        const total = round2(itemsList.reduce((a, i) => a + (Number(i.buy_cost) || 0), 0));
        must(await client.from("receipts").insert({
          id: uid("rcp"),
          workspace_id: wId,
          date: itemsList[0]?.purchase_date || todayStr(),
          store: lotName || "Goodwill / Bulk Haul",
          receipt_type: "goodwill",
          amount: total,
          receipt_path: receiptPath,
          notes: `Bulk lot split across ${itemsList.length} items`
        }));
      }
      return { ok: true, count: rows.length };
    }
    if (method === "DELETE" && path.startsWith("/api/items/")) {
      const id = decodeURIComponent(path.split("/").pop());
      must(await client.from("items").delete().eq("id", id).eq("workspace_id", wId));
      return { ok: true };
    }

    // SUPPLIES
    if (method === "POST" && path === "/api/supplies") {
      const rec = {
        id: body.id || uid("sup"),
        workspace_id: wId,
        date: body.date || todayStr(),
        description: String(body.description || "").trim(),
        category: body.category || "Shipping Supplies",
        vendor: body.vendor || "",
        amount: round2(body.amount),
        receipt_path: body.receipt_path || "",
        order_number: body.order_number || "",
        is_one_time: !!body.is_one_time,
        notes: body.notes || ""
      };
      must(await client.from("supplies").upsert(rec, { onConflict: "id" }));
      return rec;
    }
    if (method === "DELETE" && path.startsWith("/api/supplies/")) {
      const id = decodeURIComponent(path.split("/").pop());
      must(await client.from("supplies").delete().eq("id", id).eq("workspace_id", wId));
      return { ok: true };
    }

    // UTILITIES
    if (method === "POST" && path === "/api/utilities") {
      const pct = Math.min(100, Math.max(0, Number(body.business_pct) || 0));
      const total = round2(body.total_bill);
      const rec = {
        id: body.id || uid("utl"),
        workspace_id: wId,
        month: body.month || todayStr().slice(0, 7),
        bill_type: body.bill_type || "electric",
        provider: body.provider || "",
        total_bill: total,
        business_pct: round2(pct),
        deductible_amount: round2(total * (pct / 100)),
        receipt_path: body.receipt_path || "",
        notes: body.notes || ""
      };
      must(await client.from("utilities").upsert(rec, { onConflict: "id" }));
      return rec;
    }
    if (method === "DELETE" && path.startsWith("/api/utilities/")) {
      const id = decodeURIComponent(path.split("/").pop());
      must(await client.from("utilities").delete().eq("id", id).eq("workspace_id", wId));
      return { ok: true };
    }

    // MILEAGE
    if (method === "POST" && path === "/api/mileage") {
      const settings = await readSettingsMap();
      const rate = mileageRateForDate(body.date, settings);
      const miles = round1(body.miles);
      const rec = {
        id: body.id || uid("mil"),
        workspace_id: wId,
        date: body.date || todayStr(),
        destination: String(body.destination || "").trim(),
        purpose: body.purpose || "Thrift Sourcing",
        round_trip: !!body.round_trip,
        miles,
        rate_per_mile: rate,
        deduction_amount: round2(miles * rate),
        notes: body.notes || ""
      };
      must(await client.from("mileage").upsert(rec, { onConflict: "id" }));
      return rec;
    }
    if (method === "DELETE" && path.startsWith("/api/mileage/")) {
      const id = decodeURIComponent(path.split("/").pop());
      must(await client.from("mileage").delete().eq("id", id).eq("workspace_id", wId));
      return { ok: true };
    }

    // RECEIPTS
    if (method === "POST" && path === "/api/receipts") {
      const rec = {
        id: body.id || uid("rcp"),
        workspace_id: wId,
        date: body.date || todayStr(),
        store: String(body.store || "").trim(),
        receipt_type: body.receipt_type || "goodwill",
        amount: round2(body.amount || 0),
        receipt_path: body.receipt_path || "",
        notes: body.notes || ""
      };
      must(await client.from("receipts").upsert(rec, { onConflict: "id" }));
      return rec;
    }
    if (method === "DELETE" && path.startsWith("/api/receipts/")) {
      const id = decodeURIComponent(path.split("/").pop());
      must(await client.from("receipts").delete().eq("id", id).eq("workspace_id", wId));
      return { ok: true };
    }

    // SETTINGS, LOGO, BANNER
    if (method === "PUT" && path === "/api/settings") {
      const upserts = Object.entries(body || {}).map(([key, value]) => ({
        workspace_id: wId, key, value, updated_at: ts
      }));
      if (upserts.length) {
        must(await client.from("reseller_settings").upsert(upserts, { onConflict: "workspace_id,key" }));
      }
      return readSettingsMap();
    }
    if (method === "POST" && path === "/api/logo") {
      must(await client.from("reseller_settings").upsert({
        workspace_id: wId, key: "custom_logo", value: body?.image || "", updated_at: ts
      }, { onConflict: "workspace_id,key" }));
      return { ok: true };
    }
    if (method === "POST" && path === "/api/banner") {
      const cur = await readSettingsMap();
      const nextVibe = { ...(cur.vibe || {}), custom_banner: body?.image || "", banner_style: body?.image ? "custom" : "botanical" };
      must(await client.from("reseller_settings").upsert({
        workspace_id: wId, key: "vibe", value: nextVibe, updated_at: ts
      }, { onConflict: "workspace_id,key" }));
      return { ok: true };
    }

    if (method === "POST" && path === "/api/alerts/send") {
      throw new Error("Use the Mail App button in Cloud Mode (direct SMTP is local-Mac only).");
    }

    // FULL BACKUP JSON IMPORT (Brings all 305 items + 17 supplies straight from Mac!)
    if (method === "POST" && path === "/api/import") {
      if (body.settings && typeof body.settings === "object") {
        const upserts = Object.entries(body.settings).map(([key, value]) => ({
          workspace_id: wId, key, value, updated_at: ts
        }));
        if (upserts.length) must(await client.from("reseller_settings").upsert(upserts, { onConflict: "workspace_id,key" }));
      }
      if (Array.isArray(body.items) && body.items.length) {
        const rows = body.items.map((r) => ({
          id: r.id || uid("itm"),
          workspace_id: wId,
          name: String(r.name || "Untitled Item"),
          photo_path: r.photo_path || "",
          category: r.category || "Vintage & Apparel",
          buy_cost: round2(r.buy_cost),
          prep_cost: round2(r.prep_cost),
          weight_oz: round1(r.weight_oz),
          shipping_tier: r.shipping_tier || "",
          shipping_cost: round2(r.shipping_cost),
          buyer_paid_shipping: r.buyer_paid_shipping !== undefined ? !!r.buyer_paid_shipping : true,
          platform: r.platform || "ebay",
          fee_rate: Number(r.fee_rate || 0),
          fee_dollars: round2(r.fee_dollars),
          status: r.status || "in_stock",
          sold_price: round2(r.sold_price),
          refund_amount: round2(r.refund_amount),
          purchase_date: r.purchase_date || "",
          sale_date: r.sale_date || "",
          sale_month: r.sale_month || "",
          season_note: r.season_note || "",
          lot_name: r.lot_name || "",
          storage_location: r.storage_location || "",
          receipt_path: r.receipt_path || "",
          sku_id: r.sku_id || "",
          list_price: round2(r.list_price),
          cross_listed: r.cross_listed || "",
          size_spec: r.size_spec || "",
          photos_status: r.photos_status || "Y",
          ship_date: r.ship_date || "",
          tracking_num: r.tracking_num || "",
          arrival_date: r.arrival_date || "",
          notes: r.notes || "",
          updated_at: r.updated_at || ts
        }));
        await chunkedUpsert("items", rows);
      }
      if (Array.isArray(body.supplies) && body.supplies.length) {
        await chunkedUpsert("supplies", body.supplies.map((r) => ({
          id: r.id || uid("sup"), workspace_id: wId, date: r.date || todayStr(),
          description: r.description || "", category: r.category || "Shipping Supplies",
          vendor: r.vendor || "", amount: round2(r.amount), receipt_path: r.receipt_path || "",
          order_number: r.order_number || "", is_one_time: !!r.is_one_time, notes: r.notes || ""
        })));
      }
      if (Array.isArray(body.utilities) && body.utilities.length) {
        await chunkedUpsert("utilities", body.utilities.map((r) => ({
          id: r.id || uid("utl"), workspace_id: wId, month: r.month || todayStr().slice(0, 7),
          bill_type: r.bill_type || "electric", provider: r.provider || "",
          total_bill: round2(r.total_bill), business_pct: round2(r.business_pct),
          deductible_amount: round2(r.deductible_amount), receipt_path: r.receipt_path || "", notes: r.notes || ""
        })));
      }
      if (Array.isArray(body.mileage) && body.mileage.length) {
        await chunkedUpsert("mileage", body.mileage.map((r) => ({
          id: r.id || uid("mil"), workspace_id: wId, date: r.date || todayStr(),
          destination: r.destination || "", purpose: r.purpose || "Thrift Sourcing",
          round_trip: !!r.round_trip, miles: round1(r.miles),
          rate_per_mile: Number(r.rate_per_mile || 0.76),
          deduction_amount: round2(r.deduction_amount), notes: r.notes || ""
        })));
      }
      if (Array.isArray(body.receipts) && body.receipts.length) {
        await chunkedUpsert("receipts", body.receipts.map((r) => ({
          id: r.id || uid("rcp"), workspace_id: wId, date: r.date || todayStr(),
          store: r.store || "", receipt_type: r.receipt_type || "goodwill",
          amount: round2(r.amount), receipt_path: r.receipt_path || "", notes: r.notes || ""
        })));
      }
      return { ok: true };
    }

    throw new Error(`Unsupported reseller cloud route: ${method} ${path}`);
  }

  // ---- Auth & Shared Workspace Invites ----
  async function initSession() {
    const client = getClient();
    const { data } = await client.auth.getSession();
    SESSION = data?.session || null;
    if (!SESSION) return null;
    const { data: mem, error } = await client.rpc("bootstrap_reseller_workspace", {
      p_display_name: SESSION.user?.user_metadata?.display_name || ""
    });
    if (error) throw error;
    MEMBERSHIP = mem;
    return MEMBERSHIP;
  }

  async function signIn(email, password) {
    const client = getClient();
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw error;
    SESSION = data.session;
    return initSession();
  }

  async function signUp(email, password, displayName) {
    const client = getClient();
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { display_name: (displayName || "").trim() } }
    });
    if (error) throw error;
    if (!data.session) return { needsEmailConfirm: true };
    SESSION = data.session;
    return initSession();
  }

  async function signOut() {
    const client = getClient();
    if (RT_CHANNEL) {
      await client.removeChannel(RT_CHANNEL);
      RT_CHANNEL = null;
    }
    await client.auth.signOut();
    SESSION = null;
    MEMBERSHIP = null;
  }

  async function listSharing() {
    const client = getClient();
    const wId = wid();
    const [{ data: members }, { data: invites }] = await Promise.all([
      client.from("reseller_members").select("*").eq("workspace_id", wId).order("role", { ascending: false }),
      MEMBERSHIP.role === "owner"
        ? client.from("reseller_invites").select("*").eq("workspace_id", wId).is("accepted_at", null).order("created_at", { ascending: false })
        : Promise.resolve({ data: [] })
    ]);
    return { members: members || [], invites: invites || [] };
  }

  async function inviteMember(email) {
    const client = getClient();
    const clean = String(email || "").trim().toLowerCase();
    if (!clean || !clean.includes("@")) throw new Error("Enter a valid email address.");
    must(await client.from("reseller_invites").insert({
      workspace_id: wid(),
      invited_email: clean,
      invited_by: SESSION.user.id
    }));
  }

  async function removeMember(id) {
    const client = getClient();
    must(await client.from("reseller_members").delete().eq("id", id).eq("workspace_id", wid()));
  }

  async function revokeInvite(id) {
    const client = getClient();
    must(await client.from("reseller_invites").delete().eq("id", id).eq("workspace_id", wid()));
  }

  function startRealtime(onChange) {
    if (!MEMBERSHIP?.workspace_id) return;
    const client = getClient();
    if (RT_CHANNEL) client.removeChannel(RT_CHANNEL);
    const trigger = () => {
      clearTimeout(RT_TIMER);
      RT_TIMER = setTimeout(() => onChange(), 500);
    };
    const f = `workspace_id=eq.${MEMBERSHIP.workspace_id}`;
    RT_CHANNEL = client
      .channel(`reseller_${MEMBERSHIP.workspace_id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "items", filter: f }, trigger)
      .on("postgres_changes", { event: "*", schema: "public", table: "supplies", filter: f }, trigger)
      .on("postgres_changes", { event: "*", schema: "public", table: "utilities", filter: f }, trigger)
      .on("postgres_changes", { event: "*", schema: "public", table: "mileage", filter: f }, trigger)
      .on("postgres_changes", { event: "*", schema: "public", table: "receipts", filter: f }, trigger)
      .on("postgres_changes", { event: "*", schema: "public", table: "reseller_settings", filter: f }, trigger)
      .subscribe();

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && SESSION && MEMBERSHIP) trigger();
    });
  }

  // Show an unmistakable top ribbon ONLY on staging preview URLs (never on LIVE main)
  if ((window.location.hostname || "").startsWith("staging-")) {
    document.addEventListener("DOMContentLoaded", () => {
      const bar = document.createElement("div");
      bar.textContent = "TEST / STAGING MODE — Safe preview (not live on wife's phone yet)";
      bar.style.cssText = "background:#b45309;color:#fff;text-align:center;font-size:12px;font-weight:800;padding:5px 10px;letter-spacing:0.02em;position:relative;z-index:200;";
      document.body.prepend(bar);
      document.title = "[TEST] " + document.title;
    });
  }

  window.BF_RESELLER_CLOUD = {
    isCloudMode,
    getMembership: () => MEMBERSHIP,
    initSession,
    signIn,
    signUp,
    signOut,
    cloudApi,
    listSharing,
    inviteMember,
    removeMember,
    revokeInvite,
    startRealtime
  };
})();
