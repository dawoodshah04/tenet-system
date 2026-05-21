/* ============================================================
   ADAGDS Dashboard — Interactive React UI
   ============================================================ */
const { useEffect, useMemo, useRef, useState, useCallback } = React;

const POLL_INTERVAL  = 2000;
const MAX_LOG        = 200;

/* ── Helpers ─────────────────────────────────────────────────── */
function fmtDuration(ms) {
  if (!ms && ms !== 0) return '';
  if (ms < 1000)  return `${ms}ms`;
  if (ms < 60000) return `${(ms/1000).toFixed(1)}s`;
  return `${Math.floor(ms/60000)}m ${Math.floor((ms%60000)/1000)}s`;
}
function statusClass(s) { return String(s||'').toLowerCase().replace(/\s+/g,'_'); }
function normalizeJob(job) {
  const map = { QUEUED:'queued', IN_PROGRESS:'in_progress', DONE:'done', FAILED:'failed', RETRYING:'retrying' };
  return {
    id: job.jobId||job.id, app: job.appId||job.appName,
    stage: job.stage, status: map[job.status]||String(job.status||'').toLowerCase(),
    startedAt: job.startedAt, completedAt: job.completedAt, duration: job.duration,
  };
}

/* ── Theme / Icon registry ───────────────────────────────────── */
const THEME_META = {
  shopping: { color:'#10b981', bg:'#0b1210', card:'#111c17', label:'GreenCart',   emoji:'🛒', tagline:'Smart picks, fast checkout' },
  quran:    { color:'#1a9e6a', bg:'#0D1B0D', card:'#1A2E1A', label:'Al-Quran',    emoji:'📖', tagline:'Holy Quran with Urdu Translation' },
  cargo:    { color:'#f59e0b', bg:'#0f0c08', card:'#17120b', label:'CargoPulse',  emoji:'🚚', tagline:'Track every mile' },
  recipe:   { color:'#c2714f', bg:'#14100d', card:'#1b1511', label:'WarmPlate',   emoji:'🍽️', tagline:'Cook simple. Eat well.' },
  habit:    { color:'#6366f1', bg:'#0b0b12', card:'#12131d', label:'StreakLab',   emoji:'⚡', tagline:'Small steps, big wins' },
  default:  { color:'#a8e6a8', bg:'#0c1a12', card:'#111c17', label:'App',         emoji:'📱', tagline:'' },
};
const SVG_ICONS = {
  shopping: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>,
  quran:    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/><line x1="8" y1="7" x2="16" y2="7"/><line x1="8" y1="11" x2="14" y2="11"/></svg>,
  cargo:    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 5v3h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
  recipe:   <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V8a2 2 0 00-2-2z"/><path d="M8 6V4"/><path d="M12 6V3"/><path d="M16 6V4"/><path d="M8 14h8"/><path d="M8 11h5"/></svg>,
  habit:    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  default:  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="12" cy="12" r="3"/></svg>,
};

function getThemeKey(appId) {
  if (!appId) return 'default';
  const id = String(appId).toLowerCase();
  if (id.includes('shopping')||id.includes('cart')) return 'shopping';
  if (id.includes('quran')||id.includes('edition')) return 'quran';
  if (id.includes('cargo')||id.includes('pulse'))   return 'cargo';
  if (id.includes('recipe')||id.includes('warm')||id.includes('plate')) return 'recipe';
  if (id.includes('habit')||id.includes('streak'))  return 'habit';
  return 'default';
}

function AppIcon({ appId }) {
  const key   = getThemeKey(appId);
  const color = THEME_META[key].color;
  return <span style={{ color, display:'flex', alignItems:'center', flexShrink:0, filter:`drop-shadow(0 0 5px ${color}55)` }}>{SVG_ICONS[key]||SVG_ICONS.default}</span>;
}

/* ── App Preview Mock ────────────────────────────────────────── */
function AppPreviewMock({ appId, url, displayName }) {
  const key  = getThemeKey(appId);
  const meta = THEME_META[key] || THEME_META.default;

  if (url) {
    return (
      <div className="preview-iframe-wrap">
        <iframe src={url} title={displayName} className="preview-iframe"
          sandbox="allow-scripts allow-same-origin" loading="lazy" />
      </div>
    );
  }

  /* Fallback HTML mockup per theme */
  const MOCKS = {
    shopping: (
      <div className="mock-screen" style={{ background: meta.bg, fontFamily:'Inter,sans-serif' }}>
        <div className="mock-header" style={{ background: meta.card }}>
          <span style={{ color: meta.color, fontWeight:700 }}>🛒 GreenCart</span>
          <span style={{ color:'#10b981', fontSize:11 }}>3 🛍</span>
        </div>
        <div className="mock-hero" style={{ background: meta.color, margin:'10px', borderRadius:10, padding:'12px 14px' }}>
          <div style={{ color:'#fff', fontWeight:700, fontSize:13 }}>Fresh Picks 🌿</div>
          <div style={{ color:'rgba(255,255,255,.7)', fontSize:10, marginTop:3 }}>Free delivery over $30</div>
          <div style={{ marginTop:8, background:'#f59e0b', display:'inline-block', padding:'3px 10px', borderRadius:99, fontSize:10, fontWeight:700, color:'#000' }}>Shop Now</div>
        </div>
        <div className="mock-pills">
          {['All','Fresh','Home','Electronics'].map((c,i) => <span key={c} className="mock-pill" style={{ background: i===0 ? meta.color:'rgba(255,255,255,.08)', color: i===0?'#fff':'#9aa' }}>{c}</span>)}
        </div>
        <div className="mock-grid">
          {[['Olive Oil','$12.50','⭐4.6'],['Ceramic Mug','$18.00','⭐4.4'],['Earbuds','$59.00','⭐4.8'],['Vitamin C','$22.00','⭐4.5']].map(([n,p,r]) => (
            <div key={n} className="mock-card" style={{ background: meta.card }}>
              <div style={{ color:'#f59e0b', fontSize:9, background:'rgba(245,158,11,.15)', padding:'1px 6px', borderRadius:99, display:'inline-block', marginBottom:4 }}>New</div>
              <div style={{ color:'#d1fae5', fontSize:11, fontWeight:600 }}>{n}</div>
              <div style={{ color: meta.color, fontSize:13, fontWeight:700, marginTop:2 }}>{p}</div>
              <div style={{ color:'#9aa', fontSize:9, marginTop:2 }}>{r}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    quran: (
      <div className="mock-screen" style={{ background: meta.bg, fontFamily:'Amiri,serif', direction:'rtl' }}>
        <div className="mock-header" style={{ background: meta.card }}>
          <span style={{ color: meta.color, fontWeight:700, fontSize:13 }}>📖 القرآن الكريم</span>
          <span style={{ color:'#1a9e6a', fontSize:10 }}>Edition 02</span>
        </div>
        <div style={{ padding:'12px 14px' }}>
          <div style={{ color:'#F5F5F0', fontWeight:700, fontSize:11, marginBottom:8 }}>السور المكية</div>
          {[['الفاتحة','Al-Fatiha','7'],['البقرة','Al-Baqarah','286'],['آل عمران','Al-Imran','200']].map(([ar,en,v]) => (
            <div key={ar} className="mock-row" style={{ background: meta.card }}>
              <div style={{ width:28, height:28, borderRadius:6, background:meta.color, display:'flex', alignItems:'center', justifyContent:'center', color:'#fff', fontSize:11, fontWeight:700, flexShrink:0 }}>{v}</div>
              <div style={{ flex:1, paddingRight:8 }}>
                <div style={{ color:'#F5F5F0', fontSize:12, fontWeight:600 }}>{ar}</div>
                <div style={{ color:'#9aa', fontSize:10 }}>{en}</div>
              </div>
              <span style={{ color: meta.color, fontSize:16 }}>›</span>
            </div>
          ))}
        </div>
      </div>
    ),
    cargo: (
      <div className="mock-screen" style={{ background: meta.bg, fontFamily:'Inter,sans-serif' }}>
        <div className="mock-header" style={{ background: meta.card }}>
          <span style={{ color: meta.color, fontWeight:700 }}>🚚 CargoPulse</span>
          <span style={{ color:'#22c55e', fontSize:10, background:'rgba(34,197,94,.12)', padding:'2px 8px', borderRadius:99 }}>● LIVE</span>
        </div>
        <div className="mock-pills" style={{ justifyContent:'space-around', margin:'8px 10px' }}>
          {[['3','In Transit','#f59e0b'],['1','Delivered','#22c55e'],['1','Delayed','#ef4444']].map(([v,l,c]) => (
            <div key={l} style={{ textAlign:'center', background: meta.card, borderTop:`2px solid ${c}`, padding:'6px 10px', borderRadius:8, flex:1, margin:'0 3px' }}>
              <div style={{ color:c, fontSize:16, fontWeight:700 }}>{v}</div>
              <div style={{ color:'#9aa', fontSize:9 }}>{l}</div>
            </div>
          ))}
        </div>
        {[['C-701','Karachi → Lahore','In Transit',62,'#f59e0b'],['C-780','Faisalabad → Rwp','Delivered',100,'#22c55e']].map(([id,route,st,pct,c]) => (
          <div key={id} className="mock-row" style={{ background: meta.card, flexDirection:'column', alignItems:'flex-start' }}>
            <div style={{ display:'flex', justifyContent:'space-between', width:'100%' }}>
              <span style={{ color:'#fde68a', fontWeight:700, fontSize:11 }}>{id}</span>
              <span style={{ color:c, fontSize:10, fontWeight:700 }}>{st}</span>
            </div>
            <div style={{ color:'#9aa', fontSize:10, margin:'2px 0' }}>{route}</div>
            <div style={{ width:'100%', height:4, background:'rgba(255,255,255,.06)', borderRadius:99, marginTop:4 }}>
              <div style={{ width:`${pct}%`, height:4, background:c, borderRadius:99 }}/>
            </div>
          </div>
        ))}
      </div>
    ),
    recipe: (
      <div className="mock-screen" style={{ background: meta.bg, fontFamily:'Georgia,serif' }}>
        <div className="mock-header" style={{ background: meta.card }}>
          <span style={{ color: meta.color, fontWeight:700 }}>🍽️ WarmPlate</span>
          <span style={{ color:'#c2714f', fontSize:10 }}>♥ 2 saved</span>
        </div>
        <div style={{ padding:'10px 12px' }}>
          <div style={{ color:'#f7d7c2', fontWeight:700, fontSize:11, marginBottom:6 }}>Featured Recipes</div>
          {[['Roasted Tomato Pasta','25 min',['vegan','quick']],['Creamy Lentil Soup','35 min',['comfort']],['Honey Citrus Salad','10 min',['fresh']]].map(([n,t,tags]) => (
            <div key={n} className="mock-row" style={{ background: meta.card, flexDirection:'column', alignItems:'flex-start', gap:4 }}>
              <div style={{ display:'flex', justifyContent:'space-between', width:'100%' }}>
                <span style={{ color:'#f7d7c2', fontWeight:600, fontSize:11 }}>{n}</span>
                <span style={{ color:'#9aa', fontSize:9, border:'1px solid rgba(255,255,255,.1)', padding:'1px 6px', borderRadius:99 }}>⏱ {t}</span>
              </div>
              <div style={{ display:'flex', gap:4 }}>
                {tags.map(tag => <span key={tag} style={{ color: meta.color, fontSize:9, background:'rgba(194,113,79,.15)', padding:'1px 6px', borderRadius:99 }}>{tag}</span>)}
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    habit: (
      <div className="mock-screen" style={{ background: meta.bg, fontFamily:'Inter,sans-serif' }}>
        <div className="mock-header" style={{ background: meta.card }}>
          <span style={{ color: meta.color, fontWeight:700 }}>⚡ StreakLab</span>
          <span style={{ color:'#6366f1', fontSize:10, background:'rgba(99,102,241,.2)', padding:'2px 8px', borderRadius:4 }}>THU</span>
        </div>
        <div style={{ margin:'10px 12px', background: meta.card, borderRadius:10, padding:12 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div>
              <div style={{ color:'#c7d2fe', fontWeight:700, fontSize:12 }}>Today's Progress</div>
              <div style={{ color:'#9aa', fontSize:10, marginTop:2 }}>2 of 3 complete</div>
            </div>
            <div style={{ color:'#22c55e', fontWeight:700, fontSize:22 }}>67%</div>
          </div>
          <div style={{ height:6, background:'rgba(255,255,255,.06)', borderRadius:99, margin:'8px 0' }}>
            <div style={{ width:'67%', height:6, background:'#22c55e', borderRadius:99 }}/>
          </div>
          <div style={{ display:'flex', gap:4, justifyContent:'space-between' }}>
            {['M','T','W','T','F','S','S'].map((d,i) => <div key={i} style={{ width:28, height:28, borderRadius:6, background: i===3?'#6366f1':'rgba(255,255,255,.06)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:10, color: i===3?'#fff':'#9aa', fontWeight:600 }}>{d}</div>)}
          </div>
        </div>
        {[['Read 20 min',true,'🔥 12'],['Drink water',false,'🔥 7'],['Stretch',true,'🔥 3']].map(([n,done,streak]) => (
          <div key={n} className="mock-row" style={{ background: meta.card, border: done ? '1px solid rgba(99,102,241,.4)' : undefined }}>
            <div style={{ width:18, height:18, borderRadius:5, background: done ? '#6366f1' : 'transparent', border: done?'none':'1px solid rgba(255,255,255,.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              {done && <span style={{ color:'#fff', fontSize:11, fontWeight:700 }}>✓</span>}
            </div>
            <div style={{ flex:1 }}>
              <div style={{ color:'#c7d2fe', fontSize:11, fontWeight:600, textDecoration: done?'line-through':'none', opacity: done?0.6:1 }}>{n}</div>
              <div style={{ color:'#6366f1', fontSize:10, marginTop:1 }}>{streak}</div>
            </div>
          </div>
        ))}
      </div>
    ),
  };

  return (
    <div className="preview-mock-wrap">
      {MOCKS[key] || (
        <div className="mock-screen" style={{ background: meta.bg, alignItems:'center', justifyContent:'center' }}>
          <div style={{ fontSize:40 }}>{meta.emoji}</div>
          <div style={{ color: meta.color, marginTop:8, fontWeight:700 }}>{displayName}</div>
          <div style={{ color:'#9aa', fontSize:11, marginTop:4 }}>{meta.tagline}</div>
        </div>
      )}
    </div>
  );
}

/* ── Preview Modal ───────────────────────────────────────────── */
function PreviewModal({ app, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  const key  = getThemeKey(app.appId);
  const meta = THEME_META[key] || THEME_META.default;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        {/* Modal header */}
        <div className="modal-header" style={{ borderBottomColor: meta.color }}>
          <div className="modal-title-row">
            <AppIcon appId={app.appId} />
            <div>
              <div className="modal-title">{app.displayName}</div>
              <div className="modal-sub" style={{ color: meta.color }}>{meta.tagline}</div>
            </div>
          </div>
          <div className="modal-actions">
            {app.url && (
              <a href={app.url} target="_blank" rel="noopener" className="modal-open-btn"
                style={{ background: meta.color }}>
                Open Live ↗
              </a>
            )}
            <button className="modal-close" onClick={onClose}>✕</button>
          </div>
        </div>

        {/* Phone frame */}
        <div className="phone-frame-outer">
          <div className="phone-frame" style={{ borderColor: `${meta.color}55` }}>
            <div className="phone-notch" style={{ background: meta.color }} />
            <div className="phone-screen">
              <AppPreviewMock appId={app.appId} url={app.url} displayName={app.displayName} />
            </div>
          </div>
        </div>

        {/* Meta strip */}
        <div className="modal-meta">
          <div className="modal-meta-item"><span>Theme</span><strong style={{ color: meta.color }}>{key}</strong></div>
          <div className="modal-meta-item"><span>Status</span><strong>{app.status}</strong></div>
          <div className="modal-meta-item"><span>Port</span><strong>{app.port}</strong></div>
          {app.primaryColor && (
            <div className="modal-meta-item">
              <span>Color</span>
              <strong style={{ display:'flex', alignItems:'center', gap:4 }}>
                <span style={{ width:10, height:10, borderRadius:'50%', background: app.primaryColor, display:'inline-block' }}/>
                {app.primaryColor}
              </strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Toast ───────────────────────────────────────────────────── */
function Toast({ message, type, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, []);
  return <div className={`toast toast-${type}`}>{message}</div>;
}

/* ── Animated Counter ────────────────────────────────────────── */
function AnimatedNum({ value }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  useEffect(() => {
    if (value === prev.current) return;
    const diff   = value - prev.current;
    const steps  = 12;
    let step = 0;
    const id = setInterval(() => {
      step++;
      setDisplay(Math.round(prev.current + diff * (step/steps)));
      if (step >= steps) { clearInterval(id); prev.current = value; }
    }, 25);
    return () => clearInterval(id);
  }, [value]);
  return <>{display}</>;
}

/* ── Pinned App02 Card ───────────────────────────────────────── */
const APP02_STATIC = {
  appId: 'quran_app_02', displayName: 'Al-Quran — Edition 02',
  status: 'deployed', port: 3002, baseUrl: '/app2',
  primaryColor: '#1a9e6a', url: 'http://localhost:3000/app2',
};

/* ── Main App Component ──────────────────────────────────────── */
function App() {
  const [data,       setData]      = useState(null);
  const [error,      setError]     = useState(null);
  const [logs,       setLogs]      = useState([]);
  const [appsInput,  setAppsInput] = useState('1,3,4,5');
  const [busy,       setBusy]      = useState(false);
  const [statusMsg,  setStatusMsg] = useState('Ready.');
  const [now,        setNow]       = useState(new Date());
  const [preview,    setPreview]   = useState(null);   // app object to preview
  const [logSearch,  setLogSearch] = useState('');
  const [logOpen,    setLogOpen]   = useState(true);
  const [toasts,     setToasts]    = useState([]);
  const [activeTab,  setActiveTab] = useState('apps'); // 'apps' | 'workers' | 'jobs'
  const logEndRef = useRef(null);

  const addToast = useCallback((msg, type='info') => {
    const id = Date.now();
    setToasts(prev => [...prev.slice(-2), { id, msg, type }]);
  }, []);

  /* Clock */
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(t); }, []);

  /* Polling */
  useEffect(() => {
    let mounted = true;
    async function poll() {
      try {
        const res  = await fetch('/api/status', { cache:'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const payload = await res.json();
        if (!mounted) return;
        setData(payload);
        setError(null);
      } catch (err) { if (mounted) setError(err.message); }
    }
    poll();
    const id = setInterval(poll, POLL_INTERVAL);
    return () => { mounted = false; clearInterval(id); };
  }, []);

  /* SSE Logs */
  useEffect(() => {
    let source;
    try {
      source = new EventSource('/api/events');
      source.onmessage = (evt) => {
        if (!evt.data) return;
        try {
          const entry = JSON.parse(evt.data);
          setLogs(prev => [...prev, entry].slice(-MAX_LOG));
          if (entry.level === 'ERROR') addToast(entry.message||entry.msg||'Error', 'error');
          if (entry.event === 'ALL_DONE') addToast('All apps scaffolded!', 'success');
        } catch (_) {
          setLogs(prev => [...prev, { level:'INFO', message: String(evt.data), ts: new Date().toISOString() }].slice(-MAX_LOG));
        }
      };
      source.onerror = () => setLogs(prev => [...prev, { level:'WARN', message:'Log stream disconnected. Retrying…', ts: new Date().toISOString() }].slice(-MAX_LOG));
    } catch (_) {}
    return () => { if (source) source.close(); };
  }, []);

  /* Auto-scroll logs */
  useEffect(() => { if (logOpen && logEndRef.current) logEndRef.current.scrollIntoView({ behavior:'smooth' }); }, [logs, logOpen]);

  const snapshot  = data?.snapshot || { jobs:[], workers:[], stats:null };
  const jobs      = Array.isArray(snapshot.jobs)    ? snapshot.jobs.map(normalizeJob).reverse() : [];
  const workers   = Array.isArray(snapshot.workers) ? snapshot.workers : [];
  const apiApps   = Array.isArray(data?.apps)       ? data.apps : [];
  const system    = data?.system || null;

  /* Always include app02 */
  const apps = useMemo(() => {
    const has02 = apiApps.some(a => a.appId === APP02_STATIC.appId || a.baseUrl === '/app2');
    return has02 ? apiApps : [APP02_STATIC, ...apiApps];
  }, [apiApps]);

  const statsView = useMemo(() => {
    if (snapshot.stats) return snapshot.stats;
    const c = { total:jobs.length, inProgress:0, queued:0, done:0, failed:0 };
    jobs.forEach(j => {
      if (j.status==='in_progress') c.inProgress++;
      else if (j.status==='queued') c.queued++;
      else if (j.status==='done') c.done++;
      else if (j.status==='failed') c.failed++;
    });
    return c;
  }, [snapshot.stats, jobs]);

  function parseApps(v) {
    return v.split(',').map(x => Number(x.trim())).filter(x => Number.isFinite(x) && x > 0);
  }

  async function onGenerate() {
    const nums = parseApps(appsInput);
    if (!nums.length) { setStatusMsg('Enter app numbers e.g. 1,3,4,5'); return; }
    if (nums.includes(2)) { setStatusMsg('App02 is locked to Quran.'); return; }
    setBusy(true); setStatusMsg('Starting generation…');
    try {
      const res = await fetch('/api/generate', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({ apps: nums }),
      });
      if (!res.ok) { const p = await res.json().catch(()=>({})); throw new Error(p.error||`HTTP ${res.status}`); }
      setStatusMsg('Generation started! Watching jobs…');
      addToast(`Generating apps: ${nums.join(', ')}`, 'success');
    } catch (err) {
      setStatusMsg(`Failed: ${err.message}`);
      addToast(err.message, 'error');
    } finally { setBusy(false); }
  }

  const filteredLogs = useMemo(() =>
    logSearch ? logs.filter(l => (l.message||l.msg||'').toLowerCase().includes(logSearch.toLowerCase())) : logs
  , [logs, logSearch]);

  return (
    <div className="page">
      {/* Toasts */}
      <div className="toast-container">
        {toasts.map(t => <Toast key={t.id} message={t.msg} type={t.type} onDone={() => setToasts(prev => prev.filter(x => x.id !== t.id))} />)}
      </div>

      {/* Preview Modal */}
      {preview && <PreviewModal app={preview} onClose={() => setPreview(null)} />}

      {/* Header */}
      <header className="topbar">
        <div>
          <div className="title">⚙️ ADAGDS Dashboard</div>
          <div className="subtitle">Adaptive Distributed Application Generation &amp; Deployment System</div>
        </div>
        <div className="topbar-right">
          <div className="live-indicator"><div className="live-dot"/><span className="badge">LIVE</span></div>
          <span className="time">{now.toLocaleTimeString('en-US',{hour12:false})}</span>
        </div>
      </header>

      {/* Generate Panel */}
      <section className="panel">
        <div className="panel-header">
          <h2>🚀 Generate Apps</h2>
          <div className="generate-form">
            <input type="text" value={appsInput} onChange={e=>setAppsInput(e.target.value)}
              className="input" placeholder="1,3,4,5" aria-label="App numbers"
              onKeyDown={e => e.key==='Enter' && !busy && onGenerate()} />
            <button className="btn btn-glow" onClick={onGenerate} disabled={busy}>
              {busy ? <span className="spin">⟳</span> : '▶'}&nbsp;{busy?'Starting…':'Create Apps'}
            </button>
          </div>
        </div>
        <div className={`status ${error?'status-error':''}`}>
          {error ? `⚠ ${error}` : statusMsg}
        </div>
      </section>

      {/* Stats + System */}
      <div className="grid">
        <section className="panel">
          <h2>📊 System</h2>
          <div className="kv-grid">
            <div className="kv"><span>CPU Cores</span><strong>{system?system.cpuCores:'—'}</strong></div>
            <div className="kv"><span>Free RAM</span><strong>{system?`${system.freeMemGB.toFixed(1)} GB`:'—'}</strong></div>
            <div className="kv"><span>Total RAM</span><strong>{system?`${system.totalMemGB.toFixed(1)} GB`:'—'}</strong></div>
            <div className="kv"><span>GPU</span><strong>{system?(system.gpuAvailable?'✅':'✗'):'—'}</strong></div>
            <div className="kv"><span>Apps</span><strong>{system?system.recommendedAppCount:'—'}</strong></div>
            <div className="kv"><span>Workers</span><strong>{system?system.recommendedWorkers:'—'}</strong></div>
          </div>
          <div className="decision">{system?`Decision: ${system.decision}`:'Waiting…'}</div>
        </section>

        <section className="panel">
          <h2>⚡ Build Stats</h2>
          <div className="stat-grid">
            {[['Total',statsView.total??0,'#a8e6a8'],['Running',statsView.inProgress??0,'#38bdf8'],
              ['Queued',statsView.queued??0,'#fbbf24'],['Done',statsView.done??0,'#4ade80'],
              ['Failed',statsView.failed??0,'#f87171']].map(([l,v,c]) => (
              <div key={l} className="stat" style={{'--stat-color':c}}>
                <span>{l}</span>
                <strong style={{color:c}}><AnimatedNum value={v}/></strong>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Tab Panel: Workers / Jobs / Apps */}
      <section className="panel">
        <div className="tab-bar">
          {[['apps',`Apps (${apps.length})`],['workers',`Workers (${workers.length})`],['jobs',`Jobs (${jobs.length})`]].map(([key,label]) => (
            <button key={key} className={`tab-btn ${activeTab===key?'tab-active':''}`}
              onClick={()=>setActiveTab(key)}>{label}</button>
          ))}
        </div>

        {/* ── Apps Tab ── */}
        {activeTab==='apps' && (
          <div className="card-grid">
            {apps.length===0 && <div className="empty">Apps will appear here.</div>}
            {apps.map(a => {
              const key   = getThemeKey(a.appId);
              const meta  = THEME_META[key] || THEME_META.default;
              const isLocked = a.appId === APP02_STATIC.appId;
              return (
                <div key={a.appId} className={`card app-card ${statusClass(a.status)}`}
                  style={{'--app-color': meta.color}}>
                  <div className="app-card-header">
                    <AppIcon appId={a.appId}/>
                    <div style={{flex:1}}>
                      <div className="card-title">{a.displayName}
                        {isLocked && <span className="lock-badge">🔒 Locked</span>}
                      </div>
                      <div className="card-meta app-theme-badge">{key}</div>
                    </div>
                  </div>
                  <div className="card-meta">
                    Status: <span className={`status-chip status-${statusClass(a.status)}`}>{a.status}</span>
                  </div>
                  {a.primaryColor && (
                    <div className="app-color-row">
                      <span className="color-dot" style={{background:a.primaryColor}}/>
                      <span className="card-meta">{a.primaryColor}</span>
                    </div>
                  )}
                  <div className="app-btn-row">
                    <button className="preview-btn" style={{'--app-color':meta.color}}
                      onClick={() => setPreview(a)}>
                      👁 Preview
                    </button>
                    {a.url && (
                      <a className="app-link" href={a.url} target="_blank" rel="noopener"
                        style={{'--app-color':meta.color}}>↗ Open</a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Workers Tab ── */}
        {activeTab==='workers' && (
          <div className="card-grid">
            {workers.length===0 && <div className="empty">Workers appear here during generation.</div>}
            {workers.map(w => {
              const st = String(w.status||'IDLE').toLowerCase();
              const isActive = st==='busy'||st==='working';
              return (
                <div key={w.id} className={`card ${statusClass(st)}`}>
                  <div className="worker-header">
                    <div className={`worker-indicator ${isActive?'worker-active':''}`}/>
                    <div className="card-title">Worker #{w.id}</div>
                  </div>
                  <div className="card-meta">Status: <strong style={{color:isActive?'#38bdf8':'#9aa'}}>{st.toUpperCase()}</strong></div>
                  <div className="card-meta">Job: {w.currentJobId||w.currentJob||'—'}</div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Jobs Tab ── */}
        {activeTab==='jobs' && (
          <div className="card-grid">
            {jobs.length===0 && <div className="empty">Jobs appear here during generation.</div>}
            {jobs.map(j => {
              const dur = j.duration
                ? fmtDuration(j.duration)
                : j.startedAt&&j.completedAt ? fmtDuration(new Date(j.completedAt)-new Date(j.startedAt))
                : j.startedAt&&j.status==='in_progress' ? fmtDuration(Date.now()-new Date(j.startedAt)) : '';
              const isRunning = j.status==='in_progress';
              return (
                <div key={j.id} className={`card ${statusClass(j.status)} ${isRunning?'card-pulse':''}`}>
                  <div className="card-title">{j.id}</div>
                  <div className="card-meta">App: {j.app}</div>
                  <div className="card-meta">Stage: {j.stage||'—'}</div>
                  <div className="card-meta">
                    Status: <span className={`status-chip status-${statusClass(j.status)}`}>{j.status}</span>
                  </div>
                  {dur && <div className="card-meta">⏱ {dur}</div>}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Log Panel */}
      <section className="panel">
        <div className="panel-header">
          <h2>📋 System Log <span style={{opacity:.5,fontWeight:400,fontSize:'.8rem'}}>({filteredLogs.length})</span></h2>
          <div className="log-controls">
            <input className="input log-search" placeholder="🔍 Filter logs…"
              value={logSearch} onChange={e=>setLogSearch(e.target.value)} />
            <button className="btn btn-sm" onClick={()=>setLogOpen(o=>!o)}>
              {logOpen?'▲ Hide':'▼ Show'}
            </button>
            <button className="btn btn-sm" onClick={()=>setLogs([])}>Clear</button>
          </div>
        </div>
        {logOpen && (
          <div className="log">
            {filteredLogs.length===0 && <div className="empty">No logs yet…</div>}
            {filteredLogs.map((l,idx) => (
              <div key={`${l.ts||idx}-${idx}`} className="log-row">
                <span className={`log-level ${statusClass(l.level||'info')}`}>{l.level||'INFO'}</span>
                <span className="log-time">{l.ts?new Date(l.ts).toLocaleTimeString('en-US',{hour12:false}):'--:--:--'}</span>
                <span className="log-msg">{l.message||l.msg||''}</span>
              </div>
            ))}
            <div ref={logEndRef}/>
          </div>
        )}
      </section>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
