'use strict';
const express  = require('express');
const path     = require('path');
const fs       = require('fs');
const os       = require('os');
const { exec, spawn } = require('child_process');
const logger   = require('./logger');
const configGenerator = require('./configGenerator');

const OUTPUT_DIR   = path.join(__dirname, '..', 'output');
const DASHBOARD_DIR = path.join(__dirname, 'dashboard');
const BASE_CONFIG  = path.join(__dirname, '..', 'quran_app.json');

const app = express();
const deployedApps = new Map(); // appId → { url, built, buildTime }

let systemCapacity = null;
let appConfigs = [];

app.use(express.json());

// ── SSE endpoint for real-time dashboard ─────────────────────────────────────
app.get('/api/events', (req, res) => {
  res.set({
    'Content-Type':  'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection':    'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();
  res.write('data: {"type":"CONNECTED"}\n\n');
  logger.addSSEClient(res);
  req.on('close', () => logger.removeSSEClient(res));
});

// ── Status API ────────────────────────────────────────────────────────────────
app.get('/api/status', (req, res) => {
  const master = require('./master');
  const sched  = master.getScheduler();

  res.json({
    snapshot:     sched ? sched.getSnapshot() : null,
    deployedApps: Array.from(deployedApps.entries()).map(([id, info]) => ({ id, ...info })),
    apps:         buildAppsPayload(),
    system:       systemCapacity ? {
      cpuCores:            systemCapacity.cpuCores,
      freeMemGB:           systemCapacity.freeMemGB,
      totalMemGB:          systemCapacity.totalMemGB,
      gpuAvailable:        systemCapacity.gpuAvailable,
      gpuName:             systemCapacity.gpuName,
      decision:            systemCapacity.decision,
      recommendedAppCount: systemCapacity.recommendedAppCount,
      recommendedWorkers:  systemCapacity.recommendedWorkers,
    } : null,
    serverTime:   new Date().toISOString(),
  });
});

app.post('/api/generate', (req, res) => {
  const apps = Array.isArray(req.body && req.body.apps) ? req.body.apps : [];
  const appNumbers = apps
    .map(n => Number(n))
    .filter(n => Number.isFinite(n) && n > 0);

  if (appNumbers.length === 0) {
    return res.status(400).json({ error: 'apps must be a non-empty array of numbers' });
  }
  if (appNumbers.includes(2)) {
    return res.status(400).json({ error: 'app02 is locked to Quran and cannot be regenerated' });
  }

  const master = require('./master');
  const sched = master.getScheduler();

  if (sched && !sched.isAllDone()) {
    return res.status(409).json({ error: 'generation already in progress' });
  }

  if (sched && sched.isAllDone()) {
    master.reset();
  }

  let baseConfig;
  try {
    baseConfig = JSON.parse(fs.readFileSync(BASE_CONFIG, 'utf-8'));
  } catch (err) {
    logger.error('DEPLOYER', 'CONFIG_READ_FAIL', err.message);
    return res.status(500).json({ error: 'failed to read base config' });
  }

  const configs = configGenerator.generateForApps(baseConfig, appNumbers);
  appConfigs = configs;
  deployedApps.clear();

  const cpuCores = os.cpus().length;
  const workers = Math.max(1, Math.min(Math.floor(cpuCores / 2), appNumbers.length));

  if (systemCapacity) {
    systemCapacity.recommendedAppCount = appNumbers.length;
    systemCapacity.recommendedWorkers = workers;
  } else {
    systemCapacity = {
      cpuCores,
      totalMemGB: os.totalmem() / (1024 ** 3),
      freeMemGB: os.freemem() / (1024 ** 3),
      gpuAvailable: false,
      gpuName: null,
      recommendedAppCount: appNumbers.length,
      recommendedWorkers: workers,
      decision: 'MANUAL_TRIGGER',
    };
  }

  master.init(configs, { recommendedWorkers: workers });
  logger.info('DEPLOYER', 'MANUAL_GENERATE', `Triggered generation for apps: ${appNumbers.join(', ')}`);
  return res.json({ ok: true, apps: appNumbers });
});

// ── Dashboard UI ──────────────────────────────────────────────────────────────
app.use('/', express.static(DASHBOARD_DIR));

// ── Per-app static serving ────────────────────────────────────────────────────
function mountApp(config) {
  const webBuildDir = path.join(OUTPUT_DIR, config.outputDir, 'web-build');
  if (fs.existsSync(webBuildDir)) {
    app.use(config.baseUrl, express.static(webBuildDir));
    // SPA fallback
    app.get(`${config.baseUrl}/*`, (req, res) => {
      res.sendFile(path.join(webBuildDir, 'index.html'));
    });
    const url = `http://localhost:3000${config.baseUrl}`;
    deployedApps.set(config.appId, { url, built: true, outputDir: config.outputDir });
    logger.info('DEPLOYER', 'APP_MOUNTED', `${config.appId} → ${url}`);
    return url;
  }
  return null;
}

// ── Auto-build first 2 apps ───────────────────────────────────────────────────
function buildApp(config) {
  return new Promise((resolve) => {
    const appDir = path.join(OUTPUT_DIR, config.outputDir);
    if (!fs.existsSync(appDir)) {
      logger.warn('DEPLOYER', 'BUILD_SKIP', `${config.outputDir} not yet scaffolded, skipping auto-build`);
      return resolve(false);
    }

    logger.info('DEPLOYER', 'BUILD_START', `Auto-building ${config.appId} (npm install + webpack)...`);
    const t0 = Date.now();

    // Run npm install then webpack
    exec(`npm install --legacy-peer-deps`, { cwd: appDir, timeout: 120000 }, (err1) => {
      if (err1) {
        logger.warn('DEPLOYER', 'NPM_WARN', `npm install warning for ${config.appId}: ${err1.message.slice(0,100)}`);
      }
      exec(`npx webpack --config webpack.config.js`, { cwd: appDir, timeout: 120000 }, (err2) => {
        if (err2) {
          logger.error('DEPLOYER', 'BUILD_FAIL', `Webpack failed for ${config.appId}: ${err2.message.slice(0,200)}`);
          return resolve(false);
        }
        const buildTime = Date.now() - t0;
        logger.info('DEPLOYER', 'BUILD_DONE', `${config.appId} built in ${(buildTime/1000).toFixed(1)}s`);
        mountApp(config);
        resolve(true);
      });
    });
  });
}

function buildAppsPayload() {
  return appConfigs.map(cfg => {
    const appDir = path.join(OUTPUT_DIR, cfg.outputDir);
    const scaffolded = fs.existsSync(appDir);
    const deployed = deployedApps.get(cfg.appId);
    return {
      appId: cfg.appId,
      displayName: cfg.appName,
      version: cfg.version,
      port: cfg.port,
      baseUrl: cfg.baseUrl,
      primaryColor: cfg.theme && cfg.theme.primaryColor,
      status: deployed ? 'deployed' : (scaffolded ? 'scaffolded' : 'pending'),
      url: deployed ? deployed.url : null,
    };
  });
}

async function start(configs, masterModule, capacity) {
  appConfigs = Array.isArray(configs) ? configs : [];
  systemCapacity = capacity || null;
  const PORT = 3000;

  // Wait for scaffolding to complete before auto-building
  masterModule.setOnAllDone(async () => {
    logger.info('DEPLOYER', 'AUTOBUILD', 'All apps scaffolded. Auto-building app1 and app2...');
    for (const cfg of appConfigs.slice(0, 2)) {
      await buildApp(cfg);
    }
    // Mount remaining apps if already built
    for (const cfg of appConfigs.slice(2)) {
      mountApp(cfg);
    }
    printSummary(appConfigs);
  });

  app.listen(PORT, () => {
    logger.info('DEPLOYER', 'SERVER_UP', `\n🌐 Dashboard: http://localhost:${PORT}/`);
    logger.info('DEPLOYER', 'SERVER_UP', `   App1 (after build): http://localhost:${PORT}/app1`);
    logger.info('DEPLOYER', 'SERVER_UP', `   App2 (after build): http://localhost:${PORT}/app2`);
  });
}

function printSummary(configs) {
  console.log('\n' + '═'.repeat(60));
  console.log(' DEPLOYMENT SUMMARY');
  console.log('═'.repeat(60));
  configs.forEach(cfg => {
    const info = deployedApps.get(cfg.appId);
    const status = info ? '✅' : '📁';
    const url    = info ? info.url : `cd output/${cfg.outputDir} && npm install && npx webpack --config webpack.config.js`;
    console.log(`  ${status} ${cfg.appName}`);
    console.log(`     ${url}`);
  });
  console.log('═'.repeat(60) + '\n');
}

module.exports = { start };
