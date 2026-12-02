/* ==========================================================================
   AMR Site Interactions — Hero QR, Dual QR Modal, QR Hub Tabs, Copy & Spy
   ========================================================================== */

(function () {
  const APP_STORE_URL = "https://apps.apple.com/us/app/amr-client/id6841681458";
  const MAC_DMG_URL = "https://github.com/1orgar/amr/releases/latest/download/AMR-Universal.dmg";
  const MAC_RELEASE_URL = "https://github.com/1orgar/amr/releases/latest";

  function initHeroQRTabs() {
    const tabs = document.querySelectorAll("[data-hero-qr]");
    const img = document.getElementById("hero-qr-img");
    const link = document.getElementById("hero-qr-link");
    const title = document.getElementById("hero-qr-title");
    const desc = document.getElementById("hero-qr-desc");
    if (!tabs.length || !img) return;

    const presets = {
      appstore: {
        src: "./assets/qr-appstore.svg",
        alt: "QR code for AMR Client on the Apple App Store",
        href: APP_STORE_URL,
        title: "Scan for iPhone & iPad App",
        desc: "Point your camera to open AMR Client on the App Store — includes instant Offline Demo Mode."
      },
      dmg: {
        src: "./assets/qr-download.svg",
        alt: "QR code for AMR latest macOS Universal DMG release",
        href: MAC_RELEASE_URL,
        title: "Turn Your Mac into a Hi-Fi Server",
        desc: "Open the notarized Universal 2 macOS 14+ release for Mac mini, Mac Studio, or MacBook."
      }
    };

    const select = (key) => {
      const p = presets[key] || presets.appstore;
      img.src = p.src;
      img.alt = p.alt;
      if (link) link.href = p.href;
      if (title) title.textContent = p.title;
      if (desc) desc.textContent = p.desc;
      tabs.forEach((t) => {
        const active = t.getAttribute("data-hero-qr") === key;
        t.classList.toggle("active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
    };

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        select(btn.getAttribute("data-hero-qr") || "appstore");
      });
    });
  }

  function initQRModal() {
    const modal = document.getElementById("qr-modal");
    const openBtns = document.querySelectorAll("[data-open-qr-modal]");
    const closeBtn = document.getElementById("qr-modal-close");
    const modalTabs = document.querySelectorAll("[data-modal-qr-tab]");
    const modalTitle = document.getElementById("qr-modal-title");
    const modalImg = document.getElementById("qr-modal-img");
    const modalCaption = document.getElementById("qr-modal-caption");
    const modalCta = document.getElementById("qr-modal-cta");
    if (!modal) return;

    const modalConfigs = {
      appstore: {
        title: "AMR Client — iOS & iPadOS",
        src: "./assets/qr-appstore.svg",
        alt: "QR Code for AMR Client on the Apple App Store",
        caption: "Scan with iPhone or iPad camera to open AMR Client on the Apple App Store.",
        ctaText: " Open on the App Store",
        ctaHref: APP_STORE_URL
      },
      dmg: {
        title: "AMR Server — macOS 14+",
        src: "./assets/qr-download.svg",
        alt: "QR Code for AMR macOS Release",
        caption: "Scan or click below to get the notarized Universal 2 macOS .dmg installer.",
        ctaText: "↓ Download Universal .dmg",
        ctaHref: MAC_DMG_URL
      }
    };

    const setModalTab = (key) => {
      const cfg = modalConfigs[key] || modalConfigs.appstore;
      if (modalTitle) modalTitle.textContent = cfg.title;
      if (modalImg) {
        modalImg.src = cfg.src;
        modalImg.alt = cfg.alt;
      }
      if (modalCaption) modalCaption.textContent = cfg.caption;
      if (modalCta) {
        modalCta.textContent = cfg.ctaText;
        modalCta.href = cfg.ctaHref;
      }
      modalTabs.forEach((t) => {
        const active = t.getAttribute("data-modal-qr-tab") === key;
        t.classList.toggle("active", active);
      });
    };

    const open = (preferredKey) => {
      setModalTab(preferredKey === "dmg" ? "dmg" : "appstore");
      modal.hidden = false;
    };
    const close = () => {
      modal.hidden = true;
    };

    openBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const target = b.getAttribute("data-open-qr-modal") || "appstore";
        open(target);
      });
    });

    modalTabs.forEach((t) => {
      t.addEventListener("click", () => {
        setModalTab(t.getAttribute("data-modal-qr-tab") || "appstore");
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

  function initQRHubTabs() {
    const img = document.getElementById("qr-hub-img");
    const caption = document.getElementById("qr-hub-caption");
    const urlLabel = document.getElementById("qr-hub-url");
    const tabs = document.querySelectorAll("[data-qr-target]");
    if (!img || !tabs.length) return;

    const configs = {
      appstore: {
        src: "./assets/qr-appstore.svg",
        caption: "Scan with your iPhone or iPad camera to download AMR Client free on the Apple App Store (includes Offline Demo Mode).",
        url: "apps.apple.com/us/app/amr-client/id6841681458"
      },
      release: {
        src: "./assets/qr-download.svg",
        caption: "Scan or open on Mac to download the Apple-notarized Universal 2 DMG release (macOS 14.0+).",
        url: "github.com/1orgar/amr/releases/latest"
      },
      repo: {
        src: "./assets/qr-github.svg",
        caption: "Scan to inspect the pure Swift open-source repositories, star 1orgar/amr, or read DSP & API docs.",
        url: "github.com/1orgar/amr  •  1orgar/amr-client-ios"
      }
    };

    tabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-qr-target") || "appstore";
        const cfg = configs[key] || configs.appstore;
        img.src = cfg.src;
        if (caption) caption.textContent = cfg.caption;
        if (urlLabel) urlLabel.textContent = cfg.url;
        tabs.forEach((t) => t.classList.toggle("active", t === btn));
      });
    });
  }

  function initCopyButtons() {
    document.querySelectorAll("[data-copy-text]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const text = btn.getAttribute("data-copy-text") || "";
        const prev = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = "Copied ✓";
        } catch (_) {
          btn.textContent = "Copied";
        }
        setTimeout(() => {
          btn.textContent = prev;
        }, 1600);
      });
    });
  }

  function initScrollSpy() {
    const links = Array.from(document.querySelectorAll(".nav-links a[href^='#']"));
    if (!links.length || !("IntersectionObserver" in window)) return;

    const byId = new Map();
    links.forEach((a) => byId.set(a.getAttribute("href").slice(1), a));

    // Group sub-sections under their core top-level nav item
    const aliasToNav = {
      "ios-app": "ios-app",
      "apple-music": "apple-music",
      "devices": "devices",
      "intelligence": "devices",
      "sdm": "lab",
      "lab": "lab",
      "architecture": "ecosystem",
      "ecosystem": "ecosystem",
      "compare": "ecosystem",
      "roadmap": "ecosystem",
      "download": "faq",
      "faq": "faq"
    };

    const secToLink = new Map();
    Object.entries(aliasToNav).forEach(([secId, navId]) => {
      const sec = document.getElementById(secId);
      const link = byId.get(navId);
      if (sec && link) secToLink.set(sec, link);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeLink = secToLink.get(entry.target);
          links.forEach((l) => l.classList.toggle("active", l === activeLink));
        }
      });
    }, { rootMargin: "-25% 0px -60% 0px" });

    secToLink.forEach((_, sec) => io.observe(sec));
  }

  document.addEventListener("DOMContentLoaded", () => {
    initHeroQRTabs();
    initQRModal();
    initQRHubTabs();
    initCopyButtons();
    initScrollSpy();
  });
})();
