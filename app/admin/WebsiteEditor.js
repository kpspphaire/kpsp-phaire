'use client';

import { useState } from 'react';
import { defaults, fieldError, isImage, resolveContent, sections } from '@/lib/siteContent';
import styles from './website.module.css';

const names = Object.keys(sections);
const lines = ['ticker', 'checklist', 'suggestedLocations'];
const title = key => key.replace(/([A-Z]|\d+)/g, ' $1').replace(/^./, s => s.toUpperCase());
const display = value => Array.isArray(value) ? value[0] : value;

export default function WebsiteEditor({ saved, onSave }) {
  const [section, select] = useState('Homepage hero');
  const [draft, setDraft] = useState({});
  const [status, message] = useState('');
  const [busy, setBusy] = useState(false);
  const live = resolveContent(saved);
  const changed = Object.keys(draft).filter(key => draft[key] !== display(live[key]));

  function update(key, value) {
    setDraft(prev => ({ ...prev, [key]: value }));
    message('');
  }

  async function upload(key, file) {
    if (!file) return;
    if (!file.type.startsWith('image/') || file.size > 5000000) return message('Choose a PNG, JPEG or WebP image under 5 MB.');
    setBusy(true);
    message('Uploading image…');
    try {
      const body = new FormData();
      body.append('file', file);
      const response = await fetch('/api/media', { method: 'POST', body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      update(key, result.url);
      message('Image ready. Save changes to publish it.');
    } catch (error) {
      message(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (!changed.length || busy) return;
    const changes = {};
    for (const key of changed) {
      const value = draft[key].trim();
      const error = fieldError(key, value);
      if (error) {
        select(names.find(name => Object.hasOwn(sections[name], key)));
        message(title(key) + ' — ' + error);
        return;
      }
      changes[key] = key === 'heroImage' ? [value] : value;
    }
    setBusy(true);
    if (changes.heroTitle && saved?.heroAccent == null && !Object.hasOwn(changes, 'heroAccent')) changes.heroAccent = live.heroAccent;
    message('Saving…');
    try {
      await onSave(changes);
      setDraft({});
      message('Changes saved. Refresh the public page to see them.');
    } catch (error) {
      message(error.message || 'Could not save. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return <form className={styles.editor} onSubmit={save} noValidate>
    <div className={styles.top}>
      <h1>Website</h1>
      <a href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
    </div>
    <div className={styles.actions}>
      <label>Section
        <select value={section} onChange={event => select(event.target.value)}>
          {names.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <button type="button" disabled={!changed.length || busy} onClick={() => { setDraft({}); message(''); }}>Discard edits</button>
      <button className="btn" disabled={!changed.length || busy}>Save changes{changed.length ? ' (' + changed.length + ')' : ''}</button>
      {status && <div role="status">{status}</div>}
    </div>
    <p>Switch sections to edit more fields before saving. Choose “Use default” to restore the original value.</p>
    {section === 'Legal pages' && <p>Put each heading on its own line and leave one blank line between sections.</p>}
    <fieldset disabled={busy} className={styles.fields}>
      {Object.keys(sections[section]).map(key => {
        const value = draft[key] ?? display(live[key]);
        const image = isImage(key);
        const multiline = lines.includes(key) || display(defaults[key]).length > 58 || section === 'Legal pages';
        const props = { id: 'site-' + key, value, onChange: event => update(key, event.target.value) };
        return <div key={key} className={multiline ? styles.wide : styles.field}>
          <div className={styles.caption}>
            <label htmlFor={props.id}>{title(key)}{lines.includes(key) && ' (one per line)'}</label>
            {value !== display(defaults[key]) && <button type="button" onClick={() => update(key, display(defaults[key]))}>Use default</button>}
          </div>
          {image && <div className={styles.preview}>
            {value && !fieldError(key, value) && <img src={value} alt={title(key)} />}
          </div>}
          {multiline ? <textarea {...props} rows={section === 'Legal pages' ? 12 : lines.includes(key) ? 6 : 3} /> : <input {...props} />}
          {image && <input type="file" aria-label={'Replace ' + title(key)} accept="image/png,image/jpeg,image/webp"
            onChange={event => { upload(key, event.target.files[0]); event.target.value = ''; }} />}
        </div>;
      })}
    </fieldset>
  </form>;
}
