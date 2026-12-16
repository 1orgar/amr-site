/* ==========================================================================
   AMR v3.1.0 64-Bit DSP Animated Vector Schematics
   01. Dynamic 7EC Sigma-Delta (OBG 1.14-1.68, Adaptive Radix-4 Trails, DSD512)
   02. HQ NOS PCM Ultra (UPOLS 262k, ZOH sinc^-1, LNS15 / NS9, 20-Bit R2R)
   Auto-pauses off-screen via IntersectionObserver; respects reduced-motion.
   ========================================================================== */

(function () {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const reducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        node.setAttribute(k, String(v));
      }
    }
    return node;
  }

  function pointAlongPolyline(pts, frac) {
    let total = 0;
    const segs = [];
    for (let i = 1; i < pts.length; i++) {
      const dx = pts[i][0] - pts[i - 1][0];
      const dy = pts[i][1] - pts[i - 1][1];
      const len = Math.hypot(dx, dy);
      segs.push({ x0: pts[i - 1][0], y0: pts[i - 1][1], dx, dy, len });
      total += len;
    }
    let dist = (((frac % 1) + 1) % 1) * total;
    for (const s of segs) {
      if (dist <= s.len || s === segs[segs.length - 1]) {
        const u = s.len > 0 ? dist / s.len : 0;
        return [s.x0 + s.dx * u, s.y0 + s.dy * u];
      }
      dist -= s.len;
    }
    return pts[0];
  }

  /* ========================================================================
     1. Dynamic 7EC SDM Schematic Animator (#svg-sdm-live)
     ======================================================================== */
  function createSdmAnimator() {
    const svg = document.getElementById("svg-sdm-live");
    if (!svg) return null;

    const intBars = Array.from(svg.querySelectorAll("#sdm-int-bars rect"));
    const wireLayer = svg.querySelector("#sdm-wire-pulses");
    const pcmWave = svg.querySelector("#sdm-pcm-wave");
    const pcmDots = svg.querySelector("#sdm-pcm-dots");
    const miniPcm = svg.querySelector("#sdm-mini-pcm");
    const miniSinc = svg.querySelector("#sdm-mini-sinc");
    const trailsLayer = svg.querySelector("#sdm-trails-layer");
    const pdmLayer = svg.querySelector("#sdm-pdm-pulses");
    const analogWave = svg.querySelector("#sdm-analog-wave");
    const lockLed = svg.querySelector("#sdm-lock-led");
    const sigmaRing = svg.querySelector("#sdm-sigma-ring");
    const obgLive = svg.querySelector("#sdm-obg-live");
    const trailsTitle = svg.querySelector("#sdm-trails-title");
    const trailsFoot = svg.querySelector("#sdm-trails-foot");
    const pdmFoot = svg.querySelector("#sdm-pdm-foot");
    const trellisBox = svg.querySelector("#sdm-trellis-box");
    const trellisBoxSub = svg.querySelector("#sdm-trellis-box-sub");

    const wires = [
      { pts: [[138, 63], [166, 63]], color: "#d0d0da", speed: 0.95, phase: 0.0 },
      { pts: [[320, 63], [350, 63]], color: "#70d7ff", speed: 1.05, phase: 0.2 },
      { pts: [[402, 63], [430, 63]], color: "#70d7ff", speed: 1.15, phase: 0.4 },
      { pts: [[604, 63], [632, 63]], color: "#70d7ff", speed: 1.2, phase: 0.6 },
      { pts: [[806, 63], [834, 63]], color: "#30d158", speed: 1.3, phase: 0.8 },
      { pts: [[822, 63], [822, 152], [380, 152], [380, 92]], color: "#ff9f0a", speed: 0.42, phase: 0.1 },
      { pts: [[822, 63], [822, 152], [380, 152], [380, 92]], color: "#ff9f0a", speed: 0.42, phase: 0.6 }
    ];
    const wireDots = wires.map((w) => {
      const c = el("circle", { r: "2.8", fill: w.color, opacity: "0.95" });
      wireLayer.appendChild(c);
      return c;
    });

    const pcmDotEls = [];
    for (let i = 0; i < 9; i++) {
      const c = el("circle", { r: "2.2", fill: "#d0d0da" });
      pcmDots.appendChild(c);
      pcmDotEls.push(c);
    }

    const pdmCount = 92;
    const pdmLines = [];
    for (let i = 0; i < pdmCount; i++) {
      const ln = el("line", { y1: "238", y2: "310", "stroke-width": "1.8" });
      pdmLayer.appendChild(ln);
      pdmLines.push(ln);
    }

    // 16 adaptive survivor trails (ordered outward from center so dynamic tier expands cleanly)
    const numPaths = 16;
    const trailPaths = [];
    for (let p = 0; p < numPaths; p++) {
      const isPruned = p % 4 === 3;
      const path = el("path", {
        fill: "none",
        stroke: isPruned ? "rgba(255,159,10,0.44)" : "rgba(112,215,255,0.28)",
        "stroke-width": isPruned ? "1.1" : "1.15",
        "stroke-dasharray": isPruned ? "3 3" : "none"
      });
      trailsLayer.appendChild(path);
      trailPaths.push(path);
    }
    const optPath = el("path", {
      fill: "none",
      stroke: "#30d158",
      "stroke-width": "2.4",
      "stroke-linecap": "round"
    });
    trailsLayer.appendChild(optPath);

    const optNodes = [];
    for (let c = 0; c < 6; c++) {
      const node = el("circle", {
        r: c === 5 ? "3.8" : "2.6",
        fill: c === 5 ? "#30d158" : "#030304",
        stroke: "#30d158",
        "stroke-width": "1.6"
      });
      trailsLayer.appendChild(node);
      optNodes.push(node);
    }
    const commitRing = el("circle", {
      fill: "none",
      stroke: "#30d158",
      "stroke-width": "1.3"
    });
    trailsLayer.appendChild(commitRing);

    const greedyPath = el("path", {
      fill: "none",
      stroke: "#ff9f0a",
      "stroke-width": "2.1",
      "stroke-linejoin": "round",
      visibility: "hidden"
    });
    trailsLayer.appendChild(greedyPath);

    const colXs = [286, 336, 386, 436, 486, 536];
    let lastMode = null;
    let lastTelemetryTick = -1;

    function updateStaticModeLabels(mode) {
      if (mode === lastMode) return;
      lastMode = mode;
      const isDynamic = mode !== "m1";
      if (trailsTitle) {
        trailsTitle.textContent = isDynamic
          ? "ADAPTIVE VITERBI TRAILS (4–32 br • L=20)"
          : "GREEDY 1-STEP QUANTIZER (M=1)";
        trailsTitle.setAttribute("fill", isDynamic ? "#70d7ff" : "#ff9f0a");
      }
      if (pdmFoot) {
        pdmFoot.textContent = isDynamic
          ? "Shannon Entropy + ISI Guard ON • Pure Analog Wave (>155 dB SNR)"
          : "ISI Guard: OFF (amber 010/101 switching chatter)";
        pdmFoot.setAttribute("fill", isDynamic ? "#30d158" : "#ff9f0a");
      }
      if (trellisBox) {
        trellisBox.setAttribute("stroke", isDynamic ? "#2d6a42" : "rgba(255,159,10,0.5)");
      }
      if (!isDynamic) {
        if (trellisBoxSub) {
          trellisBoxSub.textContent = "M=1 Greedy • No ISI Guard";
          trellisBoxSub.setAttribute("fill", "#ff9f0a");
        }
        if (trailsFoot) {
          trailsFoot.textContent = "No look-ahead • unstable limit-cycle idle tones →";
          trailsFoot.setAttribute("fill", "#ff9f0a");
        }
        if (obgLive) {
          obgLive.textContent = "Fixed OBG 1.50 • No Governor";
          obgLive.setAttribute("fill", "#ff9f0a");
        }
      }
    }

    return function render(t, mode) {
      const isDynamic = mode !== "m1";
      updateStaticModeLabels(mode);

      // Dynamic Symplectic Pole-Trajectory envelope (Lee-OBG 1.14 .. 1.58) & Adaptive Trellis tier
      const activity = 0.5 + 0.5 * Math.sin(t * 0.72);
      const obgVal = 1.14 + activity * 0.44;
      let activeTierM = 16;
      let activeBranches = 32;
      let visibleTrails = 16;
      if (activity < 0.34) {
        activeTierM = 4;
        activeBranches = 8;
        visibleTrails = 6;
      } else if (activity < 0.68) {
        activeTierM = 8;
        activeBranches = 16;
        visibleTrails = 11;
      }

      const teleTick = Math.floor(t * 5);
      if (isDynamic && teleTick !== lastTelemetryTick) {
        lastTelemetryTick = teleTick;
        if (obgLive) {
          obgLive.textContent = `OBG ${obgVal.toFixed(2)} • ∫₁…∫₇ • Entropy`;
          obgLive.setAttribute("fill", "#70d7ff");
        }
        if (trellisBoxSub) {
          trellisBoxSub.textContent = `M=${activeTierM} (${activeBranches} br) • L=20 • ISI`;
          trellisBoxSub.setAttribute("fill", "#30d158");
        }
        if (trailsFoot) {
          trailsFoot.textContent = `LIVE: M=${activeTierM} (${activeBranches} br) • OBG ${obgVal.toFixed(2)} • L=20 →`;
          trailsFoot.setAttribute("fill", "#30d158");
        }
      }

      // 1. Wire signal pulses
      wires.forEach((w, idx) => {
        const [x, y] = pointAlongPolyline(w.pts, t * w.speed + w.phase);
        wireDots[idx].setAttribute("cx", x.toFixed(1));
        wireDots[idx].setAttribute("cy", y.toFixed(1));
      });

      // 2. Dynamic 7EC live integrator bars (amplitude tracks dynamic OBG cleanly)
      const baseBot = 94;
      const gainScale = isDynamic ? 0.65 + activity * 0.35 : 0.95;
      intBars.forEach((bar, i) => {
        const orderScale = 0.45 + (i / 6) * 0.45;
        const osc =
          0.46 +
          0.32 * Math.sin(t * (2.6 + i * 0.45) + i * 1.1) +
          0.16 * Math.cos(t * 4.1 - i * 0.7);
        const h = Math.max(4, Math.min(22, Math.round(osc * orderScale * gainScale * 24)));
        bar.setAttribute("y", String(baseBot - h));
        bar.setAttribute("height", String(h));
        bar.setAttribute("fill", !isDynamic && h > 16 ? "#ff9f0a" : i % 3 === 0 ? "#30d158" : "#70d7ff");
      });

      // 3. Mini sinc wave & lock LED & sigma ring
      if (miniSinc) {
        let d = "";
        for (let i = 0; i <= 26; i++) {
          const u = i / 26;
          const x = 190 + u * 114;
          const rel = (u - 0.5) * 9.5;
          const sinc = Math.abs(rel) < 0.001 ? 1 : Math.sin(rel) / rel;
          const env = Math.cos((u - 0.5) * Math.PI);
          const y = 89 - sinc * env * (14 + 3 * Math.sin(t * 2.5));
          d += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
        }
        miniSinc.setAttribute("d", d);
      }
      if (lockLed) {
        lockLed.setAttribute("opacity", (0.65 + 0.35 * Math.sin(t * 3.4)).toFixed(2));
      }
      if (sigmaRing) {
        sigmaRing.setAttribute("stroke-width", (1.6 + 0.4 * Math.sin(t * 3.8)).toFixed(2));
      }

      // 4. Left bottom: Live PCM amplitude steps (modulated by dynamic activity envelope)
      const steps = 9;
      const xStart = 18;
      const stepW = 228 / steps;
      const midY = 274;
      const dynAmp = 0.58 + activity * 0.42;
      let pcmD = "";
      let miniD = "";
      for (let i = 0; i < steps; i++) {
        const u = (i + 0.5) / steps;
        const v =
          (Math.sin(u * Math.PI * 2.2 - t * 1.4) * 0.78 +
            Math.sin(u * Math.PI * 4.4 - t * 1.4 + 0.6) * 0.2) *
          dynAmp;
        const y = midY - v * 32;
        const x0 = xStart + i * stepW;
        const x1 = x0 + stepW;
        pcmD += (i === 0 ? `M ${x0.toFixed(1)} ${y.toFixed(1)}` : ` L ${x0.toFixed(1)} ${y.toFixed(1)}`) + ` L ${x1.toFixed(1)} ${y.toFixed(1)}`;
        pcmDotEls[i].setAttribute("cx", ((x0 + x1) * 0.5).toFixed(1));
        pcmDotEls[i].setAttribute("cy", y.toFixed(1));

        const mx0 = 30 + (i / steps) * 92;
        const mx1 = 30 + ((i + 1) / steps) * 92;
        const my = 84 - v * 9;
        miniD += (i === 0 ? `M ${mx0.toFixed(1)} ${my.toFixed(1)}` : ` L ${mx0.toFixed(1)} ${my.toFixed(1)}`) + ` L ${mx1.toFixed(1)} ${my.toFixed(1)}`;
      }
      pcmWave.setAttribute("d", pcmD);
      if (miniPcm) miniPcm.setAttribute("d", miniD);

      // 5. Center bottom: Dynamic Adaptive Radix-4 Viterbi Trails (4-32 br, L=20)
      const tTop = 232;
      const tBot = 314;
      const tMid = (tTop + tBot) / 2;
      const tSpan = (tBot - tTop) * 0.44;
      const stepTick = Math.floor(t * 2.4);
      const frac = (t * 2.4) % 1;

      if (isDynamic) {
        greedyPath.setAttribute("visibility", "hidden");
        optPath.setAttribute("visibility", "visible");
        commitRing.setAttribute("visibility", "visible");
        optNodes.forEach((n) => n.setAttribute("visibility", "visible"));

        const optY = (c) => tMid - Math.sin((c + stepTick * 0.55) * 0.92) * 0.52 * tSpan;

        for (let p = 0; p < numPaths; p++) {
          // Center paths stay active in M=4, outer paths expand smoothly in M=8 / M=16
          const distFromCenter = Math.abs(p - (numPaths - 1) / 2);
          const rank = Math.round(distFromCenter * 2);
          const isActive = rank < visibleTrails;
          trailPaths[p].setAttribute("visibility", isActive ? "visible" : "hidden");
          if (!isActive) continue;

          const spread = (p / (numPaths - 1) - 0.5) * 2 * (0.55 + activity * 0.48);
          let d = "";
          for (let c = 0; c < 6; c++) {
            const cx = colXs[c];
            const env = Math.min(1, c / 2.1);
            const wobble = Math.sin(c * 1.35 + p * 0.88 + t * 1.5) * 0.22;
            const cy = Math.max(tTop + 3, Math.min(tBot - 3, optY(c) + (spread * 0.86 + wobble) * tSpan * env));
            if (c === 0) d = `M ${cx} ${cy.toFixed(1)}`;
            else {
              const mx = (colXs[c - 1] + cx) * 0.5;
              d += ` Q ${mx.toFixed(1)} ${cy.toFixed(1)}, ${cx} ${cy.toFixed(1)}`;
            }
          }
          trailPaths[p].setAttribute("d", d);
        }

        let od = "";
        for (let c = 0; c < 6; c++) {
          const cx = colXs[c];
          const cy = optY(c);
          if (c === 0) od = `M ${cx} ${cy.toFixed(1)}`;
          else {
            const px = colXs[c - 1];
            const py = optY(c - 1);
            const mx = (px + cx) * 0.5;
            od += ` C ${mx.toFixed(1)} ${py.toFixed(1)}, ${mx.toFixed(1)} ${cy.toFixed(1)}, ${cx} ${cy.toFixed(1)}`;
          }
          optNodes[c].setAttribute("cx", String(cx));
          optNodes[c].setAttribute("cy", cy.toFixed(1));
        }
        optPath.setAttribute("d", od);

        const lastY = optY(5);
        commitRing.setAttribute("cx", "536");
        commitRing.setAttribute("cy", lastY.toFixed(1));
        commitRing.setAttribute("r", (4 + frac * 7).toFixed(1));
        commitRing.setAttribute("opacity", ((1 - frac) * 0.65).toFixed(2));
      } else {
        trailPaths.forEach((p) => p.setAttribute("visibility", "hidden"));
        optPath.setAttribute("visibility", "hidden");
        commitRing.setAttribute("visibility", "hidden");
        optNodes.forEach((n) => n.setAttribute("visibility", "hidden"));
        greedyPath.setAttribute("visibility", "visible");

        let gd = "";
        const segs = 26;
        for (let i = 0; i <= segs; i++) {
          const u = i / segs;
          const x = 286 + u * 250;
          const saw = ((i + stepTick) % 2 === 0 ? 1 : -1) * 0.62;
          const drift = Math.sin(u * Math.PI * 2 - t * 1.4) * 0.34;
          const y = tMid - (saw + drift) * tSpan * 0.85;
          gd += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
        }
        greedyPath.setAttribute("d", gd);
      }

      // 6. Right bottom: Authentic live 1-bit PDM pulses + reconstructed analog wave
      let accum = 0;
      const bits = [];
      for (let i = 0; i < pdmCount; i++) {
        const u = i / pdmCount;
        const duty = 0.5 + Math.sin(u * Math.PI * 4 - t * 1.55) * 0.43;
        accum += duty;
        if (accum >= 1) {
          bits.push(1);
          accum -= 1;
        } else {
          bits.push(0);
        }
      }

      const pdmX0 = 574;
      const pdmW = 384;
      const slotW = pdmW / pdmCount;
      for (let i = 0; i < pdmCount; i++) {
        const ln = pdmLines[i];
        if (bits[i] === 1) {
          const x = (pdmX0 + (i + 0.5) * slotW).toFixed(1);
          const prev = i > 0 ? bits[i - 1] : 1;
          const next = i < pdmCount - 1 ? bits[i + 1] : 1;
          const isIsolated = prev === 0 && next === 0;
          ln.setAttribute("visibility", "visible");
          ln.setAttribute("x1", x);
          ln.setAttribute("x2", x);
          ln.setAttribute(
            "stroke",
            !isDynamic && isIsolated ? "rgba(255,159,10,0.85)" : "rgba(112,215,255,0.46)"
          );
        } else {
          ln.setAttribute("visibility", "hidden");
        }
      }

      let aD = "";
      for (let i = 0; i <= 72; i++) {
        const u = i / 72;
        const x = pdmX0 + u * pdmW;
        const y = 274 - Math.sin(u * Math.PI * 4 - t * 1.55) * 32;
        aD += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
      }
      analogWave.setAttribute("d", aD);
      analogWave.setAttribute("stroke", isDynamic ? "#30d158" : "rgba(48,209,88,0.72)");
    };
  }

  /* ========================================================================
     2. HQ NOS PCM Ultra Schematic Animator (#svg-nos-live)
     Pipeline: PCM (0 dB FP64) -> UPOLS 262k Sinc -> ZOH sinc^-1
               -> Post-Sinc 16x-64x C1 Bartlett True-Peak ISP (-0.01 dBFS)
               -> Gerzon-Craven LNS15 / NS9 (20/24-Bit R2R) -> USB / UPnP NOS
     ======================================================================== */
  function createNosAnimator() {
    const svg = document.getElementById("svg-nos-live");
    if (!svg) return null;

    const wireLayer = svg.querySelector("#nos-wire-pulses");
    const miniSinc = svg.querySelector("#nos-mini-sinc");
    const miniIsp = svg.querySelector("#nos-mini-isp");
    const miniNtf = svg.querySelector("#nos-mini-ntf");
    const pcmWave = svg.querySelector("#nos-pcm-wave");
    const interpLayer = svg.querySelector("#nos-interp-layer");
    const specCurve = svg.querySelector("#nos-spec-curve");
    const lockLed = svg.querySelector("#nos-lock-led");
    const zohBox = svg.querySelector("#nos-zoh-box");
    const sincBox = svg.querySelector("#nos-sinc-box");
    const ispBox = svg.querySelector("#nos-isp-box");
    const ispSub = svg.querySelector("#nos-isp-sub");
    const ispLoop = svg.querySelector("#nos-isp-loop");
    const ispLoopLbl = svg.querySelector("#nos-isp-loop-lbl");
    const lnsBox = svg.querySelector("#nos-lns-box");
    const shaperTitle = svg.querySelector("#nos-shaper-title");
    const shaperSub = svg.querySelector("#nos-shaper-sub");
    const fbLine = svg.querySelector("#nos-fb-line");
    const fbLabel = svg.querySelector("#nos-fb-label");
    const dacRateLbl = svg.querySelector("#nos-dac-rate-lbl");
    const interpTitle = svg.querySelector("#nos-interp-title");
    const interpFoot = svg.querySelector("#nos-interp-foot");
    const specTitle = svg.querySelector("#nos-spec-title");
    const specFoot = svg.querySelector("#nos-spec-foot");

    const wires = [
      { pts: [[136, 63], [159, 63]], color: "#d0d0da", speed: 0.95, phase: 0.0 },
      { pts: [[310, 63], [331, 63]], color: "#70d7ff", speed: 1.05, phase: 0.18 },
      { pts: [[452, 63], [473, 63]], color: "#70d7ff", speed: 1.12, phase: 0.36 },
      { pts: [[630, 63], [651, 63]], color: "#30d158", speed: 1.18, phase: 0.54 },
      { pts: [[812, 63], [835, 63]], color: "#30d158", speed: 1.24, phase: 0.72 },
      { pts: [[606, 102], [606, 152], [504, 152], [504, 109]], color: "#30d158", speed: 0.58, phase: 0.15 },
      { pts: [[796, 102], [796, 152], [674, 152], [674, 109]], color: "#70d7ff", speed: 0.52, phase: 0.45 }
    ];
    const wireDots = wires.map((w) => {
      const c = el("circle", { r: "2.7", fill: w.color, opacity: "0.95" });
      wireLayer.appendChild(c);
      return c;
    });

    const zohErrorPath = el("path", { fill: "rgba(255,159,10,0.14)", stroke: "none" });
    const bgStairPath = el("path", { fill: "none", "stroke-width": "1.6" });
    const gibbsUnlimPath = el("path", {
      fill: "none",
      stroke: "#ff9f0a",
      "stroke-width": "1.7",
      "stroke-dasharray": "3 3",
      opacity: "0.78"
    });
    const smoothWavePath = el("path", { fill: "none", "stroke-width": "2.4", "stroke-linecap": "round" });
    const scanLine = el("line", {
      y1: "230",
      y2: "318",
      stroke: "rgba(112,215,255,0.28)",
      "stroke-width": "1",
      "stroke-dasharray": "3 3"
    });
    const scanDot = el("circle", {
      r: "3.8",
      fill: "#030304",
      stroke: "#70d7ff",
      "stroke-width": "1.8"
    });

    interpLayer.appendChild(zohErrorPath);
    interpLayer.appendChild(bgStairPath);
    interpLayer.appendChild(gibbsUnlimPath);
    interpLayer.appendChild(smoothWavePath);

    const fineCount = 42;
    const fineDots = [];
    for (let i = 0; i <= fineCount; i++) {
      const c = el("circle", { r: "1.55", fill: "#70d7ff" });
      interpLayer.appendChild(c);
      fineDots.push(c);
    }
    interpLayer.appendChild(scanLine);
    interpLayer.appendChild(scanDot);

    let lastMode = null;
    let lastIspTick = -1;

    function updateModeLabels(mode) {
      if (mode === lastMode) return;
      lastMode = mode;
      const isRaw = mode === "raw44";
      const isNs9 = mode === "ns9";

      if (zohBox) zohBox.setAttribute("stroke", isRaw ? "rgba(255,159,10,0.4)" : "#282832");
      if (sincBox) sincBox.setAttribute("stroke", isRaw ? "rgba(255,159,10,0.4)" : "#365c72");
      if (ispBox) ispBox.setAttribute("stroke", isRaw ? "rgba(255,159,10,0.45)" : "rgba(48,209,88,0.55)");
      if (ispSub) {
        ispSub.textContent = isRaw ? "Bypassed (Gibbs Clip!)" : "-0.01 dBFS • C¹ 0.67ms";
        ispSub.setAttribute("fill", isRaw ? "#ff9f0a" : "#30d158");
      }
      if (ispLoop) {
        ispLoop.setAttribute("stroke", isRaw ? "rgba(255,159,10,0.35)" : "#30d158");
        ispLoop.setAttribute("opacity", isRaw ? "0.35" : "1");
      }
      if (ispLoopLbl) {
        ispLoopLbl.textContent = isRaw
          ? "Post-Sinc ISP Bypassed (Unclipped)"
          : "0.67 ms C¹ Bartlett Look-Ahead (0.00% Clip)";
        ispLoopLbl.setAttribute("fill", isRaw ? "#ff9f0a" : "#30d158");
      }
      if (lnsBox) lnsBox.setAttribute("stroke", isRaw ? "rgba(255,159,10,0.4)" : "#365c72");

      if (shaperTitle) {
        shaperTitle.textContent = isNs9 ? "NS9 • 20-Bit R2R" : "LNS15 • 20/24b R2R";
      }
      if (shaperSub) {
        shaperSub.textContent = isRaw
          ? "Bypassed (1× PCM)"
          : isNs9
            ? "9-Ord • +8.3 dB Soft HF"
            : "-54.5 dB • MSB << 12";
        shaperSub.setAttribute("fill", isRaw ? "#ff9f0a" : "#70d7ff");
      }
      if (fbLine) {
        fbLine.setAttribute("stroke", isRaw ? "rgba(255,159,10,0.35)" : "#70d7ff");
        fbLine.setAttribute("opacity", isRaw ? "0.35" : "1");
      }
      if (fbLabel) {
        fbLabel.textContent = isRaw
          ? "Upscaler & Shaper Bypassed — Raw 1× 44.1 kHz"
          : isNs9
            ? "9th-Order NS9 Feedback (-43.5 dB • +8.3 dB HF)"
            : "Gerzon–Craven LNS15 Feedback (2–5 kHz → >80 kHz)";
        fbLabel.setAttribute("fill", isRaw ? "#ff9f0a" : "#70d7ff");
      }
      if (dacRateLbl) {
        dacRateLbl.textContent = isRaw ? "44.1 kHz (Raw ZOH)" : "705.6 / 768k S32_LE";
      }
      if (interpTitle) {
        interpTitle.textContent = isRaw
          ? "RAW 44.1 kHz ZERO-ORDER HOLD STAIRCASE (NO ISP)"
          : "16× UPOLS 262k SINC + 16×–64× C¹ TP ISP (-0.01 dBFS)";
        interpTitle.setAttribute("fill", isRaw ? "#ff9f0a" : "#70d7ff");
      }
      if (isRaw && interpFoot) {
        interpFoot.textContent = "Unfiltered ZOH steps & inter-sample peaks exceed 0 dBFS →";
        interpFoot.setAttribute("fill", "#ff9f0a");
      }
      if (specTitle) {
        specTitle.textContent = isRaw
          ? "RAW 16/44.1 FLOOR + ULTRASONIC IMAGES"
          : isNs9
            ? "NS9 TUBE R2R FLOOR (20 Hz – 384 kHz)"
            : "LNS15 NOISE FLOOR (20 Hz – 384 kHz)";
        specTitle.setAttribute("fill", isRaw ? "#ff9f0a" : "#70d7ff");
      }
      if (specFoot) {
        specFoot.textContent = isRaw
          ? "-96 dBFS floor + unattenuated 22–66 kHz ZOH mirrors"
          : isNs9
            ? "20-bit Tube R2R: 166.7 dB DR • Ultra-gentle +8.3 dB HF shelf"
            : "20-bit R2R: 176.7 dB DR • 24-bit: 200.8 dB DR";
        specFoot.setAttribute("fill", isRaw ? "#ff9f0a" : "#30d158");
      }
    }

    return function render(t, mode) {
      const isRaw = mode === "raw44";
      const isNs9 = mode === "ns9";
      updateModeLabels(mode);

      wires.forEach((w, idx) => {
        const [x, y] = pointAlongPolyline(w.pts, t * w.speed + w.phase);
        wireDots[idx].setAttribute("cx", x.toFixed(1));
        wireDots[idx].setAttribute("cy", y.toFixed(1));
        if (idx >= 5) {
          wireDots[idx].setAttribute("visibility", !isRaw ? "visible" : "hidden");
        } else {
          wireDots[idx].setAttribute("fill", isRaw && idx >= 1 ? "#ff9f0a" : w.color);
        }
      });

      // Mini Sinc wave inside Node 2 (x: 182..294)
      if (miniSinc) {
        let d = "";
        for (let i = 0; i <= 26; i++) {
          const u = i / 26;
          const x = 182 + u * 112;
          const rel = (u - 0.5) * 10.5;
          const sinc = Math.abs(rel) < 0.001 ? 1 : Math.sin(rel) / rel;
          const env = Math.cos((u - 0.5) * Math.PI);
          const y = 89 - sinc * env * (!isRaw ? 16 + 2.2 * Math.sin(t * 2.8) : 3);
          d += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
        }
        miniSinc.setAttribute("d", d);
        miniSinc.setAttribute("stroke", !isRaw ? "#70d7ff" : "rgba(255,159,10,0.45)");
      }

      // Moving Gibbs inter-sample peak position across center oscilloscope [0..1]
      const gibbsU = (t * 0.24) % 1.0;
      const gibbsActive = !isRaw && gibbsU > 0.08 && gibbsU < 0.92;

      // Mini C1 Bartlett gain-reduction curve inside Node 4 (x: 496..614, baseline y=74)
      if (miniIsp) {
        if (isRaw) {
          miniIsp.setAttribute("d", "M 496 74 L 614 74");
          miniIsp.setAttribute("stroke", "rgba(255,159,10,0.45)");
        } else {
          let id = "";
          for (let i = 0; i <= 28; i++) {
            const u = i / 28;
            const x = 496 + u * 118;
            const dist = Math.abs(u - gibbsU);
            // C1-smooth double-Bartlett S-curve dip around passing Gibbs peak
            const dip = dist < 0.16 ? 0.5 * (1 + Math.cos((dist / 0.16) * Math.PI)) * 16 : 0;
            const y = 74 + dip;
            id += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
          }
          miniIsp.setAttribute("d", id);
          miniIsp.setAttribute("stroke", "#30d158");
        }
      }

      // Mini NTF inside Node 5 (x: 674..796)
      if (miniNtf) {
        const wob = Math.sin(t * 2.2) * 1.3;
        miniNtf.setAttribute(
          "d",
          isRaw
            ? `M 674 78 L 796 78`
            : isNs9
              ? `M 674 ${(86 + wob).toFixed(1)} Q 704 ${(91 + wob).toFixed(1)}, 738 ${(88 - wob).toFixed(1)} T 796 ${(80 + wob).toFixed(1)}`
              : `M 674 ${(89 + wob).toFixed(1)} Q 704 ${(95 + wob).toFixed(1)}, 738 ${(90 - wob).toFixed(1)} T 796 ${(73 + wob).toFixed(1)}`
        );
        miniNtf.setAttribute("stroke", !isRaw ? "#30d158" : "rgba(255,159,10,0.55)");
      }
      if (lockLed) {
        lockLed.setAttribute("opacity", (0.65 + 0.35 * Math.sin(t * 3.1 + 1)).toFixed(2));
      }

      // Base musical waveform + traveling Gibbs inter-sample overshoot bump (>1.0)
      const baseWave = (u) =>
        Math.sin(u * Math.PI * 2.2 - t * 1.25) * 0.68 +
        Math.sin(u * Math.PI * 4.4 - t * 1.25 + 0.8) * 0.22;

      const oversampledRawVal = (u) => {
        const w = baseWave(u);
        // Periodic positive Gibbs overshoot spike (+2.4 dBTP -> ~1.31 linear) riding across wave
        const d = u - gibbsU;
        const bump = Math.exp(-(d * d) / (2 * 0.042 * 0.042)) * 0.62;
        return Math.max(-0.96, w + bump);
      };

      const bartlettLimitedVal = (u) => {
        const raw = oversampledRawVal(u);
        const ceil = 0.9988; // -0.01 dBFS
        if (raw <= ceil) return raw;
        // C1 smooth Bartlett look-ahead gain shaping -> 0.00% overshoot above -0.01 dBFS
        return ceil;
      };

      // Left bottom: Input 44.1k PCM steps (every sample strictly <= 0 dBFS)
      const lSteps = 8;
      const lStepW = 218 / lSteps;
      let lpD = "";
      for (let i = 0; i < lSteps; i++) {
        const u = (i + 0.5) / lSteps;
        const clampedIn = Math.max(-0.95, Math.min(0.95, baseWave(u)));
        const y = 278 - clampedIn * 34;
        const x0 = 18 + i * lStepW;
        const x1 = x0 + lStepW;
        lpD += (i === 0 ? `M ${x0.toFixed(1)} ${y.toFixed(1)}` : ` L ${x0.toFixed(1)} ${y.toFixed(1)}`) + ` L ${x1.toFixed(1)} ${y.toFixed(1)}`;
      }
      pcmWave.setAttribute("d", lpD);

      // Center bottom: 16x Kaiser Sinc + Post-Sinc 16x-64x C1 Bartlett True-Peak ISP (-0.01 dBFS @ y=240)
      const cX0 = 268;
      const cW = 372;
      const cMidY = 278;
      const cScale = 38; // 1.0 linear = y=240 (-0.01 dBFS ceiling!)
      const cSteps = 12;
      const cStepW = cW / cSteps;
      let stairD = "";
      let errD = "";

      for (let i = 0; i < cSteps; i++) {
        const uMid = (i + 0.5) / cSteps;
        const clampedStep = Math.max(-0.95, Math.min(0.96, baseWave(uMid)));
        const y = cMidY - clampedStep * cScale;
        const x0 = cX0 + i * cStepW;
        const x1 = x0 + cStepW;
        stairD += (i === 0 ? `M ${x0.toFixed(1)} ${y.toFixed(1)}` : ` L ${x0.toFixed(1)} ${y.toFixed(1)}`) + ` L ${x1.toFixed(1)} ${y.toFixed(1)}`;

        if (isRaw) {
          const yEnd = cMidY - Math.max(-0.95, Math.min(0.96, baseWave((i + 1) / cSteps))) * cScale;
          errD += `M ${x0.toFixed(1)} ${y.toFixed(1)} L ${x1.toFixed(1)} ${y.toFixed(1)} L ${x1.toFixed(1)} ${yEnd.toFixed(1)} Z `;
        }
      }
      bgStairPath.setAttribute("d", stairD);
      bgStairPath.setAttribute("stroke", !isRaw ? "rgba(158,158,166,0.30)" : "#ff9f0a");
      bgStairPath.setAttribute("stroke-width", !isRaw ? "1.5" : "2.1");
      zohErrorPath.setAttribute("d", errD);

      // Show dashed amber Gibbs overshoot crest above -0.01 dBFS + green Bartlett-limited wave
      let rawD = "";
      let limD = "";
      let peakCaught = false;
      for (let i = 0; i <= 84; i++) {
        const u = i / 84;
        const x = cX0 + u * cW;
        const rVal = oversampledRawVal(u);
        const lVal = isRaw ? rVal : bartlettLimitedVal(u);
        if (rVal > 1.02) peakCaught = true;
        const ry = Math.max(222, cMidY - rVal * cScale);
        const ly = Math.max(222, cMidY - lVal * cScale);
        rawD += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + ry.toFixed(1);
        limD += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + ly.toFixed(1);
      }
      gibbsUnlimPath.setAttribute("d", rawD);
      gibbsUnlimPath.setAttribute("visibility", !isRaw && peakCaught ? "visible" : "hidden");

      smoothWavePath.setAttribute("d", limD);
      smoothWavePath.setAttribute("stroke", !isRaw ? "#30d158" : "rgba(255,159,10,0.45)");
      smoothWavePath.setAttribute("stroke-width", !isRaw ? "2.4" : "1.3");
      smoothWavePath.setAttribute("stroke-dasharray", !isRaw ? "none" : "4 4");

      for (let i = 0; i <= fineCount; i++) {
        const dot = fineDots[i];
        if (!isRaw) {
          const u = i / fineCount;
          const rVal = oversampledRawVal(u);
          const lVal = bartlettLimitedVal(u);
          dot.setAttribute("visibility", "visible");
          dot.setAttribute("cx", (cX0 + u * cW).toFixed(1));
          dot.setAttribute("cy", (cMidY - lVal * cScale).toFixed(1));
          dot.setAttribute("fill", rVal > 0.9988 ? "#30d158" : "#70d7ff");
        } else {
          dot.setAttribute("visibility", "hidden");
        }
      }

      if (!isRaw) {
        const sx = cX0 + gibbsU * cW;
        const sy = cMidY - bartlettLimitedVal(gibbsU) * cScale;
        scanLine.setAttribute("visibility", "visible");
        scanDot.setAttribute("visibility", "visible");
        scanLine.setAttribute("x1", sx.toFixed(1));
        scanLine.setAttribute("x2", sx.toFixed(1));
        scanDot.setAttribute("cx", sx.toFixed(1));
        scanDot.setAttribute("cy", sy.toFixed(1));
        scanDot.setAttribute("stroke", peakCaught ? "#30d158" : "#70d7ff");

        const ispTick = Math.floor(t * 4);
        if (interpFoot && ispTick !== lastIspTick) {
          lastIspTick = ispTick;
          interpFoot.textContent =
            gibbsActive && peakCaught
              ? "C¹ BARTLETT ISP: GIBBS +2.4 dBTP TAMED AT -0.01 dBFS (0.00% CLIP) ✓"
              : "GAIN: 1.000 (100% BIT-LINEAR AT 0.0 dB) • -0.01 dBFS CEILING →";
          interpFoot.setAttribute("fill", "#30d158");
        }
      } else {
        scanLine.setAttribute("visibility", "hidden");
        scanDot.setAttribute("visibility", "hidden");
      }

      // Right bottom: LNS15 vs NS9 (soft HF shelf) vs Raw ZOH alias peaks
      let spD = "";
      const pts = 44;
      for (let i = 0; i <= pts; i++) {
        const u = i / pts;
        const x = 672 + u * 290;
        const jitter = Math.sin(i * 1.9 + t * 5.2) * 1.3 + Math.cos(i * 3.1 - t * 3.7) * 0.8;
        let y;
        if (!isRaw && !isNs9) {
          const earDip = Math.exp(-Math.pow((u - 0.3) / 0.16, 2)) * 12;
          const rise = Math.pow(Math.max(0, u - 0.55) / 0.45, 2.2) * 74;
          y = 304 + earDip - rise + jitter;
        } else if (isNs9) {
          const earDip = Math.exp(-Math.pow((u - 0.3) / 0.18, 2)) * 9;
          const rise = Math.pow(Math.max(0, u - 0.52) / 0.48, 1.8) * 38;
          y = 294 + earDip - rise + jitter;
        } else {
          const alias1 = Math.exp(-Math.pow((u - 0.58) / 0.055, 2)) * 22;
          const alias2 = Math.exp(-Math.pow((u - 0.82) / 0.06, 2)) * 16;
          y = 256 - alias1 - alias2 + jitter * 1.2;
        }
        y = Math.max(232, Math.min(316, y));
        spD += (i === 0 ? "M " : " L ") + x.toFixed(1) + " " + y.toFixed(1);
      }
      specCurve.setAttribute("d", spD);
      specCurve.setAttribute("stroke", isRaw ? "#ff9f0a" : isNs9 ? "#30d158" : "#70d7ff");
    };
  }

  /* ========================================================================
     Orchestrator (2 Live SVG Schematics + IntersectionObserver)
     ======================================================================== */
  function initDspSchematics() {
    const section = document.getElementById("sdm-nos");
    const renderSdm = createSdmAnimator();
    const renderNos = createNosAnimator();
    if (!section || (!renderSdm && !renderNos)) return;

    const state = {
      sdm: "dynamic",
      nos: "lns15"
    };

    let rafId = null;
    let isVisible = true;
    const startTs = performance.now();

    function renderFrame(nowMs) {
      const t = reducedMotion ? 1.8 : (nowMs - startTs) / 1000;
      if (renderSdm) renderSdm(t, state.sdm);
      if (renderNos) renderNos(t, state.nos);
    }

    function tick(nowMs) {
      if (!isVisible) {
        rafId = null;
        return;
      }
      renderFrame(nowMs);
      if (!reducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    }

    function startLoop() {
      if (rafId == null) {
        rafId = requestAnimationFrame(tick);
      }
    }

    document.querySelectorAll("[data-anim-ctrl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const group = btn.getAttribute("data-anim-ctrl");
        const val = btn.getAttribute("data-anim-val");
        if (group && val) {
          state[group] = val;
          document.querySelectorAll(`[data-anim-ctrl="${group}"]`).forEach((b) => {
            b.classList.toggle("active", b === btn);
          });
          renderFrame(performance.now());
        }
      });
    });

    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((e) => {
            isVisible = e.isIntersecting;
            if (isVisible) startLoop();
          });
        },
        { rootMargin: "160px 0px" }
      );
      io.observe(section);
    }

    renderFrame(performance.now());
    startLoop();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDspSchematics);
  } else {
    initDspSchematics();
  }
})();
