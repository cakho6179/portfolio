/* ==========================================================================
   Nguyen Van Son — Pelagic Horizon × 3D WebGL Ocean & Motion Engine (V2)
   Metrics synced with 06_CAREER_ASSETS/cv-hub/knowledge-base/ &
   D:\VSF\tweet_topic_benchmark\results\datafirst_full_report_data.json
   ========================================================================== */

(() => {
  "use strict";

  document.documentElement.classList.add("js-ready");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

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
      pill: "34.5 MS RULE FAST PATH",
      heading: "Deterministic Rule Fast Path & Offline-First Fallback",
      body: "High-precision deterministic rules classify urgent patterns immediately (34.5 ms mean latency in offline-first mode), falling back to structured LLM reasoning with Platt-calibrated confidence scores. Reaches 100% P1 recall (zero missed cases) and 98.3% action-routing accuracy.",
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
      heading: "Qwen3.5-9B Query Expansion & Multilingual RRF",
      body: "Greedy decoding with open-weight Qwen3.5-9B produced 12,531 VI/ZH/EN query variants across 1,200 Vietnamese medical questions. Fused four multilingual BM25 indexes (VI doc/section, ZH, EN) and 3.12M BGE-M3 passage embeddings via RRF (k=60) into a 2,500-candidate pool, gaining +20.4 document Recall@5000 points over Vietnamese-only retrieval.",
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
      body: "Calibrated a 14-parameter logistic relevance model (fit on aggregate public P/R/F2 across 27 runs, no pairwise labels) to choose per-query depth maximizing expected F2 (mean 157.4 docs, 162.7 chunks), expanding greedy windows <= 4,500 chars around the top rr4 seed. Verified byte-exact submission.json SHA-256.",
      input: "calibrated p(gold) per candidate",
      output: "0.3374 Priv / 0.3484 Pub Mean F2",
    },
  ];

  // Exact reconciled test_2021 (@0.5, seed 42, Tesla T4) figures from datafirst_full_report_data.json
  const ABLATION_STAGES = [
    {
      id: "S0",
      name: "S0 — Baseline (BERT-base + BCE)",
      delta: "Reference · Ep 5",
      deltaNeutral: true,
      desc: "Stock bert-base-uncased (109.7M params, without additional tweet-domain pretraining) with tanh BertPooler, uniform learning rate, and unweighted BCE loss.",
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

  /* 3. Copy email & citation */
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

  /* 4. Interactive 4-Stage Inspectors */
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
      const g = items[idx];
      if (!g) return;
      currentIdx = idx;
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

      if (detailEl && !reducedMotion) {
        detailEl.classList.add("is-switching");
        window.clearTimeout(switchTimer);
        switchTimer = window.setTimeout(() => detailEl.classList.remove("is-switching"), 140);
      }

      if (!fromAuto) stopTourForever();
    }

    function stopTourForever() {
      if (userTookControl) return;
      userTookControl = true;
      window.clearInterval(tourTimer);
      tourTimer = null;
      if (hintEl && manualHint) hintEl.textContent = manualHint;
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

    const workbench = container.closest(".workbench");
    if (workbench) {
      workbench.addEventListener("pointerenter", () => {
        window.clearInterval(tourTimer);
        tourTimer = null;
      });
      if ("IntersectionObserver" in window && !reducedMotion) {
        const wbObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (userTookControl) return;
              if (entry.isIntersecting && !tourTimer) {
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
        wbObserver.observe(workbench);
      }
    }
  }

  bindStageInspector(
    "itssGates",
    ITSS_GATES,
    { code: "gateCode", pill: "gatePill", heading: "gateHeading", body: "gateBody", input: "gateIn", output: "gateOut" },
    "gateDetail",
    "itssHint",
    "SELECT GATE"
  );

  bindStageInspector(
    "vibiomirGates",
    VIBIOMIR_STAGES,
    { code: "vGateCode", pill: "vGatePill", heading: "vGateHeading", body: "vGateBody", input: "vGateIn", output: "vGateOut" },
    "vStageDetail",
    "vibiomirHint",
    "SELECT STAGE"
  );

  /* 5. Luminous Pelagic SVG Ablation Chart with Gradient Wave Area */
  const svg = document.getElementById("ablationSvg");
  const stageBtns = Array.from(document.querySelectorAll(".stage-btn"));
  let activeStage = 5;
  let chartDrawnOnce = false;

  function svgEl(tag, attrs = {}, text = null) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
    if (text !== null) el.textContent = text;
    return el;
  }

  function renderAblationChart(selectedIdx, animateDraw = false) {
    if (!svg) return;
    svg.replaceChildren();

    const padL = 42;
    const padR = 24;
    const padT = 28;
    const padB = 28;
    const w = 520;
    const h = 215;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;
    const minY = 28;
    const maxY = 78;

    const xAt = (i) => padL + (i / (ABLATION_STAGES.length - 1)) * plotW;
    const yAt = (v) => padT + ((maxY - v) / (maxY - minY)) * plotH;

    // Area gradient under Macro-F1 curve
    const defs = svgEl("defs");
    const grad = svgEl("linearGradient", { id: "pelagicAreaGrad", x1: "0", y1: "0", x2: "0", y2: "1" });
    grad.appendChild(svgEl("stop", { offset: "0%", "stop-color": "#38bdf8", "stop-opacity": "0.28" }));
    grad.appendChild(svgEl("stop", { offset: "100%", "stop-color": "#38bdf8", "stop-opacity": "0.0" }));
    defs.appendChild(grad);
    svg.appendChild(defs);

    [30, 40, 50, 60, 70].forEach((tick) => {
      const y = yAt(tick);
      svg.appendChild(svgEl("line", {
        x1: padL, x2: w - padR, y1: y, y2: y,
        stroke: "rgba(148, 208, 255, 0.1)", "stroke-width": 1,
      }));
      svg.appendChild(svgEl("text", {
        x: padL - 8, y: y + 3.5, "text-anchor": "end",
        fill: "#7b96b4", "font-family": "JetBrains Mono, monospace", "font-size": 9.5,
      }, String(tick)));
    });

    const refY = yAt(58.8);
    svg.appendChild(svgEl("line", {
      x1: padL, x2: w - padR, y1: refY, y2: refY,
      stroke: "rgba(246, 193, 119, 0.38)", "stroke-width": 1, "stroke-dasharray": "4 4",
    }));
    svg.appendChild(svgEl("text", {
      x: padL + 4, y: refY - 4,
      fill: "#f6c177", "font-family": "JetBrains Mono, monospace", "font-size": 8.5,
    }, "TimeLM-21 ref (58.80 Ma)"));

    const selX = xAt(selectedIdx);
    svg.appendChild(svgEl("line", {
      x1: selX, x2: selX, y1: padT, y2: h - padB,
      stroke: "rgba(94, 234, 212, 0.48)", "stroke-width": 1,
    }));

    // Translucent area under Macro-F1
    const macroCoords = ABLATION_STAGES.map((st, i) => `${xAt(i).toFixed(1)},${yAt(st.macro).toFixed(1)}`).join(" L ");
    const baseY = h - padB;
    svg.appendChild(svgEl("path", {
      d: `M ${xAt(0).toFixed(1)},${baseY} L ${macroCoords} L ${xAt(ABLATION_STAGES.length - 1).toFixed(1)},${baseY} Z`,
      fill: "url(#pelagicAreaGrad)",
    }));

    const series = [
      { key: "micro", label: "Micro-F1", color: "#93c5fd", width: 1.75 },
      { key: "macro", label: "Macro-F1", color: "#5eead4", width: 2.6 },
      { key: "tail", label: "Tail-7 F1", color: "#f6c177", width: 1.6, dash: "3 2.5" },
    ];

    series.forEach((s, sIdx) => {
      const pts = ABLATION_STAGES.map((st, i) => `${xAt(i).toFixed(1)},${yAt(st[s.key]).toFixed(1)}`).join(" ");
      const attrs = { fill: "none", stroke: s.color, "stroke-width": s.width, points: pts };
      if (s.dash) attrs["stroke-dasharray"] = s.dash;
      const poly = svgEl("polyline", attrs);
      svg.appendChild(poly);

      if (animateDraw && !reducedMotion && !s.dash && typeof poly.getTotalLength === "function") {
        const len = poly.getTotalLength();
        poly.style.strokeDasharray = `${len}`;
        poly.style.strokeDashoffset = `${len}`;
        poly.style.transition = `stroke-dashoffset 0.9s cubic-bezier(0.22, 1, 0.36, 1) ${sIdx * 0.12}s`;
        window.requestAnimationFrame(() => {
          poly.style.strokeDashoffset = "0";
        });
      }

      ABLATION_STAGES.forEach((st, i) => {
        const cx = xAt(i);
        const cy = yAt(st[s.key]);
        const isSel = i === selectedIdx;

        if (isSel && s.key === "macro" && !reducedMotion) {
          svg.appendChild(svgEl("circle", {
            cx, cy, r: 5,
            fill: "none",
            stroke: "#5eead4",
            "stroke-width": 1.5,
            class: "svg-pulse-ring",
          }));
        }

        const dot = svgEl("circle", {
          cx, cy, r: isSel ? 4.8 : 3.0,
          fill: isSel ? s.color : "#040c1a",
          stroke: s.color,
          "stroke-width": isSel ? 2 : 1.5,
          style: "cursor:pointer",
        });
        dot.addEventListener("click", () => selectStage(i));
        dot.addEventListener("pointerenter", () => {
          if (i !== activeStage) selectStage(i);
        });
        svg.appendChild(dot);
      });
    });

    const activeSt = ABLATION_STAGES[selectedIdx];
    const hx = xAt(selectedIdx);
    const hy = yAt(activeSt.macro);
    const badgeW = 104;
    const badgeH = 20;
    const bx = Math.min(Math.max(hx - badgeW / 2, padL), w - padR - badgeW);
    const by = Math.max(4, hy - 30);
    const hud = svgEl("g", { class: "svg-hud" });
    hud.appendChild(svgEl("rect", {
      x: bx, y: by, width: badgeW, height: badgeH, rx: 4,
      fill: "rgba(4, 15, 32, 0.92)",
      stroke: "rgba(94, 234, 212, 0.62)",
      "stroke-width": 1,
    }));
    hud.appendChild(svgEl("text", {
      x: bx + badgeW / 2, y: by + 13.5, "text-anchor": "middle",
      fill: "#f2f7fc", "font-family": "JetBrains Mono, monospace", "font-size": 9.2, "font-weight": 500,
    }, `${activeSt.id} · Ma ${activeSt.macro.toFixed(2)}`));
    svg.appendChild(hud);

    ABLATION_STAGES.forEach((st, i) => {
      const lbl = svgEl("text", {
        x: xAt(i), y: h - 8, "text-anchor": "middle",
        fill: i === selectedIdx ? "#f2f7fc" : "#7b96b4",
        "font-family": "JetBrains Mono, monospace",
        "font-size": 10,
        "font-weight": i === selectedIdx ? 500 : 400,
        style: "cursor:pointer",
      }, st.id);
      lbl.addEventListener("click", () => selectStage(i));
      svg.appendChild(lbl);
    });

    const legendItems = [
      { label: "Micro", color: "#93c5fd", x: w - 196 },
      { label: "Macro", color: "#5eead4", x: w - 134 },
      { label: "Tail-7", color: "#f6c177", x: w - 72 },
    ];
    legendItems.forEach((item) => {
      svg.appendChild(svgEl("rect", { x: item.x, y: 7, width: 8, height: 2.5, fill: item.color }));
      svg.appendChild(svgEl("text", {
        x: item.x + 12, y: 11.5,
        fill: "#b6cbe0", "font-family": "JetBrains Mono, monospace", "font-size": 9,
      }, item.label));
    });
  }

  function selectStage(idx, animateDraw = false) {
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
      deltaEl.style.color = st.deltaNeutral ? "#7b96b4" : "#5eead4";
    }
    renderAblationChart(idx, animateDraw);
  }

  stageBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => selectStage(idx, false));
  });
  selectStage(activeStage, false);

  if (svg && "IntersectionObserver" in window && !reducedMotion) {
    const chartObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !chartDrawnOnce) {
            chartDrawnOnce = true;
            renderAblationChart(activeStage, true);
            chartObs.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );
    chartObs.observe(svg);
  }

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
        if (visible && !reducedMotion) {
          card.classList.remove("is-filtering-in");
          void card.offsetWidth;
          card.classList.add("is-filtering-in");
        }
      });
    });
  });

  /* 7. 3D Scroll Reveals & Count-Up KPIs */
  function animateCounter(el) {
    const rawTarget = parseFloat(el.getAttribute("data-count") || "0");
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const prefix = el.getAttribute("data-prefix") || "";
    const suffix = el.getAttribute("data-suffix") || "";
    const finalText = el.textContent;
    if (reducedMotion || Number.isNaN(rawTarget)) return;

    const duration = 900;
    const start = performance.now();
    const useComma = rawTarget >= 1000 && decimals === 0;

    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = rawTarget * eased;
      const body = useComma ? Math.round(val).toLocaleString("en-US") : val.toFixed(decimals);
      el.textContent = `${prefix}${body}${suffix}`;
      if (t < 1) window.requestAnimationFrame(tick);
      else el.textContent = finalText;
    }
    window.requestAnimationFrame(tick);
  }

  const reveals = document.querySelectorAll(".reveal");
  let revealObserver = null;

  function revealElement(el) {
    if (!el.classList.contains("is-in")) {
      el.classList.add("is-in");
    }
    el.querySelectorAll("[data-count]").forEach((counter) => {
      if (!counter.dataset.counted) {
        counter.dataset.counted = "1";
        animateCounter(counter);
      }
    });
    if (revealObserver) {
      revealObserver.unobserve(el);
    }
  }

  if ("IntersectionObserver" in window && !reducedMotion) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealElement(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  } else {
    reveals.forEach((el) => revealElement(el));
  }

  /* 8. Nav scrollspy & scroll progress */
  const navLinks = Array.from(document.querySelectorAll(".site-nav .nav-item[href^='#']"));
  const sections = navLinks.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);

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

  const rootStyle = document.documentElement.style;
  const heroEl = document.getElementById("hero");
  const taglineEl = document.getElementById("taglineReveal");
  const taglineWords = [];
  if (taglineEl) {
    const raw = (taglineEl.getAttribute("data-tagline") || taglineEl.textContent || "").trim();
    taglineEl.textContent = "";
    raw.split(/\s+/).forEach((word) => {
      const span = document.createElement("span");
      span.className = "tagline-word";
      span.textContent = word;
      if (reducedMotion) span.classList.add("is-lit");
      taglineEl.appendChild(span);
      taglineEl.appendChild(document.createTextNode(" "));
      taglineWords.push(span);
    });
  }
  let scrollRaf = 0;
  let lastScrollY = window.scrollY;
  let scrollVelocity = 0;

  function updateScroll() {
    scrollRaf = 0;
    const doc = document.documentElement;
    const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 1);
    const ratio = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
    rootStyle.setProperty("--scroll-progress", ratio.toFixed(4));
    scrollVelocity = Math.max(-18, Math.min(18, (window.scrollY - lastScrollY) * 0.15));
    lastScrollY = window.scrollY;

    if (!reducedMotion && heroEl && window.scrollY < heroEl.offsetHeight + 240) {
      rootStyle.setProperty("--hero-parallax", `${(window.scrollY * 0.15).toFixed(1)}px`);
    }

    if (reveals.length) {
      const revealCutoff = ratio >= 0.98 ? window.innerHeight + 80 : window.innerHeight - 24;
      reveals.forEach((el) => {
        if (!el.classList.contains("is-in") && el.getBoundingClientRect().top <= revealCutoff) {
          revealElement(el);
        }
      });
    }

    if (taglineEl && taglineWords.length && !reducedMotion) {
      const rect = taglineEl.getBoundingClientRect();
      const startY = window.innerHeight * 0.88;
      const endY = window.innerHeight * 0.28;
      const progress = Math.min(Math.max((startY - rect.top) / Math.max(startY - endY, 1), 0), 1);
      const litCount = Math.round(progress * taglineWords.length);
      taglineWords.forEach((w, i) => w.classList.toggle("is-lit", i < litCount));
    }
  }
  window.addEventListener("scroll", () => {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();

  /* 9. Live WebGL 3D Ocean Surface + Shimmering Horizon Shader (with 2D fallback) */
  const oceanCanvas = document.getElementById("oceanWebgl");
  let camMouse = { x: 0, y: 0, tx: 0, ty: 0 };

  if (canHover && heroEl) {
    heroEl.addEventListener("pointermove", (e) => {
      const rect = heroEl.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      camMouse.tx = nx;
      camMouse.ty = ny;
      heroEl.style.setProperty("--px", nx.toFixed(3));
      heroEl.style.setProperty("--py", ny.toFixed(3));
    }, { passive: true });
    heroEl.addEventListener("pointerleave", () => {
      camMouse.tx = 0;
      camMouse.ty = 0;
      heroEl.style.setProperty("--px", "0");
      heroEl.style.setProperty("--py", "0");
    });
  }

  if (oceanCanvas && heroEl && !reducedMotion) {
    const gl = oceanCanvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" })
      || oceanCanvas.getContext("experimental-webgl", { alpha: true });

    let heroInView = true;
    let oceanRaf = 0;

    if (gl) {
      const vsrc = `
        attribute vec2 a_pos;
        varying vec2 v_uv;
        void main() {
          v_uv = a_pos * 0.5 + 0.5;
          gl_Position = vec4(a_pos, 0.0, 1.0);
        }
      `;
      const fsrc = `
        precision highp float;
        varying vec2 v_uv;
        uniform vec2 u_res;
        uniform float u_time;
        uniform vec2 u_mouse;

        float hash(vec2 p) {
          p = fract(p * vec2(123.34, 456.21));
          p += dot(p, p + 45.32);
          return fract(p.x * p.y);
        }

        float noise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash(i);
          float b = hash(i + vec2(1.0, 0.0));
          float c = hash(i + vec2(0.0, 1.0));
          float d = hash(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        float seaHeight(vec2 p, float t) {
          float h = 0.0;
          float amp = 0.55;
          mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
          for (int i = 0; i < 4; i++) {
            vec2 q = p + vec2(t * 0.42, -t * 0.28);
            float n = noise(q * 1.15);
            h += abs(sin(p.x * 0.85 + p.y * 0.45 + n * 2.4 + t)) * amp;
            p = rot * p * 1.85;
            amp *= 0.46;
          }
          return h;
        }

        vec3 seaNormal(vec2 p, float t, float eps) {
          float h = seaHeight(p, t);
          float hx = seaHeight(p + vec2(eps, 0.0), t);
          float hz = seaHeight(p + vec2(0.0, eps), t);
          return normalize(vec3(h - hx, eps * 2.4, h - hz));
        }

        void main() {
          vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / min(u_res.x, u_res.y);
          vec3 ro = vec3(u_mouse.x * 1.8, 2.35 + u_mouse.y * 0.45, u_time * 0.7);
          vec3 rd = normalize(vec3(uv.x + u_mouse.x * 0.14, uv.y - 0.16 - u_mouse.y * 0.08, 1.35));

          vec3 sunDir = normalize(vec3(0.42 - u_mouse.x * 0.15, 0.16, 1.0));
          vec3 col = vec3(0.0);
          float alpha = 0.0;

          if (rd.y < -0.004) {
            float t = (-0.8 - ro.y) / rd.y;
            if (t > 0.0 && t < 160.0) {
              vec3 hit = ro + rd * t;
              float eps = max(0.04, t * 0.006);
              vec3 n = seaNormal(hit.xz * 0.48, u_time * 0.85, eps);
              n = mix(vec3(0.0, 1.0, 0.0), n, exp(-t * 0.018));

              float fresnel = pow(clamp(1.0 - dot(-rd, n), 0.0, 1.0), 4.2);
              vec3 refl = reflect(rd, n);
              float sunSpec = pow(max(dot(refl, sunDir), 0.0), 96.0);
              float sunGlow = pow(max(dot(refl, sunDir), 0.0), 10.0);

              vec3 deepWater = vec3(0.015, 0.06, 0.14);
              vec3 skyReflect = mix(vec3(0.05, 0.22, 0.42), vec3(0.22, 0.74, 0.97), clamp(refl.y * 2.2, 0.0, 1.0));
              vec3 biolum = vec3(0.18, 0.78, 0.72) * smoothstep(0.5, 1.25, seaHeight(hit.xz * 0.48, u_time * 0.85)) * exp(-t * 0.055) * 0.28;

              col = mix(deepWater, skyReflect, fresnel * 0.85) + biolum;
              col += vec3(0.96, 0.76, 0.47) * sunGlow * 0.38;
              col += vec3(1.0, 0.92, 0.78) * sunSpec * 1.4;

              float distFade = exp(-t * 0.014);
              col = mix(vec3(0.12, 0.34, 0.56), col, distFade);
              alpha = clamp(0.45 + sunGlow * 0.35 + fresnel * 0.35, 0.0, 0.95) * smoothstep(0.0, 0.24, -rd.y);
            }
          } else {
            float hGlow = exp(-max(rd.y, 0.0) * 9.0);
            float sunHalo = pow(max(dot(rd, sunDir), 0.0), 12.0);
            col = vec3(0.22, 0.62, 0.88) * hGlow * 0.35 + vec3(0.96, 0.76, 0.47) * sunHalo * 0.45;
            alpha = hGlow * 0.4;
          }

          gl_FragColor = vec4(col, alpha);
        }
      `;

      function compile(type, src) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vsrc));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fsrc));
      gl.linkProgram(prog);
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(prog, "u_res");
      const uTime = gl.getUniformLocation(prog, "u_time");
      const uMouse = gl.getUniformLocation(prog, "u_mouse");

      function resizeGL() {
        const rect = heroEl.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        oceanCanvas.width = Math.max(Math.round(rect.width * dpr), 1);
        oceanCanvas.height = Math.max(Math.round(rect.height * dpr), 1);
        gl.viewport(0, 0, oceanCanvas.width, oceanCanvas.height);
      }

      function tickGL(ts) {
        if (!heroInView) {
          oceanRaf = 0;
          return;
        }
        camMouse.x += (camMouse.tx - camMouse.x) * 0.06;
        camMouse.y += (camMouse.ty - camMouse.y) * 0.06;
        gl.uniform2f(uRes, oceanCanvas.width, oceanCanvas.height);
        gl.uniform1f(uTime, ts * 0.001);
        gl.uniform2f(uMouse, camMouse.x, camMouse.y);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        oceanRaf = window.requestAnimationFrame(tickGL);
      }

      window.addEventListener("resize", resizeGL, { passive: true });
      resizeGL();

      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          heroInView = entries[0].isIntersecting;
          if (heroInView && !oceanRaf) oceanRaf = window.requestAnimationFrame(tickGL);
        }, { threshold: 0.02 }).observe(heroEl);
      } else {
        oceanRaf = window.requestAnimationFrame(tickGL);
      }
    } else {
      // Graceful 2D Perspective Wave Ribbon fallback when WebGL is disabled
      const ctx2d = oceanCanvas.getContext("2d");
      if (ctx2d) {
        function drawFallbackWaves(ts) {
          if (!heroInView) {
            oceanRaf = 0;
            return;
          }
          const rect = heroEl.getBoundingClientRect();
          oceanCanvas.width = Math.max(Math.round(rect.width), 1);
          oceanCanvas.height = Math.max(Math.round(rect.height), 1);
          const w = oceanCanvas.width;
          const h = oceanCanvas.height;
          const t = ts * 0.0014;
          ctx2d.clearRect(0, 0, w, h);
          for (let row = 0; row < 10; row++) {
            const frac = row / 9;
            const yBase = h * (0.48 + frac * frac * 0.46);
            ctx2d.beginPath();
            ctx2d.strokeStyle = row % 3 === 0 ? `rgba(94, 234, 212, ${(0.12 + frac * 0.24).toFixed(2)})` : `rgba(56, 189, 248, ${(0.08 + frac * 0.18).toFixed(2)})`;
            ctx2d.lineWidth = 1 + frac * 1.2;
            for (let x = 0; x <= w; x += 24) {
              const y = yBase + Math.sin(x * (0.006 - frac * 0.002) + t + row * 0.9) * (6 + frac * 14);
              if (x === 0) ctx2d.moveTo(x, y);
              else ctx2d.lineTo(x, y);
            }
            ctx2d.stroke();
          }
          oceanRaf = window.requestAnimationFrame(drawFallbackWaves);
        }
        oceanRaf = window.requestAnimationFrame(drawFallbackWaves);
      }
    }
  }

  /* 10. Global 3D Depth Sky-to-Sea Particle Field (#skyParticles) */
  const particleCanvas = document.getElementById("skyParticles");
  if (particleCanvas && !reducedMotion) {
    const pctx = particleCanvas.getContext("2d");
    if (pctx) {
      let pw = 0;
      let ph = 0;
      let pdpr = 1;
      const count = window.innerWidth < 760 ? 34 : 68;
      const stars = Array.from({ length: count }, (_, i) => ({
        x: (Math.random() - 0.5) * 1600,
        y: (Math.random() - 0.5) * 1100,
        z: 180 + Math.random() * 820,
        vy: -0.18 - Math.random() * 0.22,
        hue: i % 6 === 0 ? "246, 193, 119" : i % 2 === 0 ? "94, 234, 212" : "186, 230, 253",
        baseSize: 1.1 + Math.random() * 1.8,
      }));

      function resizeParticles() {
        pdpr = Math.min(window.devicePixelRatio || 1, 2);
        pw = Math.max(window.innerWidth, 1);
        ph = Math.max(window.innerHeight, 1);
        particleCanvas.width = Math.round(pw * pdpr);
        particleCanvas.height = Math.round(ph * pdpr);
        pctx.setTransform(pdpr, 0, 0, pdpr, 0, 0);
      }

      function renderParticles(ts) {
        pctx.clearRect(0, 0, pw, ph);
        scrollVelocity *= 0.92;
        const fov = 420;
        const t = ts * 0.001;

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          s.y += s.vy - scrollVelocity * (420 / s.z) * 0.35;
          s.z -= 0.45;
          if (s.z < 90) s.z = 1000;
          if (s.y < -620) s.y = 620;
          if (s.y > 620) s.y = -620;

          const scale = fov / s.z;
          const sx = pw * 0.5 + (s.x - camMouse.x * 160) * scale;
          const sy = ph * 0.5 + (s.y - camMouse.y * 110) * scale;
          if (sx < -20 || sx > pw + 20 || sy < -20 || sy > ph + 20) continue;

          const r = Math.min(3.8, s.baseSize * scale);
          const alpha = Math.min(0.85, scale * 0.45 * (0.65 + 0.35 * Math.sin(t * 1.4 + i)));
          pctx.fillStyle = `rgba(${s.hue}, ${alpha.toFixed(3)})`;
          pctx.beginPath();
          pctx.arc(sx, sy, r, 0, Math.PI * 2);
          pctx.fill();
        }

        window.requestAnimationFrame(renderParticles);
      }

      window.addEventListener("resize", resizeParticles, { passive: true });
      resizeParticles();
      window.requestAnimationFrame(renderParticles);
    }
  }

  /* 11. Spotlight Sea-Glass Sheen, 3D Pop-Out Tilt & Magnetic CTAs */
  if (canHover && !reducedMotion) {
    document.querySelectorAll(".spotlight").forEach((el) => {
      const tilt3d = el.hasAttribute("data-tilt-3d");
      const maxDeg = el.classList.contains("prism-card") ? 6.5 : 3.2;
      el.addEventListener("pointermove", (e) => {
        const rect = el.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        el.style.setProperty("--mx", `${x}px`);
        el.style.setProperty("--my", `${y}px`);
        if (tilt3d) {
          const rx = ((0.5 - y / rect.height) * maxDeg * 2).toFixed(2);
          const ry = ((x / rect.width - 0.5) * maxDeg * 2).toFixed(2);
          el.style.setProperty("--rx", `${rx}deg`);
          el.style.setProperty("--ry", `${ry}deg`);
          el.classList.add("is-tilted");
        }
      }, { passive: true });
      if (tilt3d) {
        el.addEventListener("pointerleave", () => {
          el.classList.remove("is-tilted");
          el.style.setProperty("--rx", "0deg");
          el.style.setProperty("--ry", "0deg");
        });
      }
    });

    document.querySelectorAll("[data-magnetic]").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = Math.max(-7, Math.min(7, (e.clientX - (rect.left + rect.width / 2)) * 0.24));
        const dy = Math.max(-5, Math.min(5, (e.clientY - (rect.top + rect.height / 2)) * 0.24));
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }, { passive: true });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }
})();
