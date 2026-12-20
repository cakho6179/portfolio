/* ==========================================================================
   Nguyen Van Son — Portfolio V1 Interactive Engine (ai-design-skills Edition)
   - B7 Motion: IntersectionObserver reveals + rAF-throttled B11 word reveal
   - B8 Content realism: calm specific system messages, no exclamation marks
   - B9 & B10 States: filter empty state, client-side form validation, legal toggle
   ========================================================================== */

(() => {
  "use strict";

  document.documentElement.classList.add("js-ready");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const VIBIOMIR_STAGES = [
    {
      code: "STAGE 01 / INGESTION",
      pill: "1,192,673 docs",
      heading: "Async resumable crawl and verbatim offsets",
      body: "Collected 1,192,673 of 1,220,598 official medical URLs (732K VI, 221K ZH, 240K EN) with an async SQLite resumable crawler plus Hugging Face, Common Crawl WARC, Wayback, and PubMed. Indexed 3.61M passages and flagged page furniture without deletion so extracted spans stay verbatim.",
      input: "1,220,598 official URLs",
      output: "1.19M docs, 3.61M passages",
    },
    {
      code: "STAGE 02 / HYBRID RETRIEVAL",
      pill: "Recall@5K: 0.7317 -> 0.936",
      heading: "Qwen3.5-9B query expansion and multilingual RRF",
      body: "Greedy decoding with open weight Qwen3.5-9B produced 12,531 VI/ZH/EN query variants across 1,200 Vietnamese medical questions. Fused four multilingual BM25 indexes (VI document, VI section, ZH, EN) with 3.12M BGE-M3 passage embeddings via RRF (k=60), lifting document Recall@5000 by +20.4 points over Vietnamese only search.",
      input: "1,200 VI queries -> 12,531 variants",
      output: "2,500 cross lingual candidates/q",
    },
    {
      code: "STAGE 03 / RERANKING",
      pill: "bge-reranker-v2-m3 + ColBERT",
      heading: "Cross encoder and BGE-M3 tri head scoring",
      body: "Scored candidates with bge-reranker-v2-m3 at document level (rr3) and all passage level (rr4), combined with BGE-M3 tri head scoring (0.4 dense + 0.2 sparse + 0.4 ColBERT) on the top 1,200 candidates. Rejected 3 weaker Qwen3.5 4B doc2query variants (0.3054 to 0.3232 vs 0.3374 private F2).",
      input: "top 2,500 pool / top 1,200 m3all",
      output: "rr3, rr4, tri head m3all scores",
    },
    {
      code: "STAGE 04 / EXPECTED F2 DEPTH",
      pill: "Byte exact SHA256 (1,200/1,200)",
      heading: "Adaptive per query cutoff maximizing expected F2",
      body: "Calibrated a 14 parameter logistic relevance model on aggregate public P/R/F2 across 27 submissions (no pairwise labels) to choose per query depth maximizing expected F2 (mean 157.4 docs, 162.7 chunks), expanding greedy windows up to 4,500 chars around the top rr4 seed.",
      input: "calibrated p(gold) per candidate",
      output: "0.3374 private / 0.3484 public F2",
    },
  ];

  const ITSS_GATES = [
    {
      code: "GATE 01 / INPUT BOUNDARY",
      pill: "Isolation: 6 BUs",
      heading: "Pre inference PII scrubbing and tenant scoping",
      body: "Incoming tickets are scoped to one of 6 isolated business units before any model call. Personal identifiers are redacted at ingestion so downstream prompts and audit logs preserve tenant boundaries.",
      input: "raw_ticket + tenant_id",
      output: "sanitized_payload + policy_ctx",
    },
    {
      code: "GATE 02 / HYBRID ROUTING",
      pill: "34.5 ms rule fast path",
      heading: "Deterministic rule fast path and offline first fallback",
      body: "High precision rules classify clear urgent patterns immediately (34.5 ms mean latency in offline first mode), escalating ambiguous cases to structured LLM reasoning with Platt calibrated confidence. Reached 98.3% action routing accuracy and 100% P1 recall on the benchmark.",
      input: "sanitized_payload",
      output: "priority, route_action, p_cal",
    },
    {
      code: "GATE 03 / KNOWLEDGE GROUNDING",
      pill: "37 SOPs · 75% held out",
      heading: "SOP grounded TF IDF retrieval",
      body: "Grounds self service remediation drafts against 37 tenant scoped Standard Operating Procedures using lightweight TF IDF retrieval to keep latency predictable and outputs traceable. Hit 75% match rate on the 30 case held out set.",
      input: "query + business_unit",
      output: "top_k_sops + draft_resolution",
    },
    {
      code: "GATE 04 / HUMAN OVERSIGHT",
      pill: "Audit: PostgreSQL",
      heading: "Human approval queue and audit persistence",
      body: "Low confidence or critical P1 actions pause for operator sign off in the React dashboard rather than executing automatically. Every routing decision, calibrated score, and approval persists to PostgreSQL via FastAPI.",
      input: "draft_resolution + p_cal",
      output: "approved_ticket | hitl_queue",
    },
  ];

  const ABLATION_STAGES = [
    {
      id: "S0",
      name: "S0: Baseline (bert-base-uncased + BCE)",
      delta: "Reference · Ep 5",
      deltaNeutral: true,
      desc: "Stock 110M bert-base-uncased (without tweet domain pretraining) with tanh BertPooler, uniform learning rate, and unweighted BCE loss.",
      macro: 46.72,
      micro: 69.5,
      tail: 33.5,
      em: "47.59%",
      ece: "0.0056",
      ms: "2.06 ms",
    },
    {
      id: "S1",
      name: "S1: + TweetErrorFixCleaner (G1)",
      delta: "+6.78 Macro F1 · Ep 6",
      desc: "Strips entity wrappers, restores broken contractions, splits compound hashtags, and verbalizes emojis before WordPiece (empty predictions cut from 126 to 53).",
      macro: 53.5,
      micro: 70.93,
      tail: 41.53,
      em: "47.83%",
      ece: "0.0093",
      ms: "2.01 ms",
    },
    {
      id: "S2",
      name: "S2: + Direct [CLS] head & DiffLR 25x (G2)",
      delta: "+8.95 Macro F1 vs S0 · Ep 10",
      desc: "Replaces saturating tanh BertPooler with a direct linear head trained using differential learning rates (2e-5 backbone, 5e-4 head).",
      macro: 55.67,
      micro: 71.32,
      tail: 44.56,
      em: "46.58%",
      ece: "0.0284",
      ms: "1.88 ms",
    },
    {
      id: "S3",
      name: "S3: + Soft W BCE, LLRD, Hybrid Pool & MSD (G3)",
      delta: "+10.26 Macro F1 vs S0 · Ep 5",
      desc: "Adds layer wise LR decay (0.95), residual hybrid pooling, 5 way multi sample dropout, and Soft Weighted BCE (shown calibrated at beta* = 0.324).",
      macro: 56.98,
      micro: 71.75,
      tail: 47.56,
      em: "46.69%",
      ece: "0.0218",
      ms: "2.01 ms",
    },
    {
      id: "S4a",
      name: "S4a: + Warmup EMA 0.995 (Raw @0.5)",
      delta: "+14.94 Macro F1 (704 FP) · Ep 3",
      desc: "EMA smoothing converges at Epoch 3 and reduces temporal drift, but uncalibrated weighted BCE logits inflate false positives to 704 (rejected in favor of S4).",
      macro: 61.66,
      micro: 72.74,
      tail: 55.95,
      em: "47.83%",
      ece: "0.0208",
      ms: "1.83 ms",
    },
    {
      id: "S4",
      name: "S4: + Warmup EMA & validation NLL calibration",
      delta: "+14.26 Macro F1 vs S0 · Ep 3",
      desc: "Single parameter prior adjustment (beta* = 0.657 fit on val_2020) cuts 209 false positives relative to raw S4a (McNemar p < 1e-5) and reduces Micro ECE by 44.2%.",
      macro: 60.98,
      micro: 73.46,
      tail: 55.47,
      em: "50.09%",
      ece: "0.0116",
      ms: "1.83 ms",
    },
  ];

  const CITATION_TEXT =
    "Nguyen Van Son et al. (2026). TRIAGEGEIST: Predicting 5-Level Emergency Severity Index Using Ordinal Regression on NHAMCS Data. Accepted for Oral Presentation, 2nd International Conference on Advanced Information Technology and Computing (ICAITech 2026).";

  /* Calm system toast (B8) */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2400);
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(message);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      showToast(message);
    }
  }

  /* 1. Clock & footer year */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const clockEl = document.getElementById("localClock");
  function updateClock() {
    if (!clockEl) return;
    try {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Ho_Chi_Minh",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
      clockEl.textContent = `${formatted} ICT`;
    } catch {
      clockEl.textContent = "ICT +07";
    }
  }
  updateClock();
  window.setInterval(updateClock, 30000);

  /* 2. B7 Full-height mobile drawer with morphing toggle */
  const menuBtn = document.getElementById("menuBtn");
  const drawer = document.getElementById("mobileDrawer");
  function setDrawer(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    drawer.setAttribute("aria-hidden", String(!open));
    drawer.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => setDrawer(!drawer.classList.contains("is-open")));
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawer(false);
        menuBtn.focus();
      }
    });
  }

  /* 3. Copy email & citation */
  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-email") || "dzson231@gmail.com";
      copyText(email, `Email copied: ${email}`);
    });
  });

  const citationBtn = document.getElementById("copyCitationBtn");
  if (citationBtn) {
    citationBtn.addEventListener("click", () => {
      copyText(CITATION_TEXT, "Citation copied to clipboard.");
    });
  }

  /* 4. Interactive 4-Stage Pipeline Inspectors */
  function bindStageInspector(containerId, items, ids, detailId, hintId, manualHint) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const nodes = Array.from(container.querySelectorAll(".gate-node"));
    const detailEl = document.getElementById(detailId);
    const hintEl = document.getElementById(hintId);
    const els = {
      code: document.getElementById(ids.code),
      pill: document.getElementById(ids.pill),
      heading: document.getElementById(ids.heading),
      body: document.getElementById(ids.body),
      input: document.getElementById(ids.input),
      output: document.getElementById(ids.output),
    };

    let currentIdx = 0;
    let userTookControl = false;
    let tourTimer = null;
    let switchTimer = null;

    function select(idx, fromAuto = false) {
      const item = items[idx];
      if (!item) return;
      currentIdx = idx;
      nodes.forEach((n, i) => {
        const active = i === idx;
        n.classList.toggle("is-active", active);
        n.setAttribute("aria-selected", String(active));
      });
      if (els.code) els.code.textContent = item.code;
      if (els.pill) els.pill.textContent = item.pill;
      if (els.heading) els.heading.textContent = item.heading;
      if (els.body) els.body.textContent = item.body;
      if (els.input) els.input.textContent = item.input;
      if (els.output) els.output.textContent = item.output;

      if (detailEl && !reducedMotion) {
        detailEl.classList.add("is-switching");
        window.clearTimeout(switchTimer);
        switchTimer = window.setTimeout(() => detailEl.classList.remove("is-switching"), 160);
      }

      if (!fromAuto) {
        userTookControl = true;
        window.clearInterval(tourTimer);
        tourTimer = null;
        if (hintEl && manualHint) hintEl.textContent = manualHint;
      }
    }

    nodes.forEach((node, idx) => {
      node.addEventListener("click", () => select(idx, false));
      node.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          const next = (idx + 1) % nodes.length;
          select(next, false);
          nodes[next].focus();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          const prev = (idx - 1 + nodes.length) % nodes.length;
          select(prev, false);
          nodes[prev].focus();
        }
      });
    });

    if (!reducedMotion && "IntersectionObserver" in window) {
      const wb = container.closest(".workbench");
      if (wb) {
        const tourObs = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting && !userTookControl && !tourTimer) {
                tourTimer = window.setInterval(() => {
                  if (!userTookControl) select((currentIdx + 1) % items.length, true);
                }, 4200);
              } else if (!entry.isIntersecting && tourTimer) {
                window.clearInterval(tourTimer);
                tourTimer = null;
              }
            });
          },
          { threshold: 0.35 }
        );
        tourObs.observe(wb);
      }
    }
  }

  bindStageInspector(
    "vibiomirGates",
    VIBIOMIR_STAGES,
    { code: "vGateCode", pill: "vGatePill", heading: "vGateHeading", body: "vGateBody", input: "vGateIn", output: "vGateOut" },
    "vStageDetail",
    "vibiomirHint",
    "Interactive · Select stage"
  );

  bindStageInspector(
    "itssGates",
    ITSS_GATES,
    { code: "gateCode", pill: "gatePill", heading: "gateHeading", body: "gateBody", input: "gateIn", output: "gateOut" },
    "gateDetail",
    "itssHint",
    "Interactive · Select gate"
  );

  /* 5. Pure BERT S0-S4 SVG Ablation Chart */
  const svg = document.getElementById("ablationSvg");
  const stageBtns = Array.from(document.querySelectorAll(".stage-btn"));
  const NS = "http://www.w3.org/2000/svg";
  let activeStage = 5;

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    return el;
  }

  function renderAblationChart(selectedIdx) {
    if (!svg) return;
    while (svg.firstChild) svg.removeChild(svg.firstChild);

    const padL = 42;
    const padR = 20;
    const padT = 22;
    const padB = 30;
    const W = 520;
    const H = 215;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const minY = 30;
    const maxY = 78;

    const xAt = (i) => padL + (i / (ABLATION_STAGES.length - 1)) * plotW;
    const yAt = (v) => padT + ((maxY - v) / (maxY - minY)) * plotH;

    [35, 45, 55, 65, 75].forEach((tick) => {
      const y = yAt(tick);
      svg.appendChild(svgEl("line", { x1: padL, y1: y, x2: W - padR, y2: y, stroke: "#272727", "stroke-width": "1" }));
      const lbl = svgEl("text", { x: padL - 8, y: y + 4, fill: "#9B9B9B", "font-size": "10", "font-family": "Geist Mono, monospace", "text-anchor": "end" });
      lbl.textContent = String(tick);
      svg.appendChild(lbl);
    });

    const sx = xAt(selectedIdx);
    svg.appendChild(svgEl("line", { x1: sx, y1: padT, x2: sx, y2: H - padB, stroke: "#737373", "stroke-width": "1", "stroke-dasharray": "3 3" }));

    const series = [
      { key: "micro", color: "#9B9B9B", width: 1.5, dash: "4 3", label: "Micro F1" },
      { key: "tail", color: "#34D399", width: 1.75, dash: "", label: "Tail 7 F1" },
      { key: "macro", color: "#FFFFFF", width: 2.4, dash: "", label: "Macro F1" },
    ];

    series.forEach((s) => {
      const pts = ABLATION_STAGES.map((st, i) => `${xAt(i).toFixed(1)},${yAt(st[s.key]).toFixed(1)}`).join(" ");
      svg.appendChild(
        svgEl("polyline", {
          points: pts,
          fill: "none",
          stroke: s.color,
          "stroke-width": s.width,
          "stroke-dasharray": s.dash || "none",
          "stroke-linecap": "round",
          "stroke-linejoin": "round",
        })
      );

      ABLATION_STAGES.forEach((st, i) => {
        const isSel = i === selectedIdx;
        const circle = svgEl("circle", {
          cx: xAt(i),
          cy: yAt(st[s.key]),
          r: isSel ? (s.key === "macro" ? 5 : 4) : 2.8,
          fill: isSel ? s.color : "#181818",
          stroke: s.color,
          "stroke-width": isSel ? 2 : 1.5,
          style: "cursor:pointer",
        });
        circle.addEventListener("click", () => selectStage(i));
        svg.appendChild(circle);
      });
    });

    ABLATION_STAGES.forEach((st, i) => {
      const x = xAt(i);
      const t = svgEl("text", {
        x,
        y: H - 10,
        fill: i === selectedIdx ? "#FFFFFF" : "#9B9B9B",
        "font-size": "10.5",
        "font-weight": i === selectedIdx ? "600" : "400",
        "font-family": "Geist Mono, monospace",
        "text-anchor": "middle",
        style: "cursor:pointer",
      });
      t.textContent = st.id;
      t.addEventListener("click", () => selectStage(i));
      svg.appendChild(t);
    });

    const legendItems = [
      { label: "Macro F1", color: "#FFFFFF", x: padL },
      { label: "Micro F1", color: "#9B9B9B", x: padL + 84 },
      { label: "Tail 7 F1", color: "#34D399", x: padL + 168 },
    ];
    legendItems.forEach((item) => {
      svg.appendChild(svgEl("circle", { cx: item.x + 4, cy: 10, r: 3, fill: item.color }));
      const txt = svgEl("text", { x: item.x + 12, y: 13.5, fill: "#D4D4D8", "font-size": "10", "font-family": "Geist Mono, monospace" });
      txt.textContent = item.label;
      svg.appendChild(txt);
    });
  }

  function selectStage(idx) {
    const st = ABLATION_STAGES[idx];
    if (!st) return;
    activeStage = idx;
    stageBtns.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    const set = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    set("stageName", st.name);
    set("stageDesc", st.desc);
    set("stMacro", st.macro.toFixed(2));
    set("stMicro", st.micro.toFixed(2));
    set("stTail", st.tail.toFixed(2));
    set("stEm", st.em);
    set("stEce", st.ece);
    set("stMs", st.ms);
    const deltaEl = document.getElementById("stageDelta");
    if (deltaEl) {
      deltaEl.textContent = st.delta;
      deltaEl.style.color = st.deltaNeutral ? "#9B9B9B" : "#34D399";
    }
    renderAblationChart(idx);
  }

  stageBtns.forEach((btn, idx) => btn.addEventListener("click", () => selectStage(idx)));
  selectStage(activeStage);

  /* 6. Role track filter with B9 empty-state support */
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const projects = Array.from(document.querySelectorAll("[data-tracks]"));
  const emptyState = document.getElementById("emptyFilterState");
  const resetFilterBtn = document.getElementById("resetFilterBtn");

  function applyFilter(filter) {
    filterChips.forEach((c) => {
      const active = (c.getAttribute("data-filter") || "all") === filter;
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-selected", String(active));
    });
    let visibleCount = 0;
    projects.forEach((card) => {
      const tracks = (card.getAttribute("data-tracks") || "").split(/\s+/);
      const visible = filter === "all" || tracks.includes(filter);
      card.classList.toggle("is-hidden", !visible);
      if (visible) visibleCount += 1;
    });
    if (emptyState) emptyState.hidden = visibleCount > 0;
  }

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => applyFilter(chip.getAttribute("data-filter") || "all"));
  });
  if (resetFilterBtn) {
    resetFilterBtn.addEventListener("click", () => applyFilter("all"));
  }

  /* 7. B11 Mandatory Word-by-Word Tagline Reveal (rAF throttled, reduced-motion safe) */
  const taglineEl = document.getElementById("taglineReveal");
  let taglineWords = [];
  if (taglineEl) {
    const raw = (taglineEl.getAttribute("data-tagline") || taglineEl.textContent || "").trim();
    const tokens = raw.split(/\s+/);
    taglineEl.textContent = "";
    tokens.forEach((word) => {
      const span = document.createElement("span");
      span.className = "tagline-word";
      span.textContent = word;
      if (reducedMotion) span.classList.add("is-lit");
      taglineEl.appendChild(span);
      taglineEl.appendChild(document.createTextNode(" "));
      taglineWords.push(span);
    });
  }

  /* 8. B7 Scroll Reveals (IntersectionObserver + fast jump-scroll guard) & rAF word reveal */
  const reveals = Array.from(document.querySelectorAll(".reveal"));
  let revealObserver = null;

  function revealElement(el) {
    if (!el.classList.contains("is-in")) {
      el.classList.add("is-in");
    }
    if (revealObserver) revealObserver.unobserve(el);
  }

  if ("IntersectionObserver" in window && !reducedMotion) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) revealElement(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => revealElement(el));
  }

  let rafPending = false;
  function onScrollFrame() {
    rafPending = false;
    const doc = document.documentElement;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);

    // Ensure elements jumped past during rapid scroll always reveal cleanly
    const cutoff = ratio >= 0.96 ? window.innerHeight + 80 : window.innerHeight - 24;
    reveals.forEach((el) => {
      if (!el.classList.contains("is-in") && el.getBoundingClientRect().top <= cutoff) {
        revealElement(el);
      }
    });

    // B11: Word-by-word activation as tagline crosses trigger window
    if (taglineEl && taglineWords.length && !reducedMotion) {
      const rect = taglineEl.getBoundingClientRect();
      const startY = window.innerHeight * 0.88;
      const endY = window.innerHeight * 0.28;
      const progress = Math.min(Math.max((startY - rect.top) / Math.max(startY - endY, 1), 0), 1);
      const litCount = Math.round(progress * taglineWords.length);
      taglineWords.forEach((word, i) => {
        word.classList.toggle("is-lit", i < litCount);
      });
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!rafPending) {
        rafPending = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    },
    { passive: true }
  );
  onScrollFrame();

  /* 9. Active Nav Scrollspy (B9 current page/section indication) */
  const navLinks = Array.from(document.querySelectorAll(".floating-nav .nav-link[href^='#']"));
  const navSections = navLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && navSections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`));
        });
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    navSections.forEach((sec) => spy.observe(sec));
  }

  /* 10. B9 & B10 Client-Side Contact Form Validation (zero window.alert) */
  const form = document.getElementById("contactForm");
  if (form) {
    const nameInput = document.getElementById("senderName");
    const emailInput = document.getElementById("senderEmail");
    const msgInput = document.getElementById("senderMessage");
    const nameErr = document.getElementById("nameError");
    const emailErr = document.getElementById("emailError");
    const msgErr = document.getElementById("messageError");
    const statusEl = document.getElementById("formStatus");
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    function setFieldError(input, errEl, message) {
      if (!input || !errEl) return;
      input.setAttribute("aria-invalid", message ? "true" : "false");
      errEl.textContent = message;
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let valid = true;
      const nameVal = (nameInput?.value || "").trim();
      const emailVal = (emailInput?.value || "").trim();
      const msgVal = (msgInput?.value || "").trim();

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameErr, "Enter your name (at least 2 characters).");
        valid = false;
      } else {
        setFieldError(nameInput, nameErr, "");
      }

      if (!emailRe.test(emailVal)) {
        setFieldError(emailInput, emailErr, "Enter a valid email address.");
        valid = false;
      } else {
        setFieldError(emailInput, emailErr, "");
      }

      if (msgVal.length < 10) {
        setFieldError(msgInput, msgErr, "Enter a brief message (at least 10 characters).");
        valid = false;
      } else {
        setFieldError(msgInput, msgErr, "");
      }

      if (!valid) {
        if (statusEl) statusEl.textContent = "";
        return;
      }

      const subject = encodeURIComponent(`Portfolio inquiry from ${nameVal}`);
      const body = encodeURIComponent(`Name: ${nameVal}\nReply email: ${emailVal}\n\n${msgVal}`);
      const mailto = `mailto:dzson231@gmail.com?subject=${subject}&body=${body}`;
      if (statusEl) {
        statusEl.textContent = `Draft prepared for ${nameVal}. Opening your email client.`;
      }
      showToast(`Email draft prepared for ${nameVal}.`);
      window.location.href = mailto;
    });
  }

  /* 11. B10 Privacy & terms disclosure toggle */
  const privacyBtn = document.getElementById("privacyToggle");
  const legalBox = document.getElementById("legalDisclosure");
  if (privacyBtn && legalBox) {
    privacyBtn.addEventListener("click", () => {
      const nextOpen = legalBox.hidden;
      legalBox.hidden = !nextOpen;
      privacyBtn.setAttribute("aria-expanded", String(nextOpen));
      if (nextOpen) legalBox.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "nearest" });
    });
  }
})();
