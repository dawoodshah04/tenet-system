'use strict';
const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '..', 'logs');
if (!fs.existsSync(logsDir)) fs.mkdirSync(logsDir, { recursive: true });

const masterStream    = fs.createWriteStream(path.join(logsDir, 'master.log'), { flags: 'a' });
const decisionsStream = fs.createWriteStream(path.join(logsDir, 'system-decisions.log'), { flags: 'a' });

// SSE clients for real-time dashboard
const sseClients = [];

// ── chalk shim (works even before npm install) ────────────────────────────────
let chalk;
try { chalk = require('chalk'); } catch (_) {
  const id = s => s;
  chalk = { green: id, yellow: id, red: id, blue: id, cyan: id, gray: id,
            bold: { white: id } };
}

function writeJSON(stream, obj) {
  try { stream.write(JSON.stringify(obj) + '\n'); } catch (_) {}
}

function broadcast(entry) {
  const payload = `data: ${JSON.stringify(entry)}\n\n`;
  for (let i = sseClients.length - 1; i >= 0; i--) {
    try { sseClients[i].write(payload); }
    catch (_) { sseClients.splice(i, 1); }
  }
}

function record(level, src, event, message, data = {}) {
  const entry = {
    ts: new Date().toISOString(), level, src, event, message, data
  };
  writeJSON(masterStream, entry);
  if (level === 'DECISION') writeJSON(decisionsStream, entry);
  broadcast(entry);
  return entry;
}

const ICONS = { INFO: '🟢', WARN: '🟡', ERROR: '🔴', DECISION: '🔵', PROGRESS: '⚡' };
const COLORS = {
  INFO:     chalk.green,
  WARN:     chalk.yellow,
  ERROR:    chalk.red,
  DECISION: chalk.blue,
  PROGRESS: chalk.cyan,
};

function fmt(level, src, event, message) {
  const ts    = chalk.gray(`[${new Date().toLocaleTimeString()}]`);
  const icon  = (ICONS[level]  || '  ');
  const color = (COLORS[level] || (s => s));
  const lvl   = color(level.padEnd(8));
  const s     = chalk.cyan(`[${src.slice(0,10).padEnd(10)}]`);
  const e     = `[${event.slice(0,22).padEnd(22)}]`;
  return `${ts} ${icon} ${lvl} ${s} ${e} ${message}`;
}

const api = {
  info:     (src, ev, msg, data) => { console.log(fmt('INFO',     src, ev, msg)); return record('INFO',     src, ev, msg, data); },
  warn:     (src, ev, msg, data) => { console.log(fmt('WARN',     src, ev, msg)); return record('WARN',     src, ev, msg, data); },
  error:    (src, ev, msg, data) => { console.log(fmt('ERROR',    src, ev, msg)); return record('ERROR',    src, ev, msg, data); },
  decision: (src, ev, msg, data) => { console.log(fmt('DECISION', src, ev, msg)); return record('DECISION', src, ev, msg, data); },
  progress: (src, ev, msg, data) => { console.log(fmt('PROGRESS', src, ev, msg)); return record('PROGRESS', src, ev, msg, data); },

  workerLog(workerId, entry) {
    const p = path.join(logsDir, `worker-${workerId}.log`);
    try { fs.appendFileSync(p, JSON.stringify(entry) + '\n'); } catch (_) {}
    broadcast({ ...entry, workerId });
  },

  addSSEClient(res)    { sseClients.push(res); },
  removeSSEClient(res) {
    const i = sseClients.indexOf(res);
    if (i !== -1) sseClients.splice(i, 1);
  },

  banner() {
    const b = chalk.blue;
    const w = chalk.bold.white;
    console.log('');
    console.log(b('╔══════════════════════════════════════════════════════════════╗'));
    console.log(b('║') + w('   ADAGDS — Adaptive Distributed App Generation System      ') + b('║'));
    console.log(b('║') + chalk.gray('   React Native CLI Edition  |  Al-Quran Multi-Tenant       ') + b('║'));
    console.log(b('╚══════════════════════════════════════════════════════════════╝'));
    console.log('');
  }
};

module.exports = api;
