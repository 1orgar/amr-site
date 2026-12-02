# AMR — Audio & Music Remote — Official Product Site (`amr-site`)

> *Your Mac’s music and audio, controlled from anywhere.*

Official zero-dependency static landing page (`https://amraudio.app`) for the **AMR** audiophile Apple Music ecosystem:
- **[AMR Server for macOS (`1orgar/amr`)](https://github.com/1orgar/amr)** — Bit-Perfect CoreAudio server, 64-bit `7EC DSD256 / 768k LNS15 NOS` Hybrid DSP, and on-device Apple Neural Engine AI (`macOS 14.0+` Universal 2).
- **[AMR Client for iOS & iPadOS (`id6841681458`)](https://apps.apple.com/us/app/amr-client/id6841681458)** — Native Swift 6 companion on the Apple App Store ([`1orgar/amr-client-ios`](https://github.com/1orgar/amr-client-ios)) with Liquid Glass, Pure `#000000` OLED, persistent iPad Split-View, Live Activities, Control Center widgets, live `vDSP` mic Room Auto-PEQ, physical `+/-` volume bridge, and Offline Demo Mode.

## Highlights

- **Flagship Native iOS & iPadOS App Store Showcase (`#ios-app`)**: Official iPhone & iPad Pro PR Hero compositions (`2×` Retina `.avif` + `.png` fallback), Safari Smart App Banner (`apple-itunes-app`), scannable App Store QR, Offline Demo Mode callout, and 6-pillar Swift 6 capability grid.
- **Interactive 5-Scenario Retina Device Gallery (`#devices`)**: Side-by-side native iOS 26 & iPadOS 26 Retina captures (*Now Playing & Split-View*, *Signal Path & FFT*, *AI Curator & Inline Booklet*, *Mixes & 60fps StandBy TV*, *Room EQ, Amp TCP & Device Locks*) with full-resolution Lightbox zoom.
- **Interactive Acoustic & DSP Engineering Lab (`#lab`)**:
  1. `4096-pt vDSP FFT` Fake Hi-Res Verifier (`22.05 kHz` / `24 kHz` brickwall & `24-bit LSB` padded-bit matrix).
  2. `64-Bit` Room Acoustic Auto-PEQ measured via iPhone MEMS / USB-C `UMIK-1` mic against the Harman In-Room Target.
  3. `768 kHz HQ PCM NOS (LNS15)` vs `DSD256 7EC-Super` quantization noise-floor plot (`-168.4 dBFS`, `27+ effective bits`).
  4. `256-sample` look-ahead `C1` Cubic Hermite Mastering De-Clipper waveform oscilloscope.
- **Interactive 4-Stage Pure-Swift Architecture & API Playground**: Clickable 13-node Swift ecosystem schematic + WebSocket / REST / Home Assistant JSON explorer.
- **Vision-Verified Vector QR Codes**: Generated via Apple `CoreImage` (`CIQRCodeGenerator`) and verified with `Vision` (`VNDetectBarcodesRequest`) in `scripts/generate_assets.py` (`qr-appstore.svg`, `qr-download.svg`, `qr-github.svg`, `qr-invite-demo.svg`).
- **Search Engine (SEO) & LLM / AI Search (GEO) Optimization**:
  - Rich `JSON-LD` `@graph` (`WebSite`, macOS `SoftwareApplication`, iOS/iPadOS `MobileApplication`, `FAQPage`), Open Graph `1200×630` PNG (`assets/og-cover.png`), Twitter Large Summary Card, `privacy.html`, `robots.txt`, and `sitemap.xml`.
  - First-class `llms.txt` and `llms-full.txt` following the `llmstxt.org` specification.

## Asset Generation & Local Preview

```bash
# Regenerate QR SVGs (Vision-verified), OG social card & 2x Retina .avif/.png screenshots
python3 scripts/generate_assets.py

# Serve locally
python3 -m http.server 8123 --directory .
# Open http://localhost:8123
```

## Deployment (Cloudflare Workers Static Assets)

Hosted at **`https://amraudio.app`** via **Cloudflare Workers Static Assets** (`wrangler.jsonc` + `_headers`, zero Worker script invocations):

```bash
npx wrangler deploy --dry-run
npx wrangler deploy
```
