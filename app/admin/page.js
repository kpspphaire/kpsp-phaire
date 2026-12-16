'use client';
import { videoList } from '@/lib/video';
import VideoInput from './VideoInput';
import AccountSettings from './AccountSettings';
import Properties from './Properties';
import Enquiries from './Enquiries';
import WebsiteEditor from './WebsiteEditor';
import Link from 'next/link';
import styles from './admin-bar.module.css';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { F } from '@/lib/fields';
const TABS = ['dashboard', 'properties', 'leads', 'visits', 'content', 'settings'];
const call = async (url, method, body) => {
  const r = await fetch(url, { method, body: body && JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  if (!r.ok || j == null) {
    const fallback = r.status === 413 ? 'Upload too large.' : 'Server response unavailable (HTTP ' + r.status + '). Refresh the list before retrying.';
    throw new Error(j?.error || fallback);
  }
  return j;
};
const label = n => n.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());

export default function AdminPage() {
  const [videoBusy, setVideoBusy] = useState(false);
  const drawer = useRef(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 801px)');
    const closeDrawer = () => { if (desktop.matches) drawer.current?.close(); };
    desktop.addEventListener('change', closeDrawer);
    return () => desktop.removeEventListener('change', closeDrawer);
  }, []);
  const [data, setData] = useState(null), [tab, setTab] = useState('dashboard'), [edit, setEdit] = useState(null), [q, setQ] = useState(''), [err, setErr] = useState('');
  const load = () => Promise.all(Object.keys(F).map(async k => [k, await call('/api/admin/' + k)])).then(x => setData(Object.fromEntries(x))).catch(e => { setData(false); setErr(e.message); });
  useEffect(() => { load(); }, []);
  const run = async fn => { try { setErr(''); await fn(); } catch (e) { setErr(e.message); } };

  if (data === null) return <p className="wrap">Loading…</p>;
  if (data === false) return (
    <>
    <nav className={styles.bar} aria-label="Admin shortcuts">
      <div className="wrap">
        <Link href="/admin" aria-label="KP Spphaire admin">
          <img src="/kp-spphaire-navy.png" alt="KP Spphaire" width="768" height="170" />
        </Link>
        <Link className={styles.back} href="/">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M20 12H4m7-7-7 7 7 7" />
          </svg>
          Back to public site
        </Link>
      </div>
    </nav>
    <form className="wrap narrow form" onSubmit={e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); run(async () => { await call('/api/auth', 'POST', d); await load(); }); }}>
      <h1>Admin login</h1><input name="email" type="email" placeholder="Email" required /><input name="password" type="password" placeholder="Password" required />
      <button className="btn">Log in</button><p role="status">{err}</p>
    </form></>);

  const save = (entity, d) => run(async () => { await call('/api/admin/' + entity, 'POST', d); setEdit(null); await load(); setErr('Saved'); });
  const upload = (name, type, file) => run(async () => {
    let f = file;
    if (file.type.startsWith('image/')) {
      const img = await createImageBitmap(file), s = Math.min(1, 1600 / img.width), cv = document.createElement('canvas');
      cv.width = img.width * s; cv.height = img.height * s; cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
      f = await new Promise(r => cv.toBlob(r, 'image/webp', .82));
    }
    const fd = new FormData(); fd.append('file', f);
    const r = await fetch('/api/media', { method: 'POST', body: fd }), j = await r.json();
    if (!r.ok) throw new Error(j.error);
    setEdit(e => ({ ...e, d: { ...e.d, [name]: type === 'list' ? [...(e.d[name] || []), j.url] : j.url } }));
  });
  const set = (n, v) => setEdit(e => ({ ...e, d: { ...e.d, [n]: v } }));
  const input = ([n, t = 'text', opts]) => {
    const v = edit.d[n] ?? '';
    if (n === 'tourVideo') return <VideoInput key={n} value={videoList(v)} busy={videoBusy} setBusy={setVideoBusy}
      change={urls => setEdit(current => current && current.token === edit.token
        ? { ...current, d: { ...current.d, tourVideo: urls } } : current)} />;
    return <label key={n}>{label(n)}{n === 'title' && ' *'}
      {t === 'select' ? <select value={v} onChange={e => set(n, e.target.value)}><option value="">Select</option>{opts.map(o => <option key={o}>{o}</option>)}</select>
        : t === 'textarea' ? <textarea value={v} onChange={e => set(n, e.target.value)} />
        : t === 'list' ? <textarea placeholder="One image URL per line, or upload" value={(v || []).join('\n')} onChange={e => set(n, e.target.value.split('\n'))} />
        : <input type={t} value={v} onChange={e => set(n, e.target.value)} />}
      {t === 'list' && <input type="file" accept="image/*" onChange={e => e.target.files[0] && upload(n, t, e.target.files[0])} />}
    </label>;
  };
  const { properties: P, leads: L, visits: V } = data;
  const count = (a, s) => a.filter(x => x.status === s).length;
  const today = new Date().toLocaleDateString('en-CA');
  const stats = [['Published', count(P, 'Published')], ['Drafts', count(P, 'Draft')], ['Enquiries', L.length], ['New enquiries', count(L, 'New')], ['Follow-ups pending', L.filter(x => x.followUp && !['Booked', 'Lost'].includes(x.status)).length], ['Upcoming visits', V.filter(x => x.date >= today && ['Scheduled', 'Rescheduled'].includes(x.status)).length], ['Completed visits', count(V, 'Completed')], ['Booked', count(L, 'Booked')]];
  const rows = (tab !== 'visits' ? [] : data[tab] || []).filter(r => JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
  const recent = Object.entries({ Property: P, Enquiry: L, Visit: V }).flatMap(([k, a]) => a.map(x => ({ ...x, k }))).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8);
  const open = (entity, d = {}) => { setTab(entity); setEdit({ entity, d, token: Symbol() }); };

  const sidebar = (
    <nav className={styles.sidebar} aria-label="Admin navigation">
      <div className={styles.brand}>
        <img src="/kp-spphaire-white.png" alt="KP Spphaire" width="768" height="170" />
        <button type="button" className={styles.close} aria-label="Close menu" onClick={() => drawer.current.close()}>×</button>
      </div>
      <div className={styles.tabs}>
        {TABS.map(t => <button key={t} type="button" aria-current={t === tab ? 'page' : undefined}
          onClick={() => {
            setTab(t);
            setQ('');
            setEdit(null);
            setErr('');
            drawer.current.close();
            window.scrollTo(0, 0);
          }}>{t === 'leads' ? 'Enquiries' : t === 'content' ? 'Website' : label(t)}</button>)}
      </div>
      <div className={styles.actions}>
        <Link href="/">← Back to public site</Link>
        <button type="button" onClick={() => run(async () => {
          drawer.current.close();
          await call('/api/auth', 'DELETE');
          setEdit(null);
          setQ('');
          setTab('dashboard');
          setData(false);
        })}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M10 3H3v18h7M8 12h13m-5-5 5 5-5 5" />
          </svg>
          Sign out
        </button>
      </div>
    </nav>
  );
  return (
    <div className={styles.shell}>
      <aside className={styles.rail}>{sidebar}</aside>
      <div className={styles.mobile}>
        <button type="button" aria-label="Open admin menu" aria-haspopup="dialog" onClick={() => drawer.current.showModal()}>☰</button>
        <img src="/kp-spphaire-navy.png" alt="KP Spphaire" width="155" height="34" />
      </div>
      <dialog ref={drawer} className={styles.drawer} aria-label="Admin menu"
        onClick={e => { if (e.target === e.currentTarget) drawer.current.close(); }}>
        {sidebar}
      </dialog>
      <div className="admin">
      <p role="status">{err}</p>
      {tab === 'content' && <WebsiteEditor saved={data.content[0]} onSave={async changes => {
        const saved = await call('/api/admin/content', 'POST', changes);
        setData(current => current ? { ...current, content: [saved] } : current);
      }} />}
      {tab === 'dashboard' && <><div className="grid">{stats.map(([k, v]) => <motion.div className="why" key={k} whileHover={{ y: -4 }}><h2>{v}</h2><p>{k}</p></motion.div>)}</div>
        <h3>Recent activity</h3>{recent.map(r => <p key={r._id}>{r.k}: {r.title || r.name}, {r.status} ({new Date(r.updatedAt).toLocaleDateString('en-IN')})</p>)}</>}
      {tab === 'settings' && <AccountSettings call={call} />}
      {tab === 'leads' && <Enquiries leads={L} call={call} open={open}
        update={apply => setData(current => current ? { ...current, leads: apply(current.leads) } : current)} />}
      {!edit && tab === 'properties' && <Properties properties={P} query={q} search={setQ} open={open} save={save}
        remove={id => run(async () => {
          await call('/api/admin/properties?id=' + encodeURIComponent(id), 'DELETE');
          await load();
          setErr('Property deleted.');
        })} />}
      {!edit && tab === 'visits' && <>
        <div className="search"><input placeholder="Search name, mobile, property or status" value={q} onChange={e => setQ(e.target.value)} /><button className="btn" onClick={() => open(tab)}>Add new</button></div>
        {!rows.length && <p>No records yet.</p>}
        {rows.map(r => <motion.div layout className="row" key={r._id}>
          <span><b>{r.title || r.name}</b> {r.mobile} {r.property} <em>{r.status}</em></span>
          <span><button onClick={() => open(tab, r)}>Edit</button>
            <button onClick={() => confirm('Delete this record?') && run(async () => { await call(`/api/admin/${tab}?id=${r._id}`, 'DELETE'); await load(); })}>Delete</button></span>
        </motion.div>)}</>}
      <AnimatePresence>{edit && <motion.form key={edit.entity} className="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} onSubmit={e => { e.preventDefault(); if (videoBusy) return; const d = { ...edit.d }; F[edit.entity].forEach(([n, t]) => { if (n === 'tourVideo') d[n] = videoList(d[n]); else if (t === 'list' && d[n]) d[n] = d[n].filter(Boolean); }); save(edit.entity, d); }}>
        {F[edit.entity].map(input)}<button disabled={videoBusy} className="btn">Save</button><button type="button" onClick={() => setEdit(null)}>Cancel</button>
      </motion.form>}</AnimatePresence>
      </div>
    </div>);
}
