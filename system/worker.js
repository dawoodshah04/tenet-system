'use strict';
const logger      = require('./logger');
const { generateApp } = require('./appGenerator');

const workerId = process.env.WORKER_ID || process.pid;

function send(msg) {
  try { process.send(msg); } catch (_) {}
}

process.on('message', async (msg) => {
  if (msg.type !== 'JOB') return;
  const { job } = msg;

  const startTime = Date.now();
  send({ type: 'PROGRESS', jobId: job.jobId, progress: 0, stage: 'STARTING', workerId });

  try {
    await generateApp(job, (progressMsg) => {
      send({ ...progressMsg, workerId });
    });

    const duration = Date.now() - startTime;
    send({ type: 'DONE', jobId: job.jobId, workerId, duration, outputDir: job.outputDir });

  } catch (err) {
    logger.workerLog(workerId, {
      ts: new Date().toISOString(), level: 'ERROR',
      event: 'GEN_ERROR', jobId: job.jobId, error: err.message
    });
    send({ type: 'ERROR', jobId: job.jobId, workerId, error: err.message });
  }
});

process.on('uncaughtException', (err) => {
  logger.workerLog(workerId, {
    ts: new Date().toISOString(), level: 'ERROR',
    event: 'UNCAUGHT', error: err.message
  });
  send({ type: 'WORKER_CRASH', workerId, error: err.message });
  process.exit(1);
});

send({ type: 'READY', workerId });
