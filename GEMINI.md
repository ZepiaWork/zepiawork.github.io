# Zepia Playground

Welcome to **Zepia Playground**—a multi-utility toolbox web application built using [Vue 3](https://vuejs.org/), [Vite](https://vitejs.dev/), and [Vuetify 4](https://vuetifyjs.com/). The project is built as a Single Page Application (SPA) optimized for deployment to [GitHub Pages](https://zepiawork.github.io/).

---

## 🛠️ Tech Stack

*   **Framework & Bundler**: [Vue 3](https://vuejs.org/) + [Vite](https://vitejs.dev/) (Composition API, `<script setup>`)
*   **Routing**: [Vue Router 4](https://router.vuejs.org/) (HTML5 history mode)
*   **UI Library**: [Vuetify 4](https://vuetifyjs.com/) (Material Design 3, CSS Cascade Layers `@layer`, and Material Design Icons)
*   **Localization (i18n)**: [Vue I18n 11](https://vue-i18n.intlify.dev/) (supports English, Thai, Japanese, and German)
*   **Transliteration Engine**: [Kuroshiro](https://github.com/dodo/kuroshiro) & [Kuromoji Analyzer](https://github.com/takuyaa/kuromoji.js) (for Kanji-to-Romaji / Furigana translations)
*   **QR Code Engine**: [qrcode](https://www.npmjs.com/package/qrcode) (high-resolution canvas & SVG export with custom logo overlay)
*   **Typography & Styling**: Vanilla CSS with custom `InterVariable` typography
*   **Hosting**: Static hosting on GitHub Pages via GitHub Actions workflow

---

## 📂 Project Directory Structure

```text
zepiawork.github.io/
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Actions workflow for building & deploying to GitHub Pages
├── public/                  # Public static assets
│   ├── favicon.ico
│   └── robots.txt
├── src/
│   ├── assets/              # Fonts and stylesheets
│   │   ├── css/
│   │   │   ├── fonts.css
│   │   │   └── main.css
│   │   └── fonts/
│   ├── components/          # Shared components
│   │   └── Core/
│   │       ├── AppHeader.vue      # Persistent modern top navigation bar
│   │       ├── PageHeader.vue     # Utility page header / navigation
│   │       └── SettingsDialog.vue # Theme & language customization modal
│   ├── locales/             # i18n translation dictionaries
│   │   ├── de.json          # German
│   │   ├── en.json          # English
│   │   ├── ja.json          # Japanese
│   │   └── th.json          # Thai
│   ├── plugins/             # Application plugins
│   │   ├── i18n.ts          # Vue I18n initialization
│   │   └── vuetify.ts       # Vuetify 3 theme initialization
│   ├── router/
│   │   └── index.ts         # Vue Router routes and dynamic title updates
│   ├── views/               # Utility tool views
│   │   ├── BowlingScoreboard.vue    # 10-pin bowling scoreboard calculator & live-update PNG/ZIP exporter
│   │   ├── ByteConverter.vue        # Data unit converter (Binary IEC & Decimal SI)
│   │   ├── CarDetailGenerator.vue   # ISO 3779 VIN & Engine generator with checksum
│   │   ├── ExpenseOverview.vue      # Proportional visual budget manager with LocalStorage
│   │   ├── HomeView.vue             # Dashboard hub with search & category filtering
│   │   ├── KanjiToRomanji.vue       # Kanji transliteration & Furigana ruby annotations
│   │   ├── PercentageCalculator.vue # Multi-mode percentage calculator with visual bar
│   │   ├── PrivacyPolicyWattInfo.vue # Standalone privacy policy for Battery & Charging (WattInfo) app
│   │   ├── QrCodeGenerator.vue      # QR code creator with presets, styling & logo overlay
│   │   └── ThaiIDGenerator.vue      # Thai Citizen ID generator, validator & structure guide
│   ├── App.vue              # Main application shell
│   ├── main.ts              # Application entry point
│   ├── auto-imports.d.ts    # Auto-imported Vue & Router types
│   ├── components.d.ts      # Auto-imported component types
│   └── vite-env.d.ts        # Vite environment type declarations
├── eslint.config.mjs        # ESLint flat configuration (Vue 3 + TypeScript)
├── global.d.ts              # Global module declarations
├── index.html               # HTML entry point with OpenGraph & SEO tags
├── package.json             # NPM dependencies and scripts
├── tsconfig.json            # TypeScript configuration
├── tsconfig.node.json       # TypeScript node configuration
└── vite.config.ts           # Vite configuration
```

---

## 🗺️ Architectural Mapping

```mermaid
graph TD
    App[src/App.vue] --> AppHeader[src/components/Core/AppHeader.vue]
    App --> RouterView[router-view]
    App --> Settings[src/components/Core/SettingsDialog.vue]
    
    RouterView --> Home[src/views/HomeView.vue]
    RouterView --> ToolViews[Tool Views (src/views/)]
    
    subgraph ToolViews
        direction LR
        Byte[ByteConverter]
        Car[CarDetailGenerator]
        Expense[ExpenseOverview]
        Kanji[KanjiToRomanji]
        Percent[PercentageCalculator]
        QR[QrCodeGenerator]
        ThaiID[ThaiIDGenerator]
    end
    
    Plugins[src/plugins/] --> VuetifyPlugin[vuetify.ts]
    Plugins --> I18nPlugin[i18n.ts]
    
    VuetifyPlugin -.-> App
    I18nPlugin -.-> App
```

---

## 📑 Core Utilities & Tools Description

### 1. 🏠 Homepage Dashboard (`src/views/HomeView.vue`)
*   Serves as the navigation hub displaying links to all utility pages as custom-styled cards with icons, search filtering, and category chips.

### 2. 🧮 Percentage Calculator (`src/views/PercentageCalculator.vue`)
*   Features a multi-tab panel for calculations including:
    *   What percent is $X$ of $Y$?
    *   Adding $X\%$ to a number.
    *   Subtracting $X\%$ from a number.
    *   What is $X\%$ of $Y$?
    *   Percentage change from $X$ to $Y$ with color indicators.
    *   Quick presets and visual proportional bar comparison.

### 3. 💾 Byte Unit Converter (`src/views/ByteConverter.vue`)
*   Converts between data units with support for:
    *   Binary mode (IEC base $1024^n$: B, KiB, MiB, GiB, TiB, PiB).
    *   Decimal mode (SI base $1000^n$: B, kB, MB, GB, TB, PB).
    *   Network bit rates (bps, Kbps, Mbps, Gbps, Tbps).

### 4. 🚗 Car Detail Generator (`src/views/CarDetailGenerator.vue`)
*   Generates realistic Vehicle Identification Numbers (VIN) conforming to ISO 3779 standard with weighted modulo-11 check digit verification, engine numbers, and batch CSV export.

### 5. 🪪 Thai ID Card Generator & Validator (`src/views/ThaiIDGenerator.vue`)
*   Generates and validates checksum-compliant Thai Citizen Identification Numbers by province. Includes an ID anatomy breakdown guide and TXT/CSV bulk export.

### 6. 📊 Expense Proportional Overview (`src/views/ExpenseOverview.vue`)
*   Visual budget tracking tool where expense items are scaled proportionally by share of total expenditure. Features LocalStorage persistence, category tagging, and JSON/CSV import & export.

### 7. 💮 Japanese Kanji to Romaji Translator (`src/views/KanjiToRomanji.vue`)
*   Transliterates Japanese Kanji, Hiragana, and Katakana text into spaced Romaji, Hiragana, Katakana, and Furigana (HTML `<ruby>` and bracketed format).

### 8. 📱 QR Code Generator (`src/views/QrCodeGenerator.vue`)
*   Generates styled QR codes with presets (Text, URL, Wi-Fi, vCard, Email, SMS), resolution control, quiet zone margins, error correction, center logo overlays, and export to PNG, JPEG, and SVG.

### 9. 🔑 Cryptographic Hash & Checksum Verifier (`src/views/HashVerifier.vue`)
*   Computes MD5, SHA-1, SHA-256, SHA-384, and SHA-512 hashes in real-time. Includes offline drag-and-drop file checksum calculation, HMAC generation, and instant match verification.

### 10. 🆔 UUID & Secure Password Generator (`src/views/UuidGenerator.vue`)
*   Generates bulk UUIDs (v4 & v7) with formatting options and TXT/CSV export. Includes a customizable password & Diceware memorable passphrase generator with live entropy calculation.

### 11. ⏰ Unix Timestamp & Timezone Planner (`src/views/TimestampConverter.vue`)
*   Live Unix epoch timestamp ticker with pause/resume, bidirectional Human Date to Timestamp conversion, 24-hour visual timezone overlap scrubber across major world cities, and business duration calculator.

### 12. 🎨 CSS Shadow & Glassmorphism Studio (`src/views/CssStudio.vue`)
*   Interactive visual designer for layered smooth box shadows, glassmorphism, and neumorphism with a customizable canvas preview, exportable to pure CSS and Tailwind CSS classes.

### 13. 🔤 Base64, URL & JWT Inspector (`src/views/EncoderDecoder.vue`)
*   UTF-8 safe Base64 encoder/decoder (handles emojis, Thai, and Japanese text), Image-to-DataURI converter with preview, URL query parameter table parser, and offline JWT token claims inspector.

### 14. 📐 Physical Unit & Measurement Converter (`src/views/UnitConverter.vue`)
*   Converts physical measurements across Length, Mass / Weight, Temperature, Speed, Area (including Thai land units: Rai, Ngan, Tarang Wah), and Volume, featuring a full conversion comparison table.

### 15. 🎳 Bowling Scoreboard Calculator & Exporter (`src/views/BowlingScoreboard.vue`)
*   Calculates official 10-pin bowling scores with live dynamic MAX computation, click-to-edit frame slots, interactive pin keypad, shorthand notation paste/copy, and LocalStorage persistence. Exports tightly cropped transparent PNG scoreboards matching the classic dark-navy template (with 6 themes, opacity & scale controls) plus throw-by-throw live-update `.zip` export.

---

## 🎨 Global Layout & Themes

*   **Vuetify Plugin ([src/plugins/vuetify.ts](file:///f:/Work/zepiawork.github.io/src/plugins/vuetify.ts))**: Registers 5 theme palettes:
    1.  `light` (Default Light)
    2.  `dark` (Default Dark)
    3.  `red` (Warm Red Theme)
    4.  `green` (Soft Green Theme)
    5.  `blue` (Professional Blue Theme)
*   **Localization ([src/locales/](file:///f:/Work/zepiawork.github.io/src/locales))**: Supports English (`en`), Thai (`th`), Japanese (`ja`), and German (`de`).

---

## ⚙️ Development Commands

| Command | Action |
| :--- | :--- |
| `npm run dev` | Runs the local Vite development server with HMR. |
| `npm run build` | Runs typecheck and builds production bundle in `dist/`. |
| `npm run preview` | Runs local server to preview production build. |
| `npm run lint` | Inspects code files with ESLint flat config. |
| `npm run lint:fix` | Automatically fixes simple syntax linting issues. |
| `npm run typecheck` | Runs `vue-tsc --noEmit` to verify TypeScript types. |
