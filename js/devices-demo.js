/* ==========================================================================
   AMR Native iOS 26 & iPadOS 26 Retina Screenshot Switcher + Lightbox
   ========================================================================== */

(function () {
  const SCENES = [
    {
      key: "player_library",
      badge: "SCENARIO 01 • LIQUID GLASS NOW PLAYING & IPAD SPLIT-VIEW",
      phoneAvif: "./assets/screens/phone-now-playing.avif",
      phoneSrc: "./assets/screens/phone-now-playing.png",
      phoneAlt: "AMR Client on iPhone — Pure OLED Now Playing with 24-bit / 192 kHz Hi-Res ALAC, DR14 & Liquid Glass",
      phoneTitle: "iPhone — Liquid Glass Now Playing",
      phoneSpec: "24-bit / 192 kHz • DR14 • 0.0 dBFS",
      tabletAvif: "./assets/screens/tablet-library.avif",
      tabletSrc: "./assets/screens/tablet-library.png",
      tabletAlt: "AMR Client on iPad Pro — Persistent 2-Column Split-View Player, Apple Music Catalog & Hi-Res Library",
      tabletTitle: "iPad Pro — 2-Column Split-View Console",
      tabletSpec: "Persistent Transport + 100M+ Catalog"
    },
    {
      key: "signal_path",
      badge: "SCENARIO 02 • ROON-STYLE SIGNAL PATH, AUTO-PEQ & vDSP FFT",
      phoneAvif: "./assets/screens/phone-signal-path.avif",
      phoneSrc: "./assets/screens/phone-signal-path.png",
      phoneAlt: "AMR Client on iPhone — Bit-Perfect Signal Path Inspector with CoreAudio Hog Mode and Hardware Amp TCP",
      phoneTitle: "iPhone — Signal Path Inspector",
      phoneSpec: "TRUE HI-RES • Hog Mode + Int 0x4c",
      tabletAvif: "./assets/screens/tablet-signal-path.avif",
      tabletSrc: "./assets/screens/tablet-signal-path.png",
      tabletAlt: "AMR Client on iPad Pro — Signal Path Inspector with 64-Bit Room Auto-PEQ and 4096-pt vDSP FFT Verifier",
      tabletTitle: "iPad Pro — Signal Path, Room PEQ & FFT",
      tabletSpec: "DSD256 / 768k NOS • 24-Bit LSB Verified"
    },
    {
      key: "ai_booklet",
      badge: "SCENARIO 03 • ON-DEVICE AI CURATOR & INLINE PDFKIT BOOKLETS",
      phoneAvif: "./assets/screens/phone-sonic-bridge.avif",
      phoneSrc: "./assets/screens/phone-sonic-bridge.png",
      phoneAlt: "AMR Client on iPhone — On-Device Apple Neural Engine AI Curator & 512-D Geodesic SLERP Sonic Bridge",
      phoneTitle: "iPhone — ANE Curator & 512-D Sonic Bridge",
      phoneSpec: "100% On-Device Neural Engine",
      tabletAvif: "./assets/screens/tablet-booklet.avif",
      tabletSrc: "./assets/screens/tablet-booklet.png",
      tabletAlt: "AMR Client on iPad Pro — Split-View Inline Digital Booklet Reader with Studio Liner Notes & Credits",
      tabletTitle: "iPad Pro — Inline PDFKit Digital Booklet",
      tabletSpec: "Editorial Essays • Session Credits"
    },
    {
      key: "library_standby",
      badge: "SCENARIO 04 • PERSONAL MIXES, STATIONS & 60FPS STANDBY TV",
      phoneAvif: "./assets/screens/phone-library.avif",
      phoneSrc: "./assets/screens/phone-library.png",
      phoneAlt: "AMR Client on iPhone — Apple Music Listen Now, Personal Stations, Mixes & Floating Liquid Glass Bar",
      phoneTitle: "iPhone — Listen Now, Mixes & Library",
      phoneSpec: "0.5s Zero-Pollution Cloud Staging",
      tabletAvif: "./assets/screens/tablet-standby-rta.avif",
      tabletSrc: "./assets/screens/tablet-standby-rta.png",
      tabletAlt: "AMR Client on iPad Pro — Fullscreen 60fps StandBy TV Mode with 32-Band RTA & Motion Artwork",
      tabletTitle: "iPad / TV — 60fps Fullscreen StandBy RTA",
      tabletSpec: "32-Band Spectrum • WLED Ambilight"
    },
    {
      key: "system_devices",
      badge: "SCENARIO 05 • LIVE MIC CALIBRATION, AMP TCP & DEVICE LOCKS",
      phoneAvif: "./assets/screens/phone-system.avif",
      phoneSrc: "./assets/screens/phone-system.png",
      phoneAlt: "AMR Client on iPhone — System Console, DAC & DSP Presets, Room Auto-PEQ & Hardware TCP Amplifier",
      phoneTitle: "iPhone — System, Room Mic EQ & Amp TCP",
      phoneSpec: "Hardware +/- Volume • Rotel / Hegel",
      tabletAvif: "./assets/screens/tablet-system.avif",
      tabletSrc: "./assets/screens/tablet-system.png",
      tabletAlt: "AMR Client on iPad Pro — System Settings, Per-Device Permissions, Guest QR Invite & Offline Demo Mode",
      tabletTitle: "iPad Pro — System, Per-Device Auth & QR",
      tabletSpec: "Bonjour _amr._tcp • Granular Locks"
    }
  ];

  function renderScene(idx) {
    const s = SCENES[idx] || SCENES[0];
    const setTxt = (id, v) => {
      const el = document.getElementById(id);
      if (el) el.textContent = v;
    };

    const pSource = document.getElementById("real-phone-source");
    const pImg = document.getElementById("real-phone-img");
    const tSource = document.getElementById("real-tablet-source");
    const tImg = document.getElementById("real-tablet-img");

    if (pSource) pSource.srcset = s.phoneAvif;
    if (pImg) {
      pImg.src = s.phoneSrc;
      pImg.alt = s.phoneAlt;
    }

    if (tSource) tSource.srcset = s.tabletAvif;
    if (tImg) {
      tImg.src = s.tabletSrc;
      tImg.alt = s.tabletAlt;
    }

    setTxt("real-scene-badge", s.badge);
    setTxt("real-phone-title", s.phoneTitle);
    setTxt("real-phone-spec", s.phoneSpec);
    setTxt("real-tablet-title", s.tabletTitle);
    setTxt("real-tablet-spec", s.tabletSpec);

    document.querySelectorAll("[data-scene-idx]").forEach((btn) => {
      const isMatch = Number(btn.getAttribute("data-scene-idx")) === idx;
      btn.classList.toggle("active", isMatch);
      if (btn.getAttribute("role") === "tab") {
        btn.setAttribute("aria-selected", isMatch ? "true" : "false");
      }
    });
  }

  function initLightbox() {
    const modal = document.getElementById("screen-lightbox");
    const modalImg = document.getElementById("lightbox-img");
    const modalCap = document.getElementById("lightbox-caption");
    const closeBtn = document.getElementById("lightbox-close");
    if (!modal || !modalImg) return;

    const open = (src, alt) => {
      modalImg.src = src;
      modalImg.alt = alt || "";
      if (modalCap) modalCap.textContent = alt || "";
      modal.hidden = false;
    };
    const close = () => {
      modal.hidden = true;
    };

    const triggers = document.querySelectorAll(
      "#frame-phone-trigger, #frame-tablet-trigger, [data-lightbox-trigger]"
    );
    triggers.forEach((el) => {
      el.addEventListener("click", () => {
        const img = el.querySelector("img");
        if (img) open(img.currentSrc || img.src, img.alt);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", close);
    modal.addEventListener("click", (ev) => {
      if (ev.target === modal) close();
    });
    document.addEventListener("keydown", (ev) => {
      if (ev.key === "Escape" && !modal.hidden) close();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-scene-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        renderScene(Number(btn.getAttribute("data-scene-idx")) || 0);
      });
    });
    initLightbox();
    renderScene(0);
  });
})();
