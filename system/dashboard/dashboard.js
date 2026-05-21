const { useEffect, useMemo, useState } = React;

const POLL_INTERVAL = 2000;
const MAX_LOG_ENTRIES = 200;

function fmtDuration(ms) {
  if (!ms && ms !== 0) return '';
  if (ms < 1000) return `${ms}ms`;
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`;
}

function statusClass(status) {
  return String(status || '').toLowerCase().replace(/\s+/g, '_');
}

function normalizeJob(job) {
  const statusMap = {
    QUEUED: 'queued',
    IN_PROGRESS: 'in_progress',
    DONE: 'done',
    FAILED: 'failed',
    RETRYING: 'retrying',
  };
  const status = statusMap[job.status] || String(job.status || '').toLowerCase();
  return {
    id: job.jobId || job.id,
    app: job.appId || job.appName,
    stage: job.stage,
    status,
    startedAt: job.startedAt,
    completedAt: job.completedAt,
    duration: job.duration,
  };
}

function App() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [logs, setLogs] = useState([]);
  const [count, setCount] = useState(5);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('Ready.');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    let mounted = true;
    async function poll() {
      try {
        const res = await fetch('/api/status', { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        if (!mounted) return;
        setData(payload);
        setError(null);
        if (payload.system && payload.system.recommendedAppCount && !busy) {
          setCount((prev) => prev || payload.system.recommendedAppCount);
        }
      } catch (err) {
        if (!mounted) return;
        setError(err.message);
      }
    }
    poll();
    const id = setInterval(poll, POLL_INTERVAL);
    return () => { mounted = false; clearInterval(id); };
  }, [busy]);

  useEffect(() => {
    let source;
    try {
      source = new EventSource('/api/events');
      source.onmessage = (evt) => {
        if (!evt.data) return;
        try {
          const entry = JSON.parse(evt.data);
          setLogs((prev) => {
            const next = [...prev, entry].slice(-MAX_LOG_ENTRIES);
            return next;
          });
        } catch (_) {
          setLogs((prev) => [...prev, { level: 'INFO', message: String(evt.data), ts: new Date().toISOString() }].slice(-MAX_LOG_ENTRIES));
        }
      };
      source.onerror = () => {
        setLogs((prev) => [...prev, { level: 'WARN', message: 'Log stream disconnected. Retrying...', ts: new Date().toISOString() }].slice(-MAX_LOG_ENTRIES));
      };
    } catch (_) {
      setLogs((prev) => [...prev, { level: 'WARN', message: 'EventSource not supported.', ts: new Date().toISOString() }].slice(-MAX_LOG_ENTRIES));
    }
    return () => { if (source) source.close(); };
  }, []);

  const snapshot = data && data.snapshot ? data.snapshot : { jobs: [], workers: [], stats: null };
  const jobs = Array.isArray(snapshot.jobs) ? snapshot.jobs.map(normalizeJob).reverse() : [];
  const workers = Array.isArray(snapshot.workers) ? snapshot.workers : [];
  const apps = Array.isArray(data && data.apps) ? data.apps : [];
  const stats = snapshot.stats || null;
  const system = data && data.system ? data.system : null;

  const statsView = useMemo(() => {
    if (stats) return stats;
    const counts = { total: jobs.length, inProgress: 0, queued: 0, done: 0, failed: 0 };
    jobs.forEach((j) => {
      if (j.status === 'in_progress') counts.inProgress++;
      else if (j.status === 'queued') counts.queued++;
      else if (j.status === 'done') counts.done++;
      else if (j.status === 'failed') counts.failed++;
    });
    return counts;
  }, [stats, jobs]);

  async function onGenerate() {
    const numeric = Number(count);
    if (!numeric || numeric < 1) {
      setStatusMsg('Enter a valid app count.');
      return;
    }
    setBusy(true);
    setStatusMsg('Starting generation...');
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ count: numeric }),
      });
      if (!res.ok) {
        const payload = await res.json().catch(() => ({}));
        throw new Error(payload.error || `HTTP ${res.status}`);
      }
      setStatusMsg('Generation started. Watch jobs and workers.');
    } catch (err) {
      setStatusMsg(`Failed to start: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <div className="title">ADAGDS Dashboard</div>
          <div className="subtitle">Adaptive Distributed Application Generation &amp; Deployment System</div>
        </div>
        <div className="topbar-right">
          <span className="badge">LIVE</span>
          <span className="time">{now.toLocaleTimeString('en-US', { hour12: false })}</span>
        </div>
      </header>

      <section className="panel">
        <div className="panel-header">
          <h2>Generate Apps</h2>
          <div className="generate-form">
            <input
              type="number"
              min="1"
              value={count}
              onChange={(e) => setCount(e.target.value)}
              className="input"
              aria-label="App count"
            />
            <button className="btn" onClick={onGenerate} disabled={busy}>
              {busy ? 'Starting...' : 'Create Apps'}
            </button>
          </div>
        </div>
        <div className={`status ${error ? 'status-error' : ''}`}>
          {error ? `Status: ${error}` : statusMsg}
        </div>
      </section>

      <div className="grid">
        <section className="panel">
          <h2>System</h2>
          <div className="kv-grid">
            <div className="kv"><span>CPU</span><strong>{system ? system.cpuCores : '—'}</strong></div>
            <div className="kv"><span>Free RAM</span><strong>{system ? `${system.freeMemGB.toFixed(1)} GB` : '—'}</strong></div>
            <div className="kv"><span>Total RAM</span><strong>{system ? `${system.totalMemGB.toFixed(1)} GB` : '—'}</strong></div>
            <div className="kv"><span>GPU</span><strong>{system ? (system.gpuAvailable ? 'Yes' : 'No') : '—'}</strong></div>
            <div className="kv"><span>Apps</span><strong>{system ? system.recommendedAppCount : '—'}</strong></div>
            <div className="kv"><span>Workers</span><strong>{system ? system.recommendedWorkers : '—'}</strong></div>
          </div>
          <div className="decision">{system ? system.decision : 'Waiting for analysis...'}</div>
        </section>

        <section className="panel">
          <h2>Build Stats</h2>
          <div className="stat-grid">
            <div className="stat"><span>Total</span><strong>{statsView.total ?? 0}</strong></div>
            <div className="stat"><span>Running</span><strong>{statsView.inProgress ?? 0}</strong></div>
            <div className="stat"><span>Queued</span><strong>{statsView.queued ?? 0}</strong></div>
            <div className="stat"><span>Done</span><strong>{statsView.done ?? 0}</strong></div>
            <div className="stat"><span>Failed</span><strong>{statsView.failed ?? 0}</strong></div>
          </div>
        </section>
      </div>

      <section className="panel">
        <h2>Workers</h2>
        <div className="card-grid">
          {workers.length === 0 && <div className="empty">Workers will appear here.</div>}
          {workers.map((w) => {
            const statusRaw = String(w.status || 'IDLE').toLowerCase();
            const jobId = w.currentJobId || w.currentJob || 'Idle';
            return (
              <div key={w.id} className={`card ${statusClass(statusRaw)}`}>
                <div className="card-title">Worker {w.id}</div>
                <div className="card-meta">Status: {statusRaw}</div>
                <div className="card-meta">Job: {jobId}</div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Jobs</h2>
        <div className="card-grid">
          {jobs.length === 0 && <div className="empty">Jobs will appear here.</div>}
          {jobs.map((j) => {
            const duration = j.duration
              ? fmtDuration(j.duration)
              : j.startedAt && j.completedAt
                ? fmtDuration(new Date(j.completedAt) - new Date(j.startedAt))
                : j.startedAt && j.status === 'in_progress'
                  ? fmtDuration(Date.now() - new Date(j.startedAt))
                  : '';
            return (
              <div key={j.id} className={`card ${statusClass(j.status)}`}>
                <div className="card-title">{j.id}</div>
                <div className="card-meta">App: {j.app}</div>
                <div className="card-meta">Stage: {j.stage || '—'}</div>
                <div className="card-meta">Status: {j.status}</div>
                {duration && <div className="card-meta">Duration: {duration}</div>}
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel">
        <h2>Apps</h2>
        <div className="card-grid">
          {apps.length === 0 && <div className="empty">Apps will appear here.</div>}
          {apps.map((a) => (
            <div key={a.appId} className={`card ${statusClass(a.status)}`}>
              <div className="card-title">{a.displayName}</div>
              <div className="card-meta">Status: {a.status}</div>
              <div className="card-meta">Port: {a.port}</div>
              {a.url && (
                <a className="link" href={a.url} target="_blank" rel="noopener">Open App</a>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>System Log</h2>
        <div className="log">
          {logs.length === 0 && <div className="empty">Waiting for logs...</div>}
          {logs.map((l, idx) => (
            <div key={`${l.ts || idx}-${idx}`} className="log-row">
              <span className={`log-level ${statusClass(l.level || 'info')}`}>{l.level || 'INFO'}</span>
              <span className="log-time">{l.ts ? new Date(l.ts).toLocaleTimeString('en-US', { hour12: false }) : '--:--:--'}</span>
              <span className="log-msg">{l.message || l.msg || ''}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
