/* THE BELL. central storage (Supabase) · v87
   Holds the one config constant for the Supabase project. Only the public
   anon key goes here. Never put a service role key or a password in this file. */
(() => {
  const SUPABASE_CONFIG = {
    url: "https://eieywqxgesfvaqfkqxsc.supabase.co",
    anonKey: "sb_publishable_g2ZvTChZCbJfoVPMkE04UA_FAGVPtfe",
  };

  const SESSION_KEY = "the-bell-sma-session-v1";
  const SITE_CACHE_KEY = "the-bell-site-state-v1";
  const EDITORS = ["jpw@your.news", "harris@thebell.school"];
  const TIMEOUT_MS = 8000;

  const TABLES = {
    story: "story_submissions",
    comment: "comments",
    tip: "tips",
    signup: "signups",
    interview: "interview_requests",
    concern: "concerns",
    lost: "lost_theft_reports",
    advert: "advert_bookings",
    donation: "donations",
  };

  function configured() {
    const url = String(SUPABASE_CONFIG.url || "");
    const key = String(SUPABASE_CONFIG.anonKey || "");
    return /^https?:\/\/[^\s]+$/.test(url) && !url.includes("PLACEHOLDER") && key.length > 20 && !key.includes("PLACEHOLDER");
  }

  function base() {
    return String(SUPABASE_CONFIG.url).replace(/\/+$/, "");
  }

  async function request(path, options = {}) {
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), options.timeout || TIMEOUT_MS) : null;
    try {
      const headers = Object.assign(
        {
          apikey: SUPABASE_CONFIG.anonKey,
          "Content-Type": "application/json",
        },
        options.token ? { Authorization: "Bearer " + options.token } : { Authorization: "Bearer " + SUPABASE_CONFIG.anonKey },
        options.headers || {}
      );
      const response = await fetch(base() + path, {
        method: options.method || "GET",
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: controller ? controller.signal : undefined,
      });
      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (err) {
        data = null;
      }
      return { ok: response.ok, status: response.status, data };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  /* ---------- public site: kill switch and published content ---------- */

  function readSiteCache() {
    try {
      const raw = localStorage.getItem(SITE_CACHE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function writeSiteCache(value) {
    try {
      localStorage.setItem(SITE_CACHE_KEY, JSON.stringify(value));
    } catch (err) {}
  }

  async function fetchSiteState() {
    if (!configured()) return null;
    try {
      const [settings, published] = await Promise.all([
        request("/rest/v1/site_settings?id=eq.1&select=kill_switch,offline_message,updated_at"),
        request("/rest/v1/published_content?select=client_id,kind,article_id,data,published_at&order=published_at.desc"),
      ]);
      if (!settings.ok || !Array.isArray(settings.data)) throw new Error("settings unavailable");
      const row = settings.data[0] || {};
      const state = {
        killSwitch: row.kill_switch === true,
        offlineMessage: String(row.offline_message || "").trim(),
        published: published.ok && Array.isArray(published.data) ? published.data : [],
        fetchedAt: new Date().toISOString(),
      };
      writeSiteCache(state);
      return state;
    } catch (err) {
      // Supabase unreachable: keep the last known setting on this device.
      return readSiteCache();
    }
  }

  /* ---------- visitor submissions ---------- */

  function newClientId(prefix) {
    return prefix + "-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  }

  async function submit(kind, item, clientId) {
    if (!configured()) return { sent: false, reason: "not-configured" };
    const table = TABLES[kind];
    if (!table || !item) return { sent: false, reason: "unknown-kind" };
    const id = String(clientId || item.id || newClientId(kind));
    const row = { client_id: id, data: Object.assign({}, item, { id: item.id || id }) };
    if (kind === "comment") row.article_id = String(item.articleId || "");
    if (kind === "lost") row.kind = ["lost", "found", "theft"].includes(item.kind) ? item.kind : "lost";
    if (kind === "concern") row.police_report = Boolean(item.policeReport);
    if (kind === "donation") {
      const amount = Number(item.amount);
      row.amount = Number.isFinite(amount) ? amount : null;
    }
    try {
      const result = await request("/rest/v1/" + table, {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: row,
      });
      if (result.ok || result.status === 409) return { sent: true, clientId: id };
      return { sent: false, reason: "status-" + result.status };
    } catch (err) {
      return { sent: false, reason: "unreachable" };
    }
  }

  /* ---------- SMA editor session ---------- */

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      const session = raw ? JSON.parse(raw) : null;
      if (!session || !session.access_token || !session.email) return null;
      if (!EDITORS.includes(String(session.email).toLowerCase())) return null;
      return session;
    } catch (err) {
      return null;
    }
  }

  function writeSession(session) {
    try {
      if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      else localStorage.removeItem(SESSION_KEY);
    } catch (err) {}
  }

  function sessionFromAuth(data) {
    const email = String((data && data.user && data.user.email) || "").toLowerCase();
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (Number(data.expires_in) || 3600) * 1000,
      email,
    };
  }

  async function signIn(email, password) {
    if (!configured()) return { ok: false, message: "SMA storage is not connected yet. The Supabase project URL and key still need to be added." };
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!cleanEmail || !password) return { ok: false, message: "Enter your email and password." };
    try {
      const result = await request("/auth/v1/token?grant_type=password", {
        method: "POST",
        body: { email: cleanEmail, password: String(password) },
      });
      if (!result.ok || !result.data || !result.data.access_token) {
        return { ok: false, message: "The email or password was not recognised." };
      }
      const session = sessionFromAuth(result.data);
      if (!EDITORS.includes(session.email)) {
        try {
          await request("/auth/v1/logout", { method: "POST", token: session.access_token });
        } catch (err) {}
        writeSession(null);
        return { ok: false, message: "This account cannot open SMA." };
      }
      writeSession(session);
      return { ok: true, session };
    } catch (err) {
      return { ok: false, message: "SMA storage could not be reached. Check the connection and try again." };
    }
  }

  async function refreshSession(session) {
    if (!session || !session.refresh_token) return null;
    try {
      const result = await request("/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        body: { refresh_token: session.refresh_token },
      });
      if (!result.ok || !result.data || !result.data.access_token) return null;
      const next = sessionFromAuth(result.data);
      if (!EDITORS.includes(next.email)) return null;
      writeSession(next);
      return next;
    } catch (err) {
      return session; // offline: keep the session and let the queue load fail softly
    }
  }

  async function currentSession() {
    let session = readSession();
    if (!session) return null;
    if (session.expires_at && session.expires_at - Date.now() < 60000) {
      session = await refreshSession(session);
      if (!session) writeSession(null);
    }
    return session;
  }

  async function signOut() {
    const session = readSession();
    writeSession(null);
    if (session && configured()) {
      try {
        await request("/auth/v1/logout", { method: "POST", token: session.access_token });
      } catch (err) {}
    }
  }

  async function editorRequest(path, options = {}) {
    const session = await currentSession();
    if (!session) return { ok: false, status: 401, data: null };
    let result = await request(path, Object.assign({}, options, { token: session.access_token }));
    if (result.status === 401) {
      const next = await refreshSession(session);
      if (!next || next === session) {
        writeSession(null);
        return result;
      }
      result = await request(path, Object.assign({}, options, { token: next.access_token }));
    }
    return result;
  }

  /* ---------- SMA queues ---------- */

  async function loadQueues() {
    if (!configured()) return null;
    const names = Object.values(TABLES);
    try {
      const results = await Promise.all(
        names.map((table) => editorRequest("/rest/v1/" + table + "?select=*&order=submitted_at.desc&limit=500"))
      );
      if (results.some((result) => result.status === 401)) return { signedOut: true };
      const queues = {};
      Object.keys(TABLES).forEach((kind, index) => {
        const result = results[index];
        queues[kind] = result.ok && Array.isArray(result.data) ? result.data : [];
      });
      const failed = results.some((result) => !result.ok);
      return { queues, failed };
    } catch (err) {
      return { failed: true, queues: null };
    }
  }

  async function setStatus(kind, clientId, status) {
    const table = TABLES[kind];
    if (!configured() || !table || !clientId) return false;
    try {
      const result = await editorRequest("/rest/v1/" + table + "?client_id=eq." + encodeURIComponent(clientId), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: { status },
      });
      return result.ok;
    } catch (err) {
      return false;
    }
  }

  async function updateData(kind, clientId, data, status) {
    const table = TABLES[kind];
    if (!configured() || !table || !clientId) return false;
    const body = { data };
    if (status) body.status = status;
    try {
      const result = await editorRequest("/rest/v1/" + table + "?client_id=eq." + encodeURIComponent(clientId), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body,
      });
      return result.ok;
    } catch (err) {
      return false;
    }
  }

  async function publish(clientId, kind, data, articleId) {
    if (!configured() || !clientId) return false;
    try {
      const result = await editorRequest("/rest/v1/published_content?on_conflict=client_id", {
        method: "POST",
        headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
        body: { client_id: String(clientId), kind, article_id: articleId || null, data, published_at: new Date().toISOString() },
      });
      return result.ok;
    } catch (err) {
      return false;
    }
  }

  async function unpublish(clientId) {
    if (!configured() || !clientId) return false;
    try {
      const result = await editorRequest("/rest/v1/published_content?client_id=eq." + encodeURIComponent(clientId), {
        method: "DELETE",
        headers: { Prefer: "return=minimal" },
      });
      return result.ok;
    } catch (err) {
      return false;
    }
  }

  async function editorSiteSettings() {
    if (!configured()) return null;
    try {
      const result = await editorRequest("/rest/v1/site_settings?id=eq.1&select=kill_switch,offline_message,updated_at,updated_by");
      return result.ok && Array.isArray(result.data) ? result.data[0] || null : null;
    } catch (err) {
      return null;
    }
  }

  async function setKillSwitch(on, message) {
    if (!configured()) return false;
    const body = { kill_switch: Boolean(on) };
    if (typeof message === "string") body.offline_message = message.trim() || "THE BELL. is temporarily offline. We'll be back soon.";
    try {
      const result = await editorRequest("/rest/v1/site_settings?id=eq.1", {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body,
      });
      return result.ok;
    } catch (err) {
      return false;
    }
  }

  async function sendPasswordReset(email) {
    const cleanEmail = String(email || "").trim().toLowerCase();
    if (!EDITORS.includes(cleanEmail)) return { ok: false, message: "Only the two SMA editor emails can reset a password." };
    const redirect = location.origin + location.pathname.replace(/[^/]*$/, "") + "sma-reset.html";
    try {
      const result = await request("/auth/v1/recover?redirect_to=" + encodeURIComponent(redirect), {
        method: "POST",
        body: { email: cleanEmail },
      });
      if (result.status === 429) return { ok: false, message: "Too many reset emails just now. Please wait a few minutes and try again." };
      if (!result.ok) return { ok: false, message: "The reset link could not be sent. Please try again." };
      return { ok: true, message: "If that email is an SMA editor, a reset link is on its way. Open the link in that email to type the new password." };
    } catch (err) {
      return { ok: false, message: "SMA storage could not be reached. Check the connection and try again." };
    }
  }

  async function setPasswordWithToken(accessToken, password) {
    try {
      const who = await request("/auth/v1/user", { method: "GET", token: accessToken });
      const email = String((who.data && who.data.email) || "").toLowerCase();
      if (!who.ok || !EDITORS.includes(email)) return { ok: false, message: "This reset link is not valid for SMA. Please send a new reset link." };
      const result = await request("/auth/v1/user", { method: "PUT", token: accessToken, body: { password: String(password) } });
      if (!result.ok) {
        const msg = result.data && (result.data.msg || result.data.message || result.data.error_description);
        if (result.status === 422 && msg) return { ok: false, message: String(msg) };
        return { ok: false, message: "The password could not be saved. The link may have expired, so please send a new reset link." };
      }
      try { await request("/auth/v1/logout", { method: "POST", token: accessToken }); } catch (err) {}
      return { ok: true, email, message: "Password saved for " + email + ". You can now sign in to SMA." };
    } catch (err) {
      return { ok: false, message: "SMA storage could not be reached. Check the connection and try again." };
    }
  }

  window.BELL_CLOUD = {
    configured,
    fetchSiteState,
    readSiteCache,
    submit,
    newClientId,
    signIn,
    signOut,
    currentSession,
    readSession,
    loadQueues,
    setStatus,
    updateData,
    publish,
    unpublish,
    editorSiteSettings,
    setKillSwitch,
    editors: EDITORS.slice(),
    sendPasswordReset,
    setPasswordWithToken,
  };
})();
