'use strict';
const logger = require('./logger');
const master = require('./master');
const deployer = require('./deployer');

async function main() {
  logger.banner();
  logger.info('SYSTEM', 'DEV_SERVER', 'Starting dashboard server only (no scaffolding)...');
  await deployer.start([], master, null);
}

main().catch((err) => {
  console.error('\n[FATAL]', err.message);
  process.exit(1);
});
