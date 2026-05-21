'use strict';
const fs   = require('fs');
const path = require('path');
const { pickRandom, THEME_VARIANTS } = require('./themeRegistry');

const CONFIGS_DIR = path.join(__dirname, '..', 'configs');

/**
 * App-slot → theme category mapping.
 * Slot 2 is always Quran (locked).
 * All other slots pull a RANDOM variant from their category each generation.
 */
const THEME_MAP = {
  1: 'shopping',
  2: 'quran',
  3: 'cargo',
  4: 'recipe',
  5: 'habit',
};

/* ── Quran config (locked, no random) ─────────────────────────────────── */
function buildQuranConfig(baseConfig, appNum) {
  const idx = String(appNum).padStart(2, '0');
  return {
    appId:          `quran_app_${idx}`,
    appName:        `Al-Quran — Edition ${idx}`,
    appDescription: baseConfig.appDescription,
    version:        baseConfig.version,
    appNum,
    port:           3000 + appNum,
    baseUrl:        `/app${appNum}`,
    outputDir:      `app${appNum}`,
    theme: {
      primaryColor:   baseConfig.theme.primaryColor,
      secondaryColor: baseConfig.theme.secondaryColor,
      accentColor:    baseConfig.theme.accentColor || baseConfig.theme.secondaryColor,
      fontFamily:     baseConfig.theme.fontFamily,
      borderRadius:   baseConfig.theme.borderRadius,
    },
    branding: {
      logoText: baseConfig.branding.logoText,
      tagline:  baseConfig.branding.tagline,
    },
    features: { ...baseConfig.features },
    themeKind: 'quran',
    themeTokens: {
      THEME_PRIMARY:  baseConfig.theme.primaryColor,
      THEME_ACCENT:   baseConfig.theme.secondaryColor,
      THEME_BG:       '#0D1B0D',
      THEME_CARD:     '#1A2E1A',
      THEME_HEADING:  '#F5F5F0',
      THEME_ICON_SET: 'quran',
    },
    themeMeta: {
      name:    'Quran',
      tagline: baseConfig.branding.tagline,
      iconSet: 'quran',
      variant: 'classic',
    },
  };
}

/* ── Theme-based config (random variant each run) ──────────────────────── */
function buildThemeConfig(baseConfig, appNum, variant) {
  const idx = String(appNum).padStart(2, '0');
  return {
    appId:          `${variant.id}_app_${idx}`,
    appName:        variant.appName,
    appDescription: variant.appDescription,
    version:        baseConfig.version,
    appNum,
    port:           3000 + appNum,
    baseUrl:        `/app${appNum}`,
    outputDir:      `app${appNum}`,
    theme: {
      primaryColor:   variant.theme.primaryColor,
      secondaryColor: variant.theme.secondaryColor,
      accentColor:    variant.theme.accentColor,
      fontFamily:     variant.theme.fontFamily || baseConfig.theme.fontFamily,
      borderRadius:   variant.theme.borderRadius || baseConfig.theme.borderRadius,
    },
    branding: {
      logoText: variant.branding.logoText,
      tagline:  variant.branding.tagline,
    },
    features: { ...baseConfig.features },
    themeKind: variant.id,
    themeTokens: {
      THEME_PRIMARY:  variant.theme.primaryColor,
      THEME_ACCENT:   variant.theme.accentColor,
      THEME_BG:       variant.theme.backgroundColor,
      THEME_CARD:     variant.theme.cardColor,
      THEME_HEADING:  variant.theme.headingColor,
      THEME_ICON_SET: variant.iconSet,
    },
    themeMeta: {
      name:    variant.appName,
      tagline: variant.branding.tagline,
      iconSet: variant.iconSet,
      variant: variant.variant,   // ← which of the 3 was chosen
    },
    themeData: variant.data,
  };
}

/* ── Public API ────────────────────────────────────────────────────────── */
function generateForApps(baseConfig, appNumbers) {
  if (!fs.existsSync(CONFIGS_DIR)) fs.mkdirSync(CONFIGS_DIR, { recursive: true });

  const configs    = [];
  const normalized = Array.from(new Set(appNumbers)).sort((a, b) => a - b);

  normalized.forEach((appNum) => {
    const category = THEME_MAP[appNum] || 'quran';
    let config;

    if (category === 'quran') {
      config = buildQuranConfig(baseConfig, appNum);
    } else {
      // ── Random variant pick ───────────────────────────────────────
      const variant = pickRandom(category);
      if (!variant) {
        // Fallback: quran if registry missing
        config = buildQuranConfig(baseConfig, appNum);
      } else {
        config = buildThemeConfig(baseConfig, appNum, variant);
      }
    }

    const idx     = String(appNum).padStart(2, '0');
    const outPath = path.join(CONFIGS_DIR, `app_${idx}.json`);
    fs.writeFileSync(outPath, JSON.stringify(config, null, 2), 'utf-8');
    configs.push(config);

    // Log which variant was chosen so it appears in the dashboard logs
    const label = config.themeMeta
      ? `${config.themeMeta.name} [${config.themeMeta.variant}]`
      : config.appName;
    require('./logger').decision(
      'CONFIG_GEN',
      `App${appNum} → ${label}  |  primary: ${config.theme.primaryColor}`,
    );
  });

  return configs;
}

function generate(baseConfig, count) {
  const appNumbers = Array.from({ length: count }, (_, i) => i + 1);
  return generateForApps(baseConfig, appNumbers);
}

module.exports = { generate, generateForApps };
