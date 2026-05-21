'use strict';
const os = require('os');
const { exec } = require('child_process');

function probeGPU() {
  return new Promise(resolve => {
    exec('nvidia-smi --query-gpu=name --format=csv,noheader', { timeout: 3000 }, (err, stdout) => {
      if (err || !stdout.trim()) return resolve({ available: false, name: null });
      resolve({ available: true, name: stdout.trim().split('\n')[0] });
    });
  });
}

function decideWorkload(cpuCores, freeMemGB) {
  if (freeMemGB >= 8 && cpuCores >= 8)  return { appCount: 20, decision: 'HIGH_CAPACITY' };
  if (freeMemGB >= 4 && cpuCores >= 4)  return { appCount: 10, decision: 'MEDIUM_CAPACITY' };
  if (freeMemGB >= 2 && cpuCores >= 2)  return { appCount: 5,  decision: 'LOW_CAPACITY' };
  return                                        { appCount: 2,  decision: 'MINIMAL_CAPACITY' };
}

async function analyze() {
  const cpuCores   = os.cpus().length;
  const totalMemGB = os.totalmem()  / (1024 ** 3);
  const freeMemGB  = os.freemem()   / (1024 ** 3);
  const gpu        = await probeGPU();

  const { appCount, decision } = decideWorkload(cpuCores, freeMemGB);
  const recommendedWorkers = Math.max(1, Math.floor(cpuCores / 2));

  return {
    cpuCores,
    totalMemGB,
    freeMemGB,
    gpuAvailable:        gpu.available,
    gpuName:             gpu.name,
    recommendedAppCount: appCount,
    recommendedWorkers:  Math.min(recommendedWorkers, appCount),
    decision,
    analyzedAt:          new Date().toISOString()
  };
}

module.exports = { analyze };
