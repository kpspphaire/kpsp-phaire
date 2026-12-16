'use client';

import { useEffect, useRef, useState } from 'react';
import { F } from '@/lib/fields';
import styles from './enquiries.module.css';

const statuses = F.leads.find(([key]) => key === 'status')[2];
const pageSize = 12;
const endpoint = '/api/admin/leads';
const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
const timestamp = value => value && Number.isFinite(Date.parse(value)) ? date.format(new Date(value)) : '—';
const digits = number => String(number || '').replace(/\D/g, '');
function phone(value) {
  const number = digits(value);
  if (/^[6-9]\d{9}$/.test(number)) return '91' + number;
  if (/^0[6-9]\d{9}$/.test(number)) return '91' + number.slice(1);
  return number;
}

// Older submissions stored the requested visit date at the start of the message.
function separateVisit(lead) {
  if (lead.visitDate != null) return lead;
  const prefix = /^Site visit requested on (\d{4}-\d{2}-\d{2})\.\s*/.exec(lead.message || '');
  if (!prefix) return lead;
  return { ...lead, visitDate: prefix[1], message: lead.message.slice(prefix[0].length), legacyVisit: true };
}

function visitLabel(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return value;
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}

function Actions({ lead }) {
  const number = phone(lead.mobile);
  const valid = /^\d{10,15}$/.test(number);
  const text = 'Hello ' + (lead.name || '') + ', this is KP Spphaire following up on your enquiry' +
    (lead.property ? ' about ' + lead.property : '') + '. Is this a good time to talk?';
  return <div className={styles.actions}>
    {valid && <>
      <a href={'tel:+' + number} aria-label={'Call ' + lead.name}>Call</a>
      <a className={styles.chat} href={'https://wa.me/' + number + '?text=' + encodeURIComponent(text)}
        target="_blank" rel="noopener noreferrer" aria-label={'WhatsApp ' + lead.name}>WhatsApp</a>
    </>}
    {lead.email && <a href={'mailto:' + lead.email}>Email</a>}
  </div>;
}

function Detail({ lead, dismiss, save, remove, open }) {
  const modal = useRef(null);
  const [values, change] = useState({ ...lead, status: lead.status || 'New' });
  const [editing, edit] = useState(!lead._id);
  const [busy, wait] = useState(false);
  const [error, warn] = useState('');
  const dirty = Object.keys(values).some(key => (values[key] ?? '') !== (lead[key] ?? ''));
  useEffect(() => {
    const dialog = modal.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  function close() {
    if (!busy && (!dirty || window.confirm('Discard unsaved changes?'))) dismiss();
  }

  function field(key, label, type = 'text') {
    const props = { value: values[key] || '', onChange: e => change({ ...values, [key]: e.target.value }) };
    return <label key={key} className={type === 'textarea' ? styles.wide : undefined}>{label}
      {type === 'textarea' ? <textarea {...props} rows={3} /> :
        key === 'status' ? <select {...props}>{statuses.map(s => <option key={s}>{s}</option>)}</select> :
        <input {...props} type={type} required={key === 'name' || key === 'mobile'} />}
    </label>;
  }

  async function perform(action) {
    wait(true);
    warn('');
    try { await action(); }
    catch (e) { warn(e.message || 'Please try again.'); }
    finally { wait(false); }
  }

  function submit(event) {
    event.preventDefault();
    if (editing && (!values.name?.trim() || !/^\d{10,15}$/.test(phone(values.mobile)))) {
      warn('Enter a name and a valid mobile number.');
      return;
    }
    const changes = Object.fromEntries(F.leads.filter(([key]) => values[key] !== lead[key]).map(([key]) => [key, values[key]]));
    if (lead.legacyVisit) {
      changes.message = values.message;
      changes.visitDate = values.visitDate;
    }
    if (!lead._id) changes.status = values.status;
    perform(() => save({ _id: lead._id, ...changes }));
  }

  function scheduleVisit() {
    if (dirty && !window.confirm('Leave without saving changes to this enquiry?')) return;
    open('visits', { name: lead.name, mobile: lead.mobile, property: lead.property,
      ...(lead.visitDate ? { date: lead.visitDate } : {}),
      status: 'Scheduled' });
  }

  return <dialog className={styles.dialog} ref={modal} aria-labelledby="enquiry-heading"
    onCancel={e => { e.preventDefault(); close(); }} onClick={e => { if (e.target === e.currentTarget) close(); }}>
    <form onSubmit={submit}>
      <div className={styles.heading}>
        <div><small>{lead._id ? 'Enquiry details' : 'Enquiries'}</small>
          <h2 id="enquiry-heading">{lead._id ? lead.name || 'Unnamed enquiry' : 'Add enquiry'}</h2>
        </div>
        <button type="button" onClick={close} disabled={busy} aria-label="Close enquiry">✕</button>
      </div>
      {lead._id && <>
        <small>Received {timestamp(lead.createdAt)} · Updated {timestamp(lead.updatedAt)} IST</small>
        <Actions lead={lead} />
      </>}
      <fieldset disabled={busy}>
        {editing ? <div className={styles.fields}>
          {field('name','Full name')}{field('mobile','Mobile','tel')}
          {field('email','Email','email')}{field('source','Source')}
          {field('property','Property')}{field('location','Preferred location')}
          {field('budget','Budget')}{field('visitDate','Requested visit date','date')}
          {field('message','Customer message','textarea')}
        </div> : <>
          <dl className={styles.fields}>
            {[['Mobile',lead.mobile],['Email',lead.email],['Property',lead.property],['Budget',lead.budget],
              ['Preferred location',lead.location],['Source',lead.source],
              ['Requested visit date',visitLabel(lead.visitDate)],['Customer message',lead.message]].map(([key,value]) =>
              <div key={key} className={key === 'Customer message' ? styles.wide : undefined}>
                <dt>{key}</dt><dd>{value || '—'}</dd>
              </div>)}
          </dl>
          <div className={styles.actions}>
            <button type="button" onClick={() => edit(true)}>Edit details</button>
            <button type="button" onClick={scheduleVisit}>Schedule visit</button>
          </div>
        </>}
        <h3>Follow-up</h3>
        <div className={styles.fields}>
          {field('status','Status')}{field('followUp','Next follow-up','date')}
          {values.status === 'Lost' && field('lostReason','Reason for loss')}
          {field('notes','Internal notes','textarea')}
        </div>
      </fieldset>
      <div className={styles.bottom}>
        {error && <p role="alert">{error}</p>}
        {lead._id && <button className={styles.danger} type="button" disabled={busy} onClick={() => {
          if (window.confirm('Permanently delete the enquiry from ' + lead.name + '? This cannot be undone.')) perform(() => remove(lead._id));
        }}>Delete</button>}
        <button className="btn" type="submit" disabled={busy || (!dirty && !!lead._id)}>
          {busy ? 'Please wait…' : lead._id ? 'Save changes' : 'Save enquiry'}
        </button>
      </div>
    </form>
  </dialog>;
}

export default function Enquiries({ leads: records, update, call, open }) {
  const leads = records.map(separateVisit);
  const [selected, select] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [page, setPage] = useState(1);
  const [message, notify] = useState('');
  const [loading, setLoading] = useState(false);
  const today = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 10);
  const due = r => r.followUp && r.followUp <= today && !['Lost', 'Booked'].includes(r.status);
  const counts = new Map();
  for (const r of leads) {
    const key = phone(r.mobile);
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  }
  const term = search.trim().toLowerCase();
  const filtered = leads.filter(r => (!filter || (filter === 'due' ? due(r) : (r.status || 'New') === filter)) &&
    F.leads.some(([key]) => String(r[key] || '').toLowerCase().includes(term)));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const options = [['','All enquiries',leads.length], ['New','New',leads.filter(r => !r.status || r.status === 'New').length],
    ['due','Follow-ups due',leads.filter(due).length], ['Booked','Booked',leads.filter(r => r.status === 'Booked').length]];
  function choose(value) { setFilter(value); setPage(1); }
  async function save(changes) {
    const saved = await call(endpoint, 'POST', changes);
    if (!saved?._id) throw new Error('Enquiry not found. Refresh the list.');
    update(rows => changes._id ? rows.map(r => r._id === saved._id ? saved : r) : [saved, ...rows]);
    if (!changes._id) { choose(''); setSearch(''); }
    notify(changes._id ? 'Enquiry updated.' : 'Enquiry added.');
    select(null);
  }
  async function remove(id) {
    await call(endpoint + '?id=' + encodeURIComponent(id), 'DELETE');
    update(rows => rows.filter(r => r._id !== id));
    notify('Enquiry deleted.');
    select(null);
  }
  async function refresh() {
    setLoading(true);
    try {
      const rows = await call(endpoint);
      update(() => rows);
      notify('List refreshed.');
    } catch (e) { notify(e.message || 'Unable to refresh.'); }
    finally { setLoading(false); }
  }
  return <section className={styles.inbox}>
    <div className={styles.heading}>
      <h1>Enquiries</h1>
      <div className={styles.actions}>
        <button onClick={refresh} disabled={loading}>{loading ? 'Refreshing…' : 'Refresh'}</button>
        <button className="btn" disabled={loading} onClick={() => select({source:'Admin',status:'New'})}>+ Add enquiry</button>
      </div>
    </div>
    <div className={styles.stats}>
      {options.map(([key,label,total]) => <button key={key} aria-pressed={key === filter} onClick={() => choose(key)}>
        {label}<strong>{total}</strong>
      </button>)}
    </div>
    <div className={styles.tools}>
      <input aria-label="Search enquiries" type="search" placeholder="Search name, phone, property or message" value={search}
        onChange={e => { setSearch(e.target.value); setPage(1); }} />
      <select aria-label="Filter by status" value={filter} onChange={e => choose(e.target.value)}>
        <option value="">All statuses</option><option value="due">Follow-ups due</option>
        {statuses.map(s => <option key={s}>{s}</option>)}
      </select>
    </div>
    <p role="status">{message}</p>
    <div className={styles.list}>
      {!filtered.length && <p>{leads.length ? 'No enquiries match these filters.' : 'No enquiries yet.'}</p>}
      {filtered.slice((current-1)*pageSize,current*pageSize).map(r =>
        <article className={styles.row} key={r._id}>
          <button className={styles.record} disabled={loading} onClick={() => select(r)} aria-label={'View details for ' + r.name}>
            <span><strong>{r.name || 'Unnamed enquiry'}</strong>{r.mobile}
              {counts.get(phone(r.mobile)) > 1 && <small>Repeat number</small>}</span>
            <span>{r.property || r.location || 'General enquiry'}<small>{[r.budget,r.source].filter(Boolean).join(' · ')}</small>
              {r.visitDate && <small>Visit requested: {visitLabel(r.visitDate)}</small>}
              {r.message && <span className={styles.excerpt}>{r.message}</span>}</span>
            <span><b data-status={r.status}>{r.status || 'New'}</b><small>{timestamp(r.createdAt)}</small>
              {r.followUp && <small className={due(r) ? styles.due : ''}>Follow-up {r.followUp}</small>}</span>
            <span className={styles.view}>View details →</span>
          </button>
          <Actions lead={r} />
        </article>)}
    </div>
    {pages > 1 && <div className={styles.pager}>
      <button disabled={current === 1} onClick={() => setPage(current-1)}>Previous</button>
      <span>{current} / {pages}</span>
      <button disabled={current === pages} onClick={() => setPage(current+1)}>Next</button>
    </div>}
    {selected && <Detail lead={selected} dismiss={() => select(null)} save={save} remove={remove} open={open} />}
  </section>;
}
