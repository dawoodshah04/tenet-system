'use strict';
const { fork } = require('child_process');
const path     = require('path');
const logger   = require('./logger');
const { JobScheduler } = require('./jobScheduler');
const { handleWorkerCrash } = require('./faultHandler');

const WORKER_SCRIPT = path.join(__dirname, 'worker.js');

let scheduler;
let workerProcesses = new Map(); // workerId → ChildProcess
let numWorkers      = 0;
let onAllDone       = null;

function reset() {
  for (const proc of workerProcesses.values()) {
    try { proc.kill(); } catch (_) {}
  }
  workerProcesses.clear();
  scheduler = null;
  numWorkers = 0;
}

function dispatchNext(workerProc, workerId) {
  const job = scheduler.dequeue();
  if (!job) return; // no more jobs
  scheduler.markStarted(job.jobId, workerId);
  workerProc.send({ type: 'JOB', job });
}

function spawnWorker(workerId, configs, capacity) {
  const proc = fork(WORKER_SCRIPT, [], {
    env: { ...process.env, WORKER_ID: String(workerId) },
    silent: false,
  });

  workerProcesses.set(workerId, proc);
  scheduler.registerWorker(workerId);

  proc.on('message', (msg) => {
    switch (msg.type) {
      case 'READY':
        logger.info('MASTER', 'WORKER_READY', `Worker-${workerId} is ready`);
        dispatchNext(proc, workerId);
        break;

      case 'PROGRESS':
        scheduler.updateProgress(msg.jobId, msg.progress, msg.stage);
        logger.progress('MASTER', 'JOB_PROGRESS',
          `[${msg.jobId}] ${msg.stage} ${msg.progress}% (worker-${workerId})`);
        break;

      case 'DONE':
        scheduler.markDone(msg.jobId, workerId, msg.duration);
        logger.info('MASTER', 'JOB_COMPLETE',
          `${msg.jobId} done in ${(msg.duration/1000).toFixed(1)}s → output/${msg.outputDir}`);
        if (scheduler.isAllDone()) {
          logger.info('MASTER', 'ALL_DONE', `All ${scheduler.stats.total} jobs completed!`);
          if (typeof onAllDone === 'function') onAllDone();
        } else {
          dispatchNext(proc, workerId);
        }
        break;

      case 'ERROR':
        scheduler.markFailed(msg.jobId, workerId, msg.error);
        logger.error('MASTER', 'JOB_ERROR', `${msg.jobId} error: ${msg.error}`);
        dispatchNext(proc, workerId);
        break;

      case 'WORKER_CRASH':
        logger.error('MASTER', 'WORKER_CRASH_MSG', `Worker-${workerId} reported crash`);
        break;
    }
  });

  proc.on('exit', (code, signal) => {
    if (code !== 0 || signal) {
      const requeuedJobId = scheduler.markWorkerDead(workerId);
      handleWorkerCrash(workerId, requeuedJobId, (jid) => {
        const j = scheduler.jobs.get(jid);
        if (j) j.status = 'QUEUED';
      });
      // Spawn replacement
      logger.warn('MASTER', 'WORKER_REPLACE', `Spawning replacement for worker-${workerId}`);
      const newId = workerId + 100;
      spawnWorker(newId, configs, capacity);
    }
  });

  return proc;
}

function init(configs, capacity) {
  scheduler = new JobScheduler();

  // Enqueue all jobs
  configs.forEach(cfg => scheduler.enqueue(cfg));
  numWorkers = capacity.recommendedWorkers;

  logger.info('MASTER', 'INIT',
    `Queued ${configs.length} jobs | Spawning ${numWorkers} workers`);

  // Spawn workers
  for (let i = 1; i <= numWorkers; i++) {
    spawnWorker(i, configs, capacity);
  }
}

function getScheduler() { return scheduler; }
function getWorkers()   { return workerProcesses; }
function setOnAllDone(fn) { onAllDone = fn; }

module.exports = { init, getScheduler, getWorkers, setOnAllDone, reset };
