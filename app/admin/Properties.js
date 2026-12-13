import { useState } from 'react';
import { price } from '@/components/Card';
import { F } from '@/lib/fields';
import styles from './properties.module.css';

const statuses = F.properties.find(([key]) => key === 'status')[2];
const icons = {
  edit: 'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  preview: 'M14 3h7v7m0-7L10 14M10 5H4v15h15v-6',
  publish: 'M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6',
  unpublish: 'M12 3v13m-5-5 5 5 5-5M4 15v6h16v-6',
  delete: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
};
function Icon({ name }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[name]} /></svg>;
}

export default function Properties({ properties, query, search, open, save, remove }) {
  const [status, filter] = useState('');
  const [busy, setBusy] = useState(null);
  const term = query.trim().toLowerCase();
  const results = properties.filter(p => (!status || p.status === status) &&
    [p.title, p.propertyId, p.location, p.city, p.propertyType, p.category, p.bhk, p.status, p.developer, p.listing, p.possession, p.slug, price(p)]
      .some(value => value?.toLowerCase().includes(term)));
  async function perform(id, action) {
    setBusy(id);
    try { await action(); } finally { setBusy(null); }
  }

  return <section className={styles.panel}>
    <div className={styles.heading}>
      <h1>Properties <span>{properties.length}</span></h1>
      <button className="btn" disabled={!!busy} onClick={() => open('properties')}>+ Add property</button>
    </div>
    <div className={styles.tools}>
      <input type="search" aria-label="Search properties" placeholder="Search title, ID, location or type" value={query} onChange={e => search(e.target.value)} />
      <select aria-label="Filter by status" value={status} onChange={e => filter(e.target.value)}>
        <option value="">All statuses</option>
        {statuses.map(item => <option key={item}>{item}</option>)}
      </select>
    </div>
    {!results.length && <p>{properties.length ? 'No matching properties. Try another search or status.' : 'Add your first property to get started.'}</p>}
    {results.map(p => {
      const published = p.status === 'Published';
      return <article className={styles.card} key={p._id} aria-busy={busy === p._id}>
        <div className={styles.photo}>
          {p.images?.[0] && <img src={p.images[0]} loading="lazy" alt="" onError={e => { e.currentTarget.hidden = true; }} />}
        </div>
        <div className={styles.details}>
          <div className={styles.meta}>
            <span className={styles.badge} data-status={p.status}>{p.status || 'Draft'}</span>
            <span>{p.propertyId}</span>
            {p.featured === 'Yes' && <span className={styles.featured}>★ Featured</span>}
          </div>
          <h2>{p.title}</h2>
          <p>{[p.location || p.city, p.bhk, p.propertyType].filter(Boolean).join(' · ')}</p>
          <strong>{price(p)}</strong>
        </div>
        <div className={styles.actions}>
          <button className={styles.edit} disabled={!!busy} onClick={() => open('properties', p)}><Icon name="edit" />Edit</button>
          <a href={`/properties/${p.slug}`} target="_blank" rel="noopener noreferrer"><Icon name="preview" />Preview</a>
          <button className={published ? styles.unpublish : styles.publish} disabled={!!busy}
            onClick={() => perform(p._id, () => save('properties', { ...p, status: published ? 'Draft' : 'Published' }))}>
            <Icon name={published ? 'unpublish' : 'publish'} />{published ? 'Unpublish' : 'Publish'}
          </button>
          <button className={styles.remove} disabled={!!busy} onClick={() => {
            if (window.confirm('Permanently delete ' + p.title + '? This cannot be undone.')) perform(p._id, () => remove(p._id));
          }}><Icon name="delete" />Delete</button>
        </div>
      </article>;
    })}
  </section>;
}
