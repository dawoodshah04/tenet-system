'use strict';
const fs   = require('fs');
const path = require('path');
const logger = require('./logger');

const TEMPLATES_DIR = path.join(__dirname, '..', 'templates');
const THEME_TEMPLATES_DIR = path.join(TEMPLATES_DIR, 'themes');
const OUTPUT_DIR    = path.join(__dirname, '..', 'output');
const BASE_CONFIG   = path.join(__dirname, '..', 'quran_app.json');

// Read base quran data once (lazy, cached)
let _quranData = null;
function getQuranData() {
  if (!_quranData) {
    const raw = JSON.parse(fs.readFileSync(BASE_CONFIG, 'utf-8'));
    _quranData = raw.data;
  }
  return _quranData;
}

// Replace all {{TOKEN}} occurrences in a string
function render(template, tokens) {
  return template.replace(/\{\{([A-Z0-9_]+)\}\}/g, (_, key) => {
    return key in tokens ? tokens[key] : `{{${key}}}`;
  });
}

// Build token map from config
function buildTokens(config) {
  const tokens = {
    APP_NAME:        config.appName,
    APP_ID:          config.appId,
    APP_SLUG:        config.appId.replace(/_/g, '-'),
    APP_DESCRIPTION: config.appDescription,
    VERSION:         config.version,
    PRIMARY_COLOR:   config.theme.primaryColor,
    SECONDARY_COLOR: config.theme.secondaryColor,
    ACCENT_COLOR:    config.theme.accentColor || config.theme.secondaryColor,
    FONT_FAMILY:     config.theme.fontFamily,
    BORDER_RADIUS:   String(config.theme.borderRadius),
    TAGLINE:         config.branding.tagline,
    LOGO_TEXT:       config.branding.logoText,
    PORT:            String(config.port),
    BASE_URL:        config.baseUrl,
    APP_NUM:         String(config.appNum),
    DARK_MODE:       config.features.darkMode    ? 'true' : 'false',
    OFFLINE_MODE:    config.features.offlineMode ? 'true' : 'false',
    AUTH_ENABLED:    config.features.authentication ? 'true' : 'false',
    THEME_NAME:      config.themeMeta ? config.themeMeta.name : config.appName,
    THEME_TAGLINE:   config.themeMeta ? config.themeMeta.tagline : config.branding.tagline,
  };

  if (config.themeTokens) {
    Object.keys(config.themeTokens).forEach((key) => {
      tokens[key] = config.themeTokens[key];
    });
  }

  return tokens;
}

// Read and render a template file
function renderTemplate(relPath, tokens, baseDir = TEMPLATES_DIR) {
  const src = path.join(baseDir, relPath);
  if (!fs.existsSync(src)) throw new Error(`Template not found: ${relPath}`);
  return render(fs.readFileSync(src, 'utf-8'), tokens);
}

// Write file (creates parent dirs)
function writeFile(absPath, content) {
  fs.mkdirSync(path.dirname(absPath), { recursive: true });
  fs.writeFileSync(absPath, content, 'utf-8');
}

// Progress reporter
function reportProgress(jobId, progress, stage, sendFn) {
  if (typeof sendFn === 'function') {
    sendFn({ type: 'PROGRESS', jobId, progress, stage });
  }
}

async function generateApp(job, sendFn) {
  const config   = JSON.parse(fs.readFileSync(path.join(__dirname, '..', job.configPath), 'utf-8'));
  const tokens   = buildTokens(config);
  const appDir   = path.join(OUTPUT_DIR, job.outputDir);
  const srcDir   = path.join(appDir, 'src');
  const themeKind = config.themeKind || 'quran';
  const t        = reportProgress.bind(null, job.jobId);

  logger.info(`WORKER`, 'GEN_START', `Generating ${job.appId} → output/${job.outputDir}`);

  // ── Step 1: Create directory tree ────────────────────────────────
  t(5, 'CREATING_DIRS', sendFn);
  const dirs = [
    appDir,
    path.join(srcDir, 'components'),
    path.join(srcDir, 'screens'),
    path.join(srcDir, 'navigation'),
    path.join(srcDir, 'theme'),
    path.join(srcDir, 'data'),
    path.join(appDir, 'android', 'app', 'src', 'main'),
    path.join(appDir, 'ios'),
    path.join(appDir, '__tests__'),
  ];
  dirs.forEach(d => fs.mkdirSync(d, { recursive: true }));

  // ── Step 2: Root config files ────────────────────────────────────
  t(15, 'ROOT_FILES', sendFn);
  writeFile(path.join(appDir, 'package.json'),      renderTemplate('package.json.tpl', tokens));
  writeFile(path.join(appDir, 'app.json'),          renderTemplate('app.json.tpl', tokens));
  writeFile(path.join(appDir, 'babel.config.js'),   renderTemplate('babel.config.js.tpl', tokens));
  writeFile(path.join(appDir, 'metro.config.js'),   renderTemplate('metro.config.js.tpl', tokens));
  writeFile(path.join(appDir, 'webpack.config.js'), renderTemplate('webpack.config.js.tpl', tokens));
  writeFile(path.join(appDir, 'index.js'),          renderTemplate('index.js.tpl', tokens));
  writeFile(path.join(appDir, 'index.web.js'),      renderTemplate('index.web.js.tpl', tokens));
  writeFile(path.join(appDir, 'index.html'),        renderTemplate('index.html.tpl', tokens, themeKind === 'quran' ? TEMPLATES_DIR : path.join(THEME_TEMPLATES_DIR, themeKind)));
  writeFile(path.join(appDir, '.env'),              renderTemplate('.env.tpl', tokens));
  writeFile(path.join(appDir, 'README.md'),         renderTemplate('README.md.tpl', tokens, themeKind === 'quran' ? TEMPLATES_DIR : path.join(THEME_TEMPLATES_DIR, themeKind)));

  // ── Step 3: Theme ────────────────────────────────────────────────
  t(30, 'THEME', sendFn);
  writeFile(path.join(srcDir, 'theme', 'colors.js'),
    renderTemplate('src/theme/colors.js.tpl', tokens, themeKind === 'quran' ? TEMPLATES_DIR : path.join(THEME_TEMPLATES_DIR, themeKind)));

  // ── Step 4: Data ────────────────────────────────────────────────
  t(40, 'DATA', sendFn);
  if (themeKind === 'quran') {
    const quranData = getQuranData();
    const dataContent = `// Auto-generated quran data for ${config.appName}\n// Source: quran_app.json | Ayahs: ${quranData.length}\n\nconst quranData = ${JSON.stringify(quranData, null, 2)};

export default quranData;
`;
    writeFile(path.join(srcDir, 'data', 'quranData.js'), dataContent);
  } else {
    const themeData = config.themeData || {};
    const dataContent = `// Auto-generated data for ${config.appName}\n\nconst themeData = ${JSON.stringify(themeData, null, 2)};

export default themeData;
`;
    writeFile(path.join(srcDir, 'data', 'themeData.js'), dataContent);
  }

  // ── Step 5: Navigation ───────────────────────────────────────────
  t(55, 'NAVIGATION', sendFn);
  if (themeKind === 'quran') {
    writeFile(path.join(srcDir, 'navigation', 'AppNavigator.jsx'),
      renderTemplate('src/navigation/AppNavigator.jsx.tpl', tokens));
  }

  // ── Step 6: Screens ──────────────────────────────────────────────
  t(65, 'SCREENS', sendFn);
  if (themeKind === 'quran') {
    writeFile(path.join(srcDir, 'screens', 'HomeScreen.jsx'),
      renderTemplate('src/screens/HomeScreen.jsx.tpl', tokens));
    writeFile(path.join(srcDir, 'screens', 'AyahListScreen.jsx'),
      renderTemplate('src/screens/AyahListScreen.jsx.tpl', tokens));
    writeFile(path.join(srcDir, 'screens', 'AyahDetailScreen.jsx'),
      renderTemplate('src/screens/AyahDetailScreen.jsx.tpl', tokens));
  } else {
    const themeRoot = path.join(THEME_TEMPLATES_DIR, themeKind);
    writeFile(path.join(srcDir, 'screens', 'HomeScreen.jsx'),
      renderTemplate('src/screens/HomeScreen.jsx.tpl', tokens, themeRoot));
  }

  // ── Step 7: Components ───────────────────────────────────────────
  t(80, 'COMPONENTS', sendFn);
  if (themeKind === 'quran') {
    writeFile(path.join(srcDir, 'components', 'Header.jsx'),
      renderTemplate('src/components/Header.jsx.tpl', tokens));
    writeFile(path.join(srcDir, 'components', 'SurahList.jsx'),
      renderTemplate('src/components/SurahList.jsx.tpl', tokens));
    writeFile(path.join(srcDir, 'components', 'AyahCard.jsx'),
      renderTemplate('src/components/AyahCard.jsx.tpl', tokens));
    writeFile(path.join(srcDir, 'components', 'SearchBar.jsx'),
      renderTemplate('src/components/SearchBar.jsx.tpl', tokens));
    writeFile(path.join(srcDir, 'components', 'TafseerModal.jsx'),
      renderTemplate('src/components/TafseerModal.jsx.tpl', tokens));
  } else {
    const themeRoot = path.join(THEME_TEMPLATES_DIR, themeKind);
    const componentFiles = fs.readdirSync(path.join(themeRoot, 'src', 'components'))
      .filter(f => f.endsWith('.tpl'));
    componentFiles.forEach((file) => {
      const destName = file.replace(/\.tpl$/, '');
      writeFile(path.join(srcDir, 'components', destName),
        renderTemplate(path.join('src', 'components', file), tokens, themeRoot));
    });
  }

  // ── Step 8: Root App ─────────────────────────────────────────────
  t(92, 'APP_COMPONENT', sendFn);
  if (themeKind === 'quran') {
    writeFile(path.join(srcDir, 'App.jsx'), renderTemplate('src/App.jsx.tpl', tokens));
  } else {
    const themeRoot = path.join(THEME_TEMPLATES_DIR, themeKind);
    writeFile(path.join(srcDir, 'App.jsx'), renderTemplate('src/App.jsx.tpl', tokens, themeRoot));
  }

  // ── Step 9: Android skeleton ─────────────────────────────────────
  t(97, 'ANDROID_SKELETON', sendFn);
  const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.${config.appId.replace(/_/g,'')}">
    <application android:label="${config.appName}"
                 android:theme="@style/AppTheme">
        <activity android:name=".MainActivity"
                  android:label="${config.appName}">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>`;
  writeFile(path.join(appDir, 'android', 'app', 'src', 'main', 'AndroidManifest.xml'), androidManifest);

  t(100, 'DONE', sendFn);
  logger.info('WORKER', 'GEN_DONE', `✅ ${job.appId} scaffolded in output/${job.outputDir}`);
  return { appDir, appId: config.appId };
}

module.exports = { generateApp };
