/* ==========================================================================
   Nguyen Van Son — Portfolio Interactions (Vanilla ES6, zero dependencies)
   Metrics synced with 06_CAREER_ASSETS/cv-hub/knowledge-base/ &
   D:\VSF\tweet_topic_benchmark\results\datafirst_full_report_data.json
   ========================================================================== */

(() => {
  "use strict";

  document.documentElement.classList.add("js-ready");

  const ITSS_GATES = [
    {
      code: "GATE 01 / INPUT BOUNDARY",
      pill: "ISOLATION: 6 BUs",
      heading: "Pre-inference PII Scrubbing & Tenant Scoping",
      body: "Incoming tickets are scoped to one of 6 isolated business units before any model call. Personal identifiers are redacted at ingestion so downstream LLM prompts, vector lookups, and audit logs preserve tenant boundaries.",
      input: "raw_ticket + tenant_id",
      output: "sanitized_payload + policy_ctx",
    },
    {
      code: "GATE 02 / HYBRID ROUTING",
      pill: "MEAN: 34.5 MS · 100% P1",
      heading: "Rule-Based Fast Path + Offline-First LLM Triage",
      body: "High-precision deterministic rules classify urgent patterns immediately without waiting on remote inference, falling back to structured LLM reasoning (and offline-safe defaults) with Platt-calibrated confidence scores. Reaches 100% P1 recall and 98.3% routing accuracy.",
      input: "sanitized_payload",
      output: "priority, route_action, p_cal",
    },
    {
      code: "GATE 03 / KNOWLEDGE GROUNDING",
      pill: "37 SOPS · 75% HELD-OUT",
      heading: "SOP-Grounded TF-IDF Retrieval",
      body: "Grounds self-service remediation drafts against 37 tenant-scoped Standard Operating Procedures using lightweight TF-IDF retrieval to keep latency low and answers traceable. Hit 75% retrieval accuracy on the 30-case held-out split.",
      input: "query + business_unit",
      output: "top_k_sops + draft_resolution",
    },
    {
      code: "GATE 04 / HUMAN OVERSIGHT",
      pill: "AUDIT: POSTGRESQL",
      heading: "Human-in-the-Loop Approval & Persistence",
      body: "Low-confidence or high-severity P1 actions pause for operator sign-off in the React dashboard rather than executing blindly. Every routing decision, calibration score, and approval state persists to PostgreSQL via FastAPI.",
      input: "draft_resolution + p_cal",
      output: "approved_ticket | hitl_queue",
    },
  ];

  const VIBIOMIR_STAGES = [
    {
      code: "STAGE 01 / INGESTION & DOCSTORE V2.1",
      pill: "1,192,673 DOCS · VI/ZH/EN",
      heading: "Million-Scale Async Crawler & Verbatim Offsets",
      body: "Collected 1,192,673 of 1,220,598 official medical URLs (732K VI, 221K ZH, 240K EN) using an async SQLite-resumable crawler (1,182,666 docs, per-host limits, robots.txt, trafilatura/lxml) plus Hugging Face, Common Crawl WARC, Wayback, and PubMed. Indexed 3.61M passages and flagged page furniture without deletion so output spans remain verbatim.",
      input: "1,220,598 official URLs",
      output: "1.19M docs · 3.61M passages",
    },
    {
      code: "STAGE 02 / CROSS-LINGUAL RETRIEVAL",
      pill: "RECALL@5K: 0.7317 → 0.936",
      heading: "Qwen3.5-9B Query Framing & 12-List RRF Pool",
      body: "Greedy decoding with open-weights Qwen3.5-9B produced 12,531 VI/ZH/EN query variants across 1,200 Vietnamese medical questions. Fused 4× BM25 indexes and 3,120,100 BGE-M3 dense vectors via RRF (k=60) into a 2,500-candidate pool (1,500 VI · 500 ZH · 500 EN), gaining +20.4 Recall@5000 points over Vietnamese-only retrieval.",
      input: "1,200 VI queries → 12,531 variants",
      output: "2,500 cross-lingual candidates/q",
    },
    {
      code: "STAGE 03 / MULTI-STAGE RERANKING",
      pill: "BGE-RERANKER-V2-M3 + COLBERT",
      heading: "Cross-Encoder & BGE-M3 Tri-Head Fusion",
      body: "Scored candidates with bge-reranker-v2-m3 at both doc level (rr3) and all-passage level (rr4), fused with BGE-M3 tri-head scoring m3all (0.4 dense + 0.2 sparse + 0.4 ColBERT) across the top 1,200 candidates. Rejected 3 Qwen3.5-4B doc2query variants that scored lower on private LB (0.3054–0.3232 vs 0.3345–0.3374).",
      input: "top-2,500 pool / top-1,200 m3all",
      output: "rr3, rr4, tri-head m3all scores",
    },
    {
      code: "STAGE 04 / EXPECTED-F2 DEPTH & REPRO",
      pill: "1,200/1,200 · BYTE-EXACT SHA-256",
      heading: "Adaptive Per-Query Cutoff N_q = argmax E[F2]",
      body: "Because F2 weights recall 4× over precision, a 14-parameter logit p(gold) calibrator (fit on aggregate public P/R/F2 across 27 runs, no pairwise labels) selects an optimal depth per query (mean 157.4 docs, 162.7 chunks), expanding greedy windows ≤ 4,500 chars around the top rr4 seed. Verified byte-exact submission.json SHA-256.",
      input: "calibrated p(gold) per candidate",
      output: "Pub 0.3484 · Priv 0.3374 FINAL",
    },
  ];

  // Exact reconciled test_2021 (@0.5, seed 42, Tesla T4) figures from datafirst_full_report_data.json
  const ABLATION_STAGES = [
    {
      id: "S0",
      name: "S0 — Baseline (BERT-base + BCE)",
      delta: "Reference · Ep 5",
      deltaNeutral: true,
      desc: "Stock bert-base-uncased (109.7M params, 0 tweets pre-trained) with tanh BertPooler, uniform learning rate, and unweighted BCE loss.",
      macro: 46.72,
      micro: 69.5,
      tail: 33.5,
      em: "47.59%",
      ece: "0.0056",
      ms: "2.06 ms",
    },
    {
      id: "S1",
      name: "S1 — + TweetErrorFixCleaner (G1)",
      delta: "+6.78 Ma-F1 · Ep 6",
      desc: "Strips {@Entity@} wrappers, fixes broken contractions, segments glued/compound hashtags, and verbalizes emojis before WordPiece (gains occur at @0.5; empty predictions cut 126 → 53).",
      macro: 53.5,
      micro: 70.93,
      tail: 41.53,
      em: "47.83%",
      ece: "0.0093",
      ms: "2.01 ms",
    },
    {
      id: "S2",
      name: "S2 — + Direct [CLS] Head & DiffLR 25× (G2)",
      delta: "+8.95 Ma-F1 vs S0 · Ep 10",
      desc: "Removes saturating tanh BertPooler in favor of a direct linear head trained with differential learning rates (2e-5 backbone / 5e-4 head).",
      macro: 55.67,
      micro: 71.32,
      tail: 44.56,
      em: "46.58%",
      ece: "0.0284",
      ms: "1.88 ms",
    },
    {
      id: "S3",
      name: "S3 — + Soft W-BCE, LLRD, Hybrid Pool & MSD (G3)",
      delta: "+10.26 Ma-F1 vs S0 · Ep 5",
      desc: "Adds layer-wise LR decay (0.95), residual hybrid pooling ([CLS] + mean + additive attention), 5-way multi-sample dropout, and Soft Weighted BCE (shown de-biased β* = 0.324; raw S3a is 56.83 Ma / 71.42 Mi).",
      macro: 56.98,
      micro: 71.75,
      tail: 47.56,
      em: "46.69%",
      ece: "0.0218",
      ms: "2.01 ms",
    },
    {
      id: "S4a",
      name: "S4a — + Warmup EMA 0.995 (Raw @0.5)",
      delta: "+14.94 Ma-F1 (704 FP) · Ep 3",
      desc: "EMA smoothing converges at Epoch 3 and flattens temporal drift, but raw weighted-BCE logits inflate false positives to 704 (1,417 total errors — worse than S0's 1,391; rejected in favor of calibrated S4).",
      macro: 61.66,
      micro: 72.74,
      tail: 55.95,
      em: "47.83%",
      ece: "0.0208",
      ms: "1.83 ms",
    },
    {
      id: "S4",
      name: "S4 — + ValNLL Bayes Logit De-bias (Champion)",
      delta: "+14.26 Ma-F1 vs S0 · Ep 3",
      desc: "1-parameter Bayes prior adjustment (β* = 0.657 fit on val_2020, 0 ms overhead) cuts 209 false positives vs S4a (McNemar p < 10⁻⁵) and reduces ECE by 44.2% while crossing 50% Exact Match.",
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

  const toastEl = document.getElementById("toast");
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      showToast(label);
    }
  }

  /* 1. Clock & year */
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

  /* 2. Mobile drawer */
  const menuBtn = document.getElementById("menuBtn");
  const drawer = document.getElementById("mobileDrawer");
  function setDrawer(open) {
    if (!menuBtn || !drawer) return;
    menuBtn.setAttribute("aria-expanded", String(open));
    drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", () => setDrawer(drawer.hidden));
    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawer(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !drawer.hidden) {
        setDrawer(false);
        menuBtn.focus();
      }
    });
  }

  /* 3. Copy email & citation buttons */
  document.querySelectorAll(".copy-email-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = btn.getAttribute("data-email") || "dzson231@gmail.com";
      copyText(email, `Copied ${email}`);
    });
  });

  const citationBtn = document.getElementById("copyCitationBtn");
  if (citationBtn) {
    citationBtn.addEventListener("click", () => {
      copyText(CITATION_TEXT, "Copied ICAITech 2026 citation");
    });
  }

  /* 4. Interactive 4-Stage Inspectors (ITSS & ViBioMIR, strictly scoped) */
  function bindStageInspector(containerId, items, ids) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const nodes = Array.from(container.querySelectorAll(".gate-node"));
    const els = {
      code: document.getElementById(ids.code),
      pill: document.getElementById(ids.pill),
      heading: document.getElementById(ids.heading),
      body: document.getElementById(ids.body),
      input: document.getElementById(ids.input),
      output: document.getElementById(ids.output),
    };

    function select(idx) {
      const g = items[idx];
      if (!g) return;
      nodes.forEach((n, i) => {
        const active = i === idx;
        n.classList.toggle("is-active", active);
        n.setAttribute("aria-selected", String(active));
      });
      if (els.code) els.code.textContent = g.code;
      if (els.pill) els.pill.textContent = g.pill;
      if (els.heading) els.heading.textContent = g.heading;
      if (els.body) els.body.textContent = g.body;
      if (els.input) els.input.textContent = g.input;
      if (els.output) els.output.textContent = g.output;
    }

    nodes.forEach((node, idx) => {
      node.addEventListener("click", () => select(idx));
      node.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          const next = (idx + 1) % nodes.length;
          select(next);
          nodes[next].focus();
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          const prev = (idx - 1 + nodes.length) % nodes.length;
          select(prev);
          nodes[prev].focus();
        }
      });
    });
  }

  bindStageInspector("itssGates", ITSS_GATES, {
    code: "gateCode",
    pill: "gatePill",
    heading: "gateHeading",
    body: "gateBody",
    input: "gateIn",
    output: "gateOut",
  });

  bindStageInspector("vibiomirGates", VIBIOMIR_STAGES, {
    code: "vGateCode",
    pill: "vGatePill",
    heading: "vGateHeading",
    body: "vGateBody",
    input: "vGateIn",
    output: "vGateOut",
  });

  /* 5. Interactive S0-S4 SVG Ablation Chart */
  const svg = document.getElementById("ablationSvg");
  const stageBtns = Array.from(document.querySelectorAll(".stage-btn"));
  let activeStage = 5;

  function svgEl(tag, attrs = {}, text = null) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (text !== null) el.textContent = text;
    return el;
  }

  function renderAblationChart(selectedIdx) {
    if (!svg) return;
    svg.replaceChildren();

    const padL = 42;
    const padR = 24;
    const padT = 26;
    const padB = 28;
    const w = 520;
    const h = 215;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minY = 28;
    const maxY = 78;

    const xAt = (i) => padL + (i / (ABLATION_STAGES.length - 1)) * plotW;
    const yAt = (v) => padT + ((maxY - v) / (maxY - minY)) * plotH;

    // Horizontal grid lines
    [30, 40, 50, 60, 70].forEach((tick) => {
      const y = yAt(tick);
      svg.appendChild(svgEl("line", {
        x1: padL, x2: w - padR, y1: y, y2: y,
        stroke: "rgba(241,238,232,0.08)", "stroke-width": 1,
      }));
      svg.appendChild(svgEl("text", {
        x: padL - 8, y: y + 3.5, "text-anchor": "end",
        fill: "#848a98", "font-family": "JetBrains Mono, monospace", "font-size": 9.5,
      }, String(tick)));
    });

    // Reference dashed line for published TimeLM-21 (58.80 Macro-F1)
    const refY = yAt(58.8);
    svg.appendChild(svgEl("line", {
      x1: padL, x2: w - padR, y1: refY, y2: refY,
      stroke: "rgba(241,238,232,0.28)", "stroke-width": 1, "stroke-dasharray": "4 4",
    }));
    svg.appendChild(svgEl("text", {
      x: padL + 4, y: refY - 4,
      fill: "#848a98", "font-family": "JetBrains Mono, monospace", "font-size": 8.5,
    }, "TimeLM-21 ref (58.80 Ma)"));

    // Active column guide
    const selX = xAt(selectedIdx);
    svg.appendChild(svgEl("line", {
      x1: selX, x2: selX, y1: padT, y2: h - padB,
      stroke: "rgba(235,94,40,0.45)", "stroke-width": 1,
    }));

    const series = [
      { key: "micro", label: "Micro-F1", color: "#a8acb5", width: 1.75 },
      { key: "macro", label: "Macro-F1", color: "#eb5e28", width: 2.6 },
      { key: "tail", label: "Tail-7 F1", color: "#f1eee8", width: 1.6, dash: "3 2.5" },
    ];

    series.forEach((s) => {
      const pts = ABLATION_STAGES.map((st, i) => `${xAt(i).toFixed(1)},${yAt(st[s.key]).toFixed(1)}`).join(" ");
      const attrs = { fill: "none", stroke: s.color, "stroke-width": s.width, points: pts };
      if (s.dash) attrs["stroke-dasharray"] = s.dash;
      svg.appendChild(svgEl("polyline", attrs));

      ABLATION_STAGES.forEach((st, i) => {
        const cx = xAt(i);
        const cy = yAt(st[s.key]);
        const isSel = i === selectedIdx;
        const dot = svgEl("circle", {
          cx, cy, r: isSel ? 4.8 : 2.8,
          fill: isSel ? s.color : "#0a0b0d",
          stroke: s.color,
          "stroke-width": isSel ? 2 : 1.5,
          style: "cursor:pointer",
        });
        dot.addEventListener("click", () => selectStage(i));
        svg.appendChild(dot);

        if (isSel && s.key === "macro") {
          svg.appendChild(svgEl("text", {
            x: cx, y: cy - 9, "text-anchor": i === 5 ? "end" : "middle",
            fill: "#ff7a45", "font-family": "JetBrains Mono, monospace", "font-size": 10, "font-weight": 500,
          }, st.macro.toFixed(2)));
        }
      });
    });

    // X-axis stage labels
    ABLATION_STAGES.forEach((st, i) => {
      const lbl = svgEl("text", {
        x: xAt(i), y: h - 8, "text-anchor": "middle",
        fill: i === selectedIdx ? "#f1eee8" : "#848a98",
        "font-family": "JetBrains Mono, monospace",
        "font-size": 10,
        "font-weight": i === selectedIdx ? 500 : 400,
        style: "cursor:pointer",
      }, st.id);
      lbl.addEventListener("click", () => selectStage(i));
      svg.appendChild(lbl);
    });

    // Inline top-right legend
    const legendItems = [
      { label: "Micro", color: "#a8acb5", x: w - 196 },
      { label: "Macro", color: "#eb5e28", x: w - 134 },
      { label: "Tail-7", color: "#f1eee8", x: w - 72 },
    ];
    legendItems.forEach((item) => {
      svg.appendChild(svgEl("rect", { x: item.x, y: 7, width: 8, height: 2.5, fill: item.color }));
      svg.appendChild(svgEl("text", {
        x: item.x + 12, y: 11.5,
        fill: "#a8acb5", "font-family": "JetBrains Mono, monospace", "font-size": 9,
      }, item.label));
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
      deltaEl.style.color = st.deltaNeutral ? "#848a98" : "#4ade80";
    }
    renderAblationChart(idx);
  }

  stageBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectStage(idx));
  });
  selectStage(activeStage);

  /* 6. Role track filter */
  const filterChips = Array.from(document.querySelectorAll(".filter-chip"));
  const projects = Array.from(document.querySelectorAll("[data-tracks]"));

  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const filter = chip.getAttribute("data-filter") || "all";
      filterChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-selected", String(active));
      });
      projects.forEach((card) => {
        const tracks = (card.getAttribute("data-tracks") || "").split(/\s+/);
        const visible = filter === "all" || tracks.includes(filter);
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });

  /* 7. Scroll reveal (one-shot, accessible) */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* 8. Nav scrollspy */
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-item[href^='#']"));
  const sections = navLinks
    .map((l) => document.querySelector(l.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${id}`));
        });
      },
      { rootMargin: "-38% 0px -54% 0px" }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* 9. Subtle pointer spotlight on hover-capable devices */
  if (window.matchMedia("(hover: hover)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.querySelectorAll(".spotlight").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }, { passive: true });
    });
  }
})();
