'use strict';
const logger = require('./logger');

const JOB_STATUS = {
  QUEUED:      'QUEUED',
  IN_PROGRESS: 'IN_PROGRESS',
  DONE:        'DONE',
  FAILED:      'FAILED',
  RETRYING:    'RETRYING',
};

class JobScheduler {
  constructor() {
    this.queue    = [];          // FIFO job queue
    this.jobs     = new Map();   // jobId → job object
    this.workers  = new Map();   // workerId → { status, currentJobId }
    this.stats    = { total: 0, done: 0, failed: 0, inProgress: 0 };
  }

  // Register a worker
  registerWorker(workerId) {
    this.workers.set(workerId, { status: 'IDLE', currentJobId: null, startedAt: null });
    logger.info('SCHEDULER', 'WORKER_REGISTERED', `Worker-${workerId} registered`);
  }

  // Add a job to the queue
  enqueue(config) {
    const job = {
      jobId:      `job_${String(config.appNum).padStart(2,'0')}`,
      appId:      config.appId,
      appNum:     config.appNum,
      configPath: `configs/app_${String(config.appNum).padStart(2,'00')}.json`,
      outputDir:  config.outputDir,
      port:       config.port,
      baseUrl:    config.baseUrl,
      status:     JOB_STATUS.QUEUED,
      attempts:   0,
      maxAttempts:3,
      queuedAt:   new Date().toISOString(),
      startedAt:  null,
      completedAt:null,
      duration:   null,
      workerId:   null,
      error:      null,
      progress:   0,
      stage:      'QUEUED',
    };
    this.queue.push(job);
    this.jobs.set(job.jobId, job);
    this.stats.total++;
    logger.info('SCHEDULER', 'JOB_ENQUEUED', `${job.jobId} → ${job.appId} (port ${job.port})`);
    return job;
  }

  // Get next queued job
  dequeue() {
    const idx = this.queue.findIndex(j => j.status === JOB_STATUS.QUEUED);
    if (idx === -1) return null;
    return this.queue[idx];
  }

  // Mark job as started
  markStarted(jobId, workerId) {
    const job = this.jobs.get(jobId);
    if (!job) return;
    job.status    = JOB_STATUS.IN_PROGRESS;
    job.workerId  = workerId;
    job.startedAt = new Date().toISOString();
    job.attempts++;
    this.stats.inProgress++;

    const worker = this.workers.get(workerId);
    if (worker) { worker.status = 'BUSY'; worker.currentJobId = jobId; worker.startedAt = job.startedAt; }

    logger.info('SCHEDULER', 'JOB_STARTED', `${jobId} started on worker-${workerId} (attempt ${job.attempts})`);
  }

  // Update job progress
  updateProgress(jobId, progress, stage) {
    const job = this.jobs.get(jobId);
    if (job) { job.progress = progress; job.stage = stage; }
  }

  // Mark job as done
  markDone(jobId, workerId, duration) {
    const job = this.jobs.get(jobId);
    if (!job) return;
    job.status      = JOB_STATUS.DONE;
    job.completedAt = new Date().toISOString();
    job.duration    = duration;
    job.progress    = 100;
    job.stage       = 'DONE';
    this.stats.done++;
    this.stats.inProgress = Math.max(0, this.stats.inProgress - 1);

    const worker = this.workers.get(workerId);
    if (worker) { worker.status = 'IDLE'; worker.currentJobId = null; }

    logger.info('SCHEDULER', 'JOB_DONE', `${jobId} completed in ${duration}ms`);
  }

  // Mark job as failed
  markFailed(jobId, workerId, error) {
    const job = this.jobs.get(jobId);
    if (!job) return;

    const worker = this.workers.get(workerId);
    if (worker) { worker.status = 'IDLE'; worker.currentJobId = null; }

    if (job.attempts < job.maxAttempts) {
      job.status = JOB_STATUS.RETRYING;
      job.error  = error;
      // re-queue for retry
      logger.warn('SCHEDULER', 'JOB_RETRY', `${jobId} failed → re-queuing (attempt ${job.attempts}/${job.maxAttempts})`);
    } else {
      job.status      = JOB_STATUS.FAILED;
      job.error       = error;
      job.completedAt = new Date().toISOString();
      this.stats.failed++;
      this.stats.inProgress = Math.max(0, this.stats.inProgress - 1);
      logger.error('SCHEDULER', 'JOB_FAILED', `${jobId} permanently failed: ${error}`);
    }
  }

  // Mark worker as dead
  markWorkerDead(workerId) {
    const worker = this.workers.get(workerId);
    if (!worker) return null;
    const jobId = worker.currentJobId;
    worker.status       = 'DEAD';
    worker.currentJobId = null;
    logger.error('SCHEDULER', 'WORKER_DEAD', `Worker-${workerId} died. Had job: ${jobId || 'none'}`);
    // re-queue the job
    if (jobId) {
      const job = this.jobs.get(jobId);
      if (job && job.status === JOB_STATUS.IN_PROGRESS) {
        job.status   = JOB_STATUS.QUEUED;
        job.workerId = null;
        this.stats.inProgress = Math.max(0, this.stats.inProgress - 1);
        logger.warn('SCHEDULER', 'JOB_REQUEUED', `${jobId} re-queued after worker-${workerId} death`);
      }
    }
    return jobId;
  }

  // Get snapshot for dashboard
  getSnapshot() {
    return {
      jobs:    Array.from(this.jobs.values()),
      workers: Array.from(this.workers.entries()).map(([id,w]) => ({ id, ...w })),
      stats:   { ...this.stats, queued: this.queue.filter(j=>j.status===JOB_STATUS.QUEUED).length },
    };
  }

  isAllDone() {
    return this.stats.done + this.stats.failed >= this.stats.total && this.stats.total > 0;
  }
}

module.exports = { JobScheduler, JOB_STATUS };
