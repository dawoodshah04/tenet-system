'use strict';
const logger = require('./logger');

const deadLetterQueue = [];

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function withRetry(fn, context = {}, maxAttempts = 3) {
  let attempt = 0;
  while (attempt < maxAttempts) {
    attempt++;
    try {
      const result = await fn();
      if (attempt > 1) {
        logger.info('FAULT', 'RETRY_SUCCESS',
          `${context.label || 'task'} succeeded on attempt ${attempt}`);
      }
      return result;
    } catch (err) {
      const remaining = maxAttempts - attempt;
      if (remaining === 0) {
        logger.error('FAULT', 'EXHAUSTED',
          `${context.label || 'task'} failed after ${maxAttempts} attempts: ${err.message}`);
        const dlqEntry = {
          ...context,
          error:     err.message,
          attempts:  attempt,
          failedAt:  new Date().toISOString()
        };
        deadLetterQueue.push(dlqEntry);
        logger.error('FAULT', 'DEAD_LETTER',
          `Job moved to Dead Letter Queue. DLQ size: ${deadLetterQueue.length}`);
        throw err;
      }
      const delay = Math.pow(2, attempt) * 1000; // 2s, 4s, 8s
      logger.warn('FAULT', 'RETRY',
        `${context.label || 'task'} attempt ${attempt} failed → retrying in ${delay}ms (${remaining} left): ${err.message}`);
      await sleep(delay);
    }
  }
}

function getDeadLetterQueue() {
  return [...deadLetterQueue];
}

function handleWorkerCrash(workerId, jobId, reQueueFn) {
  logger.error('FAULT', 'WORKER_CRASH',
    `Worker-${workerId} crashed while processing ${jobId || 'unknown job'}`);
  if (jobId) {
    logger.warn('FAULT', 'REQUEUE',
      `Re-queuing job ${jobId} from crashed worker-${workerId}`);
    reQueueFn(jobId);
  }
}

module.exports = { withRetry, handleWorkerCrash, getDeadLetterQueue };
