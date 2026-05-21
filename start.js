'use strict';
const path = require('path');
const fs = require('fs');
const logger = require('./system/logger');
const resourceAnalyzer = require('./system/resourceAnalyzer');
const configGenerator = require('./system/configGenerator');
const master = require('./system/master');
const deployer = require('./system/deployer');

async function main() {
  logger.banner();

  // ── Step 1: Load base config ──────────────────────────────────────
  const baseConfigPath = path.join(__dirname, 'quran_app.json');
  logger.info('SYSTEM', 'STARTUP', `Reading base config: quran_app.json`);
  const baseConfig = JSON.parse(fs.readFileSync(baseConfigPath, 'utf-8'));
  logger.info('SYSTEM', 'CONFIG_LOADED',
    `App: "${baseConfig.appName}" | Ayahs: ${baseConfig.data.length}`);

  // ── Step 2: Analyze system resources ─────────────────────────────
  logger.info('SYSTEM', 'RESOURCE_ANALYSIS', 'Probing CPU, RAM, GPU...');
  const capacity = await resourceAnalyzer.analyze();
  logger.decision('SYSTEM', 'CAPACITY_RESULT',
    `CPU: ${capacity.cpuCores} cores | Free RAM: ${capacity.freeMemGB.toFixed(1)}GB / ${capacity.totalMemGB.toFixed(1)}GB | GPU: ${capacity.gpuAvailable ? 'YES' : 'NO'}`);
  logger.decision('SYSTEM', 'WORKLOAD_DECISION',
    `→ Generating ${capacity.recommendedAppCount} apps with ${capacity.recommendedWorkers} parallel workers [${capacity.decision}]`);

  // ── Step 3: Generate tenant configs ──────────────────────────────
  logger.info('SYSTEM', 'CONFIG_GEN',
    `Generating ${capacity.recommendedAppCount} tenant configs...`);
  const configs = configGenerator.generate(baseConfig, capacity.recommendedAppCount);
  logger.info('SYSTEM', 'CONFIG_GEN_DONE',
    `${configs.length} configs written to configs/`);

  // ── Step 4: Start master coordinator ─────────────────────────────
  logger.info('SYSTEM', 'MASTER_START',
    `Starting master with ${capacity.recommendedWorkers} workers...`);
  master.init(configs, capacity);

  // ── Step 5: Start deployment server ──────────────────────────────
  logger.info('SYSTEM', 'DEPLOYER_START', 'Starting deployment server on :3000...');
  await deployer.start(configs, master, capacity);
}

main().catch(err => {
  console.error('\n[FATAL]', err.message);
  process.exit(1);
});
