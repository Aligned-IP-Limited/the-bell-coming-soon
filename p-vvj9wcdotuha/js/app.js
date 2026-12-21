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

  function readStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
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
      const comment = {
        id: "c" + store.nextIds.comment++,
        articleId,
        example: false,
        name,
        body: text,
        status: "pending",
        flagged: looksDisturbing(text),
        createdAt: new Date().toISOString(),
      };
      store.comments.unshift(comment);
      writeStore(store);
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
      if (!email || !email.includes("@")) throw new Error("Enter a test email address.");
      store.subscribers = store.subscribers || [];
      store.subscribers.push({ email, at: new Date().toISOString(), note: "Local test only. Nothing was sent." });
      writeStore(store);
      return { ok: true, message: "Saved on this machine for the test. Nothing was emailed." };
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
        dek: dek || "Added in the editor test.",
        icon: safeText(body.icon, 40) || "clubs",
        date: store.settings.issueDate,
        readMins: 3,
        rightOfReply: Boolean(body.rightOfReply),
        replyDeadline: safeText(body.replyDeadline, 40),
        body: articleBody.split(/\n+/).map((p) => p.trim()).filter(Boolean),
      };
      store.articles.unshift(article);
      writeStore(store);
      return { ok: true, article };
    }
    const commentMatch = path.match(/^\/api\/editor\/comments\/([^/]+)$/);
    if (method === "POST" && commentMatch) {
      const comment = store.comments.find((c) => c.id === commentMatch[1]);
      if (!comment) throw new Error("Comment not found.");
      if (body.action === "approve") comment.status = "approved";
      else if (body.action === "reject") comment.status = "rejected";
      else throw new Error("Use approve or reject.");
      comment.reviewedAt = new Date().toISOString();
      writeStore(store);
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
    state.data = await api("/api/state");
  }

  function go(path) {
    const href = path.startsWith("/") ? pageHref(path) : path;
    location.href = href;
  }

  function articleById(id) {
    return state.data.articles.find((a) => a.id === id || a.slug === id);
  }

  function pollTotal(poll) {
    return poll.options.reduce((sum, o) => sum + o.votes, 0) || 1;
  }

  function pollBlock(poll, compact) {
    const total = pollTotal(poll);
    const voted = state.voted[poll.id];
    return `
      <article class="poll-card">
        <div class="live-chip">LIVE · ${poll.example ? "EXAMPLE POLL" : "POLL"} · ${total} VOTES</div>
        <h3>${esc(poll.question)}</h3>
        <p class="meta">${esc(poll.note)}</p>
        ${poll.options
          .map((o, i) => {
            const pct = Math.round((o.votes / total) * 100);
            return `<div class="poll-option ${i === 0 ? "lead" : ""}">
              <span>${esc(o.label)}</span><strong>${pct}%</strong>
              <div class="bar ${i === 0 ? "yes" : ""}"><span style="width:${pct}%"></span></div>
            </div>`;
          })
          .join("")}
        ${
          voted
            ? `<p class="notice">Sample vote recorded on this machine.</p>`
            : `<div class="poll-actions">${poll.options
                .map((o) => `<button class="btn-acid" data-vote="${poll.id}" data-option="${o.id}">${esc(o.label)}</button>`)
                .join("")}</div>`
        }
        ${compact ? "" : `<p class="meta">One category: SCHOOL REPORT. Results are sample figures for the test.</p>`}
      </article>`;
  }

  function privacy() {
    return `<div class="privacy-bar">${esc(state.data.settings.privacyBanner)}</div>`;
  }

  function footer() {
    const s = state.data.settings;
    return `<footer class="footer">
      <span>${wordmark("sm")}</span>
      <span>${esc(s.tagline)} · Edited by ${esc(s.editor)} · ${esc(s.issueLabel)} · ${esc(s.issueDate)}</span>
      <span>thebell.school</span>
    </footer>`;
  }

  function tickerBar(extraClass) {
    const items = [
      "EXAMPLE · Clubs pupils want to start",
      "LIVE POLL · Which new club would you most like to see?",
      "EXAMPLE · Fundraising ideas and how to get involved",
      "EXAMPLE · Constructive questions, with a right of reply",
      "EXAMPLE · Short updates between issues",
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
            <a class="btn-ghost" href="/review" data-link>Review</a>
            <a class="btn-ghost" href="/editor" data-link>Editor</a>
            <a class="btn-ghost" href="/apps" data-link>Apps</a>
            <a class="btn-acid" href="/signup" data-link>Sign up</a>
          </div>
        </div>
        <div class="cat-row">
          <div class="cat-pill"><span class="sq"></span> SCHOOL REPORT</div>
          <nav class="tabs">
            <a href="/polls" data-link class="${active === "polls" ? "active" : ""}">POLLS</a>
            <a href="/watch" data-link class="${active === "watch" ? "active" : ""}">WATCH</a>
            <a href="/listen" data-link class="${active === "listen" ? "active" : ""}">LISTEN</a>
            <a href="/updates" data-link class="${active === "updates" ? "active" : ""}">UPDATES</a>
            <a href="/reels" data-link class="${active === "reels" ? "active" : ""}">REELS</a>
            <a href="/apps" data-link class="${active === "apps" ? "active" : ""}">APPS</a>
            <a href="/signup" data-link class="${active === "signup" ? "active" : ""}">SIGN UP</a>
          </nav>
        </div>
        <p class="meta" style="padding:8px 28px 0">${esc(s.tagline)} · ${esc(s.issueLabel)} · ${esc(s.issueDate)} · All stories on this test are examples.</p>
      </div>`;
  }

  function mobileChrome() {
    return `
      <div class="mobile-only">
        ${tickerBar("mobile-ticker")}
        <div class="masthead">
          <button class="menu-btn" data-drawer aria-label="Open menu">☰</button>
          <a href="/" data-link>${wordmark("sm")}</a>
          <a class="btn-acid" href="/signup" data-link>Sign up</a>
        </div>
        <div class="cat-row"><div class="cat-pill"><span class="sq"></span> SCHOOL REPORT</div></div>
        <div class="mobile-actions">
          <a href="/signup" data-link>Sign up / Register</a>
          <a href="/apps" data-link>Download the apps</a>
        </div>
      </div>
      <div class="drawer ${state.drawer ? "open" : ""}" data-drawer-close>
        <div class="drawer-panel">
          ${wordmark("sm")}
          <p class="meta">${esc(state.data.settings.tagline)}</p>
          <a href="/" data-link>Home</a>
          <a href="/polls" data-link>Polls</a>
          <a href="/watch" data-link>Watch</a>
          <a href="/listen" data-link>Listen</a>
          <a href="/updates" data-link>Updates</a>
          <a href="/reels" data-link>Reels</a>
          <a href="/cover" data-link>Issue cover</a>
          <a href="/signup" data-link>Sign up / Register</a>
          <a href="/apps" data-link>Download the apps</a>
          <a href="/ios" data-link>iOS test</a>
          <a href="/android" data-link>Android test</a>
          <a href="/editor" data-link>Editor</a>
          <a href="/review" data-link>Review hub</a>
        </div>
      </div>`;
  }

  function storyCard(article) {
    return `<a class="story-card" href="/article/${article.slug}" data-link>
      ${icon(article.icon)}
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
        <div class="home-grid">
          <a class="lead-card" href="/article/${lead.slug}" data-link>
            <div>
              <div class="example-chip">EXAMPLE</div>
              <div class="label-chip">SCHOOL REPORT</div>
              <h1>${esc(lead.title)}</h1>
              <p class="dek">${esc(lead.dek)}</p>
              <p class="byline">By <strong>${esc(state.data.settings.editor)}</strong> · ${esc(lead.readMins)} min read · ${esc(lead.date)}</p>
            </div>
            ${icon(lead.icon)}
          </a>
          <div class="side-stack">
            <a class="paper-card" href="/article/${questions.slug}" data-link>
              <div class="example-chip">EXAMPLE</div>
              <div class="label-chip" style="color:#111">EDITOR'S PICK · THIS WEEK</div>
              <h2>${esc(questions.title)}</h2>
              <p class="dek">${esc(questions.dek)}</p>
              <p class="byline"><strong>${esc(state.data.settings.editor)}</strong><br>Editor · writes Issue 01</p>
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
          <a class="story-card" href="/reels" data-link>
            ${icon("watch")}
            <div class="example-chip">EXAMPLE</div>
            <h3>Reels</h3>
            <p class="meta">Short graphic reels on clubs, fundraising, questions and updates.</p>
          </a>
          <a class="story-card" href="/cover" data-link>
            ${icon("questions")}
            <div class="example-chip">ISSUE 01</div>
            <h3>Digital front cover · 25 January 2027</h3>
            <p class="meta">More than just school news. Edited by Harris Wyllie.</p>
          </a>
          ${pollBlock(poll, true)}
        </div>
        ${tipBox()}
        ${downloadAppsSection()}
      </div>
      <div class="tablet-shell">
        <aside class="tablet-side">
          ${wordmark("sm")}
          <p class="meta">${esc(state.data.settings.tagline)}</p>
          <div class="cat-pill" style="margin:12px 0"><span class="sq"></span> SCHOOL REPORT</div>
          <a href="/" data-link>This Week <span>›</span></a>
          <a href="/updates" data-link>Latest stories <span>${articles.length}</span></a>
          <a href="/polls" data-link>Live polls <span>›</span></a>
          <a href="/watch" data-link>Watch & listen <span>›</span></a>
          <a href="/reels" data-link>Reels <span>›</span></a>
          <div style="margin-top:16px">${pollBlock(poll, true)}</div>
        </aside>
        <section class="tablet-main">
          <div class="tablet-search">
            <div><span class="cat-pill"><span class="sq"></span> SCHOOL REPORT</span> <strong>This Week</strong></div>
            <input placeholder="Search The Bell" aria-label="Search">
          </div>
          <a class="tablet-lead" href="/article/${lead.slug}" data-link>
            ${icon(lead.icon)}
            <div>
              <div class="example-chip">EXAMPLE</div>
              <h1>${esc(lead.title)}</h1>
              <p class="dek">${esc(lead.dek)}</p>
              <p class="meta">By ${esc(state.data.settings.editor)} · ${esc(lead.date)}</p>
            </div>
          </a>
          ${pollBlock(state.data.polls[1], true)}
          <div class="tablet-cards" style="margin-top:12px">
            ${articles.filter((a) => a.id !== lead.id).map(storyCard).join("")}
          </div>
          <div style="margin-top:14px">${tipBox()}</div>
          <div style="margin-top:14px">${downloadAppsSection()}</div>
        </section>
      </div>
      <div class="mobile-only">
        <div class="mobile-alert">
          <div class="breaking-chip">EXAMPLE ALERT</div>
          <strong> Short updates are live in this test. Issue 01 is planned for 25 January 2027.</strong>
        </div>
        <a class="mobile-hero" href="/article/${lead.slug}" data-link>
          <div class="breaking-chip">SCHOOL REPORT</div>
          <h1>${esc(lead.title)}</h1>
          <p class="dek">${esc(lead.dek)}</p>
          ${icon(lead.icon)}
        </a>
        <div class="wrap">${pollBlock(poll, true)}</div>
        <div class="wrap">${articles.filter((a) => a.id !== lead.id).map(storyCard).join("")}</div>
        <div class="wrap"><a class="story-card" href="/reels" data-link>${icon("watch")}<div class="example-chip">EXAMPLE</div><h3>Reels</h3><p class="meta">Short graphic reels for this test. Swipe up for the next one.</p></a></div>
        <div class="wrap">${tipBox()}</div>
        <div class="wrap">${downloadAppsSection()}</div>
      </div>
      ${footer()}`;
  }

  const ARTICLE_MEDIA = {
    clubs: {
      hero: "media/example-school-building.jpg",
      heroAlt: "EXAMPLE photo of a school building. No people are shown.",
      heroCaption: "EXAMPLE photo · School building. No pupils are shown. Photos of pupils are only used with consent.",
      photo: "media/example-club-equipment.jpg",
      photoAlt: "EXAMPLE photo of club equipment, including a chess set. No people are shown.",
      photoCaption: "EXAMPLE photo · Club equipment. No pupils are shown. Photos of pupils are only used with consent.",
      subhead: "How club ideas will be collected",
      pull: "Ideas can be sent in without a name.",
      audioId: "a-clubs",
      audioTitle: "Club ideas this month",
      videoCaption: "EXAMPLE video · A graphic sequence about collecting club ideas. No film of people.",
    },
    fundraising: {
      hero: "media/example-sports-kit.jpg",
      heroAlt: "EXAMPLE photo of sports kit. No people are shown.",
      heroCaption: "EXAMPLE photo · Sports kit. No pupils are shown. Photos of pupils are only used with consent.",
      photo: "media/example-art-materials.jpg",
      photoAlt: "EXAMPLE photo of art materials. No people are shown.",
      photoCaption: "EXAMPLE photo · Art materials. No pupils are shown. Photos of pupils are only used with consent.",
      subhead: "How people can get involved",
      pull: "Until then, THE BELL. will use graphic icons.",
      audioId: "a-fund",
      audioTitle: "Fundraising ideas",
      videoCaption: "EXAMPLE video · A graphic sequence about a fundraising idea. No film of people.",
    },
    questions: {
      hero: "media/example-school-building.jpg",
      heroAlt: "EXAMPLE photo of a school building. No people are shown.",
      heroCaption: "EXAMPLE photo · School building. No pupils are shown. Photos of pupils are only used with consent.",
      photo: "media/example-art-materials.jpg",
      photoAlt: "EXAMPLE photo of art materials. No people are shown.",
      photoCaption: "EXAMPLE photo · Objects only. No pupils are shown. Photos of pupils are only used with consent.",
      subhead: "Questions for this test",
      pull: "A right of reply is always offered, with a clear deadline.",
      audioId: "a-questions",
      audioTitle: "Questions and a right of reply",
      videoCaption: "EXAMPLE video · A graphic sequence about a constructive question and a reply deadline. No film of people.",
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

  function photoFigure(src, alt, caption) {
    return `<figure class="photo-block">
      <img src="${src}" alt="${esc(alt)}">
      <figcaption><span class="example-chip">EXAMPLE</span> ${esc(caption)}</figcaption>
    </figure>`;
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

  function renderArticle(id) {
    const article = articleById(id);
    if (!article) return `${privacy()}${desktopChrome()}${mobileChrome()}<div class="page"><h1 class="page-title">Story not found</h1></div>`;
    const comments = state.data.comments.filter((c) => c.articleId === article.id);
    const replies = state.data.rightOfReply.filter((r) => r.articleId === article.id);
    const media = ARTICLE_MEDIA[article.id] || ARTICLE_MEDIA.clubs;
    const related = state.data.articles.filter((item) => item.id !== article.id);
    const [first, second, ...rest] = article.body;
    return `
      ${privacy()}
      ${desktopChrome()}
      ${mobileChrome()}
      <article class="magazine">
        <figure class="magazine-hero">
          <img src="${media.hero}" alt="${esc(media.heroAlt)}">
          <figcaption><span class="example-chip">EXAMPLE</span> ${esc(media.heroCaption)}</figcaption>
        </figure>
        <div class="magazine-column">
          <div class="example-chip">${article.example ? "EXAMPLE STORY · NOT A REAL REPORT" : "SCHOOL REPORT"}</div>
          <div class="label-chip">SCHOOL REPORT · ${esc(article.type)}</div>
          <h1 class="page-title">${esc(article.title)}</h1>
          <p class="standfirst">${esc(article.dek)}</p>
          <p class="byline"><strong>Harris Wyllie · Editor</strong> · ${esc(article.date)} · ${esc(article.readMins)} min read</p>
          <div class="article-body">
            <p>${esc(first || "")}</p>
            <h2>${esc(media.subhead)}</h2>
            <p>${esc(second || "")}</p>
          </div>
          <blockquote class="pull-quote">${esc(media.pull)}</blockquote>
          <div class="photo-split">
            ${photoFigure(media.photo, media.photoAlt, media.photoCaption)}
            <div class="article-body">
              ${rest.map((p) => `<p>${esc(p)}</p>`).join("")}
            </div>
          </div>
          ${photoFigure(media.photo, media.photoAlt, media.photoCaption)}
          ${articleAudio(media)}
          ${articleVideo(article, media)}
          <section class="related-row">
            <h2>Related stories</h2>
            <div class="related-grid">
              ${related.map((item) => `<a class="story-card" href="/article/${item.slug}" data-link>
                <div class="example-chip">EXAMPLE</div>
                <h3>${esc(item.title)}</h3>
                <p class="meta">${esc(item.dek)}</p>
              </a>`).join("")}
            </div>
          </section>
          <div class="rule-box">
            <h3>PRIVACY</h3>
            <p>No names or photos of pupils are used in this test. Photos of pupils are only used with consent. The EXAMPLE photos here show places and objects only. Consent is required before anyone’s name or photo is used.</p>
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
              <label>Name for this test</label>
              <input name="name" maxlength="60" placeholder="Sample reader">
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
        ${inner}
      </div>${footer()}`;
  }

  function renderPolls() {
    return renderListPage(
      "Polls",
      "Sample live polls for the private test. These are not real school votes.",
      state.data.polls.map((p) => pollBlock(p)).join("")
    );
  }

  function renderUpdates() {
    return renderListPage(
      "Short updates",
      "Quicker notes between monthly issues. Every item below is sample content.",
      tipBox() +
        state.data.updates
          .map(
            (u) => `<article class="panel" style="margin:12px 0">
            <div class="example-chip">EXAMPLE</div>
            <h3>${esc(u.title)}</h3>
            <p class="meta">${esc(u.date)}</p>
            <p>${esc(u.body)}</p>
          </article>`
          )
          .join("")
    );
  }

  function tipBox() {
    return `<section class="tip-box">
      <div class="example-chip">TEST · STAYS ON THIS DEVICE</div>
      <h3>Send a tip or idea</h3>
      <p class="dek">Harris reads every idea. This box is a test. Nothing is sent anywhere. The note stays on this device only.</p>
      <form data-tip>
        <label>Name, if you want to add one</label>
        <input name="name" maxlength="60" placeholder="Optional">
        <label>Tip or idea</label>
        <textarea name="idea" maxlength="800" required placeholder="A club, a fundraising idea, or a constructive question"></textarea>
        <p><button class="btn-acid" type="submit">Save on this device</button></p>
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
        { kicker: "03 · STORY", line: "The idea stays labelled EXAMPLE in this test." },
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
      description: "A short sample note from the editor. Generated tones only. No recording of a person.",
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
      "Three graphic episodes for the test. Each play control runs a short animated sequence on this page. No photos or videos of people are used.",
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

  function renderCover() {
    const s = state.data.settings;
    const [a, b, c] = state.data.articles;
    return `${privacy()}
      <div class="cover-page">
        <div class="cover-top"><span>DIGITAL MONTHLY · 25 JANUARY 2027</span><span class="btn-acid">DIGITAL ONLY</span></div>
        <div style="margin:22px 0 8px">${wordmark("xl")}</div>
        <div class="cover-rule"></div>
        <div class="cover-tag"><span class="tagline">${esc(s.tagline).toUpperCase()}</span><span>EDITED BY ${esc(s.editor).toUpperCase()}</span></div>
        <div class="cover-cat"><span><span class="red"></span> ■ SCHOOL REPORT</span><span>THE ONLY CATEGORY</span></div>
        <div class="cover-stories">
          <div>
            <div class="cover-item"><div class="cover-num">01</div><div class="cover-head">${esc(a.title).toUpperCase()}</div></div>
            <div class="cover-item"><div class="cover-num">02</div><div class="cover-head">${esc(b.title).toUpperCase()}</div></div>
            <div class="cover-item"><div class="cover-num">03</div><div class="cover-head">${esc(c.title).toUpperCase()}</div></div>
          </div>
          <div>${icon("clubs")}<p class="meta">Graphic cover art for the test. No photos of people.</p></div>
        </div>
        <div class="also-grid">
          <div><div class="label-chip">SCHOOL REPORT</div><h3>SHORT UPDATES BETWEEN ISSUES</h3></div>
          <div><div class="label-chip">SCHOOL REPORT</div><h3>LIVE POLLS ON CLUBS AND FUNDRAISING</h3></div>
          <div><div class="label-chip">SCHOOL REPORT</div><h3>RIGHT OF REPLY, WITH A CLEAR DEADLINE</h3></div>
        </div>
        <div class="cover-foot" style="margin-top:28px">
          <span>WEBSITE · iOS APP · ANDROID APP</span>
          <span>PRIVATE TEST · NOT A LAUNCH</span>
        </div>
        <p style="margin-top:16px"><a class="btn-ghost" href="/" data-link>Back to the test site</a></p>
      </div>`;
  }

  function renderAbout() {
    return renderListPage(
      "How THE BELL. will run",
      "Harris’s decisions, shown in this private test.",
      `<div class="rule-box"><h3>DECISIONS IN THIS TEST</h3>
        <p>Tagline: More than just school news.</p>
        <p>First issue date: 25 January 2027.</p>
        <p>First stories: clubs and after-school activities; fundraising ideas; constructive questions with a right of reply; short updates.</p>
        <p>Harris writes everything at the start and is the editor.</p>
        <p>Photos only with clear consent. This test uses graphic icons.</p>
        <p>Teachers will be told early. This test does not contact anyone.</p>
        <p>Social: Instagram and TikTok, for ideas and recommendations. Accounts are not live here.</p>
        <p>Comments: Harris approves every comment. No harassment or disturbing comments.</p>
        <p>Right of reply: always offered, with a clear deadline.</p>
        <p>Privacy: consent before using anyone’s name or photo.</p>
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

  function downloadAppsSection(hideTitle) {
    return `<section class="apps-box" id="download-apps">
      <div class="example-chip">TEST APP SCREENS</div>
      ${hideTitle ? "" : "<h2>Download the apps</h2>"}
      <p class="dek">These are test app screens, not store downloads. Nothing is listed on the App Store or Google Play.</p>
      <div class="apps-grid">
        <a class="apps-card" href="/ios" data-link>
          <div class="label-chip">iOS TEST</div>
          <h3>iPhone test screen</h3>
          <p class="meta">Open the iOS test screen in this private folder.</p>
        </a>
        <a class="apps-card" href="/android" data-link>
          <div class="label-chip">ANDROID TEST</div>
          <h3>Android test screen</h3>
          <p class="meta">Open the Android test screen in this private folder.</p>
        </a>
      </div>
      <div class="rule-box">
        <h3>ADD THIS TEST TO THE HOME SCREEN</h3>
        <p>iPhone: open this test in Safari, tap Share, then tap Add to Home Screen.</p>
        <p>Android: open this test in Chrome, tap the menu, then tap Add to Home screen or Install app.</p>
        <p>This adds the private test to the home screen. It is not a store download.</p>
      </div>
    </section>`;
  }

  function renderSignup() {
    const saved = readSignup();
    const role = saved && saved.role ? saved.role : "";
    return `${privacy()}${desktopChrome("signup")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Sign up / Register</h1>
        <p class="dek">This is a test. Nothing is sent anywhere. Details stay on this device only. No password is collected.</p>
        <form class="form-card" data-signup>
          <label>Name</label>
          <input name="name" maxlength="60" required placeholder="Sample name" value="${esc(saved && saved.name ? saved.name : "")}">
          <label>Email</label>
          <input name="email" type="email" maxlength="120" required placeholder="sample@example.com" value="${esc(saved && saved.email ? saved.email : "")}">
          <fieldset class="role-set">
            <legend>I am a</legend>
            <label class="role-option"><input type="radio" name="role" value="pupil" ${role === "pupil" ? "checked" : ""} required> Pupil</label>
            <label class="role-option"><input type="radio" name="role" value="parent" ${role === "parent" ? "checked" : ""}> Parent</label>
            <label class="role-option"><input type="radio" name="role" value="staff" ${role === "staff" ? "checked" : ""}> Staff</label>
          </fieldset>
          <p><button class="btn-acid" type="submit">Save on this device</button></p>
          <p class="notice" data-signup-notice>${esc(state.signupNotice)}</p>
        </form>
        ${
          saved
            ? `<div class="rule-box"><h3>SAVED ON THIS DEVICE</h3><p>${esc(saved.name)} · ${esc(saved.email)} · ${esc(saved.role)}</p><p class="meta">This test registration was not sent anywhere.</p></div>`
            : ""
        }
        <p><a href="/apps" data-link>Download the apps</a></p>
      </div>${footer()}`;
  }

  const REELS = [
    { id: "r-clubs", motion: "clubs", caption: "Club ideas pupils want to start. A sample reel, not a film of people." },
    { id: "r-fund", motion: "fund", caption: "Fundraising ideas, and a clear way to get involved." },
    { id: "r-ask", motion: "questions", caption: "Constructive questions, with a right of reply and a deadline." },
    { id: "r-updates", motion: "updates", caption: "Short updates between monthly issues." },
    { id: "r-issue", motion: "issue", caption: "Issue 01 is planned for 25 January 2027. This is a private test." },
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
        <div class="reels-feed">${cards}</div>
      </div>
      ${footer()}`;
  }

  function renderApps() {
    return `${privacy()}${desktopChrome("apps")}${mobileChrome()}
      <div class="page">
        <div class="label-chip">SCHOOL REPORT</div>
        <h1 class="page-title">Download the apps</h1>
        ${downloadAppsSection(true)}
        <p style="margin-top:16px"><a href="/signup" data-link>Sign up / Register</a></p>
      </div>${footer()}`;
  }

  function renderReview() {
    return `${privacy()}
      <div class="page">
        ${wordmark("lg")}
        <p class="dek">${esc(state.data.settings.tagline)}</p>
        <h1 class="page-title">Private test for John Wyllie</h1>
        <p>This is a review prototype of the website and the iOS and Android app layouts. It is not a launch. Nothing has been submitted to the App Store or Google Play. The address for this test is thebell.school.</p>
        <div class="review-grid">
          <a class="review-card" href="/" data-link><div class="label-chip">WEBSITE</div><h3>Desktop, tablet and mobile web</h3><p class="meta">Resize the window, or open on a phone.</p></a>
          <a class="review-card" href="/ios" data-link><div class="label-chip">iOS TEST</div><h3>iPhone-style app screen</h3><p class="meta">Installable web prototype. Not an App Store build.</p></a>
          <a class="review-card" href="/android" data-link><div class="label-chip">ANDROID TEST</div><h3>Samsung-style app screen</h3><p class="meta">Installable web prototype. Not a Play listing.</p></a>
          <a class="review-card" href="/cover" data-link><div class="label-chip">ISSUE 01</div><h3>Digital front cover</h3><p class="meta">25 January 2027 · Harris’s tagline</p></a>
          <a class="review-card" href="/editor" data-link><div class="label-chip">EDITOR</div><h3>Add stories and approve comments</h3><p class="meta">Also records right of reply and consent.</p></a>
          <a class="review-card" href="/about" data-link><div class="label-chip">RULES</div><h3>Harris’s decisions</h3><p class="meta">Comments, privacy, consent, right of reply.</p></a>
          <a class="review-card" href="/signup" data-link><div class="label-chip">SIGN UP</div><h3>Register for this test</h3><p class="meta">Name, email, and role. Saved on this device only.</p></a>
          <a class="review-card" href="/apps" data-link><div class="label-chip">APPS</div><h3>Download the apps</h3><p class="meta">Test app screens, not store downloads.</p></a>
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
          ${icon(lead.icon)}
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
              <button data-phone-tab="watch" class="${tab === "watch" ? "active" : ""}">Watch</button>
            </nav>
          </div>
          <div class="device-label">iOS APP · IPHONE · PRIVATE TEST</div>
          <p class="meta" style="text-align:center"><a href="/review" data-link>Back to review hub</a></p>
        </div>
      </div>`;
  }

  function renderAndroid() {
    const tab = state.phoneTab;
    let body = "";
    if (tab === "home" || tab === "reels") {
      body = `
        <div class="phone-cat">■ SCHOOL REPORT</div>
        <div class="reel-row">
          ${["CLUBS", "FUNDS", "ASK", "POLL", "NOTE"].map((label) => `<a class="reel" href="/reels" data-link><div class="circle">${label.slice(0, 1)}</div>${label}</a>`).join("")}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center"><strong>Video Reels</strong><a class="meta" href="/reels" data-link>See all ›</a></div>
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
              <button data-phone-tab="reels" class="${tab === "reels" ? "active" : ""}">Reels</button>
              <button data-phone-tab="polls" class="${tab === "polls" ? "active" : ""}">Polls</button>
            </nav>
          </div>
          <div class="device-label">ANDROID APP · SAMSUNG · PRIVATE TEST</div>
          <p class="meta" style="text-align:center"><a href="/review" data-link>Back to review hub</a></p>
        </div>
      </div>`;
  }

  async function renderEditor() {
    const store = await api("/api/editor");
    const tab = state.editorTab;
    const pending = store.comments.filter((c) => c.status === "pending");
    const reviewed = store.comments.filter((c) => c.status !== "pending");
    let panel = "";
    if (tab === "comments") {
      panel = `
        <p>Harris checks every comment. Approve to publish it on the story. Reject to keep it hidden. Sample comments start in awaiting approval.</p>
        <h3>Awaiting approval (${pending.length})</h3>
        ${
          pending
            .map(
              (c) => `<div class="queue-item">
                <div class="status-pending">AWAITING APPROVAL${c.example ? " · EXAMPLE" : ""}${c.flagged ? " · FLAGGED FOR REVIEW" : ""}</div>
                <p><strong>${esc(c.name)}</strong> on ${esc(c.articleId)}</p>
                <p>${esc(c.body)}</p>
                <div class="queue-actions">
                  <button class="btn-acid" data-comment-action="approve" data-id="${c.id}">Approve</button>
                  <button class="btn-ghost" data-comment-action="reject" data-id="${c.id}">Reject</button>
                </div>
              </div>`
            )
            .join("") || `<p class="muted">No comments waiting.</p>`
        }
        <h3>Already checked</h3>
        ${reviewed
          .map((c) => `<div class="queue-item"><div class="status-${c.status}">${esc(c.status).toUpperCase()}</div><p>${esc(c.body)}</p></div>`)
          .join("") || `<p class="muted">None yet.</p>`}`;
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
          <p><button class="btn-acid" type="submit">Add article to the test</button></p>
          <p class="notice">${esc(state.notice)}</p>
        </form>
        <h3>Stories in this test</h3>
        ${store.articles.map((a) => `<div class="queue-item"><strong>${esc(a.title)}</strong><p class="meta">${a.example ? "EXAMPLE" : "EDITOR"} · ${esc(a.type)}</p></div>`).join("")}`;
    } else if (tab === "reply") {
      panel = `
        <form class="form-card" data-reply-form>
          <h3>RECORD A RIGHT OF REPLY</h3>
          <label>Offered to</label><input name="offeredTo" required placeholder="Teachers and the school (example)">
          <label>Deadline</label><input name="deadline" required placeholder="18 January 2027">
          <label>Story</label>
          <select name="articleId">${store.articles.map((a) => `<option value="${a.id}">${esc(a.title)}</option>`).join("")}</select>
          <label>Status</label>
          <select name="status"><option>offered</option><option>replied</option><option>no reply by deadline</option></select>
          <label>Notes</label><textarea name="notes" placeholder="Do not send a real request from this test."></textarea>
          <label>Reply text, if received</label><textarea name="replyText"></textarea>
          <p><button class="btn-acid" type="submit">Save right-of-reply record</button></p>
          <p class="notice">${esc(state.notice)}</p>
        </form>
        ${store.rightOfReply
          .map(
            (r) => `<div class="queue-item"><strong>${esc(r.offeredTo)}</strong><p>Deadline: ${esc(r.deadline)} · ${esc(r.status)}</p><p class="meta">${esc(r.notes)}</p></div>`
          )
          .join("")}`;
    } else {
      panel = `
        <form class="form-card" data-consent-form>
          <h3>RECORD CONSENT</h3>
          <p>Consent is required before using anyone’s name or photo. This test uses graphic icons.</p>
          <label>Who or what</label><input name="subject" required placeholder="Example: name for a club idea">
          <label>Kind</label>
          <select name="kind"><option value="name">Name</option><option value="photo">Photo</option></select>
          <label>Decision</label>
          <select name="decision"><option value="pending">Pending</option><option value="given">Consent given</option><option value="refused">Consent refused</option><option value="not-used">Not used</option></select>
          <label>Notes</label><textarea name="notes"></textarea>
          <p><button class="btn-acid" type="submit">Save consent record</button></p>
          <p class="notice">${esc(state.notice)}</p>
        </form>
        ${store.consents
          .map((c) => `<div class="queue-item"><strong>${esc(c.subject)}</strong><p>${esc(c.kind)} · ${esc(c.decision)}</p><p class="meta">${esc(c.notes)}</p></div>`)
          .join("")}`;
    }
    app.innerHTML = `${privacy()}
      <div class="page">
        ${wordmark("md")}
        <h1 class="page-title">Editor test</h1>
        <p class="dek">A simple desk for Harris. This stays on this machine. It does not publish a live magazine.</p>
        <div class="editor-tabs">
          <button class="btn-ghost ${tab === "comments" ? "active" : ""}" data-editor-tab="comments">Comments</button>
          <button class="btn-ghost ${tab === "article" ? "active" : ""}" data-editor-tab="article">Add article</button>
          <button class="btn-ghost ${tab === "reply" ? "active" : ""}" data-editor-tab="reply">Right of reply</button>
          <button class="btn-ghost ${tab === "consent" ? "active" : ""}" data-editor-tab="consent">Consent</button>
        </div>
        ${panel}
        <p><a href="/" data-link>Back to the test site</a> · <button class="btn-ghost" data-reset>Reset sample data</button></p>
      </div>`;
    rewriteLinks();
  }

  function render() {
    if (!state.data) return;
    state.path = currentPath();
    const path = state.path;
    if (path === "/editor") {
      renderEditor();
      return;
    }
    if (path.startsWith("/article/")) app.innerHTML = renderArticle(path.split("/")[2]);
    else if (path === "/polls") app.innerHTML = renderPolls();
    else if (path === "/updates") app.innerHTML = renderUpdates();
    else if (path === "/watch") app.innerHTML = renderWatch();
    else if (path === "/listen") app.innerHTML = renderListen();
    else if (path === "/cover") app.innerHTML = renderCover();
    else if (path === "/about") app.innerHTML = renderAbout();
    else if (path === "/review") app.innerHTML = renderReview();
    else if (path === "/ios") app.innerHTML = renderIos();
    else if (path === "/android") app.innerHTML = renderAndroid();
    else if (path === "/signup") app.innerHTML = renderSignup();
    else if (path === "/apps") app.innerHTML = renderApps();
    else if (path === "/reels") app.innerHTML = renderReels();
    else app.innerHTML = renderHome();
    rewriteLinks();
  }

  app.addEventListener("click", async (event) => {
    const link = event.target.closest("[data-link]");
    if (link) {
      event.preventDefault();
      go(link.getAttribute("href"));
      return;
    }
    if (event.target.closest("[data-drawer]")) {
      state.drawer = true;
      render();
      return;
    }
    if (event.target.matches("[data-drawer-close]")) {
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
      const email = prompt("Test subscribe only. Enter an email to save on this machine. Nothing will be sent.");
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
      await load();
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
    const signupForm = event.target.closest("[data-signup]");
    if (signupForm) {
      event.preventDefault();
      const form = new FormData(signupForm);
      const name = safeText(form.get("name"), 60);
      const email = safeText(form.get("email"), 120);
      const role = safeText(form.get("role"), 20);
      if (!name || !email || !["pupil", "parent", "staff"].includes(role)) {
        state.signupNotice = "Add a name, an email, and whether you are a pupil, parent or staff.";
        render();
        return;
      }
      localStorage.setItem(SIGNUP_KEY, JSON.stringify({ name, email, role, savedAt: new Date().toISOString() }));
      state.signupNotice = "Saved on this device only. This is a test. Nothing was sent anywhere.";
      render();
      return;
    }
    const tipForm = event.target.closest("[data-tip]");
    if (tipForm) {
      event.preventDefault();
      const form = new FormData(tipForm);
      const idea = safeText(form.get("idea"), 800);
      if (!idea) return;
      let tips = [];
      try { tips = JSON.parse(localStorage.getItem(TIP_KEY) || "[]"); } catch (err) { tips = []; }
      tips.unshift({
        name: safeText(form.get("name"), 60),
        idea,
        savedAt: new Date().toISOString(),
      });
      localStorage.setItem(TIP_KEY, JSON.stringify(tips.slice(0, 12)));
      state.tipNotice = "Saved on this device only. This is a test. Harris reads every idea. Nothing was sent.";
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
      state.notice = "Article added to the private test.";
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
      render();
    }
  });

  load()
    .then(() => {
      render();
      if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
    })
    .catch((err) => {
      app.innerHTML = `<p class="boot">Could not load the private test. ${esc(err.message)}</p>`;
    });
})();
