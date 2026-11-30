/* ==========================================================================
   AMR Apple Music Signal Simulator, Track Mastering Passport & Sonic Bridge
   ========================================================================== */

(function () {
  const DATA = window.AMR_DATA;
  if (!DATA) return;

  /* 1. Interactive Apple Music Sample-Rate & Signal Chain Simulator */
  const AM_RATES = {
    "44_1": {
      stream: "16-bit / 44.1 kHz ALAC Lossless",
      stockMac: "Resampled 44.1k → 48.0 kHz (non-integer 147:160 OS mixer)",
      stockAirplay: "44.1 kHz or 256 kbps AAC re-encode + software volume truncation",
      stockBadge: "FRACTIONAL SRC SMEAR",
      amrClock: "44,100 Hz Hardware Crystal Locked 1:1 (0.0 dBFS)",
      amrDsp: "Optional 16× → 705.6 kHz LNS15 NOS or DSD256 (11.29 MHz)",
      amrGuard: "DAC Muting Guard • Zero-Pollution 0.52s Cloud Stage"
    },
    "88_2": {
      stream: "24-bit / 88.2 kHz ALAC Hi-Res",
      stockMac: "Downsampled 88.2k → 48.0 kHz in 32-bit float coreaudiod",
      stockAirplay: "Capped at 48 kHz / AAC — ultrasonic studio octave lost",
      stockBadge: "HI-RES LOST IN OS MIXER",
      amrClock: "88,200 Hz Hardware Crystal Locked 1:1 (24-Bit Int 0x4c)",
      amrDsp: "Optional 8× → 705.6 kHz LNS15 NOS or DSD256 DoP",
      amrGuard: "vDSP FFT Verified True Hi-Res • TCP Amp iTunNORM"
    },
    "96_0": {
      stream: "24-bit / 96.0 kHz ALAC Hi-Res",
      stockMac: "Downsampled 96.0k → 48.0 kHz unless manually toggled in MIDI Setup",
      stockAirplay: "Truncated to 48 kHz / 256 kbps AAC over Wi-Fi",
      stockBadge: "2:1 DOWNSAMPLED",
      amrClock: "96,000 Hz Hardware Crystal Locked 1:1 (0.0 dBFS)",
      amrDsp: "Optional 8× → 768.0 kHz LNS15 NOS or DSD256 (12.29 MHz)",
      amrGuard: "Pre-Mute → PLL Lock → Unmute (Zero Relay Clicks)"
    },
    "192_0": {
      stream: "24-bit / 192.0 kHz ALAC Studio Master",
      stockMac: "4:1 Downsampled 192.0k → 48.0 kHz + macOS notification chimes mixed",
      stockAirplay: "75% sample discard (48 kHz ceiling / lossy AAC)",
      stockBadge: "75% SAMPLES DISCARDED",
      amrClock: "192,000 Hz Exclusive Hog Mode + Signed Int 0x4c",
      amrDsp: "Optional 4× → 768.0 kHz LNS15 NOS or BluOS 24/192 WAV",
      amrGuard: "4096-pt FFT >65 kHz Confirmed • 100% Bit-Perfect"
    }
  };

  let activeAmRate = "192_0";
  let activeTrackIdx = 0;
  let activeBridgeIdx = 0;

  function setText(id, val) {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  function renderAmRateSimulator() {
    const cfg = AM_RATES[activeAmRate] || AM_RATES["192_0"];
    setText("am-sim-stream-stock", cfg.stream);
    setText("am-sim-mac-stock", cfg.stockMac);
    setText("am-sim-airplay-stock", cfg.stockAirplay);
    setText("am-sim-badge-stock", cfg.stockBadge);

    setText("am-sim-stream-amr", cfg.stream);
    setText("am-sim-clock-amr", cfg.amrClock);
    setText("am-sim-dsp-amr", cfg.amrDsp);
    setText("am-sim-guard-amr", cfg.amrGuard);

    document.querySelectorAll("[data-am-rate]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-am-rate") === activeAmRate);
    });
  }

  /* 2. Interactive Track Mastering Passport & PDFKit Digital Booklet */
  function renderTrackPassport() {
    const tracks = DATA.demoTracks || [];
    const t = tracks[activeTrackIdx] || tracks[0];
    if (!t) return;

    const coverEl = document.getElementById("passport-cover");
    if (coverEl) {
      coverEl.src = t.cover;
      coverEl.alt = `${t.title} — ${t.artist}`;
    }

    setText("passport-title", t.title);
    setText("passport-artist", `${t.artist} — ${t.album}`);
    setText("passport-am-source", t.amSource || t.codec);
    setText("passport-codec", t.codec);
    setText("passport-dac", t.dacRate);
    setText("passport-dr", t.drBadge);
    setText("passport-lufs", t.lufs || "-14.0 LUFS");
    setText("passport-tp", t.truePeak || "-1.0 dBTP");
    setText("passport-phase", t.phaseCorr || "+0.82");
    setText("passport-cutoff", `${t.cutoffKhz} (${t.ultrasonicDb})`);
    setText("passport-lsb", t.lsbBits);
    setText("passport-amp", t.ampInfo);

    const verdictEl = document.getElementById("passport-verdict");
    if (verdictEl) {
      verdictEl.textContent = t.verdict;
      verdictEl.className = `status-pill ${t.verdictClass || "green"}`;
    }

    const wledWrap = document.getElementById("passport-wled-dots");
    if (wledWrap && Array.isArray(t.wledColors)) {
      wledWrap.innerHTML = t.wledColors
        .map((c) => `<span class="wled-swatch-dot" style="background:${c};box-shadow:0 0 8px ${c};" title="Vision Saliency WLED Zone ${c}"></span>`)
        .join("");
    }

    if (t.booklet) {
      setText("booklet-essay-title", t.booklet.essayTitle);
      setText("booklet-essay-body", t.booklet.essayBody);

      const trackListEl = document.getElementById("booklet-tracks-list");
      if (trackListEl) {
        trackListEl.innerHTML = t.booklet.tracks
          .map((line) => {
            const playing = line.includes("(Playing)");
            return `<li class="${playing ? "playing" : ""}">${line}</li>`;
          })
          .join("");
      }

      const creditsEl = document.getElementById("booklet-credits-grid");
      if (creditsEl) {
        creditsEl.innerHTML = t.booklet.credits
          .map((c) => `<div class="booklet-credit-cell"><span>${c.role}</span><strong>${c.name}</strong></div>`)
          .join("");
      }
    }

    document.querySelectorAll("[data-passport-idx]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-passport-idx")) === activeTrackIdx);
    });
  }

  /* 3. Interactive 512-D Geodesic SLERP Sonic Bridge */
  function renderSonicBridge() {
    const bridges = DATA.sonicBridges || [];
    const b = bridges[activeBridgeIdx] || bridges[0];
    if (!b) return;

    setText("bridge-origin-label", b.from);
    setText("bridge-target-label", b.to);

    const svg = document.getElementById("bridge-arc-svg");
    if (svg) {
      const nodes = b.steps.map((s, idx) => {
        const t = idx / Math.max(1, b.steps.length - 1);
        const x = +(36 + t * 448).toFixed(1);
        const y = +(88 - Math.sin(t * Math.PI) * 58).toFixed(1);
        const isEnd = idx === 0 || idx === b.steps.length - 1;
        const color = idx === 0 ? "#fa2d48" : (idx === b.steps.length - 1 ? "#30d158" : "#70d7ff");
        return { x, y, isEnd, color, idx: idx + 1 };
      });

      const polyline = nodes.map((n, i) => `${i === 0 ? "M" : "L"} ${n.x} ${n.y}`).join(" ");
      const circles = nodes
        .map(
          (n) => `
          <circle cx="${n.x}" cy="${n.y}" r="${n.isEnd ? 7.5 : 5}" fill="#09090b" stroke="${n.color}" stroke-width="2.2"/>
          <text x="${n.x}" y="${n.y + 20}" text-anchor="middle" fill="#8e8e98" font-family="ui-monospace, monospace" font-size="9.5">0${n.idx}</text>
        `
        )
        .join("");

      svg.innerHTML = `
        <defs>
          <linearGradient id="slerpGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#fa2d48"/>
            <stop offset="50%" stop-color="#70d7ff"/>
            <stop offset="100%" stop-color="#30d158"/>
          </linearGradient>
        </defs>
        <path d="M 36 88 Q 260 -24 484 88" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1" stroke-dasharray="3 3"/>
        <path d="${polyline}" fill="none" stroke="url(#slerpGrad)" stroke-width="2.6" stroke-linecap="round"/>
        <text x="260" y="18" text-anchor="middle" fill="#70d7ff" font-family="ui-monospace, monospace" font-size="9.5" font-weight="700">512-D NLEMBEDDING GEODESIC ARC • SLERP(A, B, t)</text>
        ${circles}
      `;
    }

    const stepsEl = document.getElementById("bridge-steps-list");
    if (stepsEl) {
      stepsEl.innerHTML = b.steps
        .map((s, idx) => {
          const pillCls = idx === 0 ? "crimson" : (idx === b.steps.length - 1 ? "green" : "cyan");
          return `
            <div class="bridge-step-row">
              <div class="bridge-step-left">
                <span class="bridge-step-k">${s.step}</span>
                <strong class="bridge-step-track">${s.track}</strong>
              </div>
              <div class="bridge-step-right">
                ${s.spec ? `<span class="bridge-step-spec">${s.spec}</span>` : ""}
                <span class="status-pill ${pillCls}">${s.sim}</span>
              </div>
            </div>
          `;
        })
        .join("");
    }

    document.querySelectorAll("[data-bridge-idx]").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.getAttribute("data-bridge-idx")) === activeBridgeIdx);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-am-rate]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeAmRate = btn.getAttribute("data-am-rate") || "192_0";
        renderAmRateSimulator();
      });
    });

    document.querySelectorAll("[data-passport-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTrackIdx = Number(btn.getAttribute("data-passport-idx")) || 0;
        renderTrackPassport();
      });
    });

    document.querySelectorAll("[data-bridge-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeBridgeIdx = Number(btn.getAttribute("data-bridge-idx")) || 0;
        renderSonicBridge();
      });
    });

    renderAmRateSimulator();
    renderTrackPassport();
    renderSonicBridge();
  });
})();
