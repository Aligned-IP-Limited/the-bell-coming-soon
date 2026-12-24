(() => {
  const app = document.getElementById("app");
  const state = {
    data: null,
    path: "/",
    voted: {},
    notice: "",
    editorTab: "comments",
    drawer: false,
    phoneTab: "home",
    tipNotice: "",
    signupNotice: "",
    reelPaused: false,
    articleVideoPlaying: false,
    publishNotice: "",
    signupDraft: null,
    interviewDraft: null,
    interviewNotice: "",
    followNotice: "",
    advertiseDraft: null,
    advertiseStep: "form",
    advertiseNotice: "",
    payMethod: "",
    donateDraft: null,
    donateStep: "form",
    donateNotice: "",
    donatePayMethod: "",
    smaTab: "stories",
    smaEditId: "",
    siEditKey: "",
    smaNotice: "",
    concernNotice: "",
    concernDraft: null,
    policeReportOpen: false,
    policeReportNotice: "",
    policeReportDraft: null,
    seemisNotice: "",
    seemisDraft: null,
    seemisPreview: null,
    correctionNotice: "",
    correctionDraft: null,
    correctionPreview: null,
    lostNotice: "",
    lostDraft: null,
    coverIndex: null,
    coverEndNotice: "",
    footerOpen: {},
    smaSignInNotice: "",
    smaSignInBusy: false,
    killMessageDraft: null,
  };

  const ICONS = {
    clubs: `<svg viewBox="0 0 220 160" aria-hidden="true"><rect x="18" y="28" width="120" height="104" rx="6" fill="#f4f4f0"/><rect x="34" y="46" width="88" height="8" fill="#111"/><rect x="34" y="64" width="70" height="6" fill="#b9b9c0"/><rect x="34" y="78" width="80" height="6" fill="#b9b9c0"/><rect x="34" y="92" width="60" height="6" fill="#b9b9c0"/><circle cx="156" cy="96" r="38" fill="none" stroke="#E6FF00" stroke-width="10"/><rect x="184" y="124" width="28" height="10" rx="4" transform="rotate(40 184 124)" fill="#E6FF00"/><rect x="148" y="88" width="16" height="16" fill="#E6FF00"/></svg>`,
    fundraise: `<svg viewBox="0 0 220 160" aria-hidden="true"><rect x="36" y="48" width="70" height="78" rx="8" fill="#E6FF00"/><rect x="86" y="36" width="70" height="90" rx="8" fill="#f4f4f0"/><circle cx="121" cy="78" r="18" fill="none" stroke="#111" stroke-width="6"/><text x="114" y="86" font-size="22" font-family="Archivo Black, sans-serif" fill="#111">£</text><rect x="48" y="68" width="46" height="8" fill="#111"/><rect x="48" y="86" width="34" height="8" fill="#111"/></svg>`,
    questions: `<svg viewBox="0 0 220 160" aria-hidden="true"><rect x="28" y="30" width="110" height="100" rx="8" fill="#f4f4f0"/><circle cx="83" cy="72" r="22" fill="none" stroke="#111" stroke-width="7"/><rect x="78" y="98" width="10" height="10" fill="#111"/><path d="M150 46h42v68h-42z" fill="#E6FF00"/><path d="M160 70h22M160 84h22M160 98h14" stroke="#111" stroke-width="5"/></svg>`,
    updates: `<svg viewBox="0 0 220 160" aria-hidden="true"><rect x="40" y="34" width="140" height="92" rx="8" fill="#15151a" stroke="#E6FF00" stroke-width="4"/><rect x="58" y="54" width="70" height="8" fill="#E6FF00"/><rect x="58" y="72" width="104" height="6" fill="#fff"/><rect x="58" y="88" width="88" height="6" fill="#8d8d96"/><rect x="58" y="104" width="60" height="6" fill="#8d8d96"/></svg>`,
    listen: `<svg viewBox="0 0 220 160" aria-hidden="true"><circle cx="110" cy="80" r="46" fill="none" stroke="#E6FF00" stroke-width="8"/><rect x="78" y="62" width="10" height="36" fill="#fff"/><rect x="96" y="50" width="10" height="60" fill="#E6FF00"/><rect x="114" y="58" width="10" height="44" fill="#fff"/><rect x="132" y="46" width="10" height="68" fill="#E6FF00"/></svg>`,
    watch: `<svg viewBox="0 0 220 160" aria-hidden="true"><rect x="30" y="34" width="160" height="92" rx="8" fill="#15151a" stroke="#fff" stroke-width="3"/><polygon points="96,58 96,102 138,80" fill="#E6FF00"/></svg>`,
  };

  function wordmark(size = "md") {
    return `<span class="wordmark wordmark-${size}" aria-label="THE BELL.">THE BEL<span class="final-l">L</span><span class="bell-square" aria-hidden="true"></span></span>`;
  }

  function icon(name) {
    return `<div class="art">${ICONS[name] || ICONS.updates}</div>`;
  }

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  const STORE_KEY = "the-bell-static-v2";
  const TIP_KEY = "the-bell-tips-v1";
  const SIGNUP_KEY = "the-bell-signup-v1";
  const SIGNUPS_KEY = "the-bell-signups-v1";
  const SUBMISSIONS_KEY = "the-bell-submissions-v1";
  const SAVED_KEY = "the-bell-saved-v1";
  const INTERVIEWS_KEY = "the-bell-interviews-v1";
  const FOLLOW_KEY = "the-bell-follow-school-v1";
  const ADVERTS_KEY = "the-bell-adverts-v1";
  const DONATIONS_KEY = "the-bell-donations-v1";
  const CONCERNS_KEY = "the-bell-concerns-v1";
  const POLICE_REPORTS_KEY = "the-bell-police-reports-v1";
  const LOST_THEFT_KEY = "the-bell-lost-theft-v1";
  let seemisHashPending = location.hash === "#seemis";
  let correctionHashPending = location.hash === "#seemis-correction";
  let correctionFiles = [];
  const player = {
    watchId: null,
    watchTimer: null,
    listenId: null,
    listenTimer: null,
    listenStarted: 0,
    listenElapsed: 0,
    listenPlaying: false,
    audio: null,
    toneTimer: null,
  };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  document.addEventListener("submit", async (event) => {
    const form = event.target.closest("[data-si-edit-form]");
    if (!form) return;
    event.preventDefault();
    if (!smaSignedIn()) return;
    const key = form.dataset.siEditForm;
    const [kind, ...rest] = key.split(":");
    const id = rest.join(":");
    const data = new FormData(form);
    const headline = kind === "story" ? safeText(data.get("headline"), 160) : "";
    const text = safeText(data.get("text"), 4000);
    if (!text || (kind === "story" && !headline)) return;
    const done = await siApplyWording(kind, id, headline, text);
    if (done) {
      const si = readSiState();
      si[key] = { state: "edited", headline, text };
      writeSiState(si);
    }
    state.siEditKey = "";
    state.smaNotice = done ? "Edit saved. Nothing is published until an editor approves it." : "That item is no longer waiting.";
    await refreshCloudQueues();
    render();
  });

  // ---- Central storage (Supabase), v87 -------------------------------------
  const cloud = window.BELL_CLOUD || null;
  const cloudOn = Boolean(cloud && cloud.configured());
  let cloudQueues = null; // rows loaded from Supabase for the signed-in editors
  let cloudSettings = null; // site_settings row as seen by the signed-in editors
  let siteState = null; // kill switch and published content for public pages
  let siteStateForSma = null;
  const CLOUD_OFFLINE_DEFAULT = "THE BELL. is temporarily offline. We'll be back soon.";

  const OUTBOX_KEY = "the-bell-outbox-v1";

  function readOutbox() {
    const list = readJsonSafe(OUTBOX_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function queueOutbox(kind, item, clientId) {
    const list = readOutbox().filter((entry) => entry.clientId !== clientId);
    list.push({ kind, item, clientId, queuedAt: new Date().toISOString() });
    try {
      writeJson(OUTBOX_KEY, list.slice(-60));
    } catch (err) {}
  }

  async function flushOutbox() {
    if (!cloudOn) return;
    const list = readOutbox();
    if (!list.length) return;
    const left = [];
    for (const entry of list) {
      const result = await cloud.submit(entry.kind, entry.item, entry.clientId);
      if (!result.sent && result.reason !== "unknown-kind") left.push(entry);
    }
    try {
      writeJson(OUTBOX_KEY, left);
    } catch (err) {}
  }

  function cloudSend(kind, item, clientId) {
    if (!cloudOn) return;
    cloud
      .submit(kind, item, clientId)
      .then((result) => {
        if (!result.sent && result.reason !== "unknown-kind") queueOutbox(kind, item, clientId || item.id);
      })
      .catch(() => queueOutbox(kind, item, clientId || item.id));
  }

  function applyPublished(store, published) {
    if (!Array.isArray(published)) return;
    published.forEach((row) => {
      const data = row && row.data;
      if (!data || typeof data !== "object") return;
      if (row.kind === "story" || row.kind === "article") {
        if (!data.id) return;
        const index = store.articles.findIndex((article) => article.id === data.id);
        if (index === -1) store.articles.unshift(data);
        else if (!store.articles[index].coverStory) store.articles[index] = data;
      } else if (row.kind === "comment") {
        const id = data.id || row.client_id;
        const comment = Object.assign({}, data, { id, status: "approved" });
        const index = store.comments.findIndex((entry) => entry.id === id);
        if (index === -1) store.comments.push(comment);
        else store.comments[index] = Object.assign({}, store.comments[index], comment);
      }
    });
  }

  function rowItem(row) {
    const item = Object.assign({}, row.data || {}, {
      id: (row.data && row.data.id) || row.client_id,
      status: row.status,
      _cloud: true,
      _clientId: row.client_id,
    });
    if (row.data && row.data.status === "removed") item.status = "removed";
    return item;
  }

  // Cloud rows first (newest first), then entries saved only on this device, then the labelled examples.
  function mergeQueue(kind, localList) {
    const local = Array.isArray(localList) ? localList : [];
    if (!cloudQueues) {
      // v111: shared queue not loaded (offline or storage unreachable). Badge local items not known to be shared.
      if (!cloudOn || !isSmaPage() || !cloud.readSession()) return local;
      const synced = readSyncedIds();
      const known = new Set(Array.isArray(synced[kind]) ? synced[kind] : []);
      return local.map((item) =>
        isExampleItem(item) || item.status === "removed" || known.has(String(item.id || ""))
          ? item
          : Object.assign({}, item, { _deviceOnly: true })
      );
    }
    const examples = local.filter((item) => item.example);
    const rows = (cloudQueues[kind] || []).map(rowItem);
    const ids = new Set(rows.map((item) => item._clientId));
    const removedHere = new Map(local.filter((item) => item.status === "removed").map((item) => [item.id, item]));
    rows.forEach((item) => {
      if (removedHere.has(item._clientId) || removedHere.has(item.id)) item.status = "removed";
    });
    const rowIds = new Set(rows.map((item) => item.id));
    const localOnly = local
      .filter((item) => !item.example && !ids.has(item.id) && !rowIds.has(item.id))
      .map((item) => Object.assign({}, item, { _deviceOnly: true }));
    return rows.concat(localOnly, examples);
  }

  function cloudRow(kind, id) {
    if (!cloudQueues) return null;
    return (cloudQueues[kind] || []).find((row) => row.client_id === id) || null;
  }

  // v111: shared-queue sync. Local-only, non-example items saved on this device are uploaded to
  // central storage when SMA opens while signed in, so every phone sees the same shared queue.
  const SYNCED_KEY = "the-bell-synced-ids-v1";
  let deviceSyncRunning = false;

  function readSyncedIds() {
    const saved = readJsonSafe(SYNCED_KEY, {});
    return saved && typeof saved === "object" ? saved : {};
  }

  function markSynced(kind, id) {
    const saved = readSyncedIds();
    const list = Array.isArray(saved[kind]) ? saved[kind] : [];
    if (!list.includes(id)) list.push(id);
    saved[kind] = list.slice(-500);
    try { writeJson(SYNCED_KEY, saved); } catch (err) {}
  }

  function localQueueLists() {
    const store = readStore();
    return {
      story: { list: readSubmissions(), key: SUBMISSIONS_KEY },
      comment: { list: Array.isArray(store.comments) ? store.comments : [], store: true },
      tip: { list: readTips(), key: TIP_KEY },
      signup: { list: readSignups(), key: SIGNUPS_KEY },
      interview: { list: readInterviews(), key: INTERVIEWS_KEY },
      concern: { list: readConcerns().concat(readPoliceReports()), keys: [[CONCERNS_KEY, readConcerns()], [POLICE_REPORTS_KEY, readPoliceReports()]] },
      lost: { list: readLostReports(), key: LOST_THEFT_KEY },
      advert: { list: readAdverts(), key: ADVERTS_KEY },
      donation: { list: readDonations(), key: DONATIONS_KEY },
    };
  }

  function saveLocalQueue(kind, entry) {
    try {
      if (entry.store) {
        const store = readStore();
        store.comments = entry.list;
        writeStore(store);
      } else if (entry.keys) {
        entry.keys.forEach(([key, list]) => writeJson(key, list));
      } else if (entry.key) {
        writeJson(entry.key, entry.list);
      }
    } catch (err) {}
  }

  function isExampleItem(item) {
    return !item || item.example === true || String(item.id || "").startsWith("ex-");
  }

  function cloudIdsFor(kind) {
    const ids = new Set();
    ((cloudQueues && cloudQueues[kind]) || []).forEach((row) => {
      if (row.client_id) ids.add(String(row.client_id));
      if (row.data && row.data.id) ids.add(String(row.data.id));
    });
    return ids;
  }

  async function syncLocalOnlyToCloud() {
    if (!cloudOn || !cloudQueues || !cloud.readSession() || deviceSyncRunning) return { uploaded: 0, waiting: 0 };
    deviceSyncRunning = true;
    let uploaded = 0;
    let waiting = 0;
    try {
      try { await flushOutbox(); } catch (err) {}
      const reloaded = await cloud.loadQueues();
      if (reloaded && reloaded.queues && !reloaded.failed) cloudQueues = reloaded.queues;
      else if (!reloaded || reloaded.signedOut || reloaded.failed) return { uploaded, waiting };
      const synced = readSyncedIds();
      const queues = localQueueLists();
      for (const kind of Object.keys(queues)) {
        const entry = queues[kind];
        const ids = cloudIdsFor(kind);
        const alreadySynced = new Set(Array.isArray(synced[kind]) ? synced[kind] : []);
        let changed = false;
        for (const item of entry.list) {
          if (isExampleItem(item)) continue;
          if (!item.id) {
            // Older local entries without an id get a stable id so they are only uploaded once.
            const basis = [kind, item.savedAt || item.createdAt || "", item.email || "", item.name || ""].join("|");
            let hash = 0;
            for (let i = 0; i < basis.length; i++) hash = (hash * 31 + basis.charCodeAt(i)) >>> 0;
            item.id = kind + "-local-" + hash.toString(36);
            changed = true;
          }
          const id = String(item.id);
          if (ids.has(id)) continue;
          // Uploaded earlier from this device but no longer in the shared queue (deleted there): do not bring it back.
          if (alreadySynced.has(id)) continue;
          // Removed on this device and never shared: keep it off the shared queue.
          if (item.status === "removed") continue;
          let result;
          try {
            result = await cloud.submit(kind, cleanForCloud(item), id);
          } catch (err) {
            result = { sent: false };
          }
          if (result && result.sent) {
            uploaded++;
            markSynced(kind, id);
            const status = item.status;
            if (status && !["pending", "new"].includes(status)) {
              try { await cloud.setStatus(kind, id, status); } catch (err) {}
            }
          } else {
            waiting++;
          }
        }
        if (changed) saveLocalQueue(kind, entry);
      }
      if (uploaded) {
        const after = await cloud.loadQueues();
        if (after && after.queues && !after.failed) cloudQueues = after.queues;
      }
      // Remember every shared id this device has seen.
      Object.keys(queues).forEach((kind) => cloudIdsFor(kind).forEach((id) => markSynced(kind, id)));
    } finally {
      deviceSyncRunning = false;
    }
    return { uploaded, waiting };
  }

  function deviceOnlyBadge(item) {
    return item && item._deviceOnly && !item.example
      ? `<p class="sma-device-only">Saved on this device only — waiting to sync</p>`
      : "";
  }

  async function refreshCloudQueues() {
    if (!cloudOn) return;
    const session = await cloud.currentSession();
    if (!session) {
      cloudQueues = null;
      cloudSettings = null;
      return;
    }
    const loaded = await cloud.loadQueues();
    if (!loaded || loaded.signedOut) {
      cloudQueues = null;
      return;
    }
    if (loaded.queues) cloudQueues = loaded.queues;
    cloudSettings = await cloud.editorSiteSettings();
    siteStateForSma = await cloud.fetchSiteState();
    if (loaded.failed) state.smaNotice = "Some queues could not be loaded from storage. Showing what is saved on this device.";
  }

  async function cloudSyncStatus(kind, id, status, localItem) {
    if (!cloudOn || !cloud.readSession() || (localItem && localItem.example)) return;
    await cloud.setStatus(kind, id, status);
    const row = cloudRow(kind, id);
    if (row) row.status = status;
  }

  function smaSignedIn() {
    return Boolean(cloud && cloud.readSession());
  }

  function isSmaPage() {
    return (document.body.dataset.page || "") === "sma";
  }

  function readStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const store = JSON.parse(raw);
        const seed = clone(window.BELL_SEED);
        store.settings = Object.assign({}, seed.settings, store.settings || {});
        if (!store.settings.issueWeek) store.settings.issueWeek = "week of " + store.settings.issueDate;
        store.settings.privacyBanner = seed.settings.privacyBanner;
        store.settings.social = seed.settings.social;
        store.articles = Array.isArray(store.articles) ? store.articles : [];
        seed.articles.forEach((article) => {
          const index = store.articles.findIndex((item) => item.id === article.id);
          if (index === -1) store.articles.push(article);
          else if (article.coverStory || article.example || article.seedRev) store.articles[index] = article;
        });
        store.polls = (Array.isArray(store.polls) ? store.polls : []).filter((item) => item.id !== "club-poll" && item.id !== "fund-poll" && !item.example);
        seed.polls.forEach((poll) => {
          const index = store.polls.findIndex((item) => item.id === poll.id);
          if (index === -1) store.polls.push(poll);
          else {
            const current = store.polls[index];
            poll.options.forEach((option) => {
              const existing = (current.options || []).find((item) => item.id === option.id);
              if (existing) option.votes = existing.votes;
            });
            store.polls[index] = poll;
          }
        });
        ["updates", "comments", "rightOfReply", "consents"].forEach((key) => {
          store[key] = Array.isArray(store[key]) ? store[key] : [];
          (seed[key] || []).forEach((item) => {
            const index = store[key].findIndex((entry) => entry.id === item.id);
            if (index === -1) store[key].push(item);
            else if (item.example) store[key][index] = item;
          });
        });
        writeStore(store);
        return store;
      }
    } catch (err) {}
    const fresh = clone(window.BELL_SEED);
    writeStore(fresh);
    return fresh;
  }

  function writeStore(store) {
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }

  function publicState(store) {
    return {
      settings: store.settings,
      articles: store.articles,
      updates: store.updates,
      polls: store.polls,
      comments: store.comments.filter((c) => c.status === "approved"),
      pendingCommentCount: store.comments.filter((c) => c.status === "pending").length,
      rightOfReply: store.rightOfReply,
    };
  }

  function looksDisturbing(text) {
    const hay = String(text || "").toLowerCase();
    return ["kill yourself", "kys", "go die", "i will hurt", "rape", "nazi"].some((word) => hay.includes(word));
  }

  function safeText(value, max) {
    return String(value || "").trim().slice(0, max);
  }

  function pageHref(path) {
    if (!path || path === "/") return "index.html";
    const hashIndex = path.indexOf("#");
    if (hashIndex !== -1) {
      const base = path.slice(0, hashIndex) || "/";
      return pageHref(base) + path.slice(hashIndex);
    }
    if (path.startsWith("/article/")) return "article.html?id=" + encodeURIComponent(path.slice(9));
    return path.replace(/^\//, "") + ".html";
  }

  function currentPath() {
    const page = document.body.dataset.page || "home";
    if (page === "home") return "/";
    if (page === "article") {
      const id = new URLSearchParams(location.search).get("id") || "";
      return "/article/" + id;
    }
    return "/" + page;
  }

  function rewriteLinks() {
    document.querySelectorAll("a[data-link]").forEach((link) => {
      const href = link.getAttribute("href") || "";
      if (href.startsWith("/")) link.setAttribute("href", pageHref(href));
    });
  }

  async function api(path, options) {
    const store = readStore();
    const method = ((options && options.method) || "GET").toUpperCase();
    const body = options && options.body ? JSON.parse(options.body) : {};

    if (method === "GET" && path === "/api/state") return publicState(store);
    if (method === "GET" && path === "/api/editor") return store;
    if (method === "POST" && path === "/api/reset") {
      writeStore(clone(window.BELL_SEED));
      return { ok: true };
    }
    if (method === "POST" && path === "/api/comments") {
      const articleId = safeText(body.articleId, 80);
      const name = safeText(body.name, 60) || "Reader";
      const text = safeText(body.body, 800);
      if (!articleId || !text) throw new Error("A comment and story are required.");
      if (!store.articles.some((a) => a.id === articleId)) throw new Error("Story not found.");
      const account = readSignup();
      const comment = {
        id: cloudOn ? "c-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) : "c" + store.nextIds.comment++,
        articleId,
        example: false,
        name,
        body: text,
        status: "pending",
        flagged: looksDisturbing(text),
        createdAt: new Date().toISOString(),
        accountEmail: account ? account.email : "",
        fromAccount: Boolean(account),
      };
      store.comments.unshift(comment);
      writeStore(store);
      cloudSend("comment", comment, comment.id);
      return {
        ok: true,
        status: "pending",
        message: "Thanks. Your comment is awaiting approval by Harris. It will not appear until he checks it.",
        comment,
      };
    }
    const voteMatch = path.match(/^\/api\/polls\/([^/]+)\/vote$/);
    if (method === "POST" && voteMatch) {
      const poll = store.polls.find((p) => p.id === voteMatch[1]);
      if (!poll) throw new Error("Poll not found.");
      const option = poll.options.find((o) => o.id === body.optionId);
      if (!option) throw new Error("Choose an option.");
      option.votes += 1;
      writeStore(store);
      return { ok: true, poll };
    }
    if (method === "POST" && path === "/api/subscribe") {
      const email = safeText(body.email, 120);
      if (!email || !email.includes("@")) throw new Error("Enter an email address.");
      store.subscribers = store.subscribers || [];
      store.subscribers.push({ email, at: new Date().toISOString(), note: "Subscription saved." });
      writeStore(store);
      return { ok: true, message: "Thank you. You are on the list." };
    }
    if (method === "POST" && path === "/api/editor/articles") {
      const title = safeText(body.title, 160);
      const dek = safeText(body.dek, 240);
      const articleBody = safeText(body.body, 4000);
      if (!title || !articleBody) throw new Error("Title and story text are required.");
      const id = "story-" + store.nextIds.article++;
      const article = {
        id,
        slug: id,
        example: body.example !== false,
        featured: false,
        kicker: body.example === false ? "SCHOOL REPORT" : "EXAMPLE STORY",
        type: safeText(body.type, 40) || "Feature",
        title,
        dek: dek || "Added in the editor.",
        icon: safeText(body.icon, 40) || "clubs",
        date: store.settings.issueDate,
        readMins: 3,
        rightOfReply: Boolean(body.rightOfReply),
        replyDeadline: safeText(body.replyDeadline, 40),
        body: articleBody.split(/\n+/).map((p) => p.trim()).filter(Boolean),
      };
      store.articles.unshift(article);
      writeStore(store);
      if (cloudOn && cloud.readSession()) cloud.publish(article.id, "article", article, article.id).catch(() => {});
      return { ok: true, article };
    }
    const commentMatch = path.match(/^\/api\/editor\/comments\/([^/]+)$/);
    if (method === "POST" && commentMatch) {
      let comment = store.comments.find((c) => c.id === commentMatch[1]);
      const remoteComment = comment ? null : cloudRow("comment", commentMatch[1]);
      if (!comment && remoteComment) {
        // A comment sent from another device: keep the editor's decision on this device too.
        comment = Object.assign({}, rowItem(remoteComment));
        store.comments.unshift(comment);
      }
      if (!comment) throw new Error("Comment not found.");
      if (body.action === "approve") comment.status = "approved";
      else if (body.action === "reject") comment.status = "rejected";
      else throw new Error("Use approve or reject.");
      comment.reviewedAt = new Date().toISOString();
      writeStore(store);
      if (cloudOn && cloud.readSession()) {
        // Wait for central storage before the queues reload, so the new status shows straight away.
        try {
          await cloud.setStatus("comment", comment.id, comment.status);
          if (comment.status === "approved") await cloud.publish(comment.id, "comment", Object.assign({}, comment, { status: "approved" }), comment.articleId);
          else await cloud.unpublish(comment.id);
        } catch (err) {}
        const cachedComment = cloudRow("comment", comment.id);
        if (cachedComment) cachedComment.status = comment.status;
      }
      return { ok: true, comment };
    }
    if (method === "POST" && path === "/api/editor/reply") {
      const offeredTo = safeText(body.offeredTo, 160);
      const deadline = safeText(body.deadline, 40);
      if (!offeredTo || !deadline) throw new Error("Who was offered a reply, and the deadline, are required.");
      const record = {
        id: "ror" + store.nextIds.reply++,
        example: body.example !== false,
        articleId: safeText(body.articleId, 80) || "questions",
        offeredTo,
        deadline,
        status: safeText(body.status, 40) || "offered",
        notes: safeText(body.notes, 600),
        replyText: safeText(body.replyText, 1200),
        createdAt: new Date().toISOString(),
      };
      store.rightOfReply.unshift(record);
      writeStore(store);
      return { ok: true, record };
    }
    if (method === "POST" && path === "/api/editor/consent") {
      const subject = safeText(body.subject, 160);
      if (!subject) throw new Error("Say who or what the consent record is for.");
      const record = {
        id: "con" + store.nextIds.consent++,
        example: body.example !== false,
        subject,
        kind: safeText(body.kind, 40) || "name",
        decision: safeText(body.decision, 40) || "pending",
        notes: safeText(body.notes, 600),
        recordedAt: new Date().toISOString(),
      };
      store.consents.unshift(record);
      writeStore(store);
      return { ok: true, record };
    }
    throw new Error("Not found.");
  }

  async function load() {
    if (cloudOn && !isSmaPage()) {
      siteState = await cloud.fetchSiteState();
    }
    const store = readStore();
    if (siteState) applyPublished(store, siteState.published);
    state.data = publicState(store);
  }

  function go(path) {
    const href = path.startsWith("/") ? pageHref(path) : path;
    location.href = href;
  }

  function articleById(id) {
    return state.data.articles.find((a) => a.id === id || a.slug === id);
  }

  function commentStoryTitle(articleId) {
    const article = articleById(articleId);
    return article ? article.title : articleId;
  }

  function pollTotal(poll) {
    return (poll.options || []).reduce((sum, o) => sum + (Number(o.votes) || 0), 0);
  }

  function pollBlock(poll, compact) {
    if (!poll) return "";
    const total = pollTotal(poll);
    const voted = state.voted[poll.id];
    return `
      <article class="poll-card">
        <div class="live-chip">LIVE · ${poll.example ? "EXAMPLE POLL" : "POLL"} · ${total} VOTES</div>
        <h3>${esc(poll.question)}</h3>
        ${poll.intro ? `<p class="poll-intro">${esc(poll.intro)}</p>` : ""}
        ${(poll.options || [])
          .map((o, i) => {
            const pct = total ? Math.round(((Number(o.votes) || 0) / total) * 100) : 0;
            return `<div class="poll-option ${i === 0 ? "lead" : ""}">
              <span>${esc(o.label)}</span><strong>${pct}%</strong>
              <div class="bar ${i === 0 ? "yes" : ""}"><span style="width:${pct}%"></span></div>
            </div>`;
          })
          .join("")}
        ${
          voted
            ? `<p class="notice">Thank you. Your vote has been recorded.</p>`
            : `<div class="poll-actions">${(poll.options || [])
                .map((o) => `<button class="btn-acid" data-vote="${poll.id}" data-option="${o.id}">${esc(o.label)}</button>`)
                .join("")}</div>`
        }
        ${poll.note ? `<p class="meta">${esc(poll.note)}</p>` : ""}
      </article>`;
  }

  function privacy() {
    return `<div class="privacy-bar">${esc(state.data.settings.privacyBanner)}</div>`;
  }

  function socialIcon(name, path) {
    return `<span class="social-icon" role="img" aria-label="${name}, coming soon">
      <span class="social-icon-mark"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${path}</svg></span>
      <span class="social-icon-name">${name}</span>
    </span>`;
  }

  function socialRow() {
    return `<div class="social-row">
      <p class="social-follow">Follow us:</p>
      <div class="social-icons">
        ${socialIcon("Facebook", `<path d="M14.2 8.2h2.1V5.4h-2.1c-2.3 0-3.8 1.6-3.8 4v1.8H8.2v2.9h2.2V20h3.1v-5.9h2.4l.5-2.9h-2.9V9.6c0-.8.3-1.4.7-1.4z" fill="currentColor"/>`)}
        ${socialIcon("Instagram", `<rect x="4" y="4" width="16" height="16" rx="4.4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="3.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="16.7" cy="7.3" r="1" fill="currentColor"/>`)}
        ${socialIcon("YouTube", `<rect x="3" y="6.2" width="18" height="11.6" rx="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.3 9.2v5.6L15.4 12z" fill="currentColor"/>`)}
        ${socialIcon("TikTok", `<path d="M14.2 4.2v9.4a3.5 3.5 0 1 1-2.5-3.35" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M14.2 7.4c1.15 1.55 2.7 2.45 4.5 2.65" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/>`)}
      </div>
      <p class="social-soon">Coming soon</p>
    </div>`;
  }

  const PREFS_KEY = "the-bell-prefs-v1";

  function readPrefs() {
    const prefs = readJsonSafe(PREFS_KEY, { textSize: "default", reduceMotion: false });
    return {
      textSize: ["default", "large", "larger"].includes(prefs.textSize) ? prefs.textSize : "default",
      reduceMotion: Boolean(prefs.reduceMotion),
    };
  }

  function readJsonSafe(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function applyPrefs() {
    const prefs = readPrefs();
    document.documentElement.dataset.textSize = prefs.textSize;
    document.documentElement.classList.toggle("reduce-motion", prefs.reduceMotion);
  }

  function footerFold(id, title, body) {
    const open = Boolean(state.footerOpen[id]);
    return `<section class="footer-fold ${open ? "open" : ""}">
      <button class="footer-fold-btn" type="button" data-footer-fold="${id}" aria-expanded="${open ? "true" : "false"}">
        <span>${title}</span>
        <span class="fold-mark" aria-hidden="true">${open ? "−" : "+"}</span>
      </button>
      <div class="footer-fold-panel">${body}</div>
    </section>`;
  }

  function footerInner(id, title, body) {
    const open = Boolean(state.footerOpen[id]);
    return `<section class="footer-inner ${open ? "open" : ""}">
      <button class="footer-inner-btn" type="button" data-footer-inner="${id}" aria-expanded="${open ? "true" : "false"}">
        <span>${title}</span>
        <span class="fold-mark" aria-hidden="true">${open ? "−" : "+"}</span>
      </button>
      <div class="footer-inner-panel">${body}</div>
    </section>`;
  }

  function footerLinks(items) {
    return `<ul class="footer-links">${items
      .map(([href, label]) => `<li><a href="${href}" data-link>${label}</a></li>`)
      .join("")}</ul>`;
  }

  function postalDetails() {
    return `<div class="postal-details">
      <p>c/o THE BELL.</p>
      <p>2nd Floor, 48 West George Street</p>
      <p>Glasgow G2 1BP</p>
      <p>Your News (Trading) Limited, registered in Scotland, company number SC834985.</p>
      <p>ICO registration: ZC240651.</p>
    </div>`;
  }

  function adSlot(place) {
    return `<aside class="ad-slot ad-${place}" aria-label="Advertisement">
      <p class="ad-label">ADVERTISEMENT</p>
      <div class="ad-house">
        ${wordmark("sm")}
        <div class="ad-copy">
          <p class="ad-line">Advertise here</p>
          <p class="ad-price">£2.00 + VAT per advert per day</p>
        </div>
        <a class="btn-acid ad-cta" href="/advertise" data-link>Advertise here</a>
      </div>
    </aside>`;
  }

  function advertDays(value) {
    const days = Math.floor(Number(value));
    return Number.isFinite(days) && days >= 1 ? days : 1;
  }

  function advertMoney(days) {
    const count = advertDays(days);
    const netPence = count * 200;
    const vatPence = Math.round(netPence * 0.2);
    return {
      days: count,
      net: (netPence / 100).toFixed(2),
      vat: (vatPence / 100).toFixed(2),
      total: ((netPence + vatPence) / 100).toFixed(2),
    };
  }

  function advertVatNote() {
    return `<p class="meta">VAT is charged by Your News (Trading) Limited, VAT number 529 0792 69.</p>`;
  }

  function advertInvoiceEmail(draft) {
    const invoice = (draft && draft.invoiceEmail) || "";
    return invoice || (draft && draft.email) || "";
  }

  function sampleInvoice(draft, days) {
    const price = advertMoney(days);
    return `<div class="rule-box sample-invoice">
      <p class="ad-label">SAMPLE INVOICE</p>
      <h3>VAT invoice</h3>
      <p>Your News (Trading) Limited</p>
      <p>VAT number 529 0792 69</p>
      <p>c/o THE BELL.</p>
      <p>2nd Floor, 48 West George Street</p>
      <p>Glasgow G2 1BP</p>
      <p>Invoice email: ${esc(advertInvoiceEmail(draft))}</p>
      <p>${esc(String(price.days))} day${price.days === 1 ? "" : "s"}</p>
      <p>Price excluding VAT: £${esc(price.net)}</p>
      <p>VAT at 20%: £${esc(price.vat)}</p>
      <p>Total including VAT: £${esc(price.total)}</p>
      <p class="meta">This is a sample invoice only.</p>
    </div>`;
  }

  function advertPriceBreakdown(days, live) {
    const price = advertMoney(days);
    const netAttr = live ? " data-advert-net" : "";
    const vatAttr = live ? " data-advert-vat" : "";
    const totalAttr = live ? " data-advert-total" : "";
    return `<div class="advert-price">
      <p>Price excluding VAT: <span${netAttr}>£${esc(price.net)}</span></p>
      <p>VAT at 20%: <span${vatAttr}>£${esc(price.vat)}</span></p>
      <p class="advert-total">Total including VAT: <strong${totalAttr}>£${esc(price.total)}</strong></p>
    </div>`;
  }

  function readAdverts() {
    const list = readJson(ADVERTS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function donationAmount(value) {
    const amount = Number(String(value || "").trim().replace(",", "."));
    if (!Number.isFinite(amount) || amount < 1 || amount > 500) return "";
    return amount.toFixed(2);
  }

  function readDonations() {
    const list = readJson(DONATIONS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function donateBlock() {
    return `<div class="donate-block">
      <p>Supporting a school magazine can go a long way.</p>
      <a class="btn-acid" href="/donate" data-link>Make a donation</a>
    </div>`;
  }

  function publicPage() {
    const page = document.body.dataset.page || "home";
    return !["privacy", "terms", "cookies", "safeguarding", "sma"].includes(page);
  }

  function footer() {
    const s = state.data.settings;
    return `<footer class="footer">
      <div class="footer-brand">
        ${wordmark("md")}
        <p class="footer-tagline">${esc(s.tagline)}</p>
        <p class="footer-blurb">THE BELL. is a digital school magazine for Paisley Grammar School, founded and edited by ${esc(s.editor)}. It covers clubs, ideas, interviews and school life.</p>
        <p class="footer-issue">${esc(s.issueLabel)} · ${esc(s.issueWeek || ("week of " + s.issueDate))} · Digital weekly</p>
      </div>
      <a class="footer-support" href="/support" data-link>
        <span class="footer-support-copy">
          <span class="footer-support-kicker">Advice and support</span>
          <span>Need advice? Talk to someone</span>
          <span class="footer-support-note">If you need to talk, this page lists services that can help.</span>
        </span>
      </a>
      ${donateBlock()}
      <div class="footer-folds">
        ${footerFold(
          "about",
          "About THE BELL.",
          `<p class="footer-lead">THE BELL. is a digital school magazine for Paisley Grammar School, founded and edited by Harris Wyllie. Its tagline is "More than just school news". It is published weekly, in digital form only, and Issue 01 is the weekly cover for the week of 25 January 2027.</p>
           ${footerInner("about-magazine", "The magazine", `<p>THE BELL. is written by pupils, for pupils. It covers clubs and after-school activities, interviews, ideas, fundraising and school life. Harris writes and edits the magazine and approves everything before it is published.</p>`)}
           ${footerInner("about-school", "The school", `<p>THE BELL. serves the pupils, families and staff of Paisley Grammar School in Paisley.</p>`)}
           ${footerInner("about-publisher", "Publisher", `<p>THE BELL. is a business venture funded by the Your News® Juniorpreneur programme. It is published by Your News (Trading) Limited, registered in Scotland, company number SC834985, 2nd Floor, 48 West George Street, Glasgow G2 1BP.</p>`)}
           ${footerLinks([
             ["/about", "How THE BELL. will run"],
             ["/cover", "This week's cover"],
             ["/covers", "Covers archive"],
             ["/school", "Paisley Grammar School profile"],
             ["/awards", "Editor's awards"],
             ["/about", "Read the editorial rules"],
           ])}`
        )}
        ${footerFold(
          "involved",
          "Get involved",
          `<p class="footer-lead">THE BELL. welcomes contributions from pupils, families, staff and the wider community.</p>
           ${footerInner("involved-story", "Share a story or idea", `<p>You may submit a story, photograph, tip or idea for consideration. Every submission is reviewed by the editor before publication, and submission does not guarantee publication.</p>`)}
           ${footerInner("involved-interview", "Be interviewed", `<p>You may ask to be interviewed for the magazine. Interviews are arranged with the agreement of the person concerned and, where that person is under 16, with the consent of a parent or guardian.</p>`)}
           ${footerInner("involved-register", "Register", `<p>Register to follow THE BELL. and receive updates. Please provide only the information requested.</p>`)}
           ${footerInner("involved-advertise", "Advertise", `<p>Businesses and organisations may advertise in THE BELL. All advertising is subject to editorial approval and must be lawful, decent, honest and truthful, in line with the UK Code of Non-broadcast Advertising (the CAP Code). Advertising aimed at children must not exploit their inexperience or encourage unsafe behaviour.</p>`)}
           ${footerInner("involved-donate", "Donate", `<p>Donations help support the magazine. Any donation is voluntary and is not a payment for editorial coverage.</p>`)}
           ${footerLinks([
             ["/publish", "Publish Your News®"],
             ["/#tip-box", "Send a tip or idea"],
             ["/interview", "Request an interview"],
             ["/signup", "Sign up / Register"],
             ["/advertise", "Advertise in THE BELL."],
             ["/donate", "Make a donation"],
           ])}`
        )}
        ${footerFold(
          "help",
          "Help",
          `<p class="footer-lead">This section explains where to find support and how to use THE BELL.</p>
           ${footerInner("help-advice", "Advice and support", `<p>The Advice and support page lists independent services that can help if you need someone to talk to, including support for mental health and dealing with stress. If you or someone else is in immediate danger, call 999.</p>`)}
           ${footerInner("help-concern", "Raise a concern", `<p>You may raise a concern privately with THE BELL. Concerns are reviewed by the founder and editor, who has a support network of advisors to advise accordingly. We will acknowledge your email as soon as possible and email you back with options. Concerns are never published.</p>`)}
           ${footerInner("help-apps", "The apps and your page", `<p>THE BELL. will be available as apps for iPhone and Android. My account is your own page, where you can find your saved stories and details.</p>`)}
           ${footerLinks([
             ["/support", "Advice and support"],
             ["/support", "Your school records on SEEMiS"],
             ["/lost-and-theft", "Lost and theft"],
             ["/concerns", "Raise a concern"],
             ["/apps", "Download the apps"],
             ["/account", "My account"],
           ])}`
        )}
        ${footerFold(
          "legal",
          "Legal",
          `<p class="footer-lead">This section explains how THE BELL. handles personal information, protects pupils and uses cookies. These pages are governed by Scots law.</p>
           ${footerInner("legal-privacy", "Privacy", `<p>Your News (Trading) Limited is the data controller for personal information collected through THE BELL. and is registered with the Information Commissioner's Office under registration number ZC240651. Personal information is processed in accordance with the UK General Data Protection Regulation and the Data Protection Act 2018. We collect only the information needed for the purpose given, use it only for that purpose, keep it secure and do not sell it. You have the right to ask for access to your personal information, to have it corrected or erased, and to object to or restrict its use. You may also complain to the Information Commissioner's Office. For privacy questions, email <a href="mailto:privacy@thebell.school">privacy@thebell.school</a>.</p>`)}
           ${footerInner("legal-safeguarding", "Safeguarding and consent", `<p>The safety and wellbeing of pupils comes first. No pupil's name or photograph is published without consent. Where a pupil is under 16, consent should be given by a parent or guardian, in keeping with the Age of Legal Capacity (Scotland) Act 1991. Concerns about a pupil's safety are treated seriously and may be passed to the appropriate authorities where the law requires it.</p>`)}
           ${footerInner("legal-cookies", "Cookies and stored information", `<p>THE BELL. stores some information in your browser, such as sign-up details, saved stories and submissions, so that the site works for you. We do not use advertising cookies. Under the Privacy and Electronic Communications Regulations 2003, you can clear this stored information at any time in your browser settings.</p>`)}
           ${footerInner("legal-law", "Governing law", `<p>These pages, and your use of THE BELL., are governed by the law of Scotland, and the Scottish courts have jurisdiction.</p>`)}
           ${footerLinks([
             ["/privacy", "Privacy"],
             ["/safeguarding", "Safeguarding and consent"],
             ["/terms", "Terms of use"],
             ["/cookies", "Cookies"],
           ])}`
        )}
        ${footerFold(
          "terms",
          "Terms & Conditions",
          `<p class="footer-lead">By accessing or using THE BELL., you agree to these terms and conditions. If you do not agree, please do not use the site.</p>
           ${footerInner("terms-use", "Use of the site", `<p>You may use THE BELL. for lawful, personal and non-commercial purposes. You must not use it to harass, threaten or harm anyone, to upload unlawful or offensive material, or to interfere with the security of the site.</p>`)}
           ${footerInner("terms-submissions", "Submissions and comments", `<p>By submitting a story, photograph, tip or comment, you confirm that you have the right to share it and that it does not infringe anyone's rights. Stories and comments are published only after the editor approves them. We may edit, decline or remove any submission.</p>`)}
           ${footerInner("terms-consent", "Consent and right of reply", `<p>Names and photographs are used only with consent. Any person named or identifiable in a story is offered a fair opportunity to reply before publication, with a clear deadline.</p>`)}
           ${footerInner("terms-conduct", "Acceptable conduct", `<p>Harassment, bullying, discriminatory and disturbing comments are not published. Content that is defamatory under the Defamation and Malicious Publication (Scotland) Act 2021 will not be published.</p>`)}
           ${footerInner("terms-ip", "Intellectual property", `<p>The content of THE BELL., including its name, logo and design, is protected by copyright and other intellectual property rights under the Copyright, Designs and Patents Act 1988. You may not copy, reproduce or distribute it without written permission, except for personal use.</p>`)}
           ${footerInner("terms-ads", "Advertising and donations", `<p>Advertising and donations are subject to these terms and to any specific terms shown at the time. Nothing in these terms affects your statutory rights under the Consumer Rights Act 2015.</p>`)}
           ${footerInner("terms-liability", "Liability", `<p>THE BELL. takes reasonable care to ensure its content is accurate, but does not accept liability for loss arising from reliance on content, except where liability cannot be excluded by law.</p>`)}
           ${footerInner("terms-changes", "Changes and governing law", `<p>We may update these terms from time to time. These terms are governed by the law of Scotland, and the Scottish courts have jurisdiction. For questions about these terms, email <a href="mailto:legal@thebell.school">legal@thebell.school</a>.</p>`)}
           ${footerLinks([["/terms", "Terms of use"]])}`
        )}
        ${footerFold(
          "contact",
          "Contact",
          `<p class="footer-lead">You can contact THE BELL. by email. We will acknowledge your email as soon as possible.</p>
           ${footerInner(
             "contact-email",
             "Email",
             `<ul class="footer-links footer-contact">
               <li><span>General enquiries</span><a href="mailto:hello@thebell.school">hello@thebell.school</a></li>
               <li><span>Story tips and ideas</span><a href="mailto:tips@thebell.school">tips@thebell.school</a></li>
               <li><span>Advertising</span><a href="mailto:advertising@thebell.school">advertising@thebell.school</a></li>
               <li><span>Legal enquiries</span><a href="mailto:legal@thebell.school">legal@thebell.school</a></li>
               <li><span>Privacy and data protection</span><a href="mailto:privacy@thebell.school">privacy@thebell.school</a></li>
             </ul>`
           )}
           ${footerInner("contact-post", "Post", `<p>c/o THE BELL.</p><p>2nd Floor, 48 West George Street</p><p>Glasgow G2 1BP</p>`)}`
        )}
        ${footerFold(
          "editorial",
          "Editorial rules",
          `<p class="footer-lead">These editorial rules apply to every story, photograph, interview and comment published in THE BELL.</p>
           ${footerInner("editorial-accuracy", "Accuracy and fairness", `<p>THE BELL. aims to report accurately, fairly and constructively. Facts are checked before publication, and opinion is clearly distinguished from fact.</p>`)}
           ${footerInner("editorial-consent", "Consent", `<p>Consent is required before anyone's name or photograph is used. Where the person is under 16, consent should be given by a parent or guardian.</p>`)}
           ${footerInner("editorial-reply", "Right of reply", `<p>Anyone named or criticised in a story is always offered a right of reply, with a clear deadline, before publication.</p>`)}
           ${footerInner("editorial-comments", "Comments", `<p>The editor approves every comment before it appears. Harassment, bullying and disturbing comments are not published.</p>`)}
           ${footerInner("editorial-corrections", "Corrections", `<p>If THE BELL. publishes something that is inaccurate, we will correct it promptly and clearly once the error is brought to our attention.</p>`)}
           ${footerInner("editorial-independence", "Independence", `<p>Advertising and donations do not influence editorial decisions.</p>`)}`
        )}
        ${footerFold(
          "your-news",
          "About Your News®",
          `<p>Your News® is a UK news platform that brings together local, national and international news, with tools that let people, organisations and communities publish and share their own news.</p>
           <p>THE BELL. is a business venture under the Your News® Juniorpreneur programme, which supports young people to run their own publication.</p>
           <p><a href="https://your.news" target="_blank" rel="noopener">Visit Your News®</a></p>`
        )}
        ${footerFold(
          "trademark",
          "Trade mark and licensing",
          `<p>THE BELL. is operated as a trading name of Your News (Trading) Limited (SC834985), part of Your News Group Limited.</p>
           <p>Your News® is a UK trade mark registered with the UK Intellectual Property Office (UKIPO) and owned by Aligned Holdings (U.K.) Limited (SC580620), part of Your News Group Limited, and licensed under a head licence to Your News (Trading) Limited (SC834985).</p>
           <p>The platform technology used by THE BELL. is owned by Aligned IP Limited (12714041), part of Your News Group Limited, and licensed under a head licence to Your News (Trading) Limited (SC834985).</p>
           <h3 class="footer-subhead">Public liability insurance</h3>
           <p>Your News (Trading) Limited (SC834985) maintains £10,000,000 Public Liability insurance (subject to policy terms and exclusions).</p>
           <h3 class="footer-subhead">Cyber security certification</h3>
           <p>Your News (Trading) Limited (SC834985) holds IASME Cyber Essentials certification (Profile 3.3 Danzell, Whole organisation scope, certified 20 November 2026 and valid until 20 November 2027).</p>
           <p><a href="docs/Your-News-Trading-Limited-Cyber-Essentials-Certificate.pdf" target="_blank" rel="noopener noreferrer">View Cyber Essentials certificate (PDF)</a> &middot; <a href="https://iasme.co.uk/cyber-essentials/ncsc-certificate-search/" target="_blank" rel="noopener noreferrer">Verify on the IASME register</a></p>`
        )}
      </div>
      ${publicPage() ? adSlot("footer") : ""}
      <div class="footer-close">
        <p class="footer-funding">This business venture is funded by the Your News® Juniorpreneur programme.</p>
        ${postalDetails()}
        ${socialRow()}
        <p class="footer-address">thebell.school</p>
      </div>
    </footer>`;
  }

  function tickerBar(extraClass) {
    const items = [
      "MORE THAN JUST SCHOOL NEWS",
      "YOUR VOICE MATTERS · SHARE YOUR STORY",
      "DREAM BIG · PAISLEY GRAMMAR'S NEXT CHAPTER STARTS HERE",
      "LIVE POLL · Which new club would you most like to see?",
      "EVERY PUPIL HAS A STORY WORTH TELLING",
      "BE CURIOUS · BE BRAVE · BE HEARD",
    ];
    const group = items.map((item) => `<span>${item}</span>`).join("");
    return `<div class="ticker ${extraClass || ""}">
      <span class="breaking-chip">BREAKING</span>
      <div class="ticker-track">
        <div class="ticker-move">
          <div class="ticker-group">${group}</div>
          <div class="ticker-group" aria-hidden="true">${group}</div>
        </div>
      </div>
    </div>`;
  }

  function desktopChrome(active) {
    const s = state.data.settings;
    return `
      <div class="site-chrome-desktop">
        ${tickerBar("")}
        <div class="masthead">
          <a href="/" data-link>${wordmark("md")}</a>
          <div class="masthead-right">
            <a class="btn-ghost" href="${readSignup() ? "/account" : "/signup"}" data-link>${readSignup() ? "Sign in" : "Sign up / Sign in"}</a>
            <a class="editor-photo" href="/aspirations" data-link aria-label="Editorial aspirations"><img src="assets/harris-portrait.jpg" alt=""></a>
            <a class="btn-ghost" href="/apps" data-link>Apps</a>
            <a class="btn-acid" href="/publish" data-link>Publish Your News®</a>
          </div>
        </div>
        <div class="cat-row">
          <div class="cat-pill"><span class="sq"></span> SCHOOL REPORT</div>
          <div class="section-scroll section-scroll-desktop">
            <nav class="tabs" aria-label="Sections">
              ${sectionTabs()}
            </nav>
            ${sectionScrollCue()}
          </div>
        </div>
        <p class="meta" style="padding:8px 28px 0">${esc(s.tagline)} · ${esc(s.issueLabel)} · ${esc(s.issueWeek || ("week of " + s.issueDate))} · Digital weekly · All stories here are examples.</p>
      </div>`;
  }

  function sectionScrollCue() {
    return `<span class="section-fade section-fade-left" aria-hidden="true"></span>
            <span class="section-fade section-fade-right" aria-hidden="true"></span>
            <button class="section-more" type="button" data-section-more aria-label="Show more sections">›</button>`;
  }

  function sectionTabs() {
    const path = currentPath();
    const sections = [
      ["/cover", "Front cover"],
      ["/news", "News"],
      ["/polls", "Polls"],
      ["/updates", "Updates"],
      ["/apps", "Apps"],
      ["/school", "Paisley Grammar"],
    ];
    return sections
      .map(([href, label]) => `<a href="${href}" data-link class="${path === href ? "active" : ""}"><span class="sq" aria-hidden="true"></span>${label}</a>`)
      .join("");
  }

  function mobileChrome() {
    return `
      <div class="mobile-only">
        ${tickerBar("mobile-ticker")}
        <div class="masthead">
          <button class="menu-btn" data-drawer aria-label="Open menu">☰</button>
          <a href="/" data-link>${wordmark("sm")}</a>
        </div>
        <div class="mobile-tools">
          <a href="${readSignup() ? "/account" : "/signup"}" data-link>${readSignup() ? "Sign in" : "Sign up / Sign in"}</a>
          <a class="editor-photo" href="/aspirations" data-link aria-label="Editorial aspirations"><img src="assets/harris-portrait.jpg" alt=""></a>
          <a class="is-primary" href="/publish" data-link>Publish Your News®</a>
        </div>
        <div class="cat-row"><div class="cat-pill"><span class="sq"></span> SCHOOL REPORT</div></div>
        <div class="section-scroll section-scroll-mobile">
          <nav class="mobile-sections" aria-label="Sections">
            ${sectionTabs()}
          </nav>
          ${sectionScrollCue()}
        </div>
      </div>
      <div class="drawer ${state.drawer ? "open" : ""}" data-drawer-close>
        <div class="drawer-panel">
          <div class="drawer-head">
            ${wordmark("sm")}
            <button class="drawer-close" type="button" data-drawer-x aria-label="Close menu">×</button>
          </div>
          <p class="meta">${esc(state.data.settings.tagline)}</p>
          <div class="drawer-rule" aria-hidden="true"></div>
          ${menuLink("/", "Home")}
          ${menuLink("/school", "Paisley Grammar School")}
          ${menuLink("/news", "News")}
          ${menuLink("/polls", "Polls")}
          ${menuLink("/updates", "Updates")}
          ${menuLink("/cover", "This week's cover")}
          ${menuLink("/covers", "Covers archive")}
          ${menuLink(readSignup() ? "/account" : "/signup", readSignup() ? "Sign in" : "Sign up / Sign in")}
          ${readSignup() ? menuLink("/account", "My account") : ""}
          ${menuLink("/support", "Need advice? Talk to someone")}
          ${menuLink("/support#seemis", "SEEMiS: request your school records", "menu-seemis")}
          ${menuLink("/support#seemis-correction", "SEEMiS: report inaccurate information", "menu-seemis")}
          ${menuLink("/lost-and-theft", "Lost and theft")}
          ${menuLink("/concerns", "Raise a concern")}
          ${menuLink("/publish", "Publish Your News®")}
          ${menuLink("/apps", "Apps")}
        </div>
      </div>`;
  }

  function menuLink(href, label, extraClass) {
    const path = currentPath();
    const active = href === "/" ? path === "/" : path === href;
    const classes = [active ? "active" : "", extraClass || ""].filter(Boolean).join(" ");
    return `<a href="${href}" data-link class="${classes}"><span class="menu-sq" aria-hidden="true"></span><span>${label}</span></a>`;
  }

  function storyArt(article) {
    if (article && (article.id === "clubs" || article.id === "fundraising" || article.id === "questions" || article.id === "harris-juniorpreneur" || article.id === "write-for-the-bell")) {
      const media = mediaFor(article);
      if (media && media.hero) {
        return `<div class="art art-photo"><img src="${esc(media.hero)}" alt="${esc(media.heroAlt || article.title)}"></div>`;
      }
    }
    return icon(article.icon);
  }

  function storyCard(article) {
    return `<a class="story-card" href="/article/${article.slug}" data-link>
      ${storyArt(article)}
      <div class="example-chip">${article.example ? "EXAMPLE" : "SCHOOL REPORT"}</div>
      <div class="label-chip">SCHOOL REPORT</div>
      <h3>${esc(article.title)}</h3>
      <p class="meta">${esc(article.dek)}</p>
    </a>`;
  }

  function renderHome() {
    const articles = state.data.articles;
    const lead = articles.find((a) => a.featured) || articles[0];
    const questions = articles.find((a) => a.id === "questions") || articles[1];
    const rest = articles.filter((a) => a.id !== lead.id && a.id !== questions.id);
    const poll = state.data.polls[0];
    return `
      ${privacy()}
      ${desktopChrome("home")}
      ${mobileChrome()}
      <div class="desktop-home wrap">
        ${adSlot("banner")}
        ${weekCoverSection()}
        <div class="home-grid">
          <a class="lead-card" href="/article/${lead.slug}" data-link>
            <div>
              <div class="example-chip">EXAMPLE</div>
              <div class="label-chip">SCHOOL REPORT</div>
              <h1>${esc(lead.title)}</h1>
              <p class="dek">${esc(lead.dek)}</p>
              <p class="byline">By <strong>${esc(state.data.settings.editor)}</strong> · ${esc(lead.readMins)} min read · ${esc(lead.date)}</p>
            </div>
            ${storyArt(lead)}
          </a>
          <div class="side-stack">
            <a class="paper-card" href="/article/${questions.slug}" data-link>
              <div class="example-chip">EXAMPLE</div>
              <div class="label-chip" style="color:#111">EDITOR'S PICK · THIS WEEK</div>
              <h2>${esc(questions.title)}</h2>
              <p class="dek">${esc(questions.dek)}</p>
              <p class="byline"><strong>${esc(state.data.settings.editor)}</strong><br>Founder and editor · writes Issue 01</p>
              <div class="listen-bar">
                <span class="play">▶</span>
                <div>
                  <div class="label-chip">THE BELL. LISTEN · EP 01</div>
                  <div>Editor note · sample audio graphic</div>
                </div>
                <div class="wave" aria-hidden="true"></div>
              </div>
            </a>
          </div>
        </div>
        <div class="bottom-grid">
          ${rest.map(storyCard).join("")}
          <a class="story-card" href="/updates" data-link>
            ${icon("updates")}
            <div class="example-chip">EXAMPLE</div>
            <h3>Short updates</h3>
            <p class="meta">Issue date, editing rules, and how readers can send ideas.</p>
          </a>
          <a class="story-card" href="/cover" data-link>
            ${icon("questions")}
            <div class="example-chip">THIS WEEK'S COVER</div>
            <h3>Issue 01 · week of 25 January 2027</h3>
            <p class="meta">Digital weekly cover. Digital only. Edited by Harris Wyllie.</p>
          </a>
          ${pollBlock(poll, true)}
        </div>
        ${schoolHomeCard()}
        ${pilotSection()}
        ${publishBanner()}
        ${tipBox()}
        ${downloadAppsSection()}
        ${supportSignpost()}
      </div>
      <div class="tablet-shell">
        <aside class="tablet-side">
          ${wordmark("sm")}
          <p class="meta">${esc(state.data.settings.tagline)}</p>
          <div class="cat-pill" style="margin:12px 0"><span class="sq"></span> SCHOOL REPORT</div>
          <a href="/" data-link>This Week <span>›</span></a>
          <a href="/updates" data-link>Latest stories <span>${articles.length}</span></a>
          <a href="/polls" data-link>Live polls <span>›</span></a>
          <div style="margin-top:16px">${pollBlock(poll, true)}</div>
        </aside>
        <section class="tablet-main">
          <div class="tablet-search">
            <div><span class="cat-pill"><span class="sq"></span> SCHOOL REPORT</span> <strong>This Week</strong></div>
            <input placeholder="Search The Bell" aria-label="Search">
          </div>
          ${adSlot("banner")}
          ${weekCoverSection()}
          <a class="tablet-lead" href="/article/${lead.slug}" data-link>
            ${storyArt(lead)}
            <div>
              <div class="example-chip">EXAMPLE</div>
              <h1>${esc(lead.title)}</h1>
              <p class="dek">${esc(lead.dek)}</p>
              <p class="meta">By ${esc(state.data.settings.editor)} · ${esc(lead.date)}</p>
            </div>
          </a>
          ${pollBlock(state.data.polls[1] || state.data.polls[0], true)}
          <div class="tablet-cards" style="margin-top:12px">
            ${articles.filter((a) => a.id !== lead.id).map(storyCard).join("")}
          </div>
          <div style="margin-top:14px">${schoolHomeCard()}</div>
          <div style="margin-top:14px">${pilotSection()}</div>
          <div style="margin-top:14px">${publishBanner()}</div>
          <div style="margin-top:14px">${tipBox()}</div>
          <div style="margin-top:14px">${downloadAppsSection()}</div>
          <div style="margin-top:14px">${supportSignpost()}</div>
        </section>
      </div>
      <div class="mobile-only">
        <div class="mobile-alert">
          <div class="breaking-chip">EXAMPLE ALERT</div>
          <strong> Short updates are live. Issue 01 is the weekly cover for the week of 25 January 2027.</strong>
        </div>
        <div class="wrap">${weekCoverSection()}</div>
        <a class="mobile-hero" href="/article/${lead.slug}" data-link>
          <div class="breaking-chip">SCHOOL REPORT</div>
          <h1>${esc(lead.title)}</h1>
          <p class="dek">${esc(lead.dek)}</p>
          ${storyArt(lead)}
        </a>
        <div class="wrap">${adSlot("banner")}</div>
        <div class="wrap">${pollBlock(poll, true)}</div>
        <div class="wrap">${articles.filter((a) => a.id !== lead.id).map(storyCard).join("")}</div>
        <div class="wrap">${schoolHomeCard()}</div>
        <div class="wrap">${pilotSection()}</div>
        <div class="wrap">${publishBanner()}</div>
        <div class="wrap">${tipBox()}</div>
        <div class="wrap">${downloadAppsSection()}</div>
      </div>
      ${footer()}`;
  }

  const ARTICLE_MEDIA = {
    "harris-juniorpreneur": {
      hero: "media/harris-venture-hero.jpg",
      heroAlt: "Illustration of a tablet, trophy and chef's hat with a rising yellow arrow, with the headline New venture. Big ideas.",
      heroCaption: "New venture. Big ideas. Harris Wyllie launches his new business venture.",
    },
    clubs: {
      hero: "media/badminton-club-hero.jpg",
      heroAlt: "Illustration of a smiling shuttlecock flying over a badminton net, with the headline Shuttle happens!",
      heroCaption: "Shuttle happens! Badminton club meets every Wednesday after school.",
      photo: "media/example-sports-kit.jpg",
      photoAlt: "Sports kit. No people are shown.",
      photoCaption: "Sports kit. No pupils are shown. Photos of pupils are only used with consent.",
      subhead: "Every Wednesday after school",
      pull: "A permission slip can be picked up from PE.",
      audioId: "a-clubs",
      audioTitle: "Badminton club",
      videoCaption: "Video · A graphic sequence about badminton club. No film of people.",
    },
    fundraising: {
      hero: "media/podcast-studio-card.jpg",
      heroAlt: "Illustration of a glowing microphone, headphones, an open book and sound waves, with the headline On air! Learn out loud.",
      heroCaption: "On air! Learn out loud. Harris leads the way on a school podcast studio, with a £5,000 target.",
      photo: "",
      photoAlt: "",
      photoCaption: "",
      subhead: "Fun for the education curriculum",
      pull: "It would also bring fun to the education curriculum.",
      audioId: "a-fund",
      audioTitle: "School podcast studio",
      videoSrc: "media/harris-interviews-ms-levens.mp4",
      videoCaption: "Harris Wyllie interviews Ms Levens, head teacher. SI video, for demo purposes only.",
    },
    "write-for-the-bell": {
      hero: "media/harris-interviews-ms-levens.jpg",
      heroAlt: "Harris Wyllie interviewing Ms Levens, head teacher, in the school podcast studio.",
      heroCaption: "Harris Wyllie interviews Ms Levens, head teacher. SI image, for demo purposes only.",
      photo: "",
      photoAlt: "",
      photoCaption: "",
      subhead: "Who we're inviting",
      pull: "THE BELL. is more than just school news, and it's better with you in it.",
    },
    questions: {
      hero: "media/constructive-questions-hero.jpg",
      heroAlt: "Illustration of a yellow question-mark speech bubble, notebooks and a pencil, with the headline Ask well. Get answers.",
      heroCaption: "Ask well. Get answers. Constructive questions for teachers and the school.",
      photo: "",
      photoAlt: "",
      photoCaption: "",
      subhead: "Questions worth asking",
      pull: "A right of reply is always offered, with a clear deadline.",
      audioId: "a-questions",
      audioTitle: "Questions and a right of reply",
      videoCaption: "Video · A graphic sequence about a constructive question and a reply deadline. No film of people.",
    },
  };

  const ARTICLE_CLIPS = [
    { id: "a-clubs", title: "Club ideas this month", duration: 12, description: "A short sample listen clip. Generated tones only." },
    { id: "a-fund", title: "Fundraising ideas", duration: 12, description: "A short sample listen clip. Generated tones only." },
    { id: "a-questions", title: "Questions and a right of reply", duration: 12, description: "A short sample listen clip. Generated tones only." },
  ];

  function listenEpisode(id) {
    return LISTEN_EPISODES.find((item) => item.id === id) || ARTICLE_CLIPS.find((item) => item.id === id);
  }

  function captionOnce(caption) {
    return String(caption || "")
      .replace(/^EXAMPLE\s*(photo|video)?\s*[·:.\-–]?\s*/i, "")
      .trim();
  }

  function photoFigure(src, alt, caption) {
    return `<figure class="photo-block">
      <img src="${esc(src)}" alt="${esc(alt)}">
      <figcaption><span class="example-chip">EXAMPLE</span> ${esc(captionOnce(caption))}</figcaption>
    </figure>`;
  }

  function mediaFor(article) {
    if (article && article.media) {
      return {
        hero: article.media.hero || "media/example-school-building.jpg",
        heroAlt: article.media.heroAlt || "EXAMPLE photo. No pupils are shown.",
        heroCaption: article.media.heroCaption || "Photos of pupils are only used with consent.",
        photo: article.media.photo || "",
        photoAlt: article.media.photoAlt || "",
        photoCaption: article.media.photoCaption || "",
        subhead: article.media.subhead || "The story",
        pull: article.media.pull || article.dek || "",
        audioId: article.media.audioId || "",
        audioTitle: article.media.audioTitle || "",
        audioSrc: article.media.audioSrc || "",
        videoSrc: article.media.videoSrc || "",
        videoCaption: article.media.videoCaption || "",
        contributor: true,
      };
    }
    return ARTICLE_MEDIA[article.id] || ARTICLE_MEDIA.clubs;
  }

  function articleAudio(media) {
    return `<section class="listen-card article-audio" data-listen-card="${media.audioId}">
      <div class="listen-top">
        <button class="play" type="button" data-listen="${media.audioId}" aria-label="Play ${esc(media.audioTitle)}">▶</button>
        <div>
          <div class="example-chip">EXAMPLE</div>
          <div class="label-chip">THE BELL. LISTEN</div>
          <h3>${esc(media.audioTitle)}</h3>
          <p class="dek">A short sample listen clip with generated tones. No recording of a person is used.</p>
        </div>
      </div>
      ${listenWave()}
      <div class="listen-time"><span data-listen-elapsed="${media.audioId}">0:00</span><span>0:12</span></div>
    </section>`;
  }

  function articleVideo(article, media) {
    return `<figure class="article-video">
      <div class="article-video-stage ${state.articleVideoPlaying ? "is-playing" : ""}" data-article-video>
        <div class="watch-grid-bg"></div>
        <div class="example-chip">EXAMPLE</div>
        <div class="article-video-art">${ICONS[article.icon] || ICONS.watch}</div>
        <p>${esc(media.subhead)}</p>
        <button class="play" type="button" data-article-video-play aria-label="${state.articleVideoPlaying ? "Pause" : "Play"} video">${state.articleVideoPlaying ? "❚❚" : "▶"}</button>
      </div>
      <figcaption>${esc(media.videoCaption)}</figcaption>
    </figure>`;
  }

  function introRepeatsDek(paragraph, dek) {
    const norm = (t) => String(t || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
    const a = norm(paragraph);
    const b = norm(dek);
    if (!a || !b) return false;
    if (b.includes(a) || a.includes(b)) return true;
    const words = (t) => new Set(t.split(" ").filter((w) => w.length > 3));
    const wa = words(a);
    const wb = words(b);
    if (!wa.size) return false;
    let shared = 0;
    wa.forEach((w) => { if (wb.has(w)) shared += 1; });
    return shared / wa.size >= 0.7;
  }

  function renderHarrisStory(article) {
    const comments = state.data.comments.filter((c) => c.articleId === article.id);
    const body = article.body || [];
    const closing = body.length ? body[body.length - 1] : "";
    const openingAll = body.slice(0, -1);
    const opening = openingAll.length > 1 && introRepeatsDek(openingAll[0], article.dek) ? openingAll.slice(1) : openingAll;
    const classroom = article.classroom || null;
    return `
      ${privacy()}
      ${desktopChrome()}
      ${mobileChrome()}
      <article class="magazine harris-story">
        <figure class="magazine-hero harris-portrait" data-harris-portrait>
          <img src="assets/harris-portrait.jpg" alt="Harris Wyllie, founder and editor of THE BELL." data-harris-photo>
          <figcaption>Harris Wyllie, founder and editor of THE BELL.</figcaption>
        </figure>
        <div class="magazine-column">
          <p class="issue-folio">Issue 01 · week of 25 January 2027 · Cover story</p>
          <div class="label-chip">SCHOOL REPORT · COVER STORY</div>
          <h1 class="page-title">${esc(article.title)}</h1>
          <p class="standfirst">${esc(article.dek)}</p>
          <p class="byline"><strong>Harris Wyllie · Founder and editor</strong> · ${esc(article.date)}</p>
          <div class="article-body lead-body">
            ${opening
              .map((paragraph) => {
                const awards = paragraph.includes("His awards include");
                return `${awards ? `<div class="harris-awards-split">` : ""}<p>${esc(paragraph)}</p>${
                  awards
                    ? `<div class="harris-story-photos">
                        <figure class="harris-heat-photo">
                          <img src="assets/braveheart-group.jpg" alt="Malcolm Braveheart leadership award 2026 group photograph.">
                          <figcaption>Malcolm Braveheart Challenge</figcaption>
                        </figure>
                        <figure class="harris-heat-photo">
                          <img src="assets/futurechef-certificate.jpg" alt="Springboard FutureChef school heat certificate for Harris Wyllie.">
                          <figcaption>Winner, Springboard FutureChef school heat 2026/2027</figcaption>
                        </figure>
                        <figure class="harris-heat-photo">
                          <img src="assets/harris-culinary.jpg" alt="A plated dish cooked by Harris Wyllie.">
                          <figcaption>Harris's cooking</figcaption>
                        </figure>
                      </div>
                    </div>`
                    : ""
                }`;
              })
              .join("")}
          </div>
          ${
            classroom
              ? `<section class="harris-classroom">
            <h2>${esc(classroom.heading)}</h2>
            <p>${esc(classroom.intro)}</p>
            ${(classroom.points || []).map((point) => `<p>${esc(point)}</p>`).join("")}
          </section>`
              : ""
          }
          ${closing ? `<div class="article-body"><p>${esc(closing)}</p></div>` : ""}
          ${
            Array.isArray(article.tips) && article.tips.length
              ? `<section class="harris-tips">
            <h2>Harris's 3 top tips</h2>
            <ol>
              ${article.tips.map((tip) => `<li>${esc(tip)}</li>`).join("")}
            </ol>
          </section>`
              : ""
          }
          ${adSlot("article")}
          <div class="rule-box">
            <h3>PRIVACY</h3>
            <p>Harris Wyllie is named as the founder and editor. No other pupil is named. The group photograph is from the Malcolm Braveheart Challenge.</p>
          </div>
          <div class="save-story">
            ${
              readSignup()
                ? `<button class="btn-ghost" type="button" data-save-story="${esc(article.id)}">${readSaved().some((item) => item.id === article.id) ? "Saved" : "Save this story"}</button>`
                : `<p class="meta">Sign up to save this story. <a href="/signup" data-link>Sign up / Register</a></p>`
            }
          </div>
          <p class="article-support"><a href="/support" data-link>Need advice? Talk to someone</a></p>
          <section class="comment-box">
            <h3>COMMENTS</h3>
            <p>Harris approves every comment before it appears. Harassment and disturbing comments are not published.</p>
            ${
              comments.length
                ? comments.map((c) => `<div class="comment-item">
                    <div class="comment-head"><strong>${esc(c.name)}</strong>${c.example ? `<span class="example-chip">EXAMPLE</span>` : ""}<span class="meta">Approved</span></div>
                    <p>${esc(c.body)}</p>
                  </div>`).join("")
                : `<p class="muted">No approved comments yet.</p>`
            }
            <form data-comment="${article.id}">
              <label>Name</label>
              <input name="name" maxlength="60" placeholder="Sample reader" value="${esc(readSignup() && readSignup().name ? readSignup().name : "")}">
              <label>Comment</label>
              <textarea name="body" maxlength="800" required placeholder="Write a sample comment"></textarea>
              <p><button class="btn-acid" type="submit">Send for approval</button></p>
              <p class="notice" data-comment-notice>${esc(state.notice)}</p>
            </form>
          </section>
        </div>
      </article>
      ${footer()}`;
  }

  function renderArticle(id) {
    const article = articleById(id);
    if (!article) return `${privacy()}${desktopChrome()}${mobileChrome()}<div class="page"><h1 class="page-title">Story not found</h1></div>`;
    if (article.coverStory || article.id === "harris-juniorpreneur") return renderHarrisStory(article);
    const comments = state.data.comments.filter((c) => c.articleId === article.id);
    const replies = state.data.rightOfReply.filter((r) => r.articleId === article.id);
    const media = mediaFor(article);
    const related = state.data.articles.filter((item) => item.id !== article.id);
    const paragraphs = article.body || [];
    const skipIntro = paragraphs.length > 1 && (introRepeatsDek(paragraphs[0], article.dek) || ["clubs", "fundraising", "questions", "write-for-the-bell"].includes(article.id));
    const shown = skipIntro ? paragraphs.slice(1) : paragraphs;
    const first = shown[0] || "";
    const second = shown[1] || "";
    const rest = shown.slice(2);
    const byline = article.contributor
      ? `<strong>${esc(article.contributorName || "Contributor")}</strong> · Founded and edited by Harris Wyllie`
      : `<strong>Harris Wyllie · Founder and editor</strong>`;
    return `
      ${privacy()}
      ${desktopChrome()}
      ${mobileChrome()}
      <article class="magazine">
        <figure class="magazine-hero">
          <img src="${esc(media.hero)}" alt="${esc(media.heroAlt)}">
          <figcaption>${(article.id === "clubs" || article.id === "fundraising" || article.id === "questions" || article.id === "harris-juniorpreneur" || article.id === "write-for-the-bell") ? "" : `<span class="example-chip">EXAMPLE</span> `}${esc(captionOnce(media.heroCaption))}</figcaption>
        </figure>
        <div class="magazine-column">
          <p class="issue-folio">Issue 01 · week of 25 January 2027 · ${esc(article.type)}</p>
          <div class="example-chip">${article.example ? "EXAMPLE STORY · NOT A REAL REPORT" : "SCHOOL REPORT"}</div>
          <div class="label-chip">SCHOOL REPORT · ${esc(article.type)}</div>
          <h1 class="page-title">${esc(article.title)}</h1>
          <p class="standfirst">${esc(article.dek)}</p>
          <p class="byline">${byline} · ${esc(article.date)} · ${esc(article.readMins)} min read</p>
          <div class="article-body lead-body">
            <p>${esc(first || "")}</p>
            ${second ? `${String(second).trim() === String(media.subhead || "").trim() ? "" : `<h2>${esc(media.subhead)}</h2>`}<p>${esc(second)}</p>` : ""}
          </div>
          <blockquote class="pull-quote">${esc(media.pull)}</blockquote>
          ${adSlot("article")}
          ${
            media.photo
              ? `<div class="photo-split">
            ${photoFigure(media.photo, media.photoAlt, media.photoCaption)}
            <div class="article-body">
              ${rest.map((p) => `<p>${esc(p)}</p>`).join("")}
            </div>
          </div>`
              : `<div class="article-body">${rest.map((p) => `<p>${esc(p)}</p>`).join("")}</div>`
          }
          ${media.audioSrc ? `<section class="listen-card article-audio"><div class="example-chip">${article.example ? "EXAMPLE" : "AUDIO"}</div><h3>Story audio</h3><audio controls src="${esc(media.audioSrc)}"></audio></section>` : ""}
          ${media.videoSrc ? `<figure class="article-video"><video controls playsinline preload="metadata" src="${esc(media.videoSrc)}"></video><figcaption>${esc(media.videoCaption || "Contributor video. Photos of pupils are only used with consent.")}</figcaption></figure>` : ""}
          <section class="related-row">
            <h2>Related stories</h2>
            <div class="related-grid">
              ${related.map((item) => `<a class="story-card" href="/article/${item.slug}" data-link>
                <div class="example-chip">${item.example ? "EXAMPLE" : "SCHOOL REPORT"}</div>
                <h3>${esc(item.title)}</h3>
                <p class="meta">${esc(item.dek)}</p>
              </a>`).join("")}
            </div>
          </section>
          <div class="rule-box">
            <h3>PRIVACY</h3>
            <p>Photos of pupils are only used with consent. The EXAMPLE photos here show places and objects only. Consent is required before anyone’s name or photo is used.</p>
          </div>
          ${
            article.rightOfReply || replies.length
              ? `<div class="rule-box">
                  <h3>RIGHT OF REPLY</h3>
                  <p>A right of reply is always offered, with a clear deadline.</p>
                  ${replies
                    .map(
                      (r) => `<p><strong>${esc(r.offeredTo)}</strong><br>Deadline: ${esc(r.deadline)}<br>Status: ${esc(r.status)}<br>${esc(r.notes)}</p>`
                    )
                    .join("")}
                </div>`
              : ""
          }
          <div class="save-story">
            ${
              readSignup()
                ? `<button class="btn-ghost" type="button" data-save-story="${esc(article.id)}">${readSaved().some((item) => item.id === article.id) ? "Saved" : "Save this story"}</button>`
                : `<p class="meta">Sign up to save this story. <a href="/signup" data-link>Sign up / Register</a></p>`
            }
          </div>
          <p class="article-support"><a href="/support" data-link>Need advice? Talk to someone</a></p>
          ${adSlot("article")}
          <section class="comment-box">
            <h3>COMMENTS</h3>
            <p>Harris approves every comment before it appears. Harassment and disturbing comments are not published.</p>
            ${
              comments.length
                ? comments.map((c) => `<div class="comment-item">
                    <div class="comment-head"><strong>${esc(c.name)}</strong>${c.example ? `<span class="example-chip">EXAMPLE</span>` : ""}<span class="meta">Approved</span></div>
                    <p>${esc(c.body)}</p>
                  </div>`).join("")
                : `<p class="muted">No approved comments yet.</p>`
            }
            <form data-comment="${article.id}">
              <label>Name</label>
              <input name="name" maxlength="60" placeholder="Sample reader" value="${esc(readSignup() && readSignup().name ? readSignup().name : "")}">
              <label>Comment</label>
              <textarea name="body" maxlength="800" required placeholder="Write a sample comment"></textarea>
              <p><button class="btn-acid" type="submit">Send for approval</button></p>
              <p class="notice" data-comment-notice>${esc(state.notice)}</p>
            </form>
          </section>
        </div>
      </article>
      ${footer()}`;
  }

  function renderListPage(title, intro, inner) {
    return `${privacy()}${desktopChrome(title.toLowerCase())}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">${esc(title)}</h1>
        <p class="dek">${esc(intro)}</p>
        ${adSlot("banner")}
        ${inner}
      </div>${footer()}`;
  }

  function renderNews() {
    const articles = state.data.articles || [];
    const cover = articles.find((article) => article.coverStory || article.id === "harris-juniorpreneur");
    const rest = articles.filter((article) => article !== cover);
    const invite = rest.find((article) => article.id === "write-for-the-bell");
    const ordered = (invite ? [invite] : []).concat(cover ? [cover] : []).concat(rest.filter((article) => article !== invite));
    return renderListPage(
      "News",
      "School report stories and the cover story.",
      `<div class="news-list">${ordered.map(storyCard).join("")}</div>`
    );
  }

  function renderPolls() {
    return renderListPage(
      "Polls",
      "Have your say on the issues that matter to our school community.",
      state.data.polls.map((p) => pollBlock(p)).join("")
    );
  }

  function renderUpdates() {
    return renderListPage(
      "Short updates",
      "Quicker notes between weekly issues. Every item below is sample content.",
      tipBox() +
        state.data.updates
          .map(
            (u) => `<article class="panel" style="margin:12px 0">
            <h3>${esc(u.title)}</h3>
            <p class="meta">${esc(u.date)}</p>
            <p>${esc(u.body)}</p>
          </article>`
          )
          .join("")
    );
  }

  function publishBanner() {
    return `<section class="publish-box">
      <div class="example-chip">CONTRIBUTORS</div>
      <h3>Publish Your News®</h3>
      <p class="dek">Send a story for Harris to review. Nothing appears on the site until he approves it.</p>
      <p><a class="btn-acid" href="/publish" data-link>Publish Your News®</a></p>
    </section>`;
  }

  function tipBox() {
    return `<section class="tip-box" id="tip-box">
      <h3>Send a tip or idea</h3>
      <p class="dek">Harris reads every idea.</p>
      <form data-tip>
        <label>Name, if you want to add one</label>
        <input name="name" maxlength="60" placeholder="Optional" value="${esc(readSignup() && readSignup().name ? readSignup().name : "")}">
        <label>Tip or idea</label>
        <textarea name="idea" maxlength="800" required placeholder="A club, a fundraising idea, or a constructive question"></textarea>
        <p><button class="btn-acid" type="submit">Send</button></p>
        <p class="notice" data-tip-notice>${esc(state.tipNotice)}</p>
      </form>
    </section>`;
  }

  const WATCH_EPISODES = [
    {
      id: "w-clubs",
      icon: "clubs",
      title: "Clubs pupils want to start",
      duration: "0:42",
      description: "A graphic sequence showing how a club idea is collected, checked, and turned into a story.",
      frames: [
        { kicker: "01 · IDEA", line: "A club idea arrives. No name is needed." },
        { kicker: "02 · CHECK", line: "Harris checks the idea before anything is written." },
        { kicker: "03 · STORY", line: "The idea becomes a SCHOOL REPORT graphic." },
      ],
    },
    {
      id: "w-fund",
      icon: "fundraise",
      title: "Fundraising ideas",
      duration: "0:38",
      description: "A graphic sequence showing how a fundraising idea is shown, with a clear way to get involved.",
      frames: [
        { kicker: "01 · IDEA", line: "A fundraising idea is written as a sample." },
        { kicker: "02 · HOW", line: "The card shows a clear way to get involved." },
        { kicker: "03 · STORY", line: "The idea stays labelled EXAMPLE." },
      ],
    },
    {
      id: "w-questions",
      icon: "questions",
      title: "Constructive questions",
      duration: "0:45",
      description: "A graphic sequence showing a constructive question, a right of reply, and a clear deadline.",
      frames: [
        { kicker: "01 · QUESTION", line: "A constructive question is set out clearly." },
        { kicker: "02 · REPLY", line: "A right of reply is always offered." },
        { kicker: "03 · DEADLINE", line: "The reply has a clear deadline." },
      ],
    },
  ];

  const LISTEN_EPISODES = [
    {
      id: "l-editor",
      title: "Editor note",
      duration: 16,
      description: "A short sample note from the founder and editor. Generated tones only. No recording of a person.",
    },
    {
      id: "l-clubs",
      title: "Club ideas this month",
      duration: 18,
      description: "A short sample listen card about collecting club ideas. Generated tones only.",
    },
    {
      id: "l-reply",
      title: "Questions and a right of reply",
      duration: 14,
      description: "A short sample listen card about constructive questions. Generated tones only.",
    },
  ];

  function formatTime(total) {
    const seconds = Math.max(0, Math.floor(total));
    const mins = Math.floor(seconds / 60);
    const rest = String(seconds % 60).padStart(2, "0");
    return `${mins}:${rest}`;
  }

  function watchThumb(episode) {
    return `<div class="watch-thumb-art" aria-hidden="true">
      <div class="watch-grid-bg"></div>
      <div class="watch-mark">${wordmark("sm")}</div>
      ${ICONS[episode.icon]}
      <div class="watch-caption">SCHOOL REPORT</div>
    </div>`;
  }

  function renderWatch() {
    const cards = WATCH_EPISODES.map((episode) => `
      <article class="watch-card" data-watch-card="${episode.id}">
        <div class="watch-stage" data-watch-stage="${episode.id}">
          ${watchThumb(episode)}
          <button class="play watch-play" type="button" data-watch="${episode.id}" aria-label="Play ${esc(episode.title)}">▶</button>
          <span class="watch-duration">${esc(episode.duration)}</span>
        </div>
        <div class="example-chip">EXAMPLE</div>
        <div class="label-chip">THE BELL. WATCH</div>
        <h3>${esc(episode.title)}</h3>
        <p class="meta">${esc(episode.duration)} · Graphic sequence</p>
        <p class="dek">${esc(episode.description)}</p>
      </article>`).join("");
    return renderListPage(
      "Watch",
      "Three graphic episodes. Each play control runs a short animated sequence on this page. No photos or videos of people are used.",
      `<div class="watch-grid">${cards}</div>`
    );
  }

  function listenWave() {
    return `<div class="listen-wave" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<span style="--i:${i}"></span>`).join("")}</div>`;
  }

  function renderListen() {
    const cards = LISTEN_EPISODES.map((episode) => `
      <article class="listen-card" data-listen-card="${episode.id}">
        <div class="listen-top">
          <button class="play" type="button" data-listen="${episode.id}" aria-label="Play ${esc(episode.title)}">▶</button>
          <div>
            <div class="example-chip">EXAMPLE</div>
            <div class="label-chip">THE BELL. LISTEN</div>
            <h3>${esc(episode.title)}</h3>
            <p class="dek">${esc(episode.description)}</p>
          </div>
        </div>
        ${listenWave()}
        <div class="listen-time"><span data-listen-elapsed="${episode.id}">0:00</span><span>${formatTime(episode.duration)}</span></div>
      </article>`).join("");
    return renderListPage(
      "Listen",
      "Three short sample episodes. Play and pause use generated tones and a moving waveform. No recording of a person is used.",
      `<div class="listen-list">${cards}</div>`
    );
  }

  function stopWatch() {
    if (player.watchTimer) {
      clearInterval(player.watchTimer);
      player.watchTimer = null;
    }
    player.watchId = null;
  }

  function stopListen(reset) {
    if (player.listenTimer) {
      clearInterval(player.listenTimer);
      player.listenTimer = null;
    }
    if (player.toneTimer) {
      clearInterval(player.toneTimer);
      player.toneTimer = null;
    }
    player.listenPlaying = false;
    if (reset) {
      player.listenId = null;
      player.listenElapsed = 0;
    }
    document.querySelectorAll(".listen-card").forEach((card) => card.classList.remove("is-playing"));
  }

  function paintListen() {
    document.querySelectorAll("[data-listen]").forEach((button) => {
      const id = button.dataset.listen;
      const card = document.querySelector(`[data-listen-card="${id}"]`);
      const elapsed = document.querySelector(`[data-listen-elapsed="${id}"]`);
      const active = player.listenId === id;
      const shown = active ? player.listenElapsed : 0;
      if (elapsed) elapsed.textContent = formatTime(shown);
      button.textContent = active && player.listenPlaying ? "❚❚" : "▶";
      if (card) card.classList.toggle("is-playing", active && player.listenPlaying);
    });
  }

  function beep() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!player.audio) player.audio = new Ctx();
      if (player.audio.state === "suspended") player.audio.resume();
      const osc = player.audio.createOscillator();
      const gain = player.audio.createGain();
      const episodeIndex = Math.max(0, [...LISTEN_EPISODES, ...ARTICLE_CLIPS].findIndex((item) => item.id === player.listenId));
      osc.type = "square";
      osc.frequency.value = 196 + episodeIndex * 36 + (Math.floor(player.listenElapsed) % 4) * 18;
      gain.gain.value = 0.035;
      osc.connect(gain);
      gain.connect(player.audio.destination);
      osc.start();
      osc.stop(player.audio.currentTime + 0.09);
    } catch (err) {}
  }

  function startListen(id) {
    const episode = listenEpisode(id);
    if (!episode) return;
    stopWatch();
    if (player.listenId === id && player.listenPlaying) {
      player.listenElapsed += (Date.now() - player.listenStarted) / 1000;
      stopListen(false);
      paintListen();
      return;
    }
    const resumeSame = player.listenId === id && player.listenElapsed > 0;
    stopListen(false);
    if (!resumeSame) player.listenElapsed = 0;
    player.listenId = id;
    player.listenPlaying = true;
    player.listenStarted = Date.now();
    beep();
    player.toneTimer = setInterval(beep, 420);
    player.listenTimer = setInterval(() => {
      const current = player.listenElapsed + (Date.now() - player.listenStarted) / 1000;
      const elapsedNode = document.querySelector(`[data-listen-elapsed="${id}"]`);
      if (elapsedNode) elapsedNode.textContent = formatTime(Math.min(current, episode.duration));
      if (current >= episode.duration) {
        stopListen(true);
        paintListen();
      }
    }, 200);
    paintListen();
  }

  function startWatch(id) {
    const episode = WATCH_EPISODES.find((item) => item.id === id);
    const stage = document.querySelector(`[data-watch-stage="${id}"]`);
    if (!episode || !stage) return;
    stopListen(false);
    stopWatch();
    document.querySelectorAll("[data-watch-stage]").forEach((node) => {
      const other = WATCH_EPISODES.find((item) => item.id === node.dataset.watchStage);
      if (!other) return;
      node.innerHTML = `${watchThumb(other)}<button class="play watch-play" type="button" data-watch="${other.id}" aria-label="Play ${esc(other.title)}">▶</button><span class="watch-duration">${esc(other.duration)}</span>`;
      node.classList.remove("is-playing");
    });
    player.watchId = id;
    let frame = 0;
    const paint = () => {
      const current = episode.frames[frame];
      stage.classList.add("is-playing");
      stage.innerHTML = `<div class="watch-frame">
        <div class="watch-grid-bg"></div>
        <div class="example-chip">EXAMPLE</div>
        <div class="label-chip">${esc(current.kicker)}</div>
        <div class="watch-frame-art">${ICONS[episode.icon]}</div>
        <p>${esc(current.line)}</p>
        <div class="watch-progress"><span style="width:${((frame + 1) / episode.frames.length) * 100}%"></span></div>
      </div>`;
    };
    paint();
    player.watchTimer = setInterval(() => {
      frame += 1;
      if (frame >= episode.frames.length) {
        stopWatch();
        stage.classList.remove("is-playing");
        stage.innerHTML = `${watchThumb(episode)}<button class="play watch-play" type="button" data-watch="${episode.id}" aria-label="Play ${esc(episode.title)}">▶</button><span class="watch-duration">${esc(episode.duration)}</span>`;
        return;
      }
      paint();
    }, 2200);
  }

  function publishedCovers() {
    const s = state.data.settings;
    return [
      {
        id: "01",
        issueLabel: s.issueLabel || "Issue 01",
        week: s.issueWeek || ("week of " + s.issueDate),
        date: s.issueDate,
      },
    ];
  }

  function coverIndexFromQuery() {
    const covers = publishedCovers();
    const wanted = new URLSearchParams(location.search).get("issue") || "";
    const found = covers.findIndex((cover) => cover.id === wanted || cover.issueLabel.toLowerCase() === wanted.toLowerCase());
    return found >= 0 ? found : 0;
  }

  function currentCoverIndex() {
    const covers = publishedCovers();
    if (state.coverIndex == null) state.coverIndex = coverIndexFromQuery();
    if (state.coverIndex < 0 || state.coverIndex >= covers.length) state.coverIndex = 0;
    return state.coverIndex;
  }

  const BURNS_POEM_STANZAS = [
    [
      "Is there for honest Poverty",
      "That hings his head, an' a' that;",
      "The coward-slave, we pass him by,",
      "We dare be poor for a' that!",
      "For a' that, an' a' that.",
      "Our toils obscure an' a' that,",
      "The rank is but the guinea's stamp,",
      "The Man's the gowd for a' that.",
    ],
    [
      "What though on hamely fare we dine,",
      "Wear hoddin grey, an' a that;",
      "Gie fools their silks, and knaves their wine;",
      "A Man's a Man for a' that:",
      "For a' that, and a' that,",
      "Their tinsel show, an' a' that;",
      "The honest man, tho' e'er sae poor,",
      "Is king o' men for a' that.",
    ],
    [
      "Ye see yon birkie ca'd a lord,",
      "Wha struts, an' stares, an' a' that,",
      "Tho' hundreds worship at his word,",
      "He's but a coof for a' that.",
      "For a' that, an' a' that,",
      "His ribband, star, an' a' that,",
      "The man o' independent mind,",
      "He looks an' laughs at a' that.",
    ],
    [
      "A Prince can mak a belted knight,",
      "A marquis, duke, an' a' that!",
      "But an honest man's aboon his might –",
      "Guid faith, he mauna fa' that!",
      "For a' that, an' a' that,",
      "Their dignities, an' a' that,",
      "The pith o' Sense an' pride o' Worth",
      "Are higher rank than a' that.",
    ],
    [
      "Then let us pray that come it may,",
      "As come it will for a' that,",
      "That Sense and Worth, o'er a' the earth",
      "Shall bear the gree an' a' that.",
      "For a' that, an' a' that,",
      "It's comin yet for a' that,",
      "That Man to Man the warld o'er",
      "Shall brithers be for a' that.",
    ],
  ];

  function burnsThistle() {
    return `<svg class="burns-mark burns-thistle" viewBox="0 0 48 64" aria-hidden="true">
      <path d="M24 60 V34" fill="none" stroke="#E6FF00" stroke-width="2"/>
      <path d="M24 42 C16 40 12 34 14 28" fill="none" stroke="#E6FF00" stroke-width="2"/>
      <path d="M24 42 C32 40 36 34 34 28" fill="none" stroke="#E6FF00" stroke-width="2"/>
      <path d="M24 28 C18 24 16 16 20 12 C22 18 24 20 24 28 Z" fill="#E6FF00"/>
      <path d="M24 28 C30 24 32 16 28 12 C26 18 24 20 24 28 Z" fill="#E6FF00"/>
      <path d="M24 26 C20 18 22 10 24 6 C26 10 28 18 24 26 Z" fill="#ffffff"/>
      <circle cx="24" cy="30" r="3.5" fill="#0A0A0C" stroke="#E6FF00" stroke-width="1.5"/>
    </svg>`;
  }

  function burnsHaggis() {
    return `<svg class="burns-mark burns-haggis" viewBox="0 0 64 48" aria-hidden="true">
      <ellipse cx="32" cy="40" rx="26" ry="5" fill="none" stroke="#E6FF00" stroke-width="2"/>
      <path d="M18 30 C18 18 24 12 32 12 C40 12 46 18 46 30 C46 36 40 38 32 38 C24 38 18 36 18 30 Z" fill="#E6FF00"/>
      <path d="M28 13 C30 8 34 8 36 13" fill="none" stroke="#ffffff" stroke-width="2"/>
      <path d="M24 24 H40 M23 29 H41" fill="none" stroke="#0A0A0C" stroke-width="1.6"/>
    </svg>`;
  }

  function burnsWhisky() {
    return `<svg class="burns-mark burns-whisky" viewBox="0 0 40 64" aria-hidden="true">
      <rect x="15" y="3" width="10" height="7" rx="1" fill="#E6FF00"/>
      <rect x="17" y="10" width="6" height="9" fill="#ffffff"/>
      <path d="M11 21 H29 L32 29 V57 H8 V29 Z" fill="none" stroke="#E6FF00" stroke-width="2"/>
      <rect x="12" y="34" width="16" height="14" fill="#E6FF00"/>
      <text x="20" y="44" text-anchor="middle" font-size="6.2" font-family="Archivo, sans-serif" font-weight="800" fill="#0A0A0C">WHISKY</text>
    </svg>`;
  }

  function burnsMarks() {
    return `<div class="burns-marks" aria-hidden="true">
      ${burnsThistle()}
      ${burnsHaggis()}
      ${burnsWhisky()}
    </div>`;
  }

  function renderBurnsPoem() {
    return `${privacy()}${desktopChrome()}${mobileChrome()}
      <article class="magazine burns-poem">
        <figure class="magazine-hero burns-poem-hero">
          <div class="burns-poem-art">
            <div class="burns-tartan" aria-hidden="true"></div>
            ${burnsMarks()}
            <p class="burns-poem-art-label">Burns Night · 25 January · thistle, tartan, haggis and whisky</p>
          </div>
          <figcaption>Drawn for THE BELL. A cultural Burns Night nod for Issue 01.</figcaption>
        </figure>
        <div class="magazine-column">
          <p class="issue-folio">Issue 01 · week of 25 January 2027 · Burns Night poem</p>
          <div class="label-chip">SCHOOL REPORT · POEM</div>
          <h1 class="page-title">A Man's a Man for a' That</h1>
          <p class="standfirst">Robert Burns</p>
          <p class="byline"><strong>Robert Burns</strong> · Public domain poem for Burns Night</p>
          <blockquote class="pull-quote">The Man's the gowd for a' that.</blockquote>
          <div class="poem-body">
            ${BURNS_POEM_STANZAS.map((stanza) => `<p class="poem-stanza">${stanza.map((line) => esc(line)).join("<br>")}</p>`).join("")}
          </div>
          <p class="poem-back"><a class="btn-ghost" href="/cover" data-link>Back to the front cover</a></p>
        </div>
      </article>
      ${footer()}`;
  }

  function coverSheet(cover) {
    const s = state.data.settings;
    const stories = ["clubs", "fundraising", "questions"].map((id) => state.data.articles.find((article) => article.id === id)).filter(Boolean);
    const [a, b, c] = stories;
    return `<article class="cover-page cover-sheet">
        <div class="cover-top"><span>DIGITAL WEEKLY · ${esc(cover.week).toUpperCase()}</span><span class="btn-acid">DIGITAL ONLY</span></div>
        <div style="margin:22px 0 8px">${wordmark("xl")}</div>
        <p class="cover-issue">${esc(cover.issueLabel)} · ${esc(cover.week)}</p>
        <div class="cover-rule"></div>
        <div class="cover-tag"><span class="tagline">${esc(s.tagline).toUpperCase()}</span><span>FOUNDED AND EDITED BY ${esc(s.editor).toUpperCase()}</span></div>
        <div class="cover-cat"><span><span class="red"></span> ■ SCHOOL REPORT</span><span>THE ONLY CATEGORY</span></div>
        <aside class="burns-nod">
          <div class="burns-tartan" aria-hidden="true"></div>
          ${burnsMarks()}
          <div class="burns-copy">
            <p class="burns-kicker">Burns Night · 25 January</p>
            <p class="burns-line"><a href="/burns" data-link>A Man's a Man for a' That</a></p>
            <p class="burns-click"><a href="/burns" data-link>Click here</a></p>
            <p class="burns-by">Robert Burns · thistle, tartan, haggis and whisky</p>
          </div>
        </aside>
        <section class="cover-feature">
          <a class="cover-feature-link" href="/article/harris-juniorpreneur" data-link>
            <div class="cover-feature-grid">
              <div class="cover-feature-copy">
                <h1 class="cover-feature-head">Harris Wyllie launches his new business venture</h1>
                <p class="cover-feature-line">Under the Your News® Juniorpreneur programme</p>
                <p class="cover-feature-line">Exciting times ahead with National 5s just round the corner.</p>
              </div>
              <figure class="cover-portrait" data-cover-portrait>
                <img src="assets/harris-portrait.jpg" alt="Harris Wyllie, founder and editor of THE BELL." data-harris-photo>
                <figcaption>Harris Wyllie</figcaption>
              </figure>
            </div>
            <span class="cover-read-cta">Read the article →</span>
          </a>
        </section>
        <div class="cover-stories">
          <div>
            <p class="cover-secondary-label">Also in this issue</p>
            ${a ? `<div class="cover-item"><div class="cover-num">01</div><div class="cover-head cover-head-secondary">${esc(a.title).toUpperCase()}</div></div>` : ""}
            ${b ? `<div class="cover-item"><div class="cover-num">02</div><div class="cover-head cover-head-secondary">${esc(b.title).toUpperCase()}</div></div>` : ""}
            ${c ? `<div class="cover-item"><div class="cover-num">03</div><div class="cover-head cover-head-secondary">${esc(c.title).toUpperCase()}</div></div>` : ""}
            <div class="cover-item"><div class="cover-num">04</div><div class="cover-head cover-head-secondary"><a href="/burns" data-link>A MAN'S A MAN FOR A' THAT</a></div></div>
          </div>
        </div>
        <div class="also-grid">
          <div><div class="label-chip">SCHOOL REPORT</div><h3>SHORT UPDATES BETWEEN ISSUES</h3></div>
          <div><div class="label-chip">SCHOOL REPORT</div><h3>LIVE POLLS ON CLUBS AND FUNDRAISING</h3></div>
          <div><div class="label-chip">SCHOOL REPORT</div><h3>RIGHT OF REPLY, WITH A CLEAR DEADLINE</h3></div>
        </div>
        ${adSlot("banner")}
        <div class="cover-foot" style="margin-top:28px">
          <span>WEBSITE · iOS APP · ANDROID APP</span>
          <span>PRIVATE TEST · NOT A LAUNCH</span>
        </div>
      </article>`;
  }

  function renderCover() {
    const covers = publishedCovers();
    const index = currentCoverIndex();
    const current = covers[index];
    const first = covers[covers.length - 1];
    const atFirst = index === covers.length - 1;
    const endNote = state.coverEndNotice || (atFirst ? `${first.issueLabel} is the first cover` : "");
    return `${privacy()}${desktopChrome()}${mobileChrome()}
      <div class="cover-viewer" data-cover-viewer>
        <div class="cover-viewer-bar">
          <button class="cover-arrow" type="button" data-cover-step="-1" aria-label="Later cover">← Later</button>
          <div class="cover-viewer-status">
            <p class="cover-position">${index + 1} of ${covers.length}</p>
            <p class="cover-position-issue">${esc(current.issueLabel)} · ${esc(current.week)}</p>
            <p class="cover-viewer-hint">Swipe, or use the arrows, to move between covers. The latest cover opens first.</p>
          </div>
          <button class="cover-arrow" type="button" data-cover-step="1" aria-label="Earlier cover">Earlier →</button>
        </div>
        <p class="cover-end" data-cover-end ${endNote ? "" : "hidden"}>${esc(endNote)}</p>
        <div class="cover-viewport">
          <div class="cover-track" style="transform: translateX(-${index * 100}%)">
            ${covers.map((cover) => `<div class="cover-slide">${coverSheet(cover)}</div>`).join("")}
          </div>
        </div>
        <section class="cover-archive-block">
          <p class="home-support-label">Covers archive</p>
          <h2>Published covers</h2>
          <p>Published covers are listed newest first. Digital only.</p>
          ${coversArchive()}
          <p class="cover-archive-link"><a class="btn-ghost" href="/covers" data-link>Open the covers archive</a></p>
        </section>
        <p style="margin-top:16px"><a class="btn-ghost" href="/" data-link>Back to THE BELL.</a></p>
      </div>
      ${footer()}`;
  }

  function coversArchive() {
    const covers = publishedCovers();
    return `<div class="cover-archive">
      ${covers
        .map(
          (cover, index) => `<a class="cover-slot ${index === 0 ? "is-current" : ""}" href="/cover" data-link>
        <span class="cover-kicker">${index === 0 ? "Latest cover" : "Earlier cover"}</span>
        <strong>${esc(cover.issueLabel)}</strong>
        <span>${esc(cover.week)}</span>
        <span>Digital only</span>
      </a>`
        )
        .join("")}
    </div>`;
  }

  function weekCoverSection() {
    const s = state.data.settings;
    return `<section class="week-cover">
      <p class="home-support-label">This week's cover</p>
      <h2>${esc(s.issueLabel)} · week of ${esc(s.issueDate)}</h2>
      <p>Digital weekly cover. Digital only. The cover viewer opens on the latest cover.</p>
      <div class="week-cover-actions">
        <a class="btn-acid" href="/cover" data-link>Open this week's cover</a>
        <a class="btn-ghost" href="/covers" data-link>Covers archive</a>
      </div>
      ${coversArchive()}
    </section>`;
  }

  function stepCover(delta) {
    const covers = publishedCovers();
    const index = currentCoverIndex();
    const next = index + delta;
    if (next < 0) {
      state.coverEndNotice = "This is the latest cover";
      render();
      return;
    }
    if (next >= covers.length) {
      state.coverEndNotice = `${covers[covers.length - 1].issueLabel} is the first cover`;
      render();
      return;
    }
    state.coverIndex = next;
    state.coverEndNotice = "";
    render();
  }

  function bindCoverViewer() {
    const viewer = app.querySelector("[data-cover-viewer]");
    if (!viewer || viewer.dataset.bound === "yes") return;
    viewer.dataset.bound = "yes";
    let startX = 0;
    let startY = 0;
    let tracking = false;
    viewer.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.target.closest("button, a")) return;
      startX = event.clientX;
      startY = event.clientY;
      tracking = true;
    });
    viewer.addEventListener("pointerup", (event) => {
      if (!tracking) return;
      tracking = false;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
      stepCover(dx < 0 ? 1 : -1);
    });
    viewer.addEventListener("pointercancel", () => {
      tracking = false;
    });
  }

  function pilotSection() {
    return `<section class="pilot-section pilot-with-photo">
      <div class="pilot-copy">
        <p class="home-support-label">Pilot project</p>
        <h2>Launchpad and pilot</h2>
        <p>Paisley Grammar School is the launchpad and pilot for THE BELL., with a plan to roll out to schools across Scotland and beyond.</p>
      </div>
      <img class="pilot-photo" src="assets/harris-portrait.jpg" alt="Harris Wyllie, founder and editor of THE BELL.">
    </section>`;
  }

  function renderCovers() {
    return `${privacy()}${desktopChrome()}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Covers archive</h1>
        <p class="dek">Published covers, newest first. The latest cover is Issue 01, week of 25 January 2027. Digital only.</p>
        ${adSlot("banner")}
        ${weekCoverSection()}
      </div>${footer()}`;
  }

  function renderAbout() {
    return renderListPage(
      "How THE BELL. will run",
      "Harris’s decisions.",
      `${pilotSection()}<div class="rule-box"><h3>DECISIONS</h3>
        <p>Tagline: More than just school news.</p>
        <p>The front cover is digital weekly. Issue 01 is the week of 25 January 2027.</p>
        <p>First stories: clubs and after-school activities; fundraising ideas; constructive questions with a right of reply; short updates.</p>
        <p>Harris writes everything at the start and is the founder and editor.</p>
        <p>Photos only with clear consent. Graphic icons are used until then.</p>
        <p>Teachers will be told early.</p>
        <p>Social: Instagram and TikTok, for ideas and recommendations. Accounts are not live here.</p>
        <p>Comments: Harris approves every comment. No harassment or disturbing comments.</p>
        <p>Right of reply: always offered, with a clear deadline.</p>
        <p>Privacy: consent before using anyone’s name or photo.</p>
        <p>This business venture is funded by the Your News® Juniorpreneur programme.</p>
      </div>`
    );
  }

  function readSignup() {
    try {
      const raw = localStorage.getItem(SIGNUP_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      return null;
    }
  }

  function schoolHomeCard() {
    return `<a class="school-home-card" href="/school" data-link>
      <img class="school-home-photo" src="assets/school-profile.jpg" alt="Paisley Grammar School, external view of the main entrance.">
      <p class="home-support-label">School profile</p>
      <h2>Paisley Grammar School</h2>
      <p>Paisley. Stories, clubs and interview requests.</p>
    </a>`;
  }

  function readFollowSchool() {
    return localStorage.getItem(FOLLOW_KEY) === "paisley-grammar";
  }

  function awardPhoto(src, alt, caption) {
    return `<figure class="award-photo">
      <img src="${src}" alt="${esc(alt)}" data-award-photo>
      <div class="award-placeholder" data-award-placeholder hidden>
        ${wordmark("sm")}
        <span>Photograph to follow</span>
      </div>
      <figcaption>${esc(caption)}</figcaption>
    </figure>`;
  }

  function awardsSection(compact) {
    return `<section class="awards-section">
      <div class="awards-intro">
        ${awardPhoto("assets/harris-portrait.jpg", "Harris Wyllie, founder and editor of THE BELL.", "Harris Wyllie, founder and editor of THE BELL.")}
        <div class="awards-intro-copy">
          <p class="home-support-label">Editor's awards</p>
          <h2>Harris Wyllie</h2>
          <p class="awards-line">An aspiring entrepreneur with a vision to achieve goals.</p>
          <p class="awards-note">Harris Wyllie is the founder and editor of THE BELL. No other pupil is named here.</p>
        </div>
      </div>
      <ol class="awards-list">
        <li>Communicator of the Year</li>
        <li>Malcolm Braveheart leadership award 2026</li>
        <li>Winner, Springboard FutureChef school heat 2026/2027</li>
        <li>Chef of the Month, November 2026</li>
      </ol>
      <div class="awards-heat">
        <h3>Malcolm Braveheart leadership award 2026</h3>
        <div class="awards-photos awards-photos-single">
          ${awardPhoto("assets/braveheart-group.jpg", "Malcolm Braveheart leadership award 2026 group photograph.", "Malcolm Braveheart leadership award 2026. Harris Wyllie is the founder and editor. No other pupil is named.")}
        </div>
      </div>
      <div class="awards-heat">
        <h3>Winner, Springboard FutureChef school heat 2026/2027</h3>
        <div class="awards-photos awards-photos-single">
          ${awardPhoto("assets/futurechef-certificate.jpg", "Springboard FutureChef school heat certificate for Harris Wyllie.", "Winner, Springboard FutureChef school heat 2026/2027")}
        </div>
      </div>
      ${compact ? `<p><a class="btn-acid" href="/awards" data-link>Editor's awards</a></p>` : ""}
    </section>`;
  }

  function renderAwards() {
    return `${privacy()}${desktopChrome("awards")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Editor's awards</h1>
        <p class="dek">Awards for Harris Wyllie, founder and editor of THE BELL.</p>
        ${adSlot("banner")}
        ${awardsSection(false)}
      </div>${footer()}`;
  }

  function renderAspirations() {
    return `${privacy()}${desktopChrome()}${mobileChrome()}
      <div class="page aspirations-page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Editorial aspirations</h1>
        <div class="article-body aspirations-copy">
          <p>Harris Wyllie is the founder and editor of THE BELL. He is an aspiring entrepreneur with a vision to achieve goals.</p>
          <p>THE BELL. is a digital school magazine made by pupils, for pupils. He wants it to be professional, with a bit of edge.</p>
          <p>Paisley Grammar School is the launchpad and pilot, with a plan to roll out to schools across Scotland and beyond.</p>
          <p>National 5s are just round the corner.</p>
        </div>
        ${awardsSection(false)}
      </div>${footer()}`;
  }

  function showAwardPlaceholders() {
    app.querySelectorAll("img[data-award-photo]").forEach((img) => {
      const fail = () => {
        img.hidden = true;
        const placeholder = img.parentElement && img.parentElement.querySelector("[data-award-placeholder]");
        if (placeholder) placeholder.hidden = false;
      };
      if (img.complete && img.naturalWidth === 0) fail();
      else img.addEventListener("error", fail, { once: true });
    });
  }

  function showHarrisPortrait() {
    app.querySelectorAll("img[data-harris-photo]").forEach((img) => {
      const figure = img.closest("[data-harris-portrait], [data-cover-portrait]");
      const reveal = () => {
        if (figure) figure.hidden = false;
      };
      const hide = () => {
        if (figure) figure.hidden = true;
      };
      if (img.complete && img.naturalWidth > 0) reveal();
      else if (img.complete) hide();
      else {
        img.addEventListener("load", reveal, { once: true });
        img.addEventListener("error", hide, { once: true });
      }
    });
  }

  function supportSignpost() {
    return `<section class="home-support">
      <p class="home-support-label">Advice</p>
      <h2>Need advice? Talk to someone</h2>
      <p>If you need advice, trusted services are here to listen.</p>
      <a href="/support" data-link>Open advice and support</a>
    </section>`;
  }

  function downloadAppsSection(hideTitle) {
    return `<section class="apps-box" id="download-apps">
      ${hideTitle ? "" : "<h2>Download the apps</h2>"}
      <div class="apps-download">
        <a class="btn-acid apps-download-btn" href="/ios" data-link>Download iOS</a>
        <a class="btn-acid apps-download-btn" href="/android" data-link>Download Android</a>
      </div>
    </section>`;
  }

  function signupNameParts(saved) {
    if (!saved) return { firstName: "", surname: "" };
    if (saved.firstName || saved.surname) return { firstName: saved.firstName || "", surname: saved.surname || "" };
    const parts = String(saved.name || "").trim().split(/\s+/);
    return { firstName: parts[0] || "", surname: parts.slice(1).join(" ") };
  }

  function renderSignup() {
    const saved = readSignup();
    const draft = state.signupDraft || saved || {};
    const names = signupNameParts(draft);
    const role = draft.role || "";
    const yearGroup = draft.yearGroup || "";
    const school = draft.school || "Paisley Grammar School";
    return `${privacy()}${desktopChrome("signup")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Sign up / Sign in</h1>
        <p class="dek">No password is collected.</p>
        ${saved ? "" : `<p class="meta">Already signed up on this phone? Your account is saved on this phone only. If you signed up on a different phone, sign up again here.</p>`}
        ${adSlot("banner")}
        <form class="form-card" data-signup novalidate>
          <label>First name</label>
          <input name="firstName" maxlength="40" required placeholder="First name" value="${esc(names.firstName)}">
          <label>Surname</label>
          <input name="surname" maxlength="40" required placeholder="Surname" value="${esc(names.surname)}">
          <label>Email</label>
          <input name="email" type="email" maxlength="120" required placeholder="sample@example.com" value="${esc(draft.email || "")}">
          <label>School</label>
          <input name="school" maxlength="80" required value="${esc(school)}">
          <p class="meta signup-pilot-note">Paisley Grammar School is a pilot. All other schools will be rolled out in due course.</p>
          <fieldset class="role-set">
            <legend>I am a</legend>
            <label class="role-option"><input type="radio" name="role" value="pupil" ${role === "pupil" ? "checked" : ""} required data-signup-role> Pupil</label>
            <label class="role-option"><input type="radio" name="role" value="parent" ${role === "parent" ? "checked" : ""} data-signup-role> Parent / guardian / caregiver</label>
            <label class="role-option"><input type="radio" name="role" value="staff" ${role === "staff" ? "checked" : ""} data-signup-role> Staff</label>
            <label class="role-option"><input type="radio" name="role" value="other" ${role === "other" ? "checked" : ""} data-signup-role> Other</label>
          </fieldset>
          <div data-year-group ${role === "pupil" ? "" : "hidden"}>
            <label>Year group</label>
            <select name="yearGroup">
              <option value="">Choose a year group</option>
              ${["S1", "S2", "S3", "S4", "S5", "S6"].map((year) => `<option value="${year}" ${yearGroup === year ? "selected" : ""}>${year}</option>`).join("")}
            </select>
          </div>
          <div data-role-other ${role === "other" ? "" : "hidden"}>
            <label>Please specify</label>
            <input name="roleOther" maxlength="80" placeholder="Please specify" value="${esc(draft.roleOther || "")}">
          </div>
          <p><button class="btn-acid" type="submit">Sign up</button></p>
          <p class="notice" data-signup-notice>${esc(state.signupNotice)}</p>
        </form>
        ${
          saved
            ? `<div class="rule-box"><h3>SIGNED UP</h3><p>${esc(saved.name)} · ${esc(saved.email)} · ${esc(roleLabel(saved.role))}</p><p class="meta">No password is collected.</p><p><a class="btn-acid" href="/account" data-link>My account</a></p></div>`
            : ""
        }
        <p><a href="/apps" data-link>Download the apps</a></p>
      </div>${footer()}`;
  }

  const REELS = [
    { id: "r-clubs", motion: "clubs", caption: "Club ideas pupils want to start. A sample reel, not a film of people." },
    { id: "r-fund", motion: "fund", caption: "Fundraising ideas, and a clear way to get involved." },
    { id: "r-ask", motion: "questions", caption: "Constructive questions, with a right of reply and a deadline." },
    { id: "r-updates", motion: "updates", caption: "Short updates between weekly issues." },
    { id: "r-issue", motion: "issue", caption: "Issue 01 is the weekly cover for the week of 25 January 2027." },
  ];

  function reelMotion(kind) {
    if (kind === "fund") {
      return `<div class="motion-stage motion-fund" aria-hidden="true"><span class="coin"></span><span class="coin delay"></span><span class="bar-rise"></span></div>`;
    }
    if (kind === "questions") {
      return `<div class="motion-stage motion-questions" aria-hidden="true"><span class="q-card"></span><span class="reply-card"></span></div>`;
    }
    if (kind === "updates") {
      return `<div class="motion-stage motion-updates" aria-hidden="true"><span class="note"></span><span class="note delay"></span><span class="note delay-2"></span></div>`;
    }
    if (kind === "issue") {
      return `<div class="motion-stage motion-issue" aria-hidden="true"><span class="issue-square"></span><span class="issue-line"></span></div>`;
    }
    return `<div class="motion-stage motion-clubs" aria-hidden="true"><span class="tile"></span><span class="tile delay"></span><span class="lens"></span></div>`;
  }

  function renderReels() {
    const cards = REELS.map((reel, index) => `
      <article class="reel-card">
        ${reelMotion(reel.motion)}
        <div class="reel-copy">
          <div class="example-chip">EXAMPLE</div>
          <div class="label-chip">SCHOOL REPORT</div>
          <h2>${esc(reel.caption)}</h2>
          <p class="meta">Silent graphic reel · ${index + 1} of ${REELS.length} · Swipe up for the next reel</p>
        </div>
      </article>`).join("");
    return `${privacy()}${desktopChrome("reels")}${mobileChrome()}
      <div class="reels-page ${state.reelPaused ? "is-paused" : ""}">
        <div class="reels-toolbar">
          <div>
            <div class="label-chip">SCHOOL REPORT</div>
            <h1>Reels</h1>
          </div>
          <button class="btn-acid" type="button" data-reel-toggle>${state.reelPaused ? "Play" : "Pause"}</button>
        </div>
        ${adSlot("banner")}
        <div class="reels-feed">${cards}</div>
      </div>
      ${footer()}`;
  }

  function renderApps() {
    return `${privacy()}${desktopChrome("apps")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Download the apps</h1>
        ${adSlot("banner")}
        ${downloadAppsSection(true)}
        ${socialRow()}
        <p style="margin-top:16px"><a href="/signup" data-link>Sign up / Register</a></p>
      </div>${footer()}`;
  }

  function renderReview() {
    return `${privacy()}
      <div class="page">
        ${wordmark("lg")}
        <p class="dek">${esc(state.data.settings.tagline)}</p>
        <h1 class="page-title">THE BELL. website and apps</h1>
        ${adSlot("banner")}
        <p>This is the website and the iOS and Android app layouts. It is not a launch. Nothing has been submitted to the App Store or Google Play. The address is thebell.school.</p>
        <div class="review-grid">
          <a class="review-card" href="/" data-link><div class="label-chip">WEBSITE</div><h3>Desktop, tablet and mobile web</h3><p class="meta">Resize the window, or open on a phone.</p></a>
          <a class="review-card" href="/ios" data-link><div class="label-chip">iOS</div><h3>iPhone-style app screen</h3><p class="meta">Installable web prototype. Not an App Store build.</p></a>
          <a class="review-card" href="/android" data-link><div class="label-chip">ANDROID</div><h3>Samsung-style app screen</h3><p class="meta">Installable web prototype. Not a Play listing.</p></a>
          <a class="review-card" href="/cover" data-link><div class="label-chip">ISSUE 01</div><h3>Digital front cover</h3><p class="meta">25 January 2027 · Harris’s tagline</p></a>
          <a class="review-card" href="/about" data-link><div class="label-chip">RULES</div><h3>Harris’s decisions</h3><p class="meta">Comments, privacy, consent, right of reply.</p></a>
          <a class="review-card" href="/signup" data-link><div class="label-chip">SIGN UP</div><h3>Register</h3><p class="meta">Name, email, and role. No password is collected.</p></a>
          <a class="review-card" href="/apps" data-link><div class="label-chip">APPS</div><h3>Download the apps</h3><p class="meta">Download iOS and Download Android.</p></a>
        </div>
      </div>${footer()}`;
  }

  function phoneStory(article) {
    return `<a href="/article/${article.slug}" data-link class="story-card" style="display:block;margin-top:8px">
      <div class="label-chip">SCHOOL REPORT</div>
      <h3>${esc(article.title)}</h3>
    </a>`;
  }

  function renderIos() {
    const lead = state.data.articles[0];
    const poll = state.data.polls[0];
    const tab = state.phoneTab;
    let body = "";
    if (tab === "home") {
      body = `
        <div class="phone-cat">■ SCHOOL REPORT</div>
        <a class="phone-hero" href="/article/${lead.slug}" data-link>
          <div class="breaking-chip">EXAMPLE</div>
          ${storyArt(lead)}
          <h2>${esc(lead.title)}</h2>
          <p class="meta">By ${esc(state.data.settings.editor)} · 4 min read</p>
        </a>
        <div style="margin-top:10px">${pollBlock(poll, true)}</div>
        <div class="story-pair" style="margin-top:10px">
          ${state.data.articles.slice(1, 3).map((a) => `<a class="story-card" href="/article/${a.slug}" data-link>${icon(a.icon)}<h3>${esc(a.title)}</h3></a>`).join("")}
        </div>`;
    } else if (tab === "discover") {
      body = state.data.articles.map(phoneStory).join("");
    } else if (tab === "polls") {
      body = state.data.polls.map((p) => pollBlock(p, true)).join("");
    } else {
      body = `<div class="story-card">${icon("watch")}<h3>EXAMPLE watch card</h3><p class="meta">Graphic only. No photos of people.</p></div>`;
    }
    return `${privacy()}
      <div class="device-stage">
        <div>
          <div class="phone">
            <div class="phone-status"><span>9:41</span><span>●●●</span></div>
            <div class="masthead" style="padding:4px 14px 0">
              ${wordmark("sm")}
              <div class="masthead-right"><span>🔔</span><span class="cat-pill" style="padding:4px 7px">HW</span></div>
            </div>
            <div class="phone-body">${body}</div>
            <nav class="phone-nav">
              <button data-phone-tab="home" class="${tab === "home" ? "active" : ""}">Home</button>
              <button data-phone-tab="discover" class="${tab === "discover" ? "active" : ""}">Discover</button>
              <button data-phone-tab="polls" class="${tab === "polls" ? "active" : ""}">Polls</button>
            </nav>
          </div>
          ${adSlot("banner")}
          <div class="device-label">iOS APP · IPHONE</div>
          <p class="meta" style="text-align:center"><a href="/review" data-link>Back</a></p>
        </div>
      </div>
      ${footer()}`;
  }

  function renderAndroid() {
    const tab = state.phoneTab;
    let body = "";
    if (tab === "home" || tab === "reels") {
      body = `
        <div class="phone-cat">■ SCHOOL REPORT</div>
        <div class="story-pair" style="margin-top:8px">
          <div class="story-card">${icon("clubs")}<div class="label-chip">SCHOOL REPORT</div><h3>EXAMPLE: Club ideas pupils want to start</h3></div>
          <div class="story-card">${icon("questions")}<div class="label-chip">SCHOOL REPORT</div><h3>EXAMPLE: Constructive questions, with reply</h3></div>
        </div>
        <h3 style="font-family:'Archivo Black',sans-serif;margin:14px 0 6px">Latest Stories</h3>
        ${state.data.articles.map(phoneStory).join("")}`;
    } else if (tab === "discover") {
      body = state.data.updates.map((u) => `<div class="story-card" style="margin-top:8px"><h3>${esc(u.title)}</h3></div>`).join("");
    } else {
      body = state.data.polls.map((p) => pollBlock(p, true)).join("");
    }
    return `${privacy()}
      <div class="device-stage">
        <div>
          <div class="phone android">
            <div class="phone-status"><span>9:41</span><span>▣ ▴ ▮</span></div>
            <div class="masthead" style="padding:4px 14px 0">
              <button class="menu-btn" style="display:inline-block" data-phone-tab="discover">☰</button>
              ${wordmark("sm")}
              <span class="android-badge">ANDROID</span>
            </div>
            <div class="phone-body">${body}</div>
            <nav class="phone-nav">
              <button data-phone-tab="home" class="${tab === "home" ? "active" : ""}">Home</button>
              <button data-phone-tab="discover" class="${tab === "discover" ? "active" : ""}">Discover</button>
              <button data-phone-tab="polls" class="${tab === "polls" ? "active" : ""}">Polls</button>
            </nav>
          </div>
          ${adSlot("banner")}
          <div class="device-label">ANDROID APP · SAMSUNG</div>
          <p class="meta" style="text-align:center"><a href="/review" data-link>Back</a></p>
        </div>
      </div>
      ${footer()}`;
  }

  function renderEditor() {
    location.replace("index.html");
  }

  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const QUEUE_SEED = {
    submissions: [
      {
        id: "ex-story-1",
        example: true,
        status: "pending",
        headline: "EXAMPLE: Chess club after school",
        text: "EXAMPLE STORY: A sample contributor idea for a chess club after school. No real pupil is named. This stays in the approval queue until Harris checks it.",
        name: "Sample contributor",
        photo: "media/example-club-equipment.jpg",
        photoName: "EXAMPLE photo of club equipment",
        audio: "",
        audioName: "",
        video: "",
        videoName: "",
        createdAt: "2026-12-20T12:00:00.000Z",
      },
      {
        id: "ex-story-2",
        example: true,
        status: "pending",
        headline: "EXAMPLE: Quiz night fundraising idea",
        text: "EXAMPLE STORY: A sample contributor idea for a quiz night. This is not a real fundraiser. Harris reviews every submission before anything appears.",
        name: "",
        photo: "media/example-art-materials.jpg",
        photoName: "EXAMPLE photo of art materials",
        audio: "",
        audioName: "",
        video: "",
        videoName: "",
        createdAt: "2026-12-20T12:10:00.000Z",
      },
    ],
    tips: [
      {
        example: true,
        id: "ex-tip-1",
        name: "Sample reader",
        idea: "EXAMPLE TIP: A coding club after school. Sample idea for the queue.",
        savedAt: "2026-12-20T12:20:00.000Z",
        status: "pending",
      },
      {
        example: true,
        id: "ex-tip-2",
        name: "",
        idea: "EXAMPLE TIP: More outdoor activities. Sample idea for the queue.",
        savedAt: "2026-12-20T12:25:00.000Z",
        status: "pending",
      },
    ],
    concerns: [
      {
        example: true,
        id: "ex-concern-1",
        raiser: "pupil",
        about: "safety",
        onBehalf: false,
        what: "EXAMPLE: Sample concern about a pupil's safety or wellbeing. No real person is named.",
        when: "Sample date",
        contact: "",
        savedAt: "2026-12-20T12:40:00.000Z",
        status: "new",
      },
    ],
    interviews: [
      {
        example: true,
        id: "ex-interview-1",
        firstName: "Sample",
        surname: "Pupil",
        name: "Sample Pupil",
        role: "pupil",
        yearGroup: "S3",
        topic: "EXAMPLE: Clubs pupils want to start. Sample interview request for the queue.",
        preference: "writing",
        email: "sample.pupil@example.com",
        nameOk: "no",
        school: "Paisley Grammar School",
        status: "pending",
        savedAt: "2026-12-20T12:40:00.000Z",
      },
    ],
    signups: [
      {
        example: true,
        name: "Sample pupil",
        email: "pupil@example.com",
        role: "pupil",
        savedAt: "2026-12-20T12:30:00.000Z",
      },
      {
        example: true,
        name: "Sample parent",
        email: "parent@example.com",
        role: "parent",
        savedAt: "2026-12-20T12:35:00.000Z",
      },
    ],
  };

  function refreshExampleQueue(key, seedList) {
    const list = readJson(key, null);
    if (!Array.isArray(list) || !list.length) {
      writeJson(key, seedList);
      return;
    }
    let changed = false;
    seedList.forEach((seedItem) => {
      const index = list.findIndex((item) => item.id === seedItem.id && item.example);
      if (index === -1) return;
      list[index] = Object.assign({}, seedItem, { status: list[index].status || seedItem.status });
      changed = true;
    });
    if (changed) writeJson(key, list);
  }

  function ensureQueueSeed() {
    if (!localStorage.getItem(SUBMISSIONS_KEY)) writeJson(SUBMISSIONS_KEY, QUEUE_SEED.submissions);
    else refreshExampleQueue(SUBMISSIONS_KEY, QUEUE_SEED.submissions);
    const tips = readJson(TIP_KEY, null);
    if (!Array.isArray(tips) || !tips.length) writeJson(TIP_KEY, QUEUE_SEED.tips);
    else refreshExampleQueue(TIP_KEY, QUEUE_SEED.tips);
    const signups = readJson(SIGNUPS_KEY, null);
    if (!Array.isArray(signups) || !signups.length) {
      const existing = readSignup();
      const list = QUEUE_SEED.signups.slice();
      if (existing && existing.email) list.unshift({ ...existing, example: false });
      writeJson(SIGNUPS_KEY, list);
    }
    const interviews = readJson(INTERVIEWS_KEY, null);
    if (!Array.isArray(interviews) || !interviews.length) writeJson(INTERVIEWS_KEY, QUEUE_SEED.interviews);
    else refreshExampleQueue(INTERVIEWS_KEY, QUEUE_SEED.interviews);
    const concerns = readJson(CONCERNS_KEY, null);
    if (!Array.isArray(concerns) || !concerns.length) writeJson(CONCERNS_KEY, QUEUE_SEED.concerns);
    else refreshExampleQueue(CONCERNS_KEY, QUEUE_SEED.concerns);
  }

  function readConcerns() {
    ensureQueueSeed();
    const list = readJson(CONCERNS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function readPoliceReports() {
    const list = readJson(POLICE_REPORTS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function readLostReports() {
    const list = readJson(LOST_THEFT_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function lostKindLabel(kind) {
    if (kind === "found") return "Found item";
    if (kind === "theft") return "Theft";
    return "Lost item";
  }

  function concernRaiserLabel(value) {
    if (value === "pupil") return "Pupil";
    if (value === "parent") return "Parent or carer";
    if (value === "adult") return "Trusted adult";
    if (value === "staff") return "Staff";
    if (value === "other") return "Other";
    return value || "";
  }

  function concernAboutLabel(value) {
    if (value === "safety") return "A pupil's safety or wellbeing";
    if (value === "staff") return "Teachers or school staff";
    return value || "";
  }

  function concernStatusLabel(status) {
    if (status === "reviewing") return "Reviewing";
    if (status === "closed") return "Closed";
    return "New";
  }

  function readInterviews() {
    ensureQueueSeed();
    const list = readJson(INTERVIEWS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function preferenceLabel(value) {
    if (value === "person") return "In person";
    if (value === "video") return "Video";
    if (value === "audio") return "Audio";
    if (value === "writing") return "In writing";
    return value || "";
  }

  function readSubmissions() {
    ensureQueueSeed();
    const list = readJson(SUBMISSIONS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function readTips() {
    ensureQueueSeed();
    const list = readJson(TIP_KEY, []);
    if (!Array.isArray(list)) return [];
    let changed = false;
    const normalised = list.map((tip, index) => {
      const next = { ...tip };
      if (!next.id) {
        next.id = "tip-" + index + "-" + String(next.savedAt || Date.now());
        changed = true;
      }
      if (!next.status) {
        next.status = "pending";
        changed = true;
      }
      return next;
    });
    if (changed) writeJson(TIP_KEY, normalised);
    return normalised;
  }

  function readSaved() {
    const list = readJson(SAVED_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function roleLabel(role, roleOther) {
    if (role === "pupil") return "Pupil";
    if (role === "parent") return "Parent / guardian / caregiver";
    if (role === "staff") return "Staff";
    if (role === "other") return roleOther ? "Other · " + roleOther : "Other";
    return role || "";
  }

  function accountDetails(account) {
    const names = signupNameParts(account);
    return `
      <p><strong>${esc(account.name || (names.firstName + " " + names.surname).trim())}</strong></p>
      <p>First name: ${esc(names.firstName || "Not given")}</p>
      <p>Surname: ${esc(names.surname || "Not given")}</p>
      <p>Email: ${esc(account.email || "")}</p>
      <p>School: ${esc(account.school || "Not given")}</p>
      <p>I am a: ${esc(roleLabel(account.role, account.roleOther))}</p>
      ${account.role === "pupil" ? `<p>Year group: ${esc(account.yearGroup || "Not given")}</p>` : ""}`;
  }

  function statusLabel(status) {
    if (status === "approved") return "approved";
    if (status === "rejected") return "not approved";
    if (status === "removed") return "removed";
    return "waiting for Harris";
  }

  function belongsToAccount(item, account) {
    if (!account || !item || item.example) return false;
    if (item.fromAccount) return true;
    if (item.accountEmail && item.accountEmail === account.email) return true;
    if (item.name && account.name && item.name === account.name) return true;
    return !item.example;
  }

  function renderAccount() {
    const account = readSignup();
    if (!account) {
      return `${privacy()}${desktopChrome("account")}${mobileChrome()}
        <div class="page">
          <div class="label-chip">SCHOOL REPORT</div>
          <h1 class="page-title">My account</h1>
          <p class="dek">Sign up to open your portal. No password is collected.</p>
          ${adSlot("banner")}
          <p><a class="btn-acid" href="/signup" data-link>Sign up / Register</a></p>
          <p class="portal-support"><a href="/support" data-link>Need advice? Talk to someone</a></p>
        </div>${footer()}`;
    }
    const store = readStore();
    const stories = readSubmissions().filter((item) => belongsToAccount(item, account));
    const tips = readTips().filter((item) => belongsToAccount(item, account));
    const comments = store.comments.filter((item) => belongsToAccount(item, account));
    const saved = readSaved();
    return `${privacy()}${desktopChrome("account")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">My account</h1>
        <p class="dek">No password is collected.</p>
        ${adSlot("banner")}
        <div class="rule-box">
          <h3>YOUR ACCOUNT</h3>
          ${accountDetails(account)}
          <p class="meta">Harris still approves every story, comment and tip before anything is treated as approved.</p>
          <p class="portal-support"><a href="/support" data-link>Need advice? Talk to someone</a></p>
        </div>
        <section class="concern-private account-police">
          <h2>Report abuse and welfare concerns to the police</h2>
          <p>If you have an abuse or welfare concern, including where it involves teachers or other school staff, you can report it privately here so that it can be passed to the police. Reports are recorded with the date and time, are never published in THE BELL., and are reviewed by the founder and editor, who has a support network of advisors to advise accordingly. We will acknowledge your email as soon as possible and email you back with options.</p>
          <p><button class="btn-acid" type="button" data-police-report-open>Report to the police</button></p>
          ${
            state.policeReportOpen
              ? `<form class="form-card" data-police-report>
                  <label>What happened?</label>
                  <textarea name="what" maxlength="2000" required placeholder="Say what happened. You do not have to give a name.">${esc((state.policeReportDraft && state.policeReportDraft.what) || "")}</textarea>
                  <label>When did it happen?</label>
                  <input name="when" maxlength="80" required placeholder="A date, or roughly when" value="${esc((state.policeReportDraft && state.policeReportDraft.when) || "")}">
                  <label>Contact, if you want a reply</label>
                  <input name="contact" maxlength="120" placeholder="Optional. You can leave this blank." value="${esc((state.policeReportDraft && state.policeReportDraft.contact) || "")}">
                  <p class="meta">You can make this report anonymously. A name is not required.</p>
                  <p><button class="btn-acid" type="submit">Send</button></p>
                </form>`
              : ""
          }
          <p class="notice">${esc(state.policeReportNotice)}</p>
        </section>
        <section class="portal-block">
          <h2>Your stories</h2>
          ${
            stories.length
              ? stories
                  .map(
                    (item) => `<article class="queue-item">
                      <div class="status-${item.status === "pending" ? "pending" : item.status}">${esc(statusLabel(item.status))}</div>
                      <h3>${esc(item.headline)}</h3>
                      <p>${esc(item.text)}</p>
                      ${item.status === "approved" ? `<p><a href="/article/pub-${esc(item.id)}" data-link>Open the approved story</a></p>` : ""}
                    </article>`
                  )
                  .join("")
              : `<p class="muted">No stories submitted yet. <a href="/publish" data-link>Publish Your News®</a></p>`
          }
        </section>
        <section class="portal-block">
          <h2>Your tips</h2>
          ${
            tips.length
              ? tips
                  .map(
                    (tip) => `<article class="queue-item">
                      <div class="status-${tip.status === "pending" ? "pending" : tip.status}">${esc(statusLabel(tip.status))}</div>
                      <p>${esc(tip.idea)}</p>
                    </article>`
                  )
                  .join("")
              : `<p class="muted">No tips sent yet.</p>`
          }
        </section>
        <section class="portal-block">
          <h2>Your comments</h2>
          ${
            comments.length
              ? comments
                  .map(
                    (comment) => `<article class="queue-item">
                      <div class="status-${comment.status === "pending" ? "pending" : comment.status}">${esc(statusLabel(comment.status))}</div>
                      <p>${esc(comment.body)}</p>
                      <p class="meta">${esc(commentStoryTitle(comment.articleId))}</p>
                    </article>`
                  )
                  .join("")
              : `<p class="muted">No comments sent yet.</p>`
          }
        </section>
        <section class="portal-block">
          <h2>Saved stories</h2>
          ${
            saved.length
              ? saved
                  .map(
                    (item) => `<article class="queue-item">
                      <h3>${esc(item.title)}</h3>
                      <p><a href="/article/${esc(item.slug)}" data-link>Open story</a></p>
                    </article>`
                  )
                  .join("")
              : `<p class="muted">No saved stories yet. Open a story and tap Save this story.</p>`
          }
        </section>
      </div>${footer()}`;
  }

  function readSignups() {
    ensureQueueSeed();
    const list = readJson(SIGNUPS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function formatWhen(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }

  function readFileData(file, maxBytes) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve(null);
        return;
      }
      if (file.size > maxBytes) {
        reject(new Error("That file is too large. Choose a smaller file."));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve({ name: file.name, data: String(reader.result || "") });
      reader.onerror = () => reject(new Error("The file could not be read."));
      reader.readAsDataURL(file);
    });
  }

  function compressPhoto(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        resolve(null);
        return;
      }
      if (!file.type.startsWith("image/")) {
        reject(new Error("Choose a photo file."));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const image = new Image();
        image.onload = () => {
          const max = 1200;
          const scale = Math.min(1, max / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const ctx = canvas.getContext("2d");
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve({ name: file.name, data: canvas.toDataURL("image/jpeg", 0.72) });
        };
        image.onerror = () => reject(new Error("The photo could not be read."));
        image.src = String(reader.result || "");
      };
      reader.onerror = () => reject(new Error("The photo could not be read."));
      reader.readAsDataURL(file);
    });
  }

  function growPublishStory(box) {
    const field = box || document.querySelector("[data-publish-story]");
    if (!field) return;
    field.style.height = "auto";
    field.style.height = Math.max(field.scrollHeight, 160) + "px";
  }

  function clearPublishPreviewUrls() {
    document.querySelectorAll("[data-preview-url]").forEach((el) => {
      const url = el.getAttribute("src") || "";
      if (url.startsWith("blob:")) URL.revokeObjectURL(url);
    });
  }

  function showPublishPreview() {
    const form = document.querySelector("[data-publish]");
    const preview = document.querySelector("[data-publish-preview-panel]");
    if (!form || !preview) return;
    const headline = form.headline.value.trim();
    const text = form.text.value;
    const name = form.name.value.trim();
    const photo = form.photo.files && form.photo.files[0];
    const audio = form.audio.files && form.audio.files[0];
    const video = form.video.files && form.video.files[0];
    clearPublishPreviewUrls();
    const photoUrl = photo ? URL.createObjectURL(photo) : "";
    const audioUrl = audio ? URL.createObjectURL(audio) : "";
    const videoUrl = video ? URL.createObjectURL(video) : "";
    preview.innerHTML = `<article class="magazine publish-preview-article">
      <div class="magazine-column">
        <p class="issue-folio">Preview · not submitted</p>
        <div class="label-chip">SCHOOL REPORT · CONTRIBUTOR STORY</div>
        <h1 class="page-title">${headline ? esc(headline) : "Headline"}</h1>
        <p class="byline"><strong>${name ? esc(name) : "Contributor"}</strong> · Founded and edited by Harris Wyllie</p>
        ${photoUrl ? `<figure class="photo-block"><img src="${photoUrl}" alt="Chosen photo preview" data-preview-url><figcaption>Chosen photo. Photos of pupils are only used with consent.</figcaption></figure>` : ""}
        <div class="article-body publish-preview-body"><p>${text ? esc(text).replace(/\n/g, "<br>") : "Story text"}</p></div>
        ${audioUrl ? `<section class="listen-card"><h3>Story audio</h3><audio controls src="${audioUrl}" data-preview-url></audio></section>` : ""}
        ${videoUrl ? `<figure class="article-video"><video controls src="${videoUrl}" data-preview-url></video><figcaption>Chosen video. Photos of pupils are only used with consent.</figcaption></figure>` : ""}
        <p class="publish-preview-back"><button class="btn-ghost" type="button" data-publish-back>Back to the form</button></p>
      </div>
    </article>`;
    preview.hidden = false;
    form.hidden = true;
    preview.scrollIntoView({ block: "start" });
  }

  function hidePublishPreview() {
    const form = document.querySelector("[data-publish]");
    const preview = document.querySelector("[data-publish-preview-panel]");
    clearPublishPreviewUrls();
    if (preview) {
      preview.hidden = true;
      preview.innerHTML = "";
    }
    if (form) form.hidden = false;
    growPublishStory();
    if (form) form.scrollIntoView({ block: "start" });
  }

  function renderPublish() {
    return `${privacy()}${desktopChrome("publish")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Publish Your News®</h1>
        <p class="dek">Send a story for Harris to review. Nothing appears on the site until he approves it.</p>
        ${adSlot("banner")}
        <form class="form-card" data-publish>
          <label>Headline</label>
          <input name="headline" maxlength="160" required placeholder="A short headline">
          <label>Story text</label>
          <textarea class="publish-story" name="text" maxlength="4000" required placeholder="Write the story" data-publish-story></textarea>
          <label>Photo, optional</label>
          <input name="photo" type="file" accept="image/*" data-publish-photo>
          <p class="notice photo-consent" data-photo-consent hidden>Photos of pupils are only used with consent.</p>
          <label>Audio, optional</label>
          <input name="audio" type="file" accept="audio/*">
          <label>Video, optional</label>
          <input name="video" type="file" accept="video/*">
          <label>Name, optional</label>
          <input name="name" maxlength="60" placeholder="Optional" value="${esc(readSignup() && readSignup().name ? readSignup().name : "")}">
          <p class="publish-preview-action"><button class="btn-ghost" type="button" data-publish-preview>Preview</button></p>
          <p><button class="btn-acid" type="submit">Send for approval</button></p>
          <p class="notice" data-publish-notice>${esc(state.publishNotice)}</p>
        </form>
        <div class="publish-preview" data-publish-preview-panel hidden></div>
      </div>${footer()}`;
  }

  function smaMedia(item) {
    return `
      ${item.photo ? `<figure class="sma-media"><img src="${esc(item.photo)}" alt="${esc(item.photoName || "Attached photo")}"><figcaption>${esc(item.photoName || "Attached photo")}</figcaption></figure>` : ""}
      ${item.audio ? `<p class="meta">${esc(item.audioName || "Attached audio")}</p><audio controls src="${esc(item.audio)}"></audio>` : ""}
      ${item.video ? `<p class="meta">${esc(item.videoName || "Attached video")}</p><video controls src="${esc(item.video)}"></video>` : ""}`;
  }

  function renderSmaSignIn() {
    return `<div class="sma-app sma-signin-app">
      <div class="privacy-bar">PRIVATE TEST · NOT A LAUNCH</div>
      <section class="sma-signin" aria-labelledby="sma-signin-title">
        <div class="sma-signin-brand">${wordmark("lg")}</div>
        <p class="sma-signin-kicker"><b></b>Private editor app</p>
        <h1 id="sma-signin-title">SMA sign-in</h1>
        <p class="sma-signin-lead">Only the editors of THE BELL. can open SMA.</p>
        <form class="sma-signin-form" data-sma-signin novalidate>
          <label for="sma-email">Email</label>
          <input id="sma-email" name="email" type="email" autocomplete="username" inputmode="email" required>
          <label for="sma-password">Password</label>
          <div class="sma-password-wrap">
            <input id="sma-password" name="password" type="password" autocomplete="current-password" required>
            <button class="sma-password-eye" type="button" data-sma-password-eye aria-controls="sma-password" aria-pressed="false" aria-label="Show password" title="Show password">
              <svg class="sma-eye-open" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg>
              <svg class="sma-eye-closed" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" hidden><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 4l16 16" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            </button>
          </div>
          <p><button class="btn-acid sma-signin-button" type="submit"${state.smaSignInBusy ? " disabled" : ""}>${state.smaSignInBusy ? "Signing in…" : "Sign in"}</button></p>
          <p class="notice sma-signin-notice" role="status" data-sma-signin-notice>${esc(state.smaSignInNotice)}</p>
          <p class="meta sma-signin-reset"><a href="sma-reset.html">Forgot password? Set a new one</a></p>
        </form>
        ${cloudOn ? "" : `<p class="meta sma-signin-note">Central storage is not connected yet.</p>`}
      </section>
    </div>`;
  }

  function smaStorageBar() {
    if (!cloudOn) {
      return `<div class="sma-session-bar"><span class="meta">Central storage is not connected yet. SMA is showing what is saved on this device.</span><button class="btn-ghost" type="button" data-sma-signout>Sign out</button></div>`;
    }
    const session = cloud.readSession();
    return `<div class="sma-session-bar"><span class="meta">Signed in as <strong>${esc(session ? session.email : "")}</strong></span><button class="btn-ghost" type="button" data-sma-refresh>Refresh queues</button><button class="btn-ghost" type="button" data-sma-signout>Sign out</button></div>`;
  }

  function killSwitchPanel() {
    const settings = cloudSettings || {};
    const offline = settings.kill_switch === true;
    const message = state.killMessageDraft !== null ? state.killMessageDraft : settings.offline_message || CLOUD_OFFLINE_DEFAULT;
    return `<section class="kill-switch ${offline ? "is-offline" : ""}" data-kill-switch>
      <h3>KILL SWITCH</h3>
      <p class="kill-state">The front of THE BELL. is <strong>${offline ? "OFFLINE" : "ONLINE"}</strong>.</p>
      <label for="kill-message">Explanation shown while THE BELL. is offline</label>
      <textarea id="kill-message" name="offlineMessage" maxlength="400" data-kill-message>${esc(message)}</textarea>
      <p class="meta">Leave the box empty to use: “${esc(CLOUD_OFFLINE_DEFAULT)}”</p>
      <div class="queue-actions">
        ${offline
          ? `<button class="btn-acid" type="button" data-kill-off>Bring THE BELL. back online</button><button class="btn-ghost" type="button" data-kill-save>Save explanation</button>`
          : `<button class="btn-acid kill-off-button" type="button" data-kill-on>Take the front of THE BELL. offline</button>`}
      </div>
      <p class="meta">When offline, every public page of the private test shows this explanation. SMA stays open for the signed-in editors.</p>
      ${cloudOn ? "" : `<p class="meta">Central storage is not connected yet, so the kill switch cannot reach other devices yet.</p>`}
    </section>`;
  }

  function simpleStatusLabel(status) {
    if (status === "reviewing") return "Reviewing";
    if (status === "closed") return "Closed";
    if (status === "approved") return "Approved";
    if (status === "rejected") return "Rejected";
    if (status === "seen") return "Seen";
    return "New";
  }

  function lostPanel() {
    const list = mergeQueue("lost", readLostReports());
    if (!list.length) return `<p class="muted">No lost, found or theft reports yet.</p>`;
    return list.map((item) => `<article class="queue-item sma-item">${deviceOnlyBadge(item)}
      <div class="status-${item.status === "closed" ? "closed" : item.status === "reviewing" ? "reviewing" : "new"}">${esc(simpleStatusLabel(item.status || "new")).toUpperCase()}${item.example ? " · EXAMPLE" : ""}</div>
      <h3>${esc(lostKindLabel(item.kind))}: ${esc(item.item)}</h3>
      ${item.where ? `<p class="meta">Where: ${esc(item.where)}</p>` : ""}
      ${item.when ? `<p class="meta">When: ${esc(item.when)}</p>` : ""}
      ${item.description ? `<p>${esc(item.description)}</p>` : ""}
      <p class="meta">${item.name ? esc(item.name) : "No name given"}${item.email ? " · " + esc(item.email) : ""} · ${esc(formatWhen(item.savedAt))}</p>
      <p class="meta">${item.listItem ? "Asked for it to be listed in THE BELL." : "Not to be listed in THE BELL."}</p>
      ${item._cloud && item.status !== "closed" ? `<div class="queue-actions">
        ${item.status !== "reviewing" ? `<button class="btn-acid" type="button" data-lost-action="reviewing" data-id="${esc(item._clientId)}">Mark reviewing</button>` : ""}
        <button class="btn-ghost" type="button" data-lost-action="closed" data-id="${esc(item._clientId)}">Close</button>
      </div>` : ""}
    </article>`).join("");
  }

  function advertsPanel() {
    const list = mergeQueue("advert", readAdverts());
    if (!list.length) return `<p class="muted">No advert bookings yet.</p>`;
    return `<p>Advert bookings are demonstrations. No payment is taken.</p>` + list.map((item) => `<article class="queue-item sma-item">${deviceOnlyBadge(item)}
      <div class="status-${item.status === "approved" ? "approved" : item.status === "rejected" ? "rejected" : "pending"}">${item.status === "approved" || item.status === "rejected" ? esc(simpleStatusLabel(item.status)).toUpperCase() : "NEW"}${item.example ? " · EXAMPLE" : ""}</div>
      <h3>${esc(item.name || "Advertiser")}</h3>
      ${item.text ? `<p>${esc(item.text)}</p>` : ""}
      ${item.image ? `<figure class="sma-media"><img src="${esc(item.image)}" alt="${esc(item.imageName || "Advert image")}"></figure>` : ""}
      <p class="meta">${esc(item.email || "")}${item.invoiceEmail && item.invoiceEmail !== item.email ? " · Invoice: " + esc(item.invoiceEmail) : ""}</p>
      <p class="meta">Starts ${esc(item.start || "")} · ${esc(item.days || "")} ${Number(item.days) === 1 ? "day" : "days"} · Total including VAT: £${esc(item.total || "")}</p>
      <p class="meta">${esc(formatWhen(item.savedAt))}${item.demonstration ? " · Demonstration booking, not paid" : ""}</p>
      ${item._cloud && (!item.status || item.status === "new") ? `<div class="queue-actions">
        <button class="btn-acid" type="button" data-advert-action="approved" data-id="${esc(item._clientId)}">Approve</button>
        <button class="btn-ghost" type="button" data-advert-action="rejected" data-id="${esc(item._clientId)}">Reject</button>
      </div>` : ""}
    </article>`).join("");
  }

  function donationsPanel() {
    const list = mergeQueue("donation", readDonations());
    if (!list.length) return `<p class="muted">No donations yet.</p>`;
    const total = list.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    return `<p>Donations are demonstrations. No payment is taken. ${list.length} recorded, £${esc(total.toFixed(2))} in total.</p>` + list.map((item) => `<article class="queue-item sma-item">${deviceOnlyBadge(item)}
      <div class="status-pending">DONATION${item.example ? " · EXAMPLE" : ""}</div>
      <h3>£${esc(item.amount || "")}</h3>
      <p class="meta">${item.name ? esc(item.name) : "No name given"}${item.email ? " · " + esc(item.email) : ""} · ${esc(item.method || "")}</p>
      <p class="meta">${esc(formatWhen(item.savedAt))}${item.demonstration ? " · Demonstration, not paid" : ""}</p>
    </article>`).join("");
  }

  // ---- SI Editor (v89): built-in suggestions for the editor, never publishes ----
  const SI_KEY = "the-bell-si-editor-v1";

  function readSiState() {
    const saved = readJsonSafe(SI_KEY, {});
    return saved && typeof saved === "object" ? saved : {};
  }

  function writeSiState(value) {
    try {
      writeJson(SI_KEY, value);
    } catch (err) {}
  }

  function siKey(kind, id) {
    return kind + ":" + id;
  }

  function siTidyText(value) {
    let text = String(value || "").replace(/\r/g, "");
    text = text
      .split("\n")
      .map((line) => line.replace(/[ \t]+/g, " ").trim())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    text = text.replace(/\s+([,.!?;:])/g, "$1");
    text = text.replace(/([,;:])(?=[^\s\d"])/g, "$1 ");
    text = text.replace(/([.!?])(?=[A-Z][a-z])/g, "$1 ");
    text = text.replace(/!{2,}/g, "!").replace(/\?{2,}/g, "?");
    text = text.replace(/(^|[.!?]\s+|\n)([a-z])/g, (m, before, ch) => before + ch.toUpperCase());
    text = text.replace(/\bi\b/g, "I").replace(/\bi'(m|ve|ll|d)\b/gi, (m, end) => "I'" + end.toLowerCase());
    if (text && !/[.!?"')\]]$/.test(text)) text += ".";
    return text;
  }

  function siTidyHeadline(value) {
    let text = String(value || "").replace(/\s+/g, " ").trim();
    text = text.replace(/\s+([,.!?;:])/g, "$1").replace(/!{2,}/g, "!").replace(/\?{2,}/g, "?");
    const letters = text.replace(/[^A-Za-z]/g, "");
    if (letters.length > 3 && letters === letters.toUpperCase()) text = text.toLowerCase();
    if (text) text = text.charAt(0).toUpperCase() + text.slice(1);
    text = text.replace(/\bi\b/g, "I");
    text = text.replace(/[.]+$/, "");
    return text;
  }

  const SI_UNKIND = ["stupid", "idiot", "ugly", "loser", "dumb", "fat", "shut up", "hate you", "nobody likes", "weirdo", "freak", "pathetic", "trash", "worst teacher", "worst pupil"];
  const SI_CLAIM = ["bully", "bullied", "stole", "stolen", "cheat", "cheated", "lied", "lying", "unfair", "banned", "punished", "accused", "broke the rules", "complaint"];
  const SI_NOT_NAMES = new Set(["The", "A", "An", "This", "That", "These", "Those", "We", "Our", "My", "I", "It", "He", "She", "They", "Example", "Sample", "Paisley", "Grammar", "School", "Bell", "Harris", "Wyllie", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday", "January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December", "Issue", "National", "More", "New", "Clubs", "Club", "Chess", "Quiz", "Sports", "Christmas", "Burns", "Scotland", "Scottish", "Mock", "Test", "Story"]);

  function siPossibleNames(text) {
    const found = new Set();
    const re = /\b([A-Z][a-z]{1,20})\s+([A-Z][a-z]{1,20})\b/g;
    let m;
    while ((m = re.exec(String(text || "")))) {
      if (SI_NOT_NAMES.has(m[1]) || SI_NOT_NAMES.has(m[2])) continue;
      found.add(m[1] + " " + m[2]);
    }
    return Array.from(found);
  }

  function siConsentGiven(names, store) {
    const consents = (store && store.consents) || [];
    return names.every((name) =>
      consents.some((record) => record.decision === "given" && String(record.subject || "").toLowerCase().includes(name.toLowerCase()))
    );
  }

  function siItems(submissions, comments, tips, interviews) {
    const list = [];
    submissions.filter((item) => item.status === "pending").forEach((item) =>
      list.push({ kind: "story", label: "Story", id: item.id, example: Boolean(item.example), headline: item.headline || "", text: item.text || "", item })
    );
    comments.filter((item) => item.status === "pending").forEach((item) =>
      list.push({ kind: "comment", label: "Comment", id: item.id, example: Boolean(item.example), headline: "", text: item.body || "", item })
    );
    tips.filter((item) => item.status === "pending").forEach((item) =>
      list.push({ kind: "tip", label: "Tip", id: item.id, example: Boolean(item.example), headline: "", text: item.idea || "", item })
    );
    interviews.filter((item) => item.status === "pending").forEach((item) =>
      list.push({ kind: "interview", label: "Interview request", id: item.id, example: Boolean(item.example), headline: "", text: item.topic || "", item })
    );
    return list;
  }

  function siSuggest(entry, store) {
    const headline = entry.kind === "story" ? siTidyHeadline(entry.headline) : "";
    const text = siTidyText(entry.text);
    const flags = [];
    const all = (entry.headline + " " + entry.text).toLowerCase();
    const names = siPossibleNames(entry.headline + ". " + entry.text);
    if (entry.kind === "interview") {
      if (entry.item.nameOk !== "yes") flags.push("They have not agreed for their name to be used. Do not name them in anything published.");
      else flags.push("Check consent is recorded before using their name or photo.");
    } else if (names.length && !siConsentGiven(names, store)) {
      flags.push("Possible pupil or staff name (" + names.join(", ") + "). Check consent is recorded before approval.");
    }
    if (entry.kind === "story" && (entry.item.photo || entry.item.video)) {
      flags.push("A photo or video is attached. Check consent for anyone shown before approval.");
    }
    const unkind = SI_UNKIND.filter((word) => all.includes(word));
    if (looksDisturbing(all)) flags.push("This may be unkind or disturbing. Check carefully before approval.");
    else if (unkind.length) flags.push("This may be unkind (" + unkind.join(", ") + "). Check carefully before approval.");
    if (entry.kind === "story" || entry.kind === "comment") {
      const claims = SI_CLAIM.filter((word) => all.includes(word));
      if (claims.length) {
        const replies = (store && store.rightOfReply) || [];
        const recorded = entry.kind === "story" ? Boolean(entry.item.rightOfReply) : false;
        if (!recorded && !replies.some((record) => record.articleId && record.articleId === "pub-" + entry.id)) {
          flags.push("It mentions " + claims.join(", ") + ". Check a right of reply has been offered before approval.");
        }
      }
    }
    if (/[\w.+-]+@[\w-]+\.[\w.]+|\b0\d{9,10}\b|\b\d{5}\s?\d{6}\b/.test(entry.headline + " " + entry.text)) {
      flags.push("It includes what looks like an email address or phone number. Remove personal contact details before approval.");
    }
    const changed = headline !== String(entry.headline || "") || text !== String(entry.text || "");
    return { headline, text, flags, changed };
  }

  function siPendingCount(submissions, comments, tips, interviews) {
    const si = readSiState();
    return siItems(submissions, comments, tips, interviews).filter((entry) => {
      const saved = si[siKey(entry.kind, entry.id)];
      return !(saved && saved.state === "ignored");
    }).length;
  }

  function siEditorPanel(submissions, comments, tips, interviews) {
    const store = readStore();
    const si = readSiState();
    const entries = siItems(submissions, comments, tips, interviews);
    const cards = entries
      .map((entry) => {
        const key = siKey(entry.kind, entry.id);
        const saved = si[key] || {};
        const suggestion = siSuggest(entry, store);
        const editing = state.siEditKey === key;
        const statusNote =
          saved.state === "accepted"
            ? `<p class="meta si-done">Suggestion accepted. It is still waiting for an editor to approve it.</p>`
            : saved.state === "edited"
              ? `<p class="meta si-done">Edited by the editor. It is still waiting for an editor to approve it.</p>`
              : saved.state === "ignored"
                ? `<p class="meta">Suggestion ignored.</p>`
                : "";
        const original =
          entry.kind === "story"
            ? `<p class="si-label">Headline now</p><p><strong>${esc(entry.headline)}</strong></p><p class="si-label">Text now</p><p>${esc(entry.text)}</p>`
            : `<p class="si-label">${entry.kind === "interview" ? "Topic now" : "Text now"}</p><p>${esc(entry.text)}</p>`;
        const suggested = suggestion.changed
          ? `${entry.kind === "story" ? `<p class="si-label">Suggested headline</p><p><strong>${esc(suggestion.headline)}</strong></p>` : ""}
             <p class="si-label">Suggested ${entry.kind === "interview" ? "topic" : "text"}</p><p>${esc(suggestion.text)}</p>`
          : `<p class="meta">The wording already looks tidy. No change suggested.</p>`;
        const editForm = editing
          ? `<form data-si-edit-form="${esc(key)}">
              ${entry.kind === "story" ? `<label>Headline</label><input name="headline" maxlength="160" required value="${esc(saved.headline || suggestion.headline || entry.headline)}">` : ""}
              <label>${entry.kind === "interview" ? "Topic" : "Text"}</label>
              <textarea name="text" maxlength="4000" required>${esc(saved.text || suggestion.text || entry.text)}</textarea>
              <div class="queue-actions">
                <button class="btn-acid" type="submit">Save edit</button>
                <button class="btn-ghost" type="button" data-si-cancel>Cancel</button>
              </div>
            </form>`
          : "";
        return `<article class="queue-item si-item" data-si-item="${esc(key)}">${deviceOnlyBadge(entry.item)}
          <div class="status-pending">${esc(entry.label).toUpperCase()} · AWAITING APPROVAL${entry.example ? " · EXAMPLE" : ""}</div>
          ${original}
          <div class="si-suggestion">
            <p class="si-label si-heading">SI suggestion</p>
            ${suggested}
          </div>
          ${
            suggestion.flags.length
              ? `<div class="si-flags"><p class="si-label">Check before approval</p><ul>${suggestion.flags.map((flag) => `<li>${esc(flag)}</li>`).join("")}</ul></div>`
              : `<p class="meta">No checks flagged.</p>`
          }
          ${statusNote}
          ${editForm}
          ${
            editing
              ? ""
              : `<div class="queue-actions">
                  ${suggestion.changed && saved.state !== "accepted" ? `<button class="btn-acid" type="button" data-si-accept="${esc(key)}">Accept suggestion</button>` : ""}
                  <button class="btn-ghost" type="button" data-si-edit="${esc(key)}">Edit</button>
                  ${saved.state !== "ignored" ? `<button class="btn-ghost" type="button" data-si-ignore="${esc(key)}">Ignore</button>` : ""}
                </div>`
          }
        </article>`;
      })
      .join("");
    return `<section class="si-editor">
      <h2>SI Editor</h2>
      <p>Suggestions for the editor. The SI Editor suggests tidier wording and flags anything to check. It never approves or publishes anything. Only an editor's approval publishes a story or comment.</p>
      ${cards || `<p class="muted">Nothing is waiting in the queues.</p>`}
    </section>`;
  }

  function siFind(kind, id) {
    if (kind === "story") {
      const list = readSubmissions();
      const item = list.find((entry) => entry.id === id);
      if (item) return { item, save: () => writeJson(SUBMISSIONS_KEY, list) };
      const row = cloudRow("story", id);
      return row ? { item: rowItem(row), save: null, remote: row } : null;
    }
    if (kind === "comment") {
      const store = readStore();
      const item = store.comments.find((entry) => entry.id === id);
      if (item) return { item, save: () => writeStore(store) };
      const row = cloudRow("comment", id);
      if (!row) return null;
      const copy = rowItem(row);
      store.comments.unshift(copy);
      return { item: copy, save: () => writeStore(store), remote: row };
    }
    if (kind === "tip") {
      const list = readTips();
      const item = list.find((entry) => entry.id === id);
      if (item) return { item, save: () => writeJson(TIP_KEY, list) };
      const row = cloudRow("tip", id);
      if (!row) return null;
      const copy = rowItem(row);
      list.unshift(copy);
      return { item: copy, save: () => writeJson(TIP_KEY, list), remote: row };
    }
    if (kind === "interview") {
      const list = readInterviews();
      const item = list.find((entry) => entry.id === id);
      if (item) return { item, save: () => writeJson(INTERVIEWS_KEY, list) };
      const row = cloudRow("interview", id);
      if (!row) return null;
      const copy = rowItem(row);
      list.unshift(copy);
      return { item: copy, save: () => writeJson(INTERVIEWS_KEY, list), remote: row };
    }
    return null;
  }

  // Saves new wording on a waiting item. Never changes its status, so nothing is approved or published.
  async function siApplyWording(kind, id, headline, text) {
    const found = siFind(kind, id);
    if (!found || found.item.status !== "pending") return false;
    const item = found.item;
    if (kind === "story") {
      if (headline) item.headline = safeText(headline, 160);
      if (text) item.text = safeText(text, 4000);
    } else if (kind === "comment") {
      if (text) item.body = safeText(text, 4000);
    } else if (kind === "tip") {
      if (text) item.idea = safeText(text, 4000);
    } else if (kind === "interview") {
      if (text) item.topic = safeText(text, 400);
    }
    if (found.save) found.save();
    else if (cloudOn && cloud.readSession() && !item.example) {
      await cloud.updateData(kind, item._clientId || id, cleanForCloud(item));
    }
    if (found.save && cloudOn && cloud.readSession() && !item.example && (found.remote || item._cloud)) {
      await cloud.updateData(kind, item._clientId || id, cleanForCloud(item));
      if (found.remote) found.remote.data = cleanForCloud(item);
    }
    if (!found.save && found.remote) found.remote.data = cleanForCloud(item);
    return true;
  }

  function renderSma() {
    if (!smaSignedIn()) return renderSmaSignIn();
    ensureQueueSeed();
    const store = readStore();
    if (siteStateForSma) applyPublished(store, siteStateForSma.published);
    const submissions = mergeQueue("story", readSubmissions());
    const pendingStories = submissions.filter((item) => item.status === "pending");
    const allComments = mergeQueue("comment", store.comments);
    const pendingComments = allComments.filter((comment) => comment.status === "pending");
    const tips = mergeQueue("tip", readTips());
    const pendingTips = tips.filter((tip) => tip.status === "pending");
    const signups = mergeQueue("signup", readSignups());
    const interviews = mergeQueue("interview", readInterviews());
    const pendingInterviews = interviews.filter((item) => item.status === "pending");
    const concerns = mergeQueue("concern", readConcerns().concat(readPoliceReports())).sort((a, b) => String(b.savedAt || "").localeCompare(String(a.savedAt || "")));
    const newConcerns = concerns.filter((item) => item.status === "new");
    const lostReports = mergeQueue("lost", readLostReports());
    const newLost = lostReports.filter((item) => !item.status || item.status === "new");
    const adverts = mergeQueue("advert", readAdverts());
    const newAdverts = adverts.filter((item) => !item.status || item.status === "new");
    const donations = mergeQueue("donation", readDonations());
    const tab = state.smaTab;
    const reviewedComments = allComments.filter((comment) => comment.status !== "pending");
    const tabs = [
      ["si", "SI Editor", siPendingCount(submissions, allComments, tips, interviews)],
      ["stories", "Stories", pendingStories.length],
      ["comments", "Comments", pendingComments.length],
      ["article", "Add article", ""],
      ["reply", "Right of reply", ""],
      ["consent", "Consent", ""],
      ["tips", "Tips", pendingTips.length],
      ["signups", "Sign-ups", signups.length],
      ["interviews", "Interviews", pendingInterviews.length],
      ["concerns", "Concerns", newConcerns.length],
      ["lost", "Lost and theft", newLost.length],
      ["adverts", "Adverts", newAdverts.length],
      ["donations", "Donations", donations.length],
      ["kill", "Kill switch", ""],
    ];
    let panel = "";
    if (tab === "si") {
      panel = siEditorPanel(submissions, allComments, tips, interviews);
    } else if (tab === "stories") {
      panel = submissions.length
        ? submissions
            .map((item) => {
              const editing = state.smaEditId === item.id && item.status === "pending";
              return `<article class="queue-item sma-item">${deviceOnlyBadge(item)}
                <div class="status-${item.status === "pending" ? "pending" : item.status}">${item.status === "pending" ? "AWAITING APPROVAL" : item.status.toUpperCase()}${item.example ? " · EXAMPLE" : ""}</div>
                ${
                  editing
                    ? `<form data-sma-edit-form="${esc(item.id)}">
                        <label>Headline</label>
                        <input name="headline" maxlength="160" required value="${esc(item.headline)}">
                        <label>Story text</label>
                        <textarea name="text" maxlength="4000" required>${esc(item.text)}</textarea>
                        <div class="queue-actions">
                          <button class="btn-acid" type="submit">Save and approve</button>
                          <button class="btn-ghost" type="button" data-sma-cancel>Cancel</button>
                        </div>
                      </form>`
                    : `<h3>${esc(item.headline)}</h3>
                      <p>${esc(item.text)}</p>
                      ${smaMedia(item)}
                      <p class="meta">${item.name ? esc(item.name) + " · " : ""}${esc(formatWhen(item.createdAt))}</p>
                      ${
                        item.status === "pending"
                          ? `<div class="queue-actions">
                              <button class="btn-acid" type="button" data-sma-approve="${esc(item.id)}">Approve</button>
                              <button class="btn-ghost" type="button" data-sma-reject="${esc(item.id)}">Reject</button>
                              <button class="btn-ghost" type="button" data-sma-edit="${esc(item.id)}">Edit</button>
                            </div>`
                          : item.status === "approved"
                            ? `<p><a href="/article/pub-${esc(item.id)}" data-link>Open the approved story</a></p>
                              <div class="queue-actions">
                                <button class="btn-ghost sma-remove" type="button" data-sma-remove-story="${esc(item.id)}">Remove</button>
                              </div>`
                            : item.status === "removed"
                              ? `<p class="meta">Removed from the front of THE BELL. It stays hidden.</p>`
                              : `<p class="meta">Rejected stories stay hidden.</p>`
                      }`
                }
              </article>`;
            })
            .join("")
        : `<p class="muted">No story submissions yet.</p>`;
    } else if (tab === "lost") {
      panel = lostPanel();
    } else if (tab === "adverts") {
      panel = advertsPanel();
    } else if (tab === "donations") {
      panel = donationsPanel();
    } else if (tab === "kill") {
      panel = killSwitchPanel();
    } else if (tab === "comments") {
      panel = `<p>Harris approves every comment before it appears. Harassment and disturbing comments are not published.</p>
        <h3>Awaiting approval (${pendingComments.length})</h3>
        ${
          pendingComments
            .map(
              (comment) => `<div class="queue-item">${deviceOnlyBadge(comment)}
                <div class="status-pending">AWAITING APPROVAL${comment.example ? " · EXAMPLE" : ""}${comment.flagged ? " · FLAGGED FOR REVIEW" : ""}</div>
                <p><strong>${esc(comment.name)}</strong> on ${esc(commentStoryTitle(comment.articleId))}</p>
                <p>${esc(comment.body)}</p>
                <p class="meta">${esc(formatWhen(comment.createdAt))}</p>
                <div class="queue-actions">
                  <button class="btn-acid" data-comment-action="approve" data-id="${comment.id}">Approve</button>
                  <button class="btn-ghost" data-comment-action="reject" data-id="${comment.id}">Reject</button>
                </div>
              </div>`
            )
            .join("") || `<p class="muted">No comments waiting.</p>`
        }
        <h3>Already checked</h3>
        ${
          reviewedComments
            .map((comment) => `<div class="queue-item">${deviceOnlyBadge(comment)}<div class="status-${comment.status}">${comment.status === "removed" ? "REMOVED" : esc(comment.status).toUpperCase()}</div><p>${esc(comment.body)}</p>
                ${
                  comment.status === "approved"
                    ? `<div class="queue-actions"><button class="btn-ghost sma-remove" type="button" data-sma-remove-comment="${esc(comment.id)}">Remove</button></div>`
                    : comment.status === "removed"
                      ? `<p class="meta">Removed from the front of THE BELL. It stays hidden.</p>`
                      : ""
                }</div>`)
            .join("") || `<p class="muted">None yet.</p>`
        }`;
    } else if (tab === "article") {
      panel = `
        <form class="form-card" data-article-form>
          <h3>ADD AN ARTICLE</h3>
          <label>Title</label><input name="title" required>
          <label>Standfirst</label><input name="dek">
          <label>Story text</label><textarea name="body" required placeholder="Use sample or checked facts only. Do not name anyone without consent."></textarea>
          <label>Type</label>
          <select name="type"><option>Feature</option><option>Questions</option><option>Update</option></select>
          <label><input type="checkbox" name="example" checked style="width:auto"> Mark as example / sample content</label>
          <label><input type="checkbox" name="rightOfReply" style="width:auto"> Right of reply offered</label>
          <label>Reply deadline</label><input name="replyDeadline" placeholder="18 January 2027">
          <p><button class="btn-acid" type="submit">Add article</button></p>
        </form>
        <h3>Stories</h3>
        ${store.articles.map((article) => `<div class="queue-item"><strong>${esc(article.title)}</strong><p class="meta">${article.example ? "EXAMPLE" : "EDITOR"} · ${esc(article.type)}</p></div>`).join("")}`;
    } else if (tab === "reply") {
      panel = `
        <form class="form-card" data-reply-form>
          <h3>RECORD A RIGHT OF REPLY</h3>
          <label>Offered to</label><input name="offeredTo" required placeholder="Teachers and the school (example)">
          <label>Deadline</label><input name="deadline" required placeholder="18 January 2027">
          <label>Story</label>
          <select name="articleId">${store.articles.map((article) => `<option value="${article.id}">${esc(article.title)}</option>`).join("")}</select>
          <label>Status</label>
          <select name="status"><option>offered</option><option>replied</option><option>no reply by deadline</option></select>
          <label>Notes</label><textarea name="notes" placeholder="Do not send a real request."></textarea>
          <label>Reply text, if received</label><textarea name="replyText"></textarea>
          <p><button class="btn-acid" type="submit">Save right-of-reply record</button></p>
        </form>
        ${(store.rightOfReply || [])
          .map(
            (record) => `<div class="queue-item"><strong>${esc(record.offeredTo)}</strong><p>Deadline: ${esc(record.deadline)} · ${esc(record.status)}</p><p class="meta">${esc(record.notes)}</p></div>`
          )
          .join("")}`;
    } else if (tab === "consent") {
      panel = `
        <form class="form-card" data-consent-form>
          <h3>RECORD CONSENT</h3>
          <p>Consent is required before using anyone’s name or photo. Graphic icons are used here.</p>
          <label>Who or what</label><input name="subject" required placeholder="Example: name for a club idea">
          <label>Kind</label>
          <select name="kind"><option value="name">Name</option><option value="photo">Photo</option></select>
          <label>Decision</label>
          <select name="decision"><option value="pending">Pending</option><option value="given">Consent given</option><option value="refused">Consent refused</option><option value="not-used">Not used</option></select>
          <label>Notes</label><textarea name="notes"></textarea>
          <p><button class="btn-acid" type="submit">Save consent record</button></p>
        </form>
        ${(store.consents || [])
          .map((record) => `<div class="queue-item"><strong>${esc(record.subject)}</strong><p>${esc(record.kind)} · ${esc(record.decision)}</p><p class="meta">${esc(record.notes)}</p></div>`)
          .join("")}`;
    } else if (tab === "tips") {
      panel = tips.length
        ? tips
            .map(
              (tip) => `<div class="queue-item">${deviceOnlyBadge(tip)}
                <div class="status-${tip.status === "pending" ? "pending" : tip.status}">${tip.status === "pending" ? "AWAITING APPROVAL" : tip.status.toUpperCase()}${tip.example ? " · EXAMPLE" : ""}</div>
                <p>${esc(tip.idea)}</p>
                <p class="meta">${tip.name ? esc(tip.name) + " · " : ""}${esc(formatWhen(tip.savedAt))}</p>
                ${
                  tip.status === "pending"
                    ? `<div class="queue-actions">
                        <button class="btn-acid" type="button" data-tip-action="approve" data-id="${esc(tip.id)}">Approve</button>
                        <button class="btn-ghost" type="button" data-tip-action="reject" data-id="${esc(tip.id)}">Reject</button>
                      </div>`
                    : ""
                }
              </div>`
            )
            .join("")
        : `<p class="muted">No tips yet.</p>`;
    } else if (tab === "signups") {
      panel = signups.length
        ? signups
            .map(
              (signup) => `<div class="queue-item">${deviceOnlyBadge(signup)}
                <div class="status-pending">${signup.example ? "EXAMPLE" : "SIGN-UP"}</div>
                <p><strong>${esc(signup.name)}</strong></p>
                <p class="meta">${esc(signup.email)} · ${esc(roleLabel(signup.role, signup.roleOther))}${signup.school ? " · " + esc(signup.school) : ""}${signup.yearGroup ? " · " + esc(signup.yearGroup) : ""} · ${esc(formatWhen(signup.savedAt))}</p>
              </div>`
            )
            .join("")
        : `<p class="muted">No sign-ups yet.</p>`;
    } else if (tab === "concerns") {
      panel = `<p>Concerns are private. They are never published in THE BELL. Every concern is recorded with the date and time it was raised, taken seriously, and reviewed. This queue is separate from tips.</p>
        ${
          concerns.length
            ? concerns
                .map(
                  (item) => `<article class="queue-item sma-item">${deviceOnlyBadge(item)}
                    <div class="status-${item.status === "closed" ? "closed" : item.status === "reviewing" ? "reviewing" : "new"}">${esc(concernStatusLabel(item.status)).toUpperCase()}${item.example ? " · EXAMPLE" : ""}${item.policeReport ? " · POLICE REPORT" : ""}</div>
                    <h3>${esc(item.policeReport ? "Police report" : concernAboutLabel(item.about))}</h3>
                    <p>${esc(item.what)}</p>
                    <p class="meta">Recorded ${esc(formatWhen(item.savedAt))}</p>
                    <p class="meta">${item.policeReport ? "Police report" : "Raised by " + esc(concernRaiserLabel(item.raiser)) + (item.onBehalf ? " · on behalf of a pupil" : "")} · ${esc(item.when || "When not given")}</p>
                    <p class="meta">${item.contact ? "Contact: " + esc(item.contact) : "Raised anonymously. No name or contact given."}</p>
                    ${
                      item.status === "closed"
                        ? `<p class="meta">Closed. This concern stays private and is never published.</p>`
                        : `<div class="queue-actions">
                            ${item.status === "new" ? `<button class="btn-acid" type="button" data-concern-action="reviewing" data-id="${esc(item.id)}"${item.policeReport ? ' data-police-report="1"' : ""}>Mark reviewing</button>` : ""}
                            <button class="btn-ghost" type="button" data-concern-action="closed" data-id="${esc(item.id)}"${item.policeReport ? ' data-police-report="1"' : ""}>Close</button>
                          </div>`
                    }
                  </article>`
                )
                .join("")
            : `<p class="muted">No concerns yet.</p>`
        }`;
    } else {
      panel = interviews.length
        ? interviews
            .map((item) => {
              const editing = state.smaEditId === item.id && item.status === "pending";
              return `<article class="queue-item sma-item">${deviceOnlyBadge(item)}
                <div class="status-${item.status === "pending" ? "pending" : item.status}">${item.status === "pending" ? "AWAITING APPROVAL" : item.status.toUpperCase()}${item.example ? " · EXAMPLE" : ""}</div>
                ${
                  editing
                    ? `<form data-sma-interview-edit="${esc(item.id)}">
                        <label>Topic</label>
                        <textarea name="topic" maxlength="400" required>${esc(item.topic)}</textarea>
                        <label>How they would prefer to be interviewed</label>
                        <select name="preference">
                          ${["person", "video", "audio", "writing"].map((value) => `<option value="${value}" ${item.preference === value ? "selected" : ""}>${preferenceLabel(value)}</option>`).join("")}
                        </select>
                        <label>Happy for name to be used?</label>
                        <select name="nameOk">
                          <option value="yes" ${item.nameOk === "yes" ? "selected" : ""}>Yes</option>
                          <option value="no" ${item.nameOk === "no" ? "selected" : ""}>No</option>
                        </select>
                        <div class="queue-actions">
                          <button class="btn-acid" type="submit">Save and approve</button>
                          <button class="btn-ghost" type="button" data-sma-cancel>Cancel</button>
                        </div>
                      </form>`
                    : `<h3>${esc(item.name)}</h3>
                      <p>${esc(item.topic)}</p>
                      <p class="meta">${esc(item.role === "staff" ? "Staff" : "Pupil")}${item.yearGroup ? " · " + esc(item.yearGroup) : ""} · ${esc(item.school || "Paisley Grammar School")}</p>
                      <p class="meta">${esc(preferenceLabel(item.preference))} · ${esc(item.email)} · Name use: ${item.nameOk === "yes" ? "Yes" : "No"} · ${esc(formatWhen(item.savedAt))}</p>
                      ${
                        item.status === "pending"
                          ? `<div class="queue-actions">
                              <button class="btn-acid" type="button" data-interview-action="approve" data-id="${esc(item.id)}">Approve</button>
                              <button class="btn-ghost" type="button" data-interview-action="reject" data-id="${esc(item.id)}">Reject</button>
                              <button class="btn-ghost" type="button" data-interview-edit="${esc(item.id)}">Edit</button>
                            </div>`
                          : `<p class="meta">${item.status === "approved" ? "Approved for Harris to follow up. Nothing is published without consent." : "Rejected interview requests stay hidden from follow-up."}</p>`
                      }`
                }
              </article>`;
            })
            .join("")
        : `<p class="muted">No interview requests yet.</p>`;
    }
    return `${privacy()}
      <div class="sma-app">
        <header class="sma-header">
          <div class="sma-brand">
            ${wordmark("sm")}
            <h1>THE BELL. SMA</h1>
          </div>
          <p class="meta">Private editor app</p>
        </header>
        <blockquote class="awards-quote sma-quote">
          <p>“Set the goal, put in the work, and don't stop until you get there.”</p>
          <footer>Harris Wyllie</footer>
        </blockquote>
        ${smaStorageBar()}
        <p class="dek">This is the private editor app. Stories, comments, tips, sign-ups, interview requests, concerns, lost and theft reports, advert bookings and donations are reviewed here.</p>
        <div class="rule-box">
          <h3>ADD SMA TO THE HOME SCREEN</h3>
          <p>iPhone: open this SMA page in Safari, tap Share, then tap Add to Home Screen.</p>
          <p>Android: open this SMA page in Chrome, tap the menu, then tap Add to Home screen or Install app.</p>
          <p>This adds the private editor app to the home screen. It is not a store download.</p>
        </div>
        <div class="sma-tabs">
          ${tabs
            .map(
              ([id, label, count]) =>
                `<button class="btn-ghost ${tab === id ? "active" : ""}" type="button" data-sma-tab="${id}">${label}${count === "" ? "" : ` <span>${count}</span>`}</button>`
            )
            .join("")}
        </div>
        <p class="notice">${esc(state.smaNotice)}</p>
        ${panel}
        <p><a href="/" data-link>Back to THE BELL.</a></p>
      </div>`;
  }

  // ---- Remove published items (v89) --------------------------------------
  function cleanForCloud(item) {
    const copy = Object.assign({}, item);
    delete copy._cloud;
    delete copy._clientId;
    return copy;
  }

  async function removePublishedStory(id) {
    if (!smaSignedIn()) return false;
    const list = readSubmissions();
    const item = list.find((entry) => entry.id === id);
    const remoteRow = item ? null : cloudRow("story", id);
    const target = item || (remoteRow ? rowItem(remoteRow) : null);
    if (!target || target.status !== "approved") return false;
    const now = new Date().toISOString();
    const articleId = "pub-" + id;
    if (item) {
      item.status = "removed";
      item.removedAt = now;
      writeJson(SUBMISSIONS_KEY, list);
    } else {
      // Story sent from another device: remember the removal on this device too.
      list.unshift(Object.assign(cleanForCloud(target), { status: "removed", removedAt: now }));
      writeJson(SUBMISSIONS_KEY, list);
    }
    const store = readStore();
    store.articles = store.articles.filter((article) => article.id !== articleId);
    writeStore(store);
    if (cloudOn && cloud.readSession() && !target.example) {
      await cloud.unpublish(articleId);
      await cloud.updateData("story", id, Object.assign(cleanForCloud(target), { status: "removed", removedAt: now }), "rejected");
      if (remoteRow) {
        remoteRow.status = "rejected";
        remoteRow.data = Object.assign({}, remoteRow.data || {}, { status: "removed", removedAt: now });
      }
    }
    return true;
  }

  async function removePublishedComment(id) {
    if (!smaSignedIn()) return false;
    const store = readStore();
    let comment = store.comments.find((c) => c.id === id);
    const remoteRow = comment ? null : cloudRow("comment", id);
    if (!comment && remoteRow) {
      comment = rowItem(remoteRow);
      store.comments.unshift(comment);
    }
    if (!comment || comment.status !== "approved") return false;
    comment.status = "removed";
    comment.removedAt = new Date().toISOString();
    writeStore(store);
    if (cloudOn && cloud.readSession() && !comment.example) {
      await cloud.unpublish(comment.id);
      await cloud.updateData("comment", comment.id, Object.assign(cleanForCloud(comment), { status: "removed" }), "rejected");
      if (remoteRow) {
        remoteRow.status = "rejected";
        remoteRow.data = Object.assign({}, remoteRow.data || {}, { status: "removed" });
      }
    }
    return true;
  }

  async function approveSubmission(id, edits) {
    const list = readSubmissions();
    let item = list.find((entry) => entry.id === id);
    const remoteRow = item ? null : cloudRow("story", id);
    if (!item && remoteRow) item = rowItem(remoteRow);
    if (!item) return;
    if (edits) {
      item.headline = safeText(edits.headline, 160) || item.headline;
      item.text = safeText(edits.text, 4000) || item.text;
    }
    item.status = "approved";
    delete item.removedAt;
    item.reviewedAt = new Date().toISOString();
    if (!remoteRow) writeJson(SUBMISSIONS_KEY, list);
    const store = readStore();
    const articleId = "pub-" + item.id;
    if (!store.articles.some((article) => article.id === articleId)) {
      const paragraphs = item.text.split(/\n+/).map((part) => part.trim()).filter(Boolean);
      const photo = item.photo || "";
      store.articles.unshift({
        id: articleId,
        slug: articleId,
        example: Boolean(item.example),
        featured: false,
        contributor: true,
        contributorName: item.name || "",
        kicker: item.example ? "EXAMPLE STORY" : "SCHOOL REPORT",
        type: "Feature",
        title: item.headline,
        dek: (paragraphs[0] || item.headline).slice(0, 160),
        icon: "clubs",
        date: store.settings.issueDate,
        readMins: Math.max(2, Math.round(item.text.split(/\s+/).length / 180) || 2),
        rightOfReply: false,
        body: paragraphs.length ? paragraphs : [item.text],
        media: {
          hero: photo || "media/example-school-building.jpg",
          heroAlt: photo ? "Contributor photo. Photos of pupils are only used with consent." : "EXAMPLE photo of a school building. No people are shown.",
          heroCaption: photo ? "Contributor photo. Photos of pupils are only used with consent." : "School building. No pupils are shown. Photos of pupils are only used with consent.",
          photo,
          photoAlt: photo ? "Contributor photo. Photos of pupils are only used with consent." : "",
          photoCaption: photo ? "Contributor photo. Photos of pupils are only used with consent." : "",
          subhead: "The story",
          pull: paragraphs[0] || item.headline,
          audioSrc: item.audio || "",
          videoSrc: item.video || "",
          videoCaption: item.video ? "Contributor video. Photos of pupils are only used with consent." : "",
          contributor: true,
        },
      });
      writeStore(store);
    }
    if (cloudOn && cloud.readSession() && !item.example) {
      const article = store.articles.find((entry) => entry.id === articleId);
      await cloud.updateData("story", id, Object.assign({}, item, { _cloud: undefined, _clientId: undefined }), "approved");
      if (article) await cloud.publish(articleId, "story", article, articleId);
      if (remoteRow) remoteRow.status = "approved";
    }
  }

  async function rejectSubmission(id) {
    const list = readSubmissions();
    const item = list.find((entry) => entry.id === id);
    const remoteRow = item ? null : cloudRow("story", id);
    if (!item && !remoteRow) return;
    if (item) {
      item.status = "rejected";
      item.reviewedAt = new Date().toISOString();
      writeJson(SUBMISSIONS_KEY, list);
    }
    const store = readStore();
    const articleId = "pub-" + id;
    store.articles = store.articles.filter((article) => article.id !== articleId);
    writeStore(store);
    if (cloudOn && cloud.readSession() && !(item && item.example)) {
      await cloud.setStatus("story", id, "rejected");
      await cloud.unpublish(articleId);
      if (remoteRow) remoteRow.status = "rejected";
    }
  }

  function supportService(name, detail, callHref, callLabel, siteHref, siteLabel) {
    return `<article class="support-service">
      <h2>${esc(name)}</h2>
      <p>${esc(detail)}</p>
      ${callHref ? `<a class="support-call" href="${esc(callHref)}">${esc(callLabel)}</a>` : ""}
      <a class="support-site" href="${esc(siteHref)}" target="_blank" rel="noopener noreferrer">${esc(siteLabel)}</a>
    </article>`;
  }

  function renderSchool() {
    const articles = state.data.articles;
    const clubs = articles.find((article) => article.id === "clubs") || articles[0];
    const following = readFollowSchool();
    return `${privacy()}${desktopChrome("school")}${mobileChrome()}
      <div class="page school-page">
        <section class="school-hero">
          <div class="school-mark">${wordmark("md")}</div>
          <figure class="school-hero-art">
            <img src="assets/school-profile.jpg" alt="Paisley Grammar School, external view of the main entrance.">
            <figcaption>External view of the main entrance</figcaption>
          </figure>
          <p class="support-kicker">School profile</p>
          <h1 class="support-title">Paisley Grammar School</h1>
          <p class="school-place">Paisley</p>
          ${adSlot("banner")}
          <p class="support-lead">Stories, reels and club ideas. Example content is labelled. No photos of pupils are used.</p>
          <button class="btn-acid school-follow" type="button" data-follow-school>${following ? "Following" : "Follow this school"}</button>
          <p class="notice">${esc(state.followNotice)}</p>
        </section>
        <section class="school-card school-contact">
          <h2>Contact</h2>
          <p><strong>Head Teacher:</strong> Janice Levens</p>
          <address>
            Paisley Grammar School<br>
            Paisley Grammar School Community Campus<br>
            New Grammar Road<br>
            Paisley<br>
            PA3 4DT
          </address>
          <p>Telephone: <a href="tel:03003001400">0300 300 1400</a></p>
          <p>Email: <a href="mailto:paisleygrammarenquiries@renfrewshire.gov.uk">paisleygrammarenquiries@renfrewshire.gov.uk</a></p>
        </section>
        ${pilotSection()}
        <section class="school-card school-awards">
          <div class="example-chip">EXAMPLE</div>
          <h2>School awards</h2>
          <p>School awards for Paisley Grammar School will be listed here.</p>
        </section>
        <section class="school-card">
          <h2>Latest stories</h2>
          <div class="school-story-list">
            ${articles.map((article) => `<a class="school-story" href="/article/${esc(article.slug)}" data-link>
              <div class="example-chip">${article.example ? "EXAMPLE" : "SCHOOL REPORT"}</div>
              <h3>${esc(article.title)}</h3>
              <p>${esc(article.dek)}</p>
            </a>`).join("")}
          </div>
        </section>
        <section class="school-card">
          <div class="example-chip">EXAMPLE</div>
          <h2>Clubs and after-school activities</h2>
          <p>${esc(clubs.dek)}</p>
          <p><a href="/article/${esc(clubs.slug)}" data-link>${esc(clubs.title)}</a></p>
        </section>
        <section class="school-card school-interview">
          <h2>Would you like to be interviewed?</h2>
          <p>Pupils and staff at Paisley Grammar School can ask to talk to THE BELL. Nothing is published without consent.</p>
          <a class="btn-acid" href="/interview" data-link>Ask to be interviewed</a>
        </section>
        <section class="school-card">
          <h2>Get involved</h2>
          <p><a href="/publish" data-link>Publish Your News®</a></p>
          <p><a href="/#tip-box" data-link>Send a tip or idea</a></p>
          <p><a href="/support" data-link>Need advice? Talk to someone</a></p>
          ${donateBlock()}
        </section>
      </div>${footer()}`;
  }

  function renderInterview() {
    const draft = state.interviewDraft || {};
    const role = draft.role || "";
    const yearGroup = draft.yearGroup || "";
    const preference = draft.preference || "";
    const nameOk = draft.nameOk || "";
    return `${privacy()}${desktopChrome("interview")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Would you like to be interviewed?</h1>
        <p class="dek">Nothing is published without consent. A parent or guardian’s permission is needed before a pupil is named or photographed.</p>
        ${adSlot("banner")}
        <form class="form-card" data-interview>
          <label>First name</label>
          <input name="firstName" maxlength="40" required placeholder="First name" value="${esc(draft.firstName || "")}">
          <label>Surname</label>
          <input name="surname" maxlength="40" required placeholder="Surname" value="${esc(draft.surname || "")}">
          <label>School</label>
          <input name="school" value="Paisley Grammar School" readonly>
          <fieldset class="role-set">
            <legend>I am a</legend>
            <label class="role-option"><input type="radio" name="role" value="pupil" ${role === "pupil" ? "checked" : ""} required data-interview-role> Pupil</label>
            <label class="role-option"><input type="radio" name="role" value="staff" ${role === "staff" ? "checked" : ""} data-interview-role> Staff</label>
          </fieldset>
          <div data-interview-year ${role === "pupil" ? "" : "hidden"}>
            <label>Year group</label>
            <select name="yearGroup">
              <option value="">Choose a year group</option>
              ${["S1", "S2", "S3", "S4", "S5", "S6"].map((year) => `<option value="${year}" ${yearGroup === year ? "selected" : ""}>${year}</option>`).join("")}
            </select>
          </div>
          <label>Topic you would like to talk about</label>
          <textarea name="topic" maxlength="400" required placeholder="A club, an idea, or something happening at school">${esc(draft.topic || "")}</textarea>
          <fieldset class="role-set">
            <legend>How would you prefer to be interviewed?</legend>
            <label class="role-option"><input type="radio" name="preference" value="person" ${preference === "person" ? "checked" : ""} required> In person</label>
            <label class="role-option"><input type="radio" name="preference" value="video" ${preference === "video" ? "checked" : ""}> Video</label>
            <label class="role-option"><input type="radio" name="preference" value="audio" ${preference === "audio" ? "checked" : ""}> Audio</label>
            <label class="role-option"><input type="radio" name="preference" value="writing" ${preference === "writing" ? "checked" : ""}> In writing</label>
          </fieldset>
          <label>Contact email</label>
          <input name="email" type="email" maxlength="120" required placeholder="sample@example.com" value="${esc(draft.email || "")}">
          <fieldset class="role-set">
            <legend>Are you happy for your name to be used?</legend>
            <label class="role-option"><input type="radio" name="nameOk" value="yes" ${nameOk === "yes" ? "checked" : ""} required> Yes</label>
            <label class="role-option"><input type="radio" name="nameOk" value="no" ${nameOk === "no" ? "checked" : ""}> No</label>
          </fieldset>
          <p><button class="btn-acid" type="submit">Send</button></p>
          <p class="notice" data-interview-notice>${esc(state.interviewNotice)}</p>
        </form>
        <p><a href="/school" data-link>Paisley Grammar School</a></p>
      </div>${footer()}`;
  }

  function renderDonate() {
    const draft = state.donateDraft || {};
    const amount = donationAmount(draft.amount);
    const choice = draft.choice || "";
    if (state.donateStep === "done") {
      return `${privacy()}${desktopChrome("donate")}${mobileChrome()}
        <div class="page">
          <div class="demo-banner">CHECKOUT · NO PAYMENT WAS TAKEN</div>
          <div class="label-chip">SCHOOL REPORT</div>
          <h1 class="page-title">Make a donation</h1>
          <div class="rule-box">
            <h3>DONATION RECEIVED</h3>
            <p>No payment was taken, and no card details were collected.</p>
            <p>Supporting a school magazine can go a long way.</p>
            <p>Amount: £${esc(amount || draft.amount || "")}</p>
            ${draft.name ? `<p>${esc(draft.name)}</p>` : ""}
            ${draft.email ? `<p>${esc(draft.email)}</p>` : ""}
          </div>
          <p><a class="btn-acid" href="/" data-link>Back to THE BELL.</a></p>
        </div>${footer()}`;
    }
    if (state.donateStep === "pay") {
      return `${privacy()}${desktopChrome("donate")}${mobileChrome()}
        <div class="page">
          <div class="demo-banner">CHECKOUT · NO PAYMENT WILL BE TAKEN</div>
          <div class="label-chip">SCHOOL REPORT</div>
          <h1 class="page-title">Make a donation</h1>
          <p class="dek">Supporting a school magazine can go a long way. This checkout does not connect to a payment provider, and it does not charge anything.</p>
          <div class="rule-box">
            <h3>YOUR DONATION</h3>
            <p>Amount: £${esc(amount)}</p>
            ${draft.name ? `<p>${esc(draft.name)}</p>` : `<p>Name not given</p>`}
            ${draft.email ? `<p>${esc(draft.email)}</p>` : `<p>Email not given</p>`}
          </div>
          <div class="pay-choices">
            <button class="pay-btn pay-apple ${state.donatePayMethod === "apple" ? "active" : ""}" type="button" data-donate-method="apple">Apple Pay</button>
            <button class="pay-btn pay-google ${state.donatePayMethod === "google" ? "active" : ""}" type="button" data-donate-method="google">Google Pay</button>
            <button class="pay-btn pay-card ${state.donatePayMethod === "card" ? "active" : ""}" type="button" data-donate-method="card">Credit / debit card</button>
          </div>
          ${
            state.donatePayMethod === "card"
              ? `<div class="form-card card-demo">
                  <p class="notice">These card fields are disabled and do not collect a card number.</p>
                  <label>Card number</label>
                  <input disabled placeholder="Not collected" value="">
                  <label>Expiry</label>
                  <input disabled placeholder="MM / YY" value="">
                  <label>Security code</label>
                  <input disabled placeholder="CVC" value="">
                </div>`
              : ""
          }
          <p><button class="btn-acid" type="button" data-donate-pay>Pay £${esc(amount)}</button></p>
          <p class="notice">${esc(state.donateNotice)}</p>
          <p><button class="btn-ghost" type="button" data-donate-back>Back to the donation details</button></p>
        </div>${footer()}`;
    }
    return `${privacy()}${desktopChrome("donate")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Make a donation</h1>
        <p class="dek">Supporting a school magazine can go a long way.</p>
        <p class="dek">The checkout does not take a payment.</p>
        ${adSlot("banner")}
        <form class="form-card" data-donate>
          <p class="settings-label">Choose an amount</p>
          <div class="amount-choices">
            ${["2.00", "5.00", "10.00"].map((value) => `<button class="amount-btn ${choice === value ? "active" : ""}" type="button" data-donate-amount="${value}">£${value.replace(".00", "")}</button>`).join("")}
            <button class="amount-btn ${choice === "other" ? "active" : ""}" type="button" data-donate-amount="other">Another amount</button>
          </div>
          <label>Another amount</label>
          <input name="other" type="number" min="1" max="500" step="0.01" inputmode="decimal" placeholder="£" value="${esc(draft.other || "")}" data-donate-other ${choice === "other" ? "" : ""}>
          <label>Name, optional</label>
          <input name="name" maxlength="80" placeholder="Your name" value="${esc(draft.name || "")}">
          <label>Email, optional</label>
          <input name="email" type="email" maxlength="120" placeholder="sample@example.com" value="${esc(draft.email || "")}">
          <p><button class="btn-acid" type="submit">Continue to checkout</button></p>
          <p class="notice">${esc(state.donateNotice)}</p>
        </form>
      </div>${footer()}`;
  }

  function renderAdvertise() {
    const draft = state.advertiseDraft || {};
    const days = advertDays(draft.days || 1);
    const price = advertMoney(days);
    if (state.advertiseStep === "done") {
      return `${privacy()}${desktopChrome("advertise")}${mobileChrome()}
        <div class="page">
          <div class="demo-banner">CHECKOUT · NO PAYMENT WAS TAKEN</div>
          <div class="label-chip">SCHOOL REPORT</div>
          <h1 class="page-title">Advertise here</h1>
          <div class="rule-box">
            <h3>BOOKING RECEIVED</h3>
            <p>No payment was taken, and no card details were collected.</p>
            <p>Adverts are checked before they appear.</p>
            <p>${esc(draft.name || "")} · ${esc(String(days))} day${days === 1 ? "" : "s"}</p>
            ${advertPriceBreakdown(days, false)}
            ${advertVatNote()}
            <p>A VAT invoice will be emailed to you automatically and recorded in Xero.</p>
          </div>
          ${sampleInvoice(draft, days)}
          <p><a class="btn-acid" href="/" data-link>Back to THE BELL.</a></p>
        </div>${footer()}`;
    }
    if (state.advertiseStep === "pay") {
      return `${privacy()}${desktopChrome("advertise")}${mobileChrome()}
        <div class="page">
          <div class="demo-banner">CHECKOUT · NO PAYMENT WILL BE TAKEN</div>
          <div class="label-chip">SCHOOL REPORT</div>
          <h1 class="page-title">Advertise here</h1>
          <p class="dek">All adverts are £2.00 + VAT per day. This checkout does not connect to a payment provider, and it does not charge anything.</p>
          <div class="rule-box">
            <h3>YOUR BOOKING</h3>
            <p>${esc(draft.name || "")}</p>
            <p>${esc(draft.email || "")}</p>
            <p>Invoice email: ${esc(advertInvoiceEmail(draft))}</p>
            <p>${esc(draft.text || "Image advert")}</p>
            <p>Start date: ${esc(draft.start || "")}</p>
            <p>${esc(String(days))} day${days === 1 ? "" : "s"}</p>
            ${advertPriceBreakdown(days, false)}
            ${advertVatNote()}
          </div>
          <div class="pay-choices">
            <button class="pay-btn pay-apple ${state.payMethod === "apple" ? "active" : ""}" type="button" data-pay-method="apple">Apple Pay</button>
            <button class="pay-btn pay-google ${state.payMethod === "google" ? "active" : ""}" type="button" data-pay-method="google">Google Pay</button>
            <button class="pay-btn pay-card ${state.payMethod === "card" ? "active" : ""}" type="button" data-pay-method="card">Credit / debit card</button>
          </div>
          ${
            state.payMethod === "card"
              ? `<div class="form-card card-demo">
                  <p class="notice">These card fields are disabled and do not collect a card number.</p>
                  <label>Card number</label>
                  <input disabled placeholder="Not collected" value="">
                  <label>Expiry</label>
                  <input disabled placeholder="MM / YY" value="">
                  <label>Security code</label>
                  <input disabled placeholder="CVC" value="">
                </div>`
              : ""
          }
          <p><button class="btn-acid" type="button" data-pay-demo>Pay £${esc(price.total)}</button></p>
          <p class="notice">${esc(state.advertiseNotice)}</p>
          <p><button class="btn-ghost" type="button" data-advert-back>Back to the advert details</button></p>
        </div>${footer()}`;
    }
    return `${privacy()}${desktopChrome("advertise")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Advertise here</h1>
        <p class="dek">All adverts are £2.00 + VAT per day. Adverts are checked before they appear.</p>
        <p class="dek">The checkout does not take a payment.</p>
        ${advertVatNote()}
        ${adSlot("banner")}
        <form class="form-card" data-advertise>
          <label>Advertiser name</label>
          <input name="name" maxlength="80" required placeholder="Advertiser name" value="${esc(draft.name || "")}">
          <label>Contact email</label>
          <input name="email" type="email" maxlength="120" required placeholder="sample@example.com" value="${esc(draft.email || "")}">
          <label>Email for invoice, optional</label>
          <input name="invoiceEmail" type="email" maxlength="120" placeholder="Invoice email" value="${esc(draft.invoiceEmail || "")}">
          <p class="meta">If this is blank, the contact email is used as the invoice email. A VAT invoice will be emailed automatically and recorded in Xero.</p>
          <label>Advert text</label>
          <textarea name="text" maxlength="400" placeholder="What the advert should say">${esc(draft.text || "")}</textarea>
          <label>Advert image, optional</label>
          <input name="image" type="file" accept="image/*" data-advert-image>
          <label>Start date</label>
          <input name="start" type="date" required value="${esc(draft.start || "")}">
          <label>Number of days</label>
          <input name="days" type="number" min="1" step="1" required value="${esc(String(days))}" data-advert-days>
          ${advertPriceBreakdown(days, true)}
          <p class="meta">£2.00 x number of days, plus VAT at 20%. All adverts are £2.00 + VAT per day.</p>
          ${advertVatNote()}
          <p><button class="btn-acid" type="submit">Continue to checkout</button></p>
          <p class="notice">${esc(state.advertiseNotice)}</p>
        </form>
      </div>${footer()}`;
  }

  function renderLostTheft() {
    const draft = state.lostDraft || {};
    return `${privacy()}${desktopChrome("lost-and-theft")}${mobileChrome()}
      <div class="page lost-page">
        <p class="support-kicker">School life</p>
        <h1 class="support-title">Lost and theft</h1>
        <p class="support-lead">Lost something at school, found something that isn't yours, or had something stolen? Use this page to report it to THE BELL. so it can be passed on and, where appropriate, mentioned in the magazine to help items get back to their owners.</p>
        <section class="lost-card">
          <h2>Lost an item</h2>
          <p>Tell us what you lost, and where and when you last had it. Include anything that would help identify it, such as the colour, brand or a name written on it.</p>
        </section>
        <section class="lost-card">
          <h2>Found an item</h2>
          <p>If you find something, hand it in to the school office. You can also let us know here so it can be listed.</p>
        </section>
        <section class="lost-card">
          <h2>Report a theft</h2>
          <p>If something has been stolen, tell a teacher or a member of school staff as soon as possible. If you or someone else is in immediate danger, call 999.</p>
        </section>
        <form class="form-card" data-lost-theft>
          <h3>Report a lost, found or stolen item</h3>
          <fieldset class="role-set">
            <legend>I am reporting:</legend>
            <label class="role-option"><input type="radio" name="kind" value="lost" ${draft.kind === "lost" ? "checked" : ""} required> Lost item</label>
            <label class="role-option"><input type="radio" name="kind" value="found" ${draft.kind === "found" ? "checked" : ""}> Found item</label>
            <label class="role-option"><input type="radio" name="kind" value="theft" ${draft.kind === "theft" ? "checked" : ""}> Theft</label>
          </fieldset>
          <label>What is the item?</label>
          <input name="item" maxlength="120" required value="${esc(draft.item || "")}">
          <label>Where did it happen? (optional)</label>
          <input name="where" maxlength="120" value="${esc(draft.where || "")}">
          <label>When did it happen? (optional)</label>
          <input name="when" maxlength="80" value="${esc(draft.when || "")}">
          <label>Description (colour, brand, distinguishing marks)</label>
          <textarea name="description" maxlength="800">${esc(draft.description || "")}</textarea>
          <label>Your name (optional)</label>
          <input name="name" maxlength="80" value="${esc(draft.name || "")}">
          <label>Your email (optional)</label>
          <input name="email" type="email" maxlength="120" value="${esc(draft.email || "")}">
          <label class="role-option"><input type="checkbox" name="listItem" value="yes" ${draft.listItem ? "checked" : ""}> I am happy for this item to be listed in THE BELL.</label>
          <p><button class="btn-acid" type="submit">Send report</button></p>
          <div class="notice" data-lost-notice>${state.lostNotice}</div>
        </form>
      </div>${footer()}`;
  }

  function renderConcerns() {
    const draft = state.concernDraft || {};
    return `${privacy()}${desktopChrome("concerns")}${mobileChrome()}
      <div class="page concerns-page">
        <p class="support-kicker">Safeguarding</p>
        <h1 class="page-title">Raise a concern</h1>
        <p class="dek">A safeguarding route for pupils, parents and carers, trusted adults, and staff. A young person who raises a concern will be listened to.</p>
        <section class="concern-emergency">
          <h2>If someone is in danger</h2>
          <p>Call 999 now. You can also contact an adult you trust, or Childline on 0800 1111.</p>
          <div class="concern-emergency-actions">
            <a class="concern-emergency-btn" href="tel:999">Call 999</a>
            <a class="concern-emergency-btn" href="tel:08001111">Childline 0800 1111</a>
          </div>
          <p><a href="/support" data-link>Need advice? Talk to someone</a></p>
        </section>
        ${adSlot("banner")}
        <section class="concern-private">
          <h2>Taken seriously, and never published</h2>
          <p>You can raise a concern about a pupil's safety or wellbeing, including abuse. You can also raise a concern about teachers or other school staff.</p>
          <p>Every concern is recorded with the date and time it was raised. Each one is taken seriously and reviewed by the founder and editor, who has a support network of advisors to advise accordingly.</p>
          <p>Any young person who raises a concern will be listened to. A parent, carer or trusted adult can raise a concern on a pupil's behalf.</p>
          <p>All concerns are private and are never published in THE BELL. You can raise a concern anonymously if you prefer.</p>
          <p>We will acknowledge your email as soon as possible and email you back with options.</p>
        </section>
        <section class="concern-routes">
          <h2>Other routes</h2>
          <p>If you have a concern about a pupil's safety, or about school staff, you can also raise it with the school and then with the local council.</p>
          <p>Abuse and welfare concerns can also be reported to the police, for example where the concern involves teachers or other school staff, if the school does not take it seriously.</p>
        </section>
        <form class="form-card" data-concern>
          <h3>CONCERN FORM</h3>
          <fieldset class="role-set">
            <legend>Who is raising this concern?</legend>
            <label class="role-option"><input type="radio" name="raiser" value="pupil" ${draft.raiser === "pupil" ? "checked" : ""} required> Pupil</label>
            <label class="role-option"><input type="radio" name="raiser" value="parent" ${draft.raiser === "parent" ? "checked" : ""}> Parent or carer</label>
            <label class="role-option"><input type="radio" name="raiser" value="adult" ${draft.raiser === "adult" ? "checked" : ""}> Trusted adult</label>
            <label class="role-option"><input type="radio" name="raiser" value="staff" ${draft.raiser === "staff" ? "checked" : ""}> Staff</label>
            <label class="role-option"><input type="radio" name="raiser" value="other" ${draft.raiser === "other" ? "checked" : ""}> Other</label>
          </fieldset>
          <label class="role-option"><input type="checkbox" name="onBehalf" value="yes" ${draft.onBehalf ? "checked" : ""}> I am raising this on behalf of a pupil</label>
          <fieldset class="role-set">
            <legend>What is the concern about?</legend>
            <label class="role-option"><input type="radio" name="about" value="safety" ${draft.about === "safety" ? "checked" : ""} required> A pupil's safety or wellbeing, including abuse</label>
            <label class="role-option"><input type="radio" name="about" value="staff" ${draft.about === "staff" ? "checked" : ""}> Teachers or school staff</label>
          </fieldset>
          <label>What happened?</label>
          <textarea name="what" maxlength="2000" required placeholder="Say what happened. You do not have to give a name.">${esc(draft.what || "")}</textarea>
          <label>When did it happen?</label>
          <input name="when" maxlength="80" required placeholder="A date, or roughly when" value="${esc(draft.when || "")}">
          <label>Contact, if you want a reply</label>
          <input name="contact" maxlength="120" placeholder="Optional. You can leave this blank." value="${esc(draft.contact || "")}">
          <p class="meta">You can raise this concern anonymously. A name is not required.</p>
          <p><button class="btn-acid" type="submit">Send</button></p>
          <p class="notice">${esc(state.concernNotice)}</p>
        </form>
      </div>${footer()}`;
  }

  const SEEMIS_WANT = [
    ["inspect", "To inspect the records"],
    ["copy", "A copy of all records held about me"],
    ["attendance", "Attendance information"],
    ["progress", "Progress and assessment information"],
    ["notes", "Notes recorded by teachers and the school"],
    ["shared", "Details of who the information has been shared with"],
    ["other", "Something else"],
  ];
  const SEEMIS_HOW = [
    ["noEmail", "Please do not send the information by email"],
    ["byEmail", "Please send the information by email"],
    ["inPerson", "I would like to inspect the records in person"],
    ["post", "Please send a copy by post"],
    ["collect", "Please collect the records from the school or council office"],
  ];
  const SEEMIS_TO = "dataprotection@renfrewshire.gov.uk";
  const SEEMIS_SUBJECT = "Request for school records – subject access request";
  const BIRTH_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function formatBirthDate(value) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ""));
    if (!match) return "";
    const month = BIRTH_MONTHS[Number(match[2]) - 1];
    if (!month) return "";
    return Number(match[3]) + " " + month + " " + match[1];
  }

  function formatUkPostcode(value) {
    const compact = String(value || "").toUpperCase().replace(/\s+/g, "");
    if (!/^(GIR0AA|[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2})$/.test(compact)) return "";
    return compact.slice(0, -3) + " " + compact.slice(-3);
  }

  function migrateAddress(draft) {
    const houseNumber = draft.houseNumber || "";
    const addressLine = draft.addressLine || "";
    const addressLine2 = draft.addressLine2 || "";
    const town = draft.town || "";
    const postcode = draft.postcode || "";
    if (!houseNumber && !addressLine && !addressLine2 && !town && !postcode && draft.address) {
      return { houseNumber: "", addressLine: draft.address, addressLine2: "", town: "", postcode: "" };
    }
    return { houseNumber, addressLine, addressLine2, town, postcode };
  }

  function pupilAddressLines(draft) {
    const line = [draft.houseNumber, draft.addressLine].filter(Boolean).join(" ");
    const lines = ["Pupil's address:", line];
    if (draft.addressLine2) lines.push(draft.addressLine2);
    lines.push(draft.town, draft.postcode);
    return lines.join("\n");
  }

  function pupilDetailLines(draft) {
    return [
      "Pupil's date of birth: " + formatBirthDate(draft.dateOfBirth),
      "Name of school your child attended: " + (draft.schoolAttended || "Not given"),
      pupilAddressLines(draft),
    ];
  }

  function pupilAddressFields(draft) {
    return `<p class="pupil-address-heading">Pupil's address</p>
      <div class="pupil-address-fields">
        <label>House number or name</label>
        <input name="houseNumber" maxlength="40" autocomplete="off" value="${esc(draft.houseNumber || "")}">
        <label>First line of address</label>
        <input name="addressLine" maxlength="80" autocomplete="off" value="${esc(draft.addressLine || "")}">
        <label>Second line of address (optional)</label>
        <input name="addressLine2" maxlength="80" autocomplete="off" value="${esc(draft.addressLine2 || "")}">
        <label>Town</label>
        <input name="town" maxlength="60" autocomplete="address-level2" value="${esc(draft.town || "")}">
        <label>Postcode</label>
        <input name="postcode" maxlength="10" autocomplete="postal-code" autocapitalize="characters" spellcheck="false" value="${esc(draft.postcode || "")}">
      </div>`;
  }

  function seemisMessage(draft) {
    const name = draft.name;
    const role = draft.role;
    const pupilName = draft.pupilName;
    const yearGroup = draft.yearGroup;
    const email = draft.email;
    const want = draft.want || [];
    const how = draft.how || [];
    const otherText = draft.otherText || "";
    const recordName = role === "parent" ? pupilName : name;
    const roleLabel = role === "parent" ? "Parent or carer" : "Pupil";
    const wantLines = SEEMIS_WANT.filter(([id]) => want.includes(id)).map(([id, label]) => {
      if (id === "other" && otherText) return "- Something else: " + otherText;
      return "- " + label;
    });
    const howLines = SEEMIS_HOW.filter(([id]) => how.includes(id)).map(([, label]) => "- " + label);
    const bodyLines = [
      "Dear Data Protection Team,",
      "",
      "I am writing to request access to the personal information and educational records held about " + recordName + " on SEEMiS and in school records, including information recorded by teachers and the school.",
      "",
      role === "parent"
        ? "I make this request as a parent or carer under the Pupils' Educational Records (Scotland) Regulations 2003, which require the responsible body to make a pupil's educational records available for a parent to inspect, or to provide a copy, within 15 school days, and under the UK General Data Protection Regulation and the Data Protection Act 2018. Where the pupil is aged 12 or over, section 208(3) of the Data Protection Act 2018 presumes that the pupil has sufficient age and maturity to understand exercising their own data protection rights, unless the contrary is shown."
        : "I make this request under the UK General Data Protection Regulation and the Data Protection Act 2018. Under section 208(3) of the Data Protection Act 2018, a person in Scotland aged 12 or over is presumed to be of sufficient age and maturity to understand what it means to exercise a data protection right, unless the contrary is shown.",
      "I also ask that this request is handled in line with children's rights under the United Nations Convention on the Rights of the Child (Incorporation) (Scotland) Act 2024.",
      "",
      "I would like:",
      ...wantLines,
    ];
    if (howLines.length) {
      bodyLines.push("", "How I would like the information provided:", ...howLines);
      if (how.includes("noEmail") && !how.includes("byEmail")) {
        bodyLines.push("", "Please do not send the records by email. Please contact me to agree a secure way to provide them.");
      }
    }
    bodyLines.push(
      "",
      "Please also tell me what information is held, why it is held, and who it has been shared with.",
      "",
      "I understand you may need to confirm my identity before releasing any information, and I am happy to provide what you reasonably need.",
      "",
      "My name: " + name,
      "I am: " + roleLabel
    );
    if (role === "parent") bodyLines.push("Pupil's name: " + pupilName);
    bodyLines.push(
      ...pupilDetailLines(draft),
      "School: Paisley Grammar School",
      "Year group: " + (yearGroup || "Not given"),
      "Contact email: " + email,
      "",
      "I look forward to your response within the required timescale.",
      "",
      "Kind regards,",
      name
    );
    const body = bodyLines.join("\n");
    const mailto = "mailto:" + SEEMIS_TO + "?cc=" + encodeURIComponent(email) + "&subject=" + encodeURIComponent(SEEMIS_SUBJECT) + "&body=" + encodeURIComponent(body);
    return { to: SEEMIS_TO, cc: email, subject: SEEMIS_SUBJECT, body, mailto };
  }

  function seemisPreviewPanel() {
    const preview = state.seemisPreview;
    if (!preview) return "";
    return `<section class="form-card seemis-preview" data-seemis-preview>
      <h3>Preview your request</h3>
      <p>To: ${esc(preview.to)}</p>
      <p>Cc: ${esc(preview.cc)}</p>
      <p>Subject: ${esc(preview.subject)}</p>
      <pre class="seemis-preview-body">${esc(preview.body)}</pre>
      <p class="seemis-legislation">Legislation referred to: <a href="https://www.legislation.gov.uk/ukpga/2018/12/section/208" target="_blank" rel="noopener noreferrer">Data Protection Act 2018, section 208</a> · <a href="https://www.legislation.gov.uk/ssi/2003/581/contents" target="_blank" rel="noopener noreferrer">The Pupils' Educational Records (Scotland) Regulations 2003</a></p>
      <p class="meta">You will be copied in, so you keep a copy of your request.</p>
      <p class="seemis-preview-actions">
        <button class="btn-acid" type="button" data-seemis-open>Open email to send</button>
        <button class="btn-ghost" type="button" data-seemis-download>Download my request</button>
        <button class="btn-ghost" type="button" data-seemis-edit>Edit my request</button>
      </p>
    </section>`;
  }

  function seemisDraft() {
    const draft = state.seemisDraft || {};
    const address = migrateAddress(draft);
    return {
      name: draft.name || "",
      role: draft.role || "",
      pupilName: draft.pupilName || "",
      dateOfBirth: draft.dateOfBirth || "",
      schoolAttended: draft.schoolAttended || "",
      houseNumber: address.houseNumber,
      addressLine: address.addressLine,
      addressLine2: address.addressLine2,
      town: address.town,
      postcode: address.postcode,
      yearGroup: draft.yearGroup || "",
      email: draft.email || "",
      want: Array.isArray(draft.want) ? draft.want : [],
      otherText: draft.otherText || "",
      how: Array.isArray(draft.how) ? draft.how : ["noEmail"],
    };
  }

  function seemisChecks(name, options, selected) {
    return options
      .map(([value, label]) => `<label class="role-option"><input type="checkbox" name="${name}" value="${value}" ${selected.includes(value) ? "checked" : ""}${value === "other" ? " data-seemis-other" : ""}> ${label}</label>`)
      .join("");
  }

  const CORRECTION_SUBJECT = "Request to correct inaccurate school records";

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  }

  function isCorrectionFile(file) {
    const name = String(file && file.name || "").toLowerCase();
    const type = String(file && file.type || "");
    return type.startsWith("image/") || type === "application/pdf" || name.endsWith(".pdf");
  }

  function correctionFileNames() {
    return correctionFiles.map((file) => file.name);
  }

  function correctionDraft() {
    const draft = state.correctionDraft || {};
    const address = migrateAddress(draft);
    return {
      name: draft.name || "",
      role: draft.role || "",
      pupilName: draft.pupilName || "",
      dateOfBirth: draft.dateOfBirth || "",
      schoolAttended: draft.schoolAttended || "",
      houseNumber: address.houseNumber,
      addressLine: address.addressLine,
      addressLine2: address.addressLine2,
      town: address.town,
      postcode: address.postcode,
      yearGroup: draft.yearGroup || "",
      email: draft.email || "",
      inaccurate: draft.inaccurate || "",
      howInaccurate: draft.howInaccurate || "",
      action: draft.action || "",
      correctionText: draft.correctionText || "",
    };
  }

  function readSeemisForm(form) {
    const data = new FormData(form);
    let how = data.getAll("how").map((value) => safeText(value, 20)).filter((value) => SEEMIS_HOW.some(([id]) => id === value));
    if (how.includes("noEmail") && how.includes("byEmail")) how = how.filter((value) => value !== "noEmail");
    return {
      name: safeText(data.get("name"), 80),
      role: safeText(data.get("role"), 20),
      pupilName: safeText(data.get("pupilName"), 80),
      dateOfBirth: safeText(data.get("dateOfBirth"), 10),
      schoolAttended: safeText(data.get("schoolAttended"), 100),
      houseNumber: safeText(data.get("houseNumber"), 40),
      addressLine: safeText(data.get("addressLine"), 80),
      addressLine2: safeText(data.get("addressLine2"), 80),
      town: safeText(data.get("town"), 60),
      postcode: safeText(data.get("postcode"), 12),
      yearGroup: safeText(data.get("yearGroup"), 20),
      email: safeText(data.get("email"), 120),
      want: data.getAll("want").map((value) => safeText(value, 20)).filter((value) => SEEMIS_WANT.some(([id]) => id === value)),
      how,
      otherText: safeText(data.get("otherText"), 500),
    };
  }

  function readCorrectionForm(form) {
    const data = new FormData(form);
    return {
      name: safeText(data.get("name"), 80),
      role: safeText(data.get("role"), 20),
      pupilName: safeText(data.get("pupilName"), 80),
      dateOfBirth: safeText(data.get("dateOfBirth"), 10),
      schoolAttended: safeText(data.get("schoolAttended"), 100),
      houseNumber: safeText(data.get("houseNumber"), 40),
      addressLine: safeText(data.get("addressLine"), 80),
      addressLine2: safeText(data.get("addressLine2"), 80),
      town: safeText(data.get("town"), 60),
      postcode: safeText(data.get("postcode"), 12),
      yearGroup: safeText(data.get("yearGroup"), 20),
      email: safeText(data.get("email"), 120),
      inaccurate: safeText(data.get("inaccurate"), 2000),
      howInaccurate: safeText(data.get("howInaccurate"), 2000),
      action: safeText(data.get("action"), 20),
      correctionText: safeText(data.get("correctionText"), 2000),
    };
  }

  function captureSupportDrafts() {
    const seemisForm = document.querySelector("[data-seemis]");
    if (seemisForm) state.seemisDraft = readSeemisForm(seemisForm);
    const correctionForm = document.querySelector("[data-correction]");
    if (correctionForm) state.correctionDraft = readCorrectionForm(correctionForm);
  }

  function correctionFileList() {
    if (!correctionFiles.length) return "";
    return `<ul class="correction-files" data-correction-files>${correctionFiles.map((file, index) => `<li><span>${esc(file.name)} <span class="correction-file-size">(${esc(formatFileSize(file.size))})</span></span><button class="btn-ghost" type="button" data-correction-remove="${index}">Remove</button></li>`).join("")}</ul>`;
  }

  function correctionMessage(draft) {
    const name = draft.name;
    const role = draft.role;
    const pupilName = draft.pupilName;
    const yearGroup = draft.yearGroup;
    const email = draft.email;
    const recordName = role === "parent" ? pupilName : name;
    const roleLabel = role === "parent" ? "Parent or carer" : "Pupil";
    const actionLabel = draft.action === "erase" ? "Erase the information" : "Correct the information";
    const fileNames = correctionFileNames();
    const bodyLines = [
      "Dear Data Protection Team,",
      "",
      "I am writing to ask you to correct or erase inaccurate information recorded about " + recordName + " on SEEMiS and in school records.",
      "",
      role === "parent"
        ? "I make this request as a parent or carer under regulation 10 of the Pupils' Educational Records (Scotland) Regulations 2003, which covers the rectification and erasure of inaccurate information in a pupil's educational records, and under the UK General Data Protection Regulation and the Data Protection Act 2018. Where the pupil is aged 12 or over, section 208(3) of the Data Protection Act 2018 presumes that the pupil has sufficient age and maturity to understand exercising their own data protection rights, unless the contrary is shown."
        : "I make this request under Article 16 of the UK General Data Protection Regulation, which gives the right to have inaccurate personal data rectified, and under the Data Protection Act 2018. Under section 208(3) of the Data Protection Act 2018, a person in Scotland aged 12 or over is presumed to be of sufficient age and maturity to understand what it means to exercise a data protection right, unless the contrary is shown.",
      "I also ask that this request is handled in line with children's rights under the United Nations Convention on the Rights of the Child (Incorporation) (Scotland) Act 2024.",
      "",
      "The information I believe is inaccurate:",
      draft.inaccurate,
      "",
      "How it is inaccurate:",
      draft.howInaccurate,
      "",
      "What I would like done:",
      actionLabel,
      draft.correctionText,
    ];
    if (fileNames.length) {
      bodyLines.push("", "I have attached: " + fileNames.join(", "));
    }
    bodyLines.push(
      "",
      "Please also correct or erase any expression of opinion based on the inaccurate information, and send me a copy of the corrected information.",
      "",
      "I understand you may need to confirm my identity before dealing with this request, and I am happy to provide what you reasonably need.",
      "",
      "My name: " + name,
      "I am: " + roleLabel
    );
    if (role === "parent") bodyLines.push("Pupil's name: " + pupilName);
    bodyLines.push(
      ...pupilDetailLines(draft),
      "School: Paisley Grammar School",
      "Year group: " + (yearGroup || "Not given"),
      "Contact email: " + email,
      "",
      "I look forward to your response within the required timescale.",
      "",
      "Kind regards,",
      name
    );
    const body = bodyLines.join("\n");
    const mailto = "mailto:" + SEEMIS_TO + "?cc=" + encodeURIComponent(email) + "&subject=" + encodeURIComponent(CORRECTION_SUBJECT) + "&body=" + encodeURIComponent(body);
    return { to: SEEMIS_TO, cc: email, subject: CORRECTION_SUBJECT, body, mailto, fileNames };
  }

  function canShareCorrectionFiles() {
    if (!correctionFiles.length || typeof navigator.share !== "function" || typeof navigator.canShare !== "function") return false;
    try {
      return navigator.canShare({ files: correctionFiles });
    } catch (err) {
      return false;
    }
  }

  function correctionShareText(preview) {
    return "To: " + preview.to + "\nCc: " + preview.cc + "\nSubject: " + preview.subject + "\n\n" + preview.body;
  }

  function correctionPreviewPanel() {
    const preview = state.correctionPreview;
    if (!preview) return "";
    const fileNames = preview.fileNames || [];
    const shareFiles = fileNames.length > 0 && canShareCorrectionFiles();
    return `<section class="form-card seemis-preview" data-correction-preview>
      <h3>Preview your correction request</h3>
      <p>To: ${esc(preview.to)}</p>
      <p>Cc: ${esc(preview.cc)}</p>
      <p>Subject: ${esc(preview.subject)}</p>
      <pre class="seemis-preview-body">${esc(preview.body)}</pre>
      <p class="meta">You will be copied in, so you keep a copy of your request.</p>
      ${fileNames.length && !shareFiles ? `<p class="correction-attach">Remember to attach: ${esc(fileNames.join(", "))} before you send.</p>` : ""}
      <p class="seemis-legislation">Legislation referred to: <a href="https://www.legislation.gov.uk/ukpga/2018/12/section/208" target="_blank" rel="noopener noreferrer">Data Protection Act 2018, section 208</a> · <a href="https://www.legislation.gov.uk/ssi/2003/581/regulation/10" target="_blank" rel="noopener noreferrer">The Pupils' Educational Records (Scotland) Regulations 2003, regulation 10</a></p>
      <p class="seemis-preview-actions">
        ${shareFiles ? `<button class="btn-acid" type="button" data-correction-share>Send with attachments</button>` : ""}
        <button class="${shareFiles ? "btn-ghost" : "btn-acid"}" type="button" data-correction-open>Open email to send</button>
        <button class="btn-ghost" type="button" data-correction-download>Download my request</button>
        <button class="btn-ghost" type="button" data-correction-edit>Edit my request</button>
      </p>
    </section>`;
  }

  function renderSupport() {
    const draft = seemisDraft();
    const correction = correctionDraft();
    return `${privacy()}${desktopChrome("support")}${mobileChrome()}
      <div class="page support-page">
        <p class="support-kicker">Advice and support</p>
        <h1 class="support-title">Need advice? Talk to someone.</h1>
        <p class="support-lead">If you need advice, you can talk to someone. You do not have to sort things out on your own.</p>
        ${adSlot("banner")}
        <p class="support-adult">You can also talk to a parent, carer, teacher or another trusted adult.</p>
        <p class="support-999">If you or someone else is in immediate danger, call <a href="tel:999">999</a>.</p>
        <section class="concern-link-card">
          <p class="home-support-label">Confidential</p>
          <h2>Raise a concern</h2>
          <p>Raise a concern about a pupil's safety or wellbeing, including abuse, or about teachers or other school staff. A young person who raises a concern will be listened to. Concerns are never published in THE BELL.</p>
          <p><a class="btn-acid" href="/concerns" data-link>Raise a concern</a></p>
        </section>
        <div class="support-list">
          ${supportService(
            "Childline",
            "Free, confidential support for anyone under 19, 24 hours a day, 7 days a week. Call 0800 1111.",
            "tel:08001111",
            "Call 0800 1111",
            "https://www.childline.org.uk",
            "childline.org.uk"
          )}
          ${supportService(
            "NHS 24 Mental Health Hub",
            "Call 111 and choose the mental health option, 24/7, any age, Scotland.",
            "tel:111",
            "Call 111",
            "https://www.nhsinform.scot/illnesses-and-conditions/mental-health/mental-health-support/mental-health-services-at-nhs-24",
            "NHS inform"
          )}
          ${supportService(
            "Breathing Space",
            "Scotland's free listening service for anyone over 16 feeling low, anxious or depressed. Call 0800 83 85 87. Monday to Thursday 6pm to 2am, and from 6pm Friday to 6am Monday.",
            "tel:0800838587",
            "Call 0800 83 85 87",
            "https://breathingspace.scot",
            "breathingspace.scot"
          )}
          ${supportService(
            "Samaritans",
            "Free listening service, 24/7. Call 116 123.",
            "tel:116123",
            "Call 116 123",
            "https://www.samaritans.org",
            "samaritans.org"
          )}
          ${supportService(
            "YoungMinds",
            "Information and support for young people's mental health.",
            "",
            "",
            "https://www.youngminds.org.uk",
            "youngminds.org.uk"
          )}
        </div>
        <section class="support-mental">
          <h2>Mental health support and dealing with stress</h2>
          <p>It is normal to feel stressed at times, for example before exams, with schoolwork, friendships or things at home. Looking after your mental health matters, and asking for help is a strong thing to do.</p>
          <h3>Tips for dealing with stress</h3>
          <ul>
            <li>Talk to someone you trust, such as a parent, carer, teacher, friend or school counsellor.</li>
            <li>Take breaks. Step away from screens and schoolwork for a few minutes.</li>
            <li>Try slow breathing: breathe in for four counts, hold for four, and breathe out for six.</li>
            <li>Keep a routine with regular sleep, meals and some time outdoors.</li>
            <li>Move your body, even a short walk can help.</li>
            <li>Break big tasks into smaller steps and start with the easiest one.</li>
            <li>Write down what is worrying you, or what you are grateful for.</li>
            <li>Be kind to yourself. You do not have to manage everything at once.</li>
          </ul>
          <h3>Where to get support</h3>
          <p>If stress or low mood is not going away, or it is affecting your sleep, eating or daily life, speak to a trusted adult or your GP. You can also contact the support services listed above. If you or someone else is in immediate danger, call <a href="tel:999">999</a>.</p>
        </section>
        <section class="support-seemis" id="seemis">
          <h2>Your school records on SEEMiS</h2>
          <p>SEEMiS is the system used by schools and councils across Scotland, including Renfrewshire, to hold pupil records. These records can include attendance, progress and assessment information, and notes recorded by teachers and the school.</p>
          <p>Pupils and parents or carers have the right to ask to see the personal information held about them. This is called a subject access request, under the UK General Data Protection Regulation and the Data Protection Act 2018. You can ask what information is held, who it has been shared with, and for a copy of it.</p>
          <p>In Scotland, a young person aged 12 or over is generally presumed able to make a request for their own information. A parent or carer can also make a request on behalf of a younger child.</p>
          <p>Parents and carers also have a right to see their child's educational records under the Pupils' Educational Records (Scotland) Regulations 2003. Under those regulations, the council must make the records available to inspect, free of charge, within 15 school days of a parent's request, or provide a copy within the same time. A fee may be charged for a copy, but it must not be more than the cost of supplying it.</p>
          <p>Children's rights are also protected in Scotland by the <a href="https://www.legislation.gov.uk/asp/2024/1/contents" target="_blank" rel="noopener noreferrer">United Nations Convention on the Rights of the Child (Incorporation) (Scotland) Act 2024</a>. Under that Act, public authorities, including councils, must act in a way that is compatible with children's rights, such as a child's right to have their views heard and their right to privacy.</p>
          <p>To make a request, contact Renfrewshire Council's data protection team at <a href="mailto:dataprotection@renfrewshire.gov.uk">dataprotection@renfrewshire.gov.uk</a>. You can also use the form below to prepare your request.</p>
          <form class="form-card" data-seemis>
            <h3>Request access to school records</h3>
            <p class="meta">Aligned with the Pupils' Educational Records (Scotland) Regulations 2003, the UK General Data Protection Regulation, the Data Protection Act 2018 and the United Nations Convention on the Rights of the Child (Incorporation) (Scotland) Act 2024.</p>
            <label>Your name</label>
            <input name="name" maxlength="80" required value="${esc(draft.name || "")}">
            <fieldset class="role-set">
              <legend>I am:</legend>
              <label class="role-option"><input type="radio" name="role" value="pupil" ${draft.role === "pupil" ? "checked" : ""} required> Pupil</label>
              <label class="role-option"><input type="radio" name="role" value="parent" ${draft.role === "parent" ? "checked" : ""}> Parent or carer</label>
            </fieldset>
            <label>Pupil's name (if you are a parent or carer)</label>
            <input name="pupilName" maxlength="80" value="${esc(draft.pupilName || "")}">
            <label>Pupil's date of birth</label>
            <input name="dateOfBirth" type="date" value="${esc(draft.dateOfBirth || "")}">
            <label>Name of school your child attended</label>
            <input name="schoolAttended" maxlength="100" value="${esc(draft.schoolAttended || "")}">
            ${pupilAddressFields(draft)}
            <label>Year group (optional)</label>
            <input name="yearGroup" maxlength="20" value="${esc(draft.yearGroup || "")}">
            <label>Your email</label>
            <input name="email" type="email" maxlength="120" required value="${esc(draft.email || "")}">
            <fieldset class="role-set">
              <legend>What would you like? (tick all that apply)</legend>
              ${seemisChecks("want", SEEMIS_WANT, draft.want)}
              <div class="seemis-other" data-seemis-other-box ${draft.want.includes("other") ? "" : "hidden"}>
                <label>Please say what else</label>
                <input name="otherText" maxlength="500" value="${esc(draft.otherText || "")}">
              </div>
            </fieldset>
            <fieldset class="role-set">
              <legend>How should the information be provided?</legend>
              ${seemisChecks("how", SEEMIS_HOW, draft.how)}
            </fieldset>
            <p class="meta">School records contain personal information, so you can ask for them not to be sent by email.</p>
            <p><button class="btn-acid" type="submit">Preview my request</button></p>
            <p class="notice" data-seemis-notice>${state.seemisNotice}</p>
          </form>
          ${seemisPreviewPanel()}
        </section>
        <section class="support-seemis" id="seemis-correction">
          <h2>Report inaccurate information on SEEMiS</h2>
          <p>If information recorded on SEEMiS or in school records about a pupil is inaccurate, a pupil, or a parent or carer, can ask Renfrewshire Council's data protection team to correct or erase it. It helps to request a copy of the records first, so you can see exactly what is held.</p>
          <p>Contact the data protection team at <a href="mailto:dataprotection@renfrewshire.gov.uk">dataprotection@renfrewshire.gov.uk</a>. You can also use the form below to prepare your request.</p>
          <form class="form-card" data-correction>
            <h3>Request a correction</h3>
            <label>Your name</label>
            <input name="name" maxlength="80" value="${esc(correction.name)}">
            <fieldset class="role-set">
              <legend>I am:</legend>
              <label class="role-option"><input type="radio" name="role" value="pupil" ${correction.role === "pupil" ? "checked" : ""}> Pupil</label>
              <label class="role-option"><input type="radio" name="role" value="parent" ${correction.role === "parent" ? "checked" : ""}> Parent or carer</label>
            </fieldset>
            <label>Pupil's name (if you are a parent or carer)</label>
            <input name="pupilName" maxlength="80" value="${esc(correction.pupilName)}">
            <label>Pupil's date of birth</label>
            <input name="dateOfBirth" type="date" value="${esc(correction.dateOfBirth)}">
            <label>Name of school your child attended</label>
            <input name="schoolAttended" maxlength="100" value="${esc(correction.schoolAttended || "")}">
            ${pupilAddressFields(correction)}
            <label>Year group (optional)</label>
            <input name="yearGroup" maxlength="20" value="${esc(correction.yearGroup)}">
            <label>Your email</label>
            <input name="email" type="email" maxlength="120" value="${esc(correction.email)}">
            <label>What information is inaccurate?</label>
            <textarea name="inaccurate" maxlength="2000">${esc(correction.inaccurate)}</textarea>
            <p class="meta">Give enough detail for the council to find it.</p>
            <label>How is it inaccurate?</label>
            <textarea name="howInaccurate" maxlength="2000">${esc(correction.howInaccurate)}</textarea>
            <fieldset class="role-set">
              <legend>What should be done?</legend>
              <label class="role-option"><input type="radio" name="action" value="correct" ${correction.action === "correct" ? "checked" : ""}> Correct the information</label>
              <label class="role-option"><input type="radio" name="action" value="erase" ${correction.action === "erase" ? "checked" : ""}> Erase the information</label>
            </fieldset>
            <label>What should the correct information be, or what should be erased?</label>
            <textarea name="correctionText" maxlength="2000">${esc(correction.correctionText)}</textarea>
            <label>Upload the inaccurate information</label>
            <input name="correctionFiles" type="file" accept="image/*,.pdf,application/pdf" multiple data-correction-files-input>
            ${correctionFileList()}
            <p class="meta">Your files stay on this device. An email link cannot attach files, so please attach them yourself before you send the email.</p>
            <p><button class="btn-acid" type="submit">Preview my correction request</button></p>
            <p class="notice" data-correction-notice>${state.correctionNotice}</p>
          </form>
          ${correctionPreviewPanel()}
        </section>
        <p class="support-note">This page does not collect messages. THE BELL. is a school magazine, not a counselling service.</p>
      </div>${footer()}`;
  }

  function renderLegal(kind) {
    const pages = {
      privacy: {
        title: "Privacy",
        body: `<p>No password is collected. The advert and donation checkouts do not take a payment.</p>
          <p>Concerns are private. They are never published in THE BELL.</p>
          <p>No name or photo of a pupil is used without consent.</p>
          <p>Harris approves every comment before it appears.</p>
          <p class="legal-contact">For privacy questions, email <a href="mailto:privacy@thebell.school">privacy@thebell.school</a>.</p>
          ${postalDetails()}`,
      },
      terms: {
        title: "Terms of use",
        body: `<p>Stories and comments appear only after Harris approves them.</p>
          <p>A right of reply is always offered, with a clear deadline.</p>
          <p>Harassment and disturbing comments are not published.</p>
          <p>Names or photos are used only with consent.</p>
          <p class="legal-contact">For questions about these terms, email <a href="mailto:legal@thebell.school">legal@thebell.school</a>.</p>`,
      },
      cookies: {
        title: "Cookies",
        body: `<p>This site stores items in the browser so the pages can work: sign-up details, tips, story submissions, comments, saved stories, interview requests, concerns, a school follow, advert bookings and donation details.</p>
          <p>This site does not use advertising cookies.</p>
          <p>You can clear the stored data by clearing this site’s data in the browser.</p>`,
      },
      safeguarding: {
        title: "Safeguarding and consent",
        body: `<p>No names or photos of pupils are used without consent.</p>
          <p>Photos of pupils are only used with consent. Example photos show places and objects only.</p>
          <p>Harris reviews every story submission and every comment before anything appears.</p>
          <p>A right of reply is always offered, with a clear deadline.</p>
          <p>Harassment and disturbing comments are not published.</p>`,
      },
    };
    const page = pages[kind];
    return `${privacy()}${desktopChrome()}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">${esc(page.title)}</h1>
        <div class="rule-box">${page.body}</div>
      </div>${footer()}`;
  }

  function offlineLetters(word, offset) {
    return word.split("").map((ch, index) => '<span class="ch" style="--i:' + (index + offset) + '">' + ch + "</span>").join("");
  }

  // Shown on every public page while the kill switch is on. Styled like the coming soon page.
  function renderOffline() {
    const message = (siteState && siteState.offlineMessage) || CLOUD_OFFLINE_DEFAULT;
    const lines = message.split(/\n+/).map((line) => line.trim()).filter(Boolean);
    const ticker = "<span>THE BELL.</span><i></i><span>Temporarily offline</span><i></i><span>School Report</span><i></i><span>Digital only</span><i></i>".repeat(6);
    return '<div class="offline-page">'
      + '<div class="offline-ticker" aria-hidden="true"><div class="offline-track">' + ticker + '</div></div>'
      + '<header class="offline-top">' + wordmark("sm") + '<span class="offline-badge">DIGITAL ONLY</span></header>'
      + '<main class="offline-main">'
      + '<p class="offline-kicker"><b></b>Online school magazine</p>'
      + '<div class="offline-logo">' + wordmark("lg") + '</div>'
      + '<div class="offline-title" role="heading" aria-level="1" aria-label="Offline">'
      + '<div class="word w1" aria-hidden="true">' + offlineLetters("OFF", 0) + '</div>'
      + '<div class="word w2" aria-hidden="true">' + offlineLetters("LINE", 3) + '</div>'
      + '</div>'
      + '<div class="offline-message" role="status">' + lines.map((line) => '<p>' + esc(line) + '</p>').join("") + '</div>'
      + '<p class="offline-tag"><span class="offline-cat">SCHOOL REPORT</span></p>'
      + '</main>'
      + '<footer class="offline-foot"><span><i class="sq"></i>THE BELL. · Digital only</span><span>PRIVATE TEST · NOT A LAUNCH</span></footer>'
      + '</div>';
  }

  function publicOffline() {
    return Boolean(cloudOn && siteState && siteState.killSwitch && !isSmaPage());
  }

  function mobileBottomBar() {
    const page = document.body.dataset.page || "home";
    if (page === "sma" || page === "sma-reset") return "";
    const path = currentPath();
    const icon = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
    const item = (href, label, d) => `<a href="${href}" data-link class="bell-tabbar-item${path === href ? " active" : ""}"${path === href ? ' aria-current="page"' : ""}>${icon(d)}<span>${label}</span></a>`;
    return `<nav class="bell-tabbar" aria-label="Mobile shortcuts">
      ${item("/", "Home", '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>')}
      ${item("/news", "News", '<path d="M4 5h13v14H5a1 1 0 0 1-1-1V5z"/><path d="M17 8h3v10a1 1 0 0 1-1 1h-2"/><path d="M7 9h7M7 12h7M7 15h5"/>')}
      <a class="bell-tabbar-pub${path === "/publish" ? " active" : ""}" href="/publish" data-link aria-label="Publish Your News®"${path === "/publish" ? ' aria-current="page"' : ""}>
        <span class="bell-tabbar-pubc">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="#000000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>
          <span class="bell-tabbar-pub-l1">Publish</span>
          <span class="bell-tabbar-pub-l2">Your News®</span>
        </span>
      </a>
      ${item("/updates", "Updates", '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>')}
      <button type="button" class="bell-tabbar-item bell-tabbar-menu" data-drawer aria-label="Open menu" aria-expanded="${state.drawer ? "true" : "false"}">${icon('<path d="M4 7h16M4 12h16M4 17h16"/>')}<span>Menu</span></button>
    </nav>`;
  }

  function render() {
    if (!state.data) return;
    if (publicOffline()) {
      app.innerHTML = renderOffline();
      document.body.classList.add("is-offline");
      return;
    }
    document.body.classList.remove("is-offline");
    captureSupportDrafts();
    state.path = currentPath();
    const path = state.path;
    if (path === "/editor") {
      renderEditor();
      return;
    }
    if (path.startsWith("/article/")) app.innerHTML = renderArticle(path.split("/")[2]);
    else if (path === "/news") app.innerHTML = renderNews();
    else if (path === "/polls") app.innerHTML = renderPolls();
    else if (path === "/updates") app.innerHTML = renderUpdates();
    else if (path === "/watch") app.innerHTML = renderWatch();
    else if (path === "/listen") app.innerHTML = renderListen();
    else if (path === "/cover") app.innerHTML = renderCover();
    else if (path === "/burns") app.innerHTML = renderBurnsPoem();
    else if (path === "/covers") app.innerHTML = renderCovers();
    else if (path === "/about") app.innerHTML = renderAbout();
    else if (path === "/privacy") app.innerHTML = renderLegal("privacy");
    else if (path === "/terms") app.innerHTML = renderLegal("terms");
    else if (path === "/cookies") app.innerHTML = renderLegal("cookies");
    else if (path === "/safeguarding") app.innerHTML = renderLegal("safeguarding");
    else if (path === "/review") app.innerHTML = renderReview();
    else if (path === "/ios") app.innerHTML = renderIos();
    else if (path === "/android") app.innerHTML = renderAndroid();
    else if (path === "/signup") app.innerHTML = renderSignup();
    else if (path === "/apps") app.innerHTML = renderApps();
    else if (path === "/reels") app.innerHTML = renderReels();
    else if (path === "/publish") app.innerHTML = renderPublish();
    else if (path === "/sma") app.innerHTML = renderSma();
    else if (path === "/account") app.innerHTML = renderAccount();
    else if (path === "/support") app.innerHTML = renderSupport();
    else if (path === "/concerns") app.innerHTML = renderConcerns();
    else if (path === "/lost-and-theft") app.innerHTML = renderLostTheft();
    else if (path === "/school") app.innerHTML = renderSchool();
    else if (path === "/interview") app.innerHTML = renderInterview();
    else if (path === "/advertise") app.innerHTML = renderAdvertise();
    else if (path === "/donate") app.innerHTML = renderDonate();
    else if (path === "/awards") app.innerHTML = renderAwards();
    else if (path === "/aspirations") app.innerHTML = renderAspirations();
    else app.innerHTML = renderHome();
    document.body.classList.toggle("has-bell-tabbar", !["sma", "sma-reset"].includes(document.body.dataset.page || "home"));
    app.insertAdjacentHTML("beforeend", mobileBottomBar());
    rewriteLinks();
    showAwardPlaceholders();
    showHarrisPortrait();
    bindCoverViewer();
    bindSectionScroll();
    if (path === "/publish") growPublishStory();
    if (path === "/support" && seemisHashPending) {
      seemisHashPending = false;
      const section = document.getElementById("seemis");
      if (section) section.scrollIntoView({ block: "start" });
    }
    if (path === "/support" && correctionHashPending) {
      correctionHashPending = false;
      const section = document.getElementById("seemis-correction");
      if (section) section.scrollIntoView({ block: "start" });
    }
  }

  function sectionNav(wrap) {
    return wrap && wrap.querySelector(".mobile-sections, .tabs");
  }

  function updateSectionScroll(nav) {
    const wrap = nav && nav.closest(".section-scroll");
    if (!wrap) return;
    const max = nav.scrollWidth - nav.clientWidth;
    const overflow = nav.clientWidth > 0 && max > 2;
    const atStart = nav.scrollLeft <= 2;
    const atEnd = !overflow || nav.scrollLeft >= max - 2;
    wrap.classList.toggle("is-overflow", overflow);
    wrap.classList.toggle("is-start", atStart);
    wrap.classList.toggle("is-scrolled", overflow && !atStart);
    wrap.classList.toggle("is-end", atEnd);
    const more = wrap.querySelector("[data-section-more]");
    if (more) more.hidden = !overflow || atEnd;
  }

  function bindSectionScroll() {
    document.querySelectorAll(".section-scroll").forEach((wrap) => {
      const nav = sectionNav(wrap);
      if (!nav) return;
      updateSectionScroll(nav);
      nav.addEventListener("scroll", () => updateSectionScroll(nav), { passive: true });
    });
    requestAnimationFrame(() => {
      document.querySelectorAll(".section-scroll").forEach((wrap) => updateSectionScroll(sectionNav(wrap)));
    });
  }

  window.addEventListener("resize", () => {
    document.querySelectorAll(".section-scroll").forEach((wrap) => updateSectionScroll(sectionNav(wrap)));
  });

  app.addEventListener("click", async (event) => {
    const passwordEye = event.target.closest("[data-sma-password-eye]");
    if (passwordEye) {
      const field = document.getElementById("sma-password");
      if (!field) return;
      const show = field.type === "password";
      field.type = show ? "text" : "password";
      passwordEye.setAttribute("aria-pressed", show ? "true" : "false");
      passwordEye.setAttribute("aria-label", show ? "Hide password" : "Show password");
      passwordEye.setAttribute("title", show ? "Hide password" : "Show password");
      const open = passwordEye.querySelector(".sma-eye-open");
      const closed = passwordEye.querySelector(".sma-eye-closed");
      if (open) open.toggleAttribute("hidden", show);
      if (closed) closed.toggleAttribute("hidden", !show);
      field.focus();
      return;
    }
    if (event.target.closest("[data-sma-signout]")) {
      if (cloud) await cloud.signOut();
      cloudQueues = null;
      cloudSettings = null;
      state.smaNotice = "";
      state.smaSignInNotice = "You are signed out.";
      state.smaEditId = "";
      render();
      return;
    }
    if (event.target.closest("[data-sma-refresh]")) {
      await refreshCloudQueues();
      try { await syncLocalOnlyToCloud(); } catch (err) {}
      if (!state.smaNotice) state.smaNotice = "Queues refreshed.";
      render();
      return;
    }
    const killOn = event.target.closest("[data-kill-on]");
    const killOff = event.target.closest("[data-kill-off]");
    const killSave = event.target.closest("[data-kill-save]");
    if (killOn || killOff || killSave) {
      const box = app.querySelector("[data-kill-message]");
      const message = box ? safeText(box.value, 400) : "";
      if (!cloudOn) {
        state.smaNotice = "Central storage is not connected yet, so the kill switch cannot reach other devices yet.";
        render();
        return;
      }
      if (killOn && !window.confirm("Take the front of THE BELL. offline on every device?")) return;
      const turnOff = Boolean(killOn);
      const ok = await cloud.setKillSwitch(killSave ? Boolean(cloudSettings && cloudSettings.kill_switch) : turnOff, message || CLOUD_OFFLINE_DEFAULT);
      cloudSettings = await cloud.editorSiteSettings();
      state.killMessageDraft = null;
      state.smaNotice = !ok
        ? "The kill switch could not be changed. Check the connection and try again."
        : killSave
          ? "Explanation saved."
          : turnOff
            ? "The front of THE BELL. is now offline on every device."
            : "The front of THE BELL. is back online.";
      render();
      return;
    }
    const lostAction = event.target.closest("[data-lost-action]");
    if (lostAction) {
      await cloudSyncStatus("lost", lostAction.dataset.id, lostAction.dataset.lostAction === "closed" ? "closed" : "reviewing", null);
      await refreshCloudQueues();
      state.smaNotice = lostAction.dataset.lostAction === "closed" ? "Report closed." : "Report marked reviewing.";
      render();
      return;
    }
    const advertAction = event.target.closest("[data-advert-action]");
    if (advertAction) {
      await cloudSyncStatus("advert", advertAction.dataset.id, advertAction.dataset.advertAction === "approved" ? "approved" : "rejected", null);
      await refreshCloudQueues();
      state.smaNotice = advertAction.dataset.advertAction === "approved" ? "Advert booking approved." : "Advert booking rejected.";
      render();
      return;
    }
    const sectionMore = event.target.closest("[data-section-more]");
    if (sectionMore) {
      event.preventDefault();
      const nav = sectionNav(sectionMore.closest(".section-scroll"));
      if (nav) nav.scrollBy({ left: Math.max(120, Math.round(nav.clientWidth * 0.55)), behavior: "smooth" });
      return;
    }
    if (event.target.closest("[data-seemis-open]")) {
      event.preventDefault();
      if (!state.seemisPreview) return;
      state.seemisNotice = 'Your email app should now open with your request ready to send to Renfrewshire Council\'s data protection team. If it does not open, email <a href="mailto:dataprotection@renfrewshire.gov.uk">dataprotection@renfrewshire.gov.uk</a> directly.';
      const mailto = state.seemisPreview.mailto;
      render();
      const notice = app.querySelector("[data-seemis-notice]");
      if (notice) notice.scrollIntoView({ block: "center" });
      window.location.href = mailto;
      return;
    }
    if (event.target.closest("[data-seemis-download]")) {
      event.preventDefault();
      if (!state.seemisPreview) return;
      const preview = state.seemisPreview;
      const text = "To: " + preview.to + "\nCc: " + preview.cc + "\nSubject: " + preview.subject + "\n\n" + preview.body;
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "school-records-request.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    if (event.target.closest("[data-seemis-edit]")) {
      event.preventDefault();
      state.seemisPreview = null;
      state.seemisNotice = "";
      render();
      const form = app.querySelector("[data-seemis]");
      if (form) form.scrollIntoView({ block: "start" });
      return;
    }
    if (event.target.closest("[data-correction-share]")) {
      event.preventDefault();
      if (!state.correctionPreview || !canShareCorrectionFiles()) return;
      const preview = state.correctionPreview;
      navigator.share({
        files: correctionFiles.slice(),
        title: preview.subject,
        text: correctionShareText(preview),
      }).catch(() => {});
      return;
    }
    if (event.target.closest("[data-correction-open]")) {
      event.preventDefault();
      if (!state.correctionPreview) return;
      state.correctionNotice = 'Your email app should now open with your request ready to send to Renfrewshire Council\'s data protection team. If it does not open, email <a href="mailto:dataprotection@renfrewshire.gov.uk">dataprotection@renfrewshire.gov.uk</a> directly.';
      const mailto = state.correctionPreview.mailto;
      render();
      const notice = app.querySelector("[data-correction-notice]");
      if (notice) notice.scrollIntoView({ block: "center" });
      window.location.href = mailto;
      return;
    }
    if (event.target.closest("[data-correction-download]")) {
      event.preventDefault();
      if (!state.correctionPreview) return;
      const preview = state.correctionPreview;
      const text = "To: " + preview.to + "\nCc: " + preview.cc + "\nSubject: " + preview.subject + "\n\n" + preview.body;
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "school-records-correction-request.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    if (event.target.closest("[data-correction-edit]")) {
      event.preventDefault();
      state.correctionPreview = null;
      state.correctionNotice = "";
      render();
      const form = app.querySelector("[data-correction]");
      if (form) form.scrollIntoView({ block: "start" });
      return;
    }
    const removeFile = event.target.closest("[data-correction-remove]");
    if (removeFile) {
      event.preventDefault();
      const index = Number(removeFile.getAttribute("data-correction-remove"));
      if (Number.isInteger(index)) correctionFiles.splice(index, 1);
      render();
      const form = app.querySelector("[data-correction]");
      if (form) form.scrollIntoView({ block: "start" });
      return;
    }
    const link = event.target.closest("[data-link]");
    if (link) {
      event.preventDefault();
      const href = link.getAttribute("href") || "";
      if (href.includes("#seemis-correction") && currentPath() === "/support") {
        state.drawer = false;
        correctionHashPending = true;
        if (location.hash !== "#seemis-correction") history.replaceState(null, "", "#seemis-correction");
        render();
        return;
      }
      if (href.includes("#seemis") && currentPath() === "/support") {
        state.drawer = false;
        seemisHashPending = true;
        if (location.hash !== "#seemis") history.replaceState(null, "", "#seemis");
        render();
        return;
      }
      go(href);
      return;
    }
    if (event.target.closest("[data-publish-preview]")) {
      event.preventDefault();
      showPublishPreview();
      return;
    }
    if (event.target.closest("[data-publish-back]")) {
      event.preventDefault();
      hidePublishPreview();
      return;
    }
    const coverStep = event.target.closest("[data-cover-step]");
    if (coverStep) {
      stepCover(Number(coverStep.dataset.coverStep) || 0);
      return;
    }
    const footerFoldBtn = event.target.closest("[data-footer-fold]");
    if (footerFoldBtn) {
      const id = footerFoldBtn.dataset.footerFold;
      state.footerOpen[id] = !state.footerOpen[id];
      const section = footerFoldBtn.closest(".footer-fold");
      const open = Boolean(state.footerOpen[id]);
      if (section) section.classList.toggle("open", open);
      footerFoldBtn.setAttribute("aria-expanded", open ? "true" : "false");
      const mark = footerFoldBtn.querySelector(".fold-mark");
      if (mark) mark.textContent = open ? "−" : "+";
      return;
    }
    const footerInnerBtn = event.target.closest("[data-footer-inner]");
    if (footerInnerBtn) {
      const id = footerInnerBtn.dataset.footerInner;
      state.footerOpen[id] = !state.footerOpen[id];
      const section = footerInnerBtn.closest(".footer-inner");
      const open = Boolean(state.footerOpen[id]);
      if (section) section.classList.toggle("open", open);
      footerInnerBtn.setAttribute("aria-expanded", open ? "true" : "false");
      const mark = footerInnerBtn.querySelector(".fold-mark");
      if (mark) mark.textContent = open ? "−" : "+";
      return;
    }
    const textSizeBtn = event.target.closest("button[data-text-size]");
    if (textSizeBtn) {
      const prefs = readPrefs();
      prefs.textSize = textSizeBtn.dataset.textSize;
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      applyPrefs();
      render();
      return;
    }
    if (event.target.closest("[data-reduce-motion]")) {
      const prefs = readPrefs();
      prefs.reduceMotion = !prefs.reduceMotion;
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
      applyPrefs();
      render();
      return;
    }
    const donateAmountBtn = event.target.closest("[data-donate-amount]");
    if (donateAmountBtn) {
      const form = donateAmountBtn.closest("[data-donate]");
      const choice = donateAmountBtn.dataset.donateAmount;
      state.donateDraft = {
        ...(state.donateDraft || {}),
        choice,
        other: form ? form.querySelector("[data-donate-other]")?.value || "" : "",
        name: form ? form.querySelector("input[name=name]")?.value || "" : "",
        email: form ? form.querySelector("input[name=email]")?.value || "" : "",
        amount: choice === "other" ? "" : choice,
      };
      state.donateNotice = "";
      render();
      return;
    }
    const donateMethod = event.target.closest("[data-donate-method]");
    if (donateMethod) {
      state.donatePayMethod = donateMethod.dataset.donateMethod;
      state.donateNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-donate-back]")) {
      state.donateStep = "form";
      state.donateNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-donate-pay]")) {
      if (!state.donatePayMethod) {
        state.donateNotice = "Choose Apple Pay, Google Pay, or credit / debit card.";
        render();
        return;
      }
      const draft = state.donateDraft || {};
      const amount = donationAmount(draft.amount);
      if (!amount) {
        state.donateStep = "form";
        state.donateNotice = "Choose £2, £5, £10, or another amount of at least £1.";
        render();
        return;
      }
      const list = readDonations();
      list.unshift({
        amount,
        name: draft.name || "",
        email: draft.email || "",
        method: state.donatePayMethod,
        demonstration: true,
        paid: false,
        savedAt: new Date().toISOString(),
      });
      list[0].id = list[0].id || (cloud ? cloud.newClientId("donation") : "donation-" + Date.now());
      writeJson(DONATIONS_KEY, list.slice(0, 20));
      cloudSend("donation", list[0], list[0].id);
      state.donateStep = "done";
      state.donateNotice = "";
      render();
      return;
    }
    const payMethod = event.target.closest("[data-pay-method]");
    if (payMethod) {
      state.payMethod = payMethod.dataset.payMethod;
      state.advertiseNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-advert-back]")) {
      state.advertiseStep = "form";
      state.advertiseNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-pay-demo]")) {
      if (!state.payMethod) {
        state.advertiseNotice = "Choose Apple Pay, Google Pay, or credit / debit card.";
        render();
        return;
      }
      const draft = state.advertiseDraft || {};
      const days = advertDays(draft.days);
      const list = readAdverts();
      list.unshift({
        name: draft.name || "",
        email: draft.email || "",
        invoiceEmail: advertInvoiceEmail(draft),
        text: draft.text || "",
        image: draft.image || "",
        imageName: draft.imageName || "",
        start: draft.start || "",
        days,
        net: advertMoney(days).net,
        vat: advertMoney(days).vat,
        total: advertMoney(days).total,
        method: state.payMethod,
        demonstration: true,
        paid: false,
        savedAt: new Date().toISOString(),
      });
      list[0].id = list[0].id || (cloud ? cloud.newClientId("advert") : "advert-" + Date.now());
      writeJson(ADVERTS_KEY, list.slice(0, 20));
      cloudSend("advert", list[0], list[0].id);
      state.advertiseStep = "done";
      state.advertiseNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-drawer]")) {
      state.drawer = true;
      render();
      return;
    }
    if (event.target.closest("[data-drawer-x]") || event.target.matches("[data-drawer-close]")) {
      state.drawer = false;
      render();
      return;
    }
    const vote = event.target.closest("[data-vote]");
    if (vote) {
      const poll = await api(`/api/polls/${vote.dataset.vote}/vote`, {
        method: "POST",
        body: JSON.stringify({ optionId: vote.dataset.option }),
      });
      state.voted[vote.dataset.vote] = true;
      const idx = state.data.polls.findIndex((p) => p.id === poll.poll.id);
      state.data.polls[idx] = poll.poll;
      render();
      return;
    }
    if (event.target.closest("[data-subscribe]")) {
      const email = prompt("Enter an email to subscribe.");
      if (!email) return;
      const result = await api("/api/subscribe", { method: "POST", body: JSON.stringify({ email }) });
      alert(result.message);
      return;
    }
    const phoneTab = event.target.closest("[data-phone-tab]");
    if (phoneTab) {
      state.phoneTab = phoneTab.dataset.phoneTab;
      render();
      return;
    }
    const editorTab = event.target.closest("[data-editor-tab]");
    if (editorTab) {
      state.editorTab = editorTab.dataset.editorTab;
      state.notice = "";
      render();
      return;
    }
    const commentAction = event.target.closest("[data-comment-action]");
    if (commentAction) {
      await api(`/api/editor/comments/${commentAction.dataset.id}`, {
        method: "POST",
        body: JSON.stringify({ action: commentAction.dataset.commentAction }),
      });
      await refreshCloudQueues();
      await load();
      state.smaNotice = commentAction.dataset.commentAction === "approve" ? "Comment approved." : "Comment rejected. It stays hidden.";
      render();
      return;
    }
    const smaTab = event.target.closest("[data-sma-tab]");
    if (smaTab) {
      state.smaTab = smaTab.dataset.smaTab;
      state.smaEditId = "";
      state.siEditKey = "";
      state.smaNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-follow-school]")) {
      const following = readFollowSchool();
      if (following) {
        localStorage.removeItem(FOLLOW_KEY);
        state.followNotice = "Follow removed.";
      } else {
        localStorage.setItem(FOLLOW_KEY, "paisley-grammar");
        state.followNotice = "You are following this school.";
      }
      render();
      return;
    }
    const interviewEdit = event.target.closest("[data-interview-edit]");
    if (interviewEdit) {
      state.smaEditId = interviewEdit.dataset.interviewEdit;
      state.smaNotice = "";
      render();
      return;
    }
    const interviewAction = event.target.closest("[data-interview-action]");
    if (interviewAction) {
      const list = readInterviews();
      let item = list.find((entry) => entry.id === interviewAction.dataset.id);
      if (item) {
        item.status = interviewAction.dataset.interviewAction === "approve" ? "approved" : "rejected";
        item.reviewedAt = new Date().toISOString();
        writeJson(INTERVIEWS_KEY, list);
      }
      const remoteInterview = item ? null : cloudRow("interview", interviewAction.dataset.id);
      await cloudSyncStatus("interview", interviewAction.dataset.id, interviewAction.dataset.interviewAction === "approve" ? "approved" : "rejected", item || (remoteInterview && remoteInterview.data));
      state.smaNotice = interviewAction.dataset.interviewAction === "approve"
        ? "Interview request approved. Nothing is published without consent."
        : "Interview request rejected. It stays hidden from follow-up.";
      render();
      return;
    }
    const smaEdit = event.target.closest("[data-sma-edit]");
    if (smaEdit) {
      state.smaEditId = smaEdit.dataset.smaEdit;
      state.smaNotice = "";
      render();
      return;
    }
    if (event.target.closest("[data-sma-cancel]")) {
      state.smaEditId = "";
      render();
      return;
    }
    const smaApprove = event.target.closest("[data-sma-approve]");
    if (smaApprove) {
      await approveSubmission(smaApprove.dataset.smaApprove);
      await refreshCloudQueues();
      await load();
      state.smaNotice = "Story approved. It now appears on the site.";
      render();
      return;
    }
    const siAccept = event.target.closest("[data-si-accept]");
    if (siAccept) {
      if (!smaSignedIn()) return;
      const key = siAccept.dataset.siAccept;
      const [kind, ...rest] = key.split(":");
      const id = rest.join(":");
      const found = siFind(kind, id);
      if (found) {
        const item = found.item;
        const entry = {
          kind,
          id,
          headline: kind === "story" ? item.headline || "" : "",
          text: kind === "story" ? item.text || "" : kind === "comment" ? item.body || "" : kind === "tip" ? item.idea || "" : item.topic || "",
          item,
        };
        const suggestion = siSuggest(entry, readStore());
        const done = await siApplyWording(kind, id, suggestion.headline, suggestion.text);
        if (done) {
          const si = readSiState();
          si[key] = { state: "accepted", headline: suggestion.headline, text: suggestion.text };
          writeSiState(si);
        }
        state.smaNotice = done ? "SI suggestion accepted. Nothing is published until an editor approves it." : "That item is no longer waiting.";
      }
      await refreshCloudQueues();
      render();
      return;
    }
    const siEdit = event.target.closest("[data-si-edit]");
    if (siEdit) {
      state.siEditKey = siEdit.dataset.siEdit;
      render();
      return;
    }
    if (event.target.closest("[data-si-cancel]")) {
      state.siEditKey = "";
      render();
      return;
    }
    const siIgnore = event.target.closest("[data-si-ignore]");
    if (siIgnore) {
      if (!smaSignedIn()) return;
      const si = readSiState();
      si[siIgnore.dataset.siIgnore] = { state: "ignored" };
      writeSiState(si);
      state.smaNotice = "SI suggestion ignored. The item is unchanged and still waits for an editor.";
      render();
      return;
    }
    const smaRemoveStory = event.target.closest("[data-sma-remove-story]");
    if (smaRemoveStory) {
      if (!smaSignedIn()) return;
      if (!window.confirm("Remove this story from the front of THE BELL.?")) return;
      const done = await removePublishedStory(smaRemoveStory.dataset.smaRemoveStory);
      await refreshCloudQueues();
      await load();
      state.smaNotice = done ? "Story removed from the front of THE BELL." : "That story could not be removed.";
      render();
      return;
    }
    const smaRemoveComment = event.target.closest("[data-sma-remove-comment]");
    if (smaRemoveComment) {
      if (!smaSignedIn()) return;
      if (!window.confirm("Remove this comment from the front of THE BELL.?")) return;
      const done = await removePublishedComment(smaRemoveComment.dataset.smaRemoveComment);
      await refreshCloudQueues();
      await load();
      state.smaNotice = done ? "Comment removed from the front of THE BELL." : "That comment could not be removed.";
      render();
      return;
    }
    const smaReject = event.target.closest("[data-sma-reject]");
    if (smaReject) {
      await rejectSubmission(smaReject.dataset.smaReject);
      await refreshCloudQueues();
      await load();
      state.smaNotice = "Story rejected. It stays hidden.";
      render();
      return;
    }
    if (event.target.closest("[data-police-report-open]")) {
      if (!readSignup()) return;
      state.policeReportOpen = !state.policeReportOpen;
      render();
      return;
    }
    const concernAction = event.target.closest("[data-concern-action]");
    if (concernAction) {
      const police = concernAction.dataset.policeReport === "1";
      const concerns = police ? readPoliceReports() : readConcerns();
      const item = concerns.find((entry) => entry.id === concernAction.dataset.id);
      if (item) {
        item.status = concernAction.dataset.concernAction === "closed" ? "closed" : "reviewing";
        item.reviewedAt = new Date().toISOString();
        writeJson(police ? POLICE_REPORTS_KEY : CONCERNS_KEY, concerns);
      }
      const remoteConcern = item ? null : cloudRow("concern", concernAction.dataset.id);
      await cloudSyncStatus("concern", concernAction.dataset.id, concernAction.dataset.concernAction === "closed" ? "closed" : "reviewing", item || (remoteConcern && remoteConcern.data));
      state.smaNotice = concernAction.dataset.concernAction === "closed" ? "Concern closed. It stays private and is never published." : "Concern marked reviewing.";
      render();
      return;
    }
    const tipAction = event.target.closest("[data-tip-action]");
    if (tipAction) {
      const tips = readTips();
      const tip = tips.find((item) => item.id === tipAction.dataset.id);
      if (tip) {
        tip.status = tipAction.dataset.tipAction === "approve" ? "approved" : "rejected";
        tip.reviewedAt = new Date().toISOString();
        writeJson(TIP_KEY, tips);
      }
      const remoteTip = tip ? null : cloudRow("tip", tipAction.dataset.id);
      await cloudSyncStatus("tip", tipAction.dataset.id, tipAction.dataset.tipAction === "approve" ? "approved" : "rejected", tip || (remoteTip && remoteTip.data));
      state.smaNotice = tipAction.dataset.tipAction === "approve" ? "Tip approved." : "Tip not approved.";
      render();
      return;
    }
    const saveStory = event.target.closest("[data-save-story]");
    if (saveStory) {
      const article = articleById(saveStory.dataset.saveStory);
      if (article) {
        const saved = readSaved().filter((item) => item.id !== article.id);
        saved.unshift({ id: article.id, slug: article.slug, title: article.title, savedAt: new Date().toISOString() });
        writeJson(SAVED_KEY, saved.slice(0, 40));
      }
      render();
      return;
    }
    if (event.target.closest("[data-reset]")) {
      await api("/api/reset", { method: "POST", body: "{}" });
      await load();
      state.notice = "Sample data restored.";
      render();
      return;
    }
    const watchBtn = event.target.closest("[data-watch]");
    if (watchBtn) {
      startWatch(watchBtn.dataset.watch);
      return;
    }
    const listenBtn = event.target.closest("[data-listen]");
    if (listenBtn) {
      startListen(listenBtn.dataset.listen);
      return;
    }
    if (event.target.closest("[data-reel-toggle]")) {
      state.reelPaused = !state.reelPaused;
      const page = document.querySelector(".reels-page");
      const button = document.querySelector("[data-reel-toggle]");
      if (page) page.classList.toggle("is-paused", state.reelPaused);
      if (button) button.textContent = state.reelPaused ? "Play" : "Pause";
      return;
    }
    if (event.target.closest("[data-article-video-play]")) {
      state.articleVideoPlaying = !state.articleVideoPlaying;
      const stage = document.querySelector("[data-article-video]");
      const button = document.querySelector("[data-article-video-play]");
      if (stage) stage.classList.toggle("is-playing", state.articleVideoPlaying);
      if (button) {
        button.textContent = state.articleVideoPlaying ? "❚❚" : "▶";
        button.setAttribute("aria-label", state.articleVideoPlaying ? "Pause video" : "Play video");
      }
    }
  });

  app.addEventListener("submit", async (event) => {
    const smaSignIn = event.target.closest("[data-sma-signin]");
    if (smaSignIn) {
      event.preventDefault();
      const form = new FormData(smaSignIn);
      const email = safeText(form.get("email"), 120);
      const password = String(form.get("password") || "");
      if (!email || !password) {
        state.smaSignInNotice = "Enter your email and password.";
        render();
        return;
      }
      if (!cloudOn) {
        state.smaSignInNotice = "SMA storage is not connected yet. The Supabase project URL and key still need to be added.";
        render();
        return;
      }
      state.smaSignInBusy = true;
      state.smaSignInNotice = "";
      render();
      const result = await cloud.signIn(email, password);
      state.smaSignInBusy = false;
      if (!result.ok) {
        state.smaSignInNotice = result.message;
        render();
        return;
      }
      state.smaSignInNotice = "";
      state.smaTab = "stories";
      state.smaNotice = "";
      await refreshCloudQueues();
      try { await syncLocalOnlyToCloud(); } catch (err) {}
      render();
      return;
    }
    const signupForm = event.target.closest("[data-signup]");
    if (signupForm) {
      event.preventDefault();
      const form = new FormData(signupForm);
      const firstName = safeText(form.get("firstName"), 40);
      const surname = safeText(form.get("surname"), 40);
      const email = safeText(form.get("email"), 120);
      const school = safeText(form.get("school"), 80);
      const role = safeText(form.get("role"), 20);
      const yearGroup = safeText(form.get("yearGroup"), 4);
      const roleOther = safeText(form.get("roleOther"), 80);
      const name = (firstName + " " + surname).trim();
      state.signupDraft = { firstName, surname, email, school, role, yearGroup, roleOther, name };
      const missing = [];
      if (!firstName) missing.push("first name");
      if (!surname) missing.push("surname");
      if (!email) missing.push("email");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push("a valid email");
      if (!school) missing.push("school");
      if (!["pupil", "parent", "staff", "other"].includes(role)) missing.push("whether you are a pupil, parent / guardian / caregiver, staff, or other");
      if (role === "pupil" && !["S1", "S2", "S3", "S4", "S5", "S6"].includes(yearGroup)) missing.push("year group");
      if (role === "other" && !roleOther) missing.push("please specify");
      if (missing.length) {
        state.signupNotice = "Please add: " + missing.join(", ") + ".";
        render();
        const notice = app.querySelector("[data-signup-notice]");
        if (notice) notice.scrollIntoView({ block: "center" });
        return;
      }
      const savedAt = new Date().toISOString();
      const record = {
        firstName,
        surname,
        name,
        email,
        school,
        role,
        yearGroup: role === "pupil" ? yearGroup : "",
        roleOther: role === "other" ? roleOther : "",
        savedAt,
      };
      localStorage.setItem(SIGNUP_KEY, JSON.stringify(record));
      const signups = readSignups();
      signups.unshift({ ...record, example: false });
      signups[0].id = "signup-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7);
      writeJson(SIGNUPS_KEY, signups.slice(0, 40));
      cloudSend("signup", signups[0], signups[0].id);
      state.signupDraft = null;
      state.signupNotice = "";
      go("/account");
      return;
    }
    const lostForm = event.target.closest("[data-lost-theft]");
    if (lostForm) {
      event.preventDefault();
      const form = new FormData(lostForm);
      const kind = safeText(form.get("kind"), 20);
      const item = safeText(form.get("item"), 120);
      const where = safeText(form.get("where"), 120);
      const when = safeText(form.get("when"), 80);
      const description = safeText(form.get("description"), 800);
      const name = safeText(form.get("name"), 80);
      const email = safeText(form.get("email"), 120);
      const listItem = form.get("listItem") === "yes";
      state.lostDraft = { kind, item, where, when, description, name, email, listItem };
      if (!["lost", "found", "theft"].includes(kind) || !item) {
        state.lostNotice = "Say whether you are reporting a lost item, a found item or a theft, and what the item is.";
        render();
        const notice = app.querySelector("[data-lost-notice]");
        if (notice) notice.scrollIntoView({ block: "center" });
        return;
      }
      const savedAt = new Date().toISOString();
      const reports = readLostReports();
      reports.unshift({
        id: "lost-" + Date.now(),
        kind,
        item,
        where,
        when,
        description,
        name,
        email,
        listItem,
        savedAt,
      });
      writeJson(LOST_THEFT_KEY, reports.slice(0, 40));
      cloudSend("lost", reports[0], reports[0].id);
      const summary = [
        "Thank you. Your report has been recorded.",
        "Recorded " + formatWhen(savedAt) + ".",
        "I am reporting: " + lostKindLabel(kind),
        "Item: " + item,
      ];
      if (where) summary.push("Where: " + where);
      if (when) summary.push("When: " + when);
      if (description) summary.push("Description: " + description);
      if (name) summary.push("Name: " + name);
      if (email) summary.push("Email: " + email);
      summary.push(listItem ? "Listed in THE BELL.: yes" : "Listed in THE BELL.: no");
      state.lostDraft = null;
      state.lostNotice = summary.map((line) => `<p>${esc(line)}</p>`).join("");
      render();
      const notice = app.querySelector("[data-lost-notice]");
      if (notice) notice.scrollIntoView({ block: "center" });
      return;
    }
    const concernForm = event.target.closest("[data-concern]");
    if (concernForm) {
      event.preventDefault();
      const form = new FormData(concernForm);
      const raiser = safeText(form.get("raiser"), 20);
      const about = safeText(form.get("about"), 20);
      const what = safeText(form.get("what"), 2000);
      const when = safeText(form.get("when"), 80);
      const contact = safeText(form.get("contact"), 120);
      const onBehalf = form.get("onBehalf") === "yes";
      state.concernDraft = { raiser, about, what, when, contact, onBehalf };
      if (!["pupil", "parent", "adult", "staff", "other"].includes(raiser) || !["safety", "staff"].includes(about) || !what || !when) {
        state.concernNotice = "Say who is raising the concern, what it is about, what happened, and when.";
        render();
        return;
      }
      const savedAt = new Date().toISOString();
      const concerns = readConcerns();
      concerns.unshift({
        id: "concern-" + Date.now(),
        example: false,
        raiser,
        about,
        onBehalf,
        what,
        when,
        contact,
        savedAt,
        status: "new",
      });
      writeJson(CONCERNS_KEY, concerns.slice(0, 40));
      cloudSend("concern", concerns[0], concerns[0].id);
      state.concernDraft = null;
      state.concernNotice = "Recorded " + formatWhen(savedAt) + ". This concern is private, will never be published in THE BELL., and will be reviewed by the founder and editor, who has a support network of advisors to advise accordingly. We will acknowledge your email as soon as possible and email you back with options.";
      render();
      return;
    }
    const seemisForm = event.target.closest("[data-seemis]");
    if (seemisForm) {
      event.preventDefault();
      const form = new FormData(seemisForm);
      const name = safeText(form.get("name"), 80);
      const role = safeText(form.get("role"), 20);
      const pupilName = safeText(form.get("pupilName"), 80);
      const dateOfBirth = safeText(form.get("dateOfBirth"), 10);
      const schoolAttended = safeText(form.get("schoolAttended"), 100);
      const houseNumber = safeText(form.get("houseNumber"), 40);
      const addressLine = safeText(form.get("addressLine"), 80);
      const addressLine2 = safeText(form.get("addressLine2"), 80);
      const town = safeText(form.get("town"), 60);
      const postcodeRaw = safeText(form.get("postcode"), 12);
      const postcode = formatUkPostcode(postcodeRaw) || postcodeRaw;
      const yearGroup = safeText(form.get("yearGroup"), 20);
      const email = safeText(form.get("email"), 120);
      const want = form.getAll("want").map((value) => safeText(value, 20)).filter((value) => SEEMIS_WANT.some(([id]) => id === value));
      let how = form.getAll("how").map((value) => safeText(value, 20)).filter((value) => SEEMIS_HOW.some(([id]) => id === value));
      if (how.includes("noEmail") && how.includes("byEmail")) how = how.filter((value) => value !== "noEmail");
      const otherText = safeText(form.get("otherText"), 500);
      state.seemisDraft = { name, role, pupilName, dateOfBirth, schoolAttended, houseNumber, addressLine, addressLine2, town, postcode, yearGroup, email, want, how, otherText };
      const missing = [];
      if (!name) missing.push("your name");
      if (!["pupil", "parent"].includes(role)) missing.push("whether you are a pupil or a parent or carer");
      if (role === "parent" && !pupilName) missing.push("the pupil's name");
      if (!formatBirthDate(dateOfBirth)) missing.push("the pupil's date of birth");
      if (!schoolAttended) missing.push("the name of the school your child attended");
      if (!houseNumber) missing.push("the house number or name");
      if (!addressLine) missing.push("the first line of address");
      if (!town) missing.push("the town");
      if (!postcodeRaw) missing.push("the postcode");
      else if (!formatUkPostcode(postcodeRaw)) missing.push("a valid UK postcode");
      if (!email) missing.push("your email");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) missing.push("a valid email");
      if (!want.length) missing.push("what you would like");
      if (missing.length) {
        state.seemisPreview = null;
        state.seemisNotice = "Please add: " + missing.join(", ") + ".";
        render();
        const notice = app.querySelector("[data-seemis-notice]");
        if (notice) notice.scrollIntoView({ block: "center" });
        return;
      }
      state.seemisNotice = "";
      state.seemisPreview = seemisMessage(state.seemisDraft);
      render();
      const preview = app.querySelector("[data-seemis-preview]");
      if (preview) preview.scrollIntoView({ block: "start" });
      return;
    }
    const correctionForm = event.target.closest("[data-correction]");
    if (correctionForm) {
      event.preventDefault();
      state.correctionDraft = readCorrectionForm(correctionForm);
      const draft = state.correctionDraft;
      const formattedPostcode = formatUkPostcode(draft.postcode);
      if (formattedPostcode) draft.postcode = formattedPostcode;
      const missing = [];
      if (!draft.name) missing.push("your name");
      if (!["pupil", "parent"].includes(draft.role)) missing.push("whether you are a pupil or a parent or carer");
      if (draft.role === "parent" && !draft.pupilName) missing.push("the pupil's name");
      if (!formatBirthDate(draft.dateOfBirth)) missing.push("the pupil's date of birth");
      if (!draft.schoolAttended) missing.push("the name of the school your child attended");
      if (!draft.houseNumber) missing.push("the house number or name");
      if (!draft.addressLine) missing.push("the first line of address");
      if (!draft.town) missing.push("the town");
      if (!draft.postcode) missing.push("the postcode");
      else if (!formattedPostcode) missing.push("a valid UK postcode");
      if (!draft.email) missing.push("your email");
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) missing.push("a valid email");
      if (!draft.inaccurate) missing.push("what information is inaccurate");
      if (!draft.howInaccurate) missing.push("how it is inaccurate");
      if (!["correct", "erase"].includes(draft.action)) missing.push("what should be done");
      if (!draft.correctionText) missing.push("what the correct information should be, or what should be erased");
      if (missing.length) {
        state.correctionPreview = null;
        state.correctionNotice = "Please add: " + missing.join(", ") + ".";
        render();
        const notice = app.querySelector("[data-correction-notice]");
        if (notice) notice.scrollIntoView({ block: "center" });
        return;
      }
      state.correctionNotice = "";
      state.correctionPreview = correctionMessage(draft);
      render();
      const preview = app.querySelector("[data-correction-preview]");
      if (preview) preview.scrollIntoView({ block: "start" });
      return;
    }
    const policeForm = event.target.closest("[data-police-report]");
    if (policeForm) {
      event.preventDefault();
      if (!readSignup()) return;
      const form = new FormData(policeForm);
      const what = safeText(form.get("what"), 2000);
      const when = safeText(form.get("when"), 80);
      const contact = safeText(form.get("contact"), 120);
      state.policeReportDraft = { what, when, contact };
      if (!what || !when) {
        state.policeReportNotice = "Say what happened, and when.";
        render();
        return;
      }
      const savedAt = new Date().toISOString();
      const reports = readPoliceReports();
      reports.unshift({
        id: "police-report-" + Date.now(),
        policeReport: true,
        example: false,
        what,
        when,
        contact,
        savedAt,
        status: "new",
      });
      writeJson(POLICE_REPORTS_KEY, reports.slice(0, 40));
      cloudSend("concern", reports[0], reports[0].id);
      state.policeReportDraft = null;
      state.policeReportOpen = false;
      state.policeReportNotice = "Thank you. Your report has been received. We will acknowledge your email as soon as possible and email you back with options.";
      render();
      return;
    }
    const tipForm = event.target.closest("[data-tip]");
    if (tipForm) {
      event.preventDefault();
      const form = new FormData(tipForm);
      const idea = safeText(form.get("idea"), 800);
      if (!idea) return;
      const tips = readTips();
      const account = readSignup();
      tips.unshift({
        id: "tip-" + Date.now(),
        example: false,
        name: safeText(form.get("name"), 60) || (account ? account.name : ""),
        idea,
        savedAt: new Date().toISOString(),
        status: "pending",
        accountEmail: account ? account.email : "",
        fromAccount: Boolean(account),
      });
      writeJson(TIP_KEY, tips.slice(0, 40));
      cloudSend("tip", tips[0], tips[0].id);
      state.tipNotice = "Thank you. Harris reads every idea.";
      render();
      return;
    }
    const publishForm = event.target.closest("[data-publish]");
    if (publishForm) {
      event.preventDefault();
      const headline = safeText(publishForm.headline.value, 160);
      const text = safeText(publishForm.text.value, 4000);
      const name = safeText(publishForm.name.value, 60);
      if (!headline || !text) {
        state.publishNotice = "Add a headline and the story text.";
        render();
        return;
      }
      try {
        const photo = await compressPhoto(publishForm.photo.files[0]);
        const audio = await readFileData(publishForm.audio.files[0], 800000);
        const video = await readFileData(publishForm.video.files[0], 1200000);
        const list = readSubmissions();
        const account = readSignup();
        list.unshift({
          id: "story-" + Date.now(),
          example: false,
          status: "pending",
          headline,
          text,
          name: name || (account ? account.name : ""),
          accountEmail: account ? account.email : "",
          fromAccount: Boolean(account),
          photo: photo ? photo.data : "",
          photoName: photo ? photo.name : "",
          audio: audio ? audio.data : "",
          audioName: audio ? audio.name : "",
          video: video ? video.data : "",
          videoName: video ? video.name : "",
          createdAt: new Date().toISOString(),
        });
        writeJson(SUBMISSIONS_KEY, list.slice(0, 20));
        cloudSend("story", list[0], list[0].id);
        state.publishNotice = "Thank you. Harris reviews every submission before anything appears.";
      } catch (err) {
        state.publishNotice = err.message || "The story could not be saved.";
      }
      render();
      return;
    }
    const donateForm = event.target.closest("[data-donate]");
    if (donateForm) {
      event.preventDefault();
      const form = new FormData(donateForm);
      const choice = (state.donateDraft && state.donateDraft.choice) || "";
      const other = safeText(form.get("other"), 12);
      const name = safeText(form.get("name"), 80);
      const email = safeText(form.get("email"), 120);
      const amount = donationAmount(choice === "other" || (!choice && other) ? other : choice);
      state.donateDraft = { choice: choice || (other ? "other" : ""), other, name, email, amount };
      if (!amount) {
        state.donateNotice = "Choose £2, £5, £10, or another amount of at least £1.";
        render();
        return;
      }
      state.donateStep = "pay";
      state.donatePayMethod = "";
      state.donateNotice = "";
      render();
      return;
    }
    const advertiseForm = event.target.closest("[data-advertise]");
    if (advertiseForm) {
      event.preventDefault();
      const form = new FormData(advertiseForm);
      const name = safeText(form.get("name"), 80);
      const email = safeText(form.get("email"), 120);
      const invoiceEmail = safeText(form.get("invoiceEmail"), 120);
      const text = safeText(form.get("text"), 400);
      const start = safeText(form.get("start"), 20);
      const days = advertDays(form.get("days"));
      const imageFile = advertiseForm.querySelector("[data-advert-image]")?.files?.[0] || null;
      state.advertiseDraft = { ...(state.advertiseDraft || {}), name, email, invoiceEmail, text, start, days };
      if (!name || !email || !start || (!text && !imageFile && !(state.advertiseDraft && state.advertiseDraft.image))) {
        state.advertiseNotice = "Add an advertiser name, contact email, start date, and advert text or an image.";
        render();
        return;
      }
      try {
        const image = imageFile ? await readFileData(imageFile, 400000) : null;
        state.advertiseDraft = {
          name,
          email,
          invoiceEmail,
          text,
          start,
          days,
          image: image ? image.data : (state.advertiseDraft.image || ""),
          imageName: image ? image.name : (state.advertiseDraft.imageName || ""),
        };
        state.advertiseStep = "pay";
        state.payMethod = "";
        state.advertiseNotice = "";
      } catch (err) {
        state.advertiseNotice = err.message || "The image could not be kept.";
      }
      render();
      return;
    }
    const interviewForm = event.target.closest("[data-interview]");
    if (interviewForm) {
      event.preventDefault();
      const form = new FormData(interviewForm);
      const firstName = safeText(form.get("firstName"), 40);
      const surname = safeText(form.get("surname"), 40);
      const role = safeText(form.get("role"), 20);
      const yearGroup = safeText(form.get("yearGroup"), 4);
      const topic = safeText(form.get("topic"), 400);
      const preference = safeText(form.get("preference"), 20);
      const email = safeText(form.get("email"), 120);
      const nameOk = safeText(form.get("nameOk"), 8);
      state.interviewDraft = { firstName, surname, role, yearGroup, topic, preference, email, nameOk };
      if (!firstName || !surname || !email || !topic || !["pupil", "staff"].includes(role) || !["person", "video", "audio", "writing"].includes(preference) || !["yes", "no"].includes(nameOk)) {
        state.interviewNotice = "Add a first name, surname, whether you are a pupil or staff, a topic, how you would prefer to be interviewed, a contact email, and whether your name can be used.";
        render();
        return;
      }
      if (role === "pupil" && !["S1", "S2", "S3", "S4", "S5", "S6"].includes(yearGroup)) {
        state.interviewNotice = "Choose a year group.";
        render();
        return;
      }
      const list = readInterviews();
      list.unshift({
        id: "interview-" + Date.now(),
        firstName,
        surname,
        name: (firstName + " " + surname).trim(),
        role,
        yearGroup: role === "pupil" ? yearGroup : "",
        topic,
        preference,
        email,
        nameOk,
        school: "Paisley Grammar School",
        status: "pending",
        example: false,
        savedAt: new Date().toISOString(),
      });
      writeJson(INTERVIEWS_KEY, list.slice(0, 40));
      cloudSend("interview", list[0], list[0].id);
      state.interviewDraft = null;
      state.interviewNotice = "Thank you. Nothing is published without consent.";
      render();
      return;
    }
    const interviewEditForm = event.target.closest("[data-sma-interview-edit]");
    if (interviewEditForm) {
      event.preventDefault();
      const form = new FormData(interviewEditForm);
      const list = readInterviews();
      let item = list.find((entry) => entry.id === interviewEditForm.dataset.smaInterviewEdit);
      const remoteInterviewEdit = item ? null : cloudRow("interview", interviewEditForm.dataset.smaInterviewEdit);
      if (!item && remoteInterviewEdit) item = rowItem(remoteInterviewEdit);
      if (item) {
        item.topic = safeText(form.get("topic"), 400) || item.topic;
        const preference = safeText(form.get("preference"), 20);
        const nameOk = safeText(form.get("nameOk"), 8);
        if (["person", "video", "audio", "writing"].includes(preference)) item.preference = preference;
        if (["yes", "no"].includes(nameOk)) item.nameOk = nameOk;
        item.status = "approved";
        item.reviewedAt = new Date().toISOString();
        if (!remoteInterviewEdit) writeJson(INTERVIEWS_KEY, list);
        if (cloudOn && cloud.readSession() && !item.example) {
          const clean = Object.assign({}, item);
          delete clean._cloud;
          delete clean._clientId;
          await cloud.updateData("interview", item.id, clean, "approved");
          if (remoteInterviewEdit) remoteInterviewEdit.status = "approved";
        }
      }
      state.smaEditId = "";
      state.smaNotice = "Interview request edited and approved. Nothing is published without consent.";
      render();
      return;
    }
    const smaEditForm = event.target.closest("[data-sma-edit-form]");
    if (smaEditForm) {
      event.preventDefault();
      const form = new FormData(smaEditForm);
      await approveSubmission(smaEditForm.dataset.smaEditForm, {
        headline: form.get("headline"),
        text: form.get("text"),
      });
      state.smaEditId = "";
      await refreshCloudQueues();
      await load();
      state.smaNotice = "Story edited and approved. It now appears on the site.";
      render();
      return;
    }
    const commentForm = event.target.closest("[data-comment]");
    if (commentForm) {
      event.preventDefault();
      const form = new FormData(commentForm);
      const result = await api("/api/comments", {
        method: "POST",
        body: JSON.stringify({
          articleId: commentForm.dataset.comment,
          name: form.get("name"),
          body: form.get("body"),
        }),
      });
      state.notice = result.message;
      await load();
      render();
      return;
    }
    const articleForm = event.target.closest("[data-article-form]");
    if (articleForm) {
      event.preventDefault();
      const form = new FormData(articleForm);
      await api("/api/editor/articles", {
        method: "POST",
        body: JSON.stringify({
          title: form.get("title"),
          dek: form.get("dek"),
          body: form.get("body"),
          type: form.get("type"),
          example: form.get("example") === "on",
          rightOfReply: form.get("rightOfReply") === "on",
          replyDeadline: form.get("replyDeadline"),
        }),
      });
      await load();
      state.notice = "Article added.";
      state.smaNotice = state.notice;
      render();
      return;
    }
    const replyForm = event.target.closest("[data-reply-form]");
    if (replyForm) {
      event.preventDefault();
      const form = new FormData(replyForm);
      await api("/api/editor/reply", {
        method: "POST",
        body: JSON.stringify({
          offeredTo: form.get("offeredTo"),
          deadline: form.get("deadline"),
          articleId: form.get("articleId"),
          status: form.get("status"),
          notes: form.get("notes"),
          replyText: form.get("replyText"),
          example: true,
        }),
      });
      state.notice = "Right-of-reply record saved.";
      state.smaNotice = state.notice;
      render();
      return;
    }
    const consentForm = event.target.closest("[data-consent-form]");
    if (consentForm) {
      event.preventDefault();
      const form = new FormData(consentForm);
      await api("/api/editor/consent", {
        method: "POST",
        body: JSON.stringify({
          subject: form.get("subject"),
          kind: form.get("kind"),
          decision: form.get("decision"),
          notes: form.get("notes"),
          example: true,
        }),
      });
      state.notice = "Consent record saved.";
      state.smaNotice = state.notice;
      render();
    }
  });

  app.addEventListener("input", (event) => {
    if (event.target.matches("[data-kill-message]")) {
      state.killMessageDraft = event.target.value;
      return;
    }
    if (event.target.matches("[data-publish-story]")) {
      growPublishStory(event.target);
      return;
    }
    if (!event.target.matches("[data-advert-days]")) return;
    const price = advertMoney(event.target.value);
    const net = document.querySelector("[data-advert-net]");
    const vat = document.querySelector("[data-advert-vat]");
    const total = document.querySelector("[data-advert-total]");
    if (net) net.textContent = "£" + price.net;
    if (vat) vat.textContent = "£" + price.vat;
    if (total) total.textContent = "£" + price.total;
  });

  app.addEventListener("change", (event) => {
    const seemisOther = event.target.closest("[data-seemis-other]");
    if (seemisOther) {
      const otherBox = document.querySelector("[data-seemis-other-box]");
      if (otherBox) otherBox.hidden = !seemisOther.checked;
      return;
    }
    const correctionInput = event.target.closest("[data-correction-files-input]");
    if (correctionInput) {
      const chosen = Array.from(correctionInput.files || []).filter(isCorrectionFile);
      chosen.forEach((file) => {
        const exists = correctionFiles.some((item) => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified);
        if (!exists) correctionFiles.push(file);
      });
      correctionInput.value = "";
      render();
      const form = app.querySelector("[data-correction]");
      if (form) form.scrollIntoView({ block: "end" });
      return;
    }
    const seemisHow = event.target.closest('[data-seemis] input[name="how"]');
    if (seemisHow && seemisHow.checked && (seemisHow.value === "noEmail" || seemisHow.value === "byEmail")) {
      const otherValue = seemisHow.value === "noEmail" ? "byEmail" : "noEmail";
      const other = document.querySelector(`[data-seemis] input[name="how"][value="${otherValue}"]`);
      if (other) other.checked = false;
      return;
    }
    const photoInput = event.target.closest("[data-publish-photo]");
    if (photoInput) {
      const note = document.querySelector("[data-photo-consent]");
      if (note) note.hidden = !(photoInput.files && photoInput.files[0]);
      return;
    }
    const interviewRole = event.target.closest("[data-interview-role]");
    if (interviewRole) {
      const yearBox = document.querySelector("[data-interview-year]");
      if (yearBox) yearBox.hidden = interviewRole.value !== "pupil";
      return;
    }
    const roleInput = event.target.closest("[data-signup-role]");
    if (!roleInput) return;
    const yearBox = document.querySelector("[data-year-group]");
    const otherBox = document.querySelector("[data-role-other]");
    if (yearBox) yearBox.hidden = roleInput.value !== "pupil";
    if (otherBox) otherBox.hidden = roleInput.value !== "other";
  });

  if (cloudOn && !isSmaPage()) {
    const recheckSite = async () => {
      const before = JSON.stringify(siteState);
      const next = await cloud.fetchSiteState();
      if (!next || JSON.stringify(next) === before) return;
      siteState = next;
      await load();
      render();
    };
    setInterval(recheckSite, 60000);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) recheckSite();
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!state.data || (document.body.dataset.page || "") !== "cover") return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    if (event.target && event.target.closest && event.target.closest("input, textarea, select")) return;
    event.preventDefault();
    stepCover(event.key === "ArrowRight" ? 1 : -1);
  });

  load()
    .then(async () => {
      ensureQueueSeed();
      applyPrefs();
      if (cloudOn && isSmaPage() && cloud.readSession()) {
        try {
          await refreshCloudQueues();
          await syncLocalOnlyToCloud();
        } catch (err) {}
      }
      render();
      flushOutbox().catch(() => {});
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then((registration) => registration.update()).catch(() => {});
      }
    })
    .catch((err) => {
      app.innerHTML = `<p class="boot">Could not load THE BELL. ${esc(err.message)}</p>`;
    });
})();
