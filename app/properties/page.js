import { getContent } from '@/lib/db';
import Link from 'next/link';
import { db, M } from '@/lib/db';
import { F } from '@/lib/fields';
import LocationSearch from './LocationSearch';
import Card from '@/components/Card';
import styles from './list.module.css';

export async function generateMetadata() {
  const c = await getContent();
  return { title: c.propertiesSeoTitle, description: c.propertiesSeoDescription };
}

const size = 9;
const labels = { category: 'Category', propertyType: 'Property type', possession: 'Possession', listing: 'Listing type' };
const options = Object.fromEntries(F.properties.filter(([name]) => Object.hasOwn(labels, name)).map(([name,, values]) => [name, values]));

export default async function List({ searchParams }) {
  const params = await searchParams;
  const c = await getContent();
  const s = {};
  for (const key of [...Object.keys(labels), 'q', 'bhk', 'min', 'max', 'sort']) {
    const value = typeof params[key] === 'string' ? params[key].trim() : '';
    if (value && (!options[key] || options[key].includes(value))) s[key] = value;
  }
  const q = { status: 'Published' };
  for (const key of [...Object.keys(labels), 'bhk']) if (s[key]) q[key] = s[key];
  if (s.q) {
    const r = new RegExp(s.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    q.$or = [{ title: r }, { location: r }, { city: r }];
  }
  const min = Number(s.min), max = Number(s.max);
  if (min > 0 || max > 0) q.price = { ...(min > 0 && { $gte: min }), ...(max > 0 && { $lte: max }) };
  const invalid = min > max && max > 0;
  let related = false;
  let total = 0, page = 1, list = [], unavailable = false;
  if (!invalid) {
    try {
      await db();
      total = await M.properties.countDocuments(q);
      if (!total && Object.keys(q).length > 1) {
        related = true;
        total = await M.properties.countDocuments({ status: 'Published' });
      }
      page = Math.max(1, Math.min(parseInt(params.page, 10) || 1, Math.ceil(total / size)));
      const sort = s.sort === 'low' ? 'price' : s.sort === 'high' ? '-price' : '-createdAt';
      const offset = (page - 1) * size;
      if (related && total) {
        const scores = [...Object.keys(labels), 'bhk'].filter(key => q[key]).map(key =>
          ({ $cond: [{ $eq: ['$' + key, { $literal: q[key] }] }, 1, 0] })
        );
        if (q.price) {
          const checks = [{ $isNumber: '$price' }];
          if (min > 0) checks.push({ $gte: ['$price', min] });
          if (max > 0) checks.push({ $lte: ['$price', max] });
          scores.push({ $cond: [{ $and: checks }, 1, 0] });
        }
        const order = sort === 'price' ? { price: 1 } : sort === '-price' ? { price: -1 } : { createdAt: -1 };
        list = await M.properties.aggregate([
          { $match: { status: 'Published' } },
          { $addFields: { relevance: scores.length ? { $add: scores } : { $literal: 0 } } },
          { $sort: { relevance: -1, ...order, _id: 1 } },
          { $skip: offset }, { $limit: size }
        ]);
      } else if (total) {
        list = await M.properties.find(q).sort(sort + ' _id').skip(offset).limit(size).lean();
      }
    } catch (error) {
      console.error('Could not load property listings', error.name);
      unavailable = true;
    }
  }
  const pages = Math.ceil(total / size);
  const href = n => '/properties?' + new URLSearchParams({ ...s, page: String(n) });
  const filter = name => <label>{name === 'category' ? c.searchCategory : name === 'propertyType' ? c.searchType : labels[name]}
    <select name={name} defaultValue={s[name] || ''}>
      <option value="">All</option>
      {options[name].map(value => <option key={value}>{value}</option>)}
    </select>
  </label>;
  const filtered = Object.keys(s).some(key => key !== 'sort');
  return <div className={styles.page}>
    <div className={styles.banner} style={{ '--listing-photo': `url(${JSON.stringify(c.listingImage)})` }}>
      <div className="wrap">
        <span>{c.listingCity}</span>
        <h1>{s.category || c.listingTitle} <em>{c.listingAccent}</em></h1>
      </div>
    </div>
    <div className="wrap">
      <form action="/properties" key={JSON.stringify(s)} className={styles.search} role="search">
        <div className={styles.fields}>
          <LocationSearch label={c.searchLocation} initial={s.q} places={c.suggestedLocations.split('\n').map(item => item.trim()).filter(Boolean)} />
          {filter('category')}{filter('propertyType')}
          <label>Max budget (₹)<input name="max" type="number" min="1" defaultValue={s.max} placeholder="Any budget" /></label>
          <button className="btn" type="submit">{c.searchButton}</button>
        </div>
        <div className={styles.tools}>
          <Link href="/properties">{c.clearFilters}</Link>
          <details open={Boolean(s.min || s.bhk || s.listing || s.possession || s.sort)}>
            <summary>{c.moreFilters}</summary>
            <div className={styles.extra}>
              {filter('possession')}{filter('listing')}
              <label>Bedrooms<input name="bhk" defaultValue={s.bhk} placeholder="e.g. 3 BHK" /></label>
              <label>Min budget (₹)<input name="min" type="number" min="0" defaultValue={s.min} placeholder="No minimum" /></label>
              <label>Sort by<select name="sort" defaultValue={s.sort || ''}>
                <option value="">Latest</option><option value="low">Lowest price</option><option value="high">Highest price</option>
              </select></label>
            </div>
            <button type="submit" className="btn">{c.applyFilters}</button>
          </details>
        </div>
      </form>
      {invalid || unavailable || !total ? <section className={styles.notice}>
        <h2>{invalid ? 'Check your budget range' : unavailable ? 'Listings are temporarily unavailable' : filtered ? 'No matching properties' : 'No properties listed yet'}</h2>
        <p>{invalid ? 'Enter a maximum budget at least as high as your minimum.' : unavailable ? 'Try again or contact our team for current availability.' : filtered ? 'Try a nearby sector or widen your budget.' : 'Tell our team what you are looking for.'}</p>
        {unavailable ? <a className="btn" href={href(params.page || 1)}>Try again</a> : filtered && <Link className="btn" href="/properties">View all properties</Link>}
        <Link href="/contact">Contact us →</Link>
      </section> : <>
        {related ? <div className={styles.count}>
          <h2>{c.relatedTitle}</h2>
          <small>No exact matches. Showing {total} available {total === 1 ? 'property' : 'properties'}.</small>
        </div> : <h2 className={styles.count}>{total} {total === 1 ? 'property' : 'properties'} found</h2>}
        <div className={styles.cards}>{list.map(p => <Card key={p.slug} p={p} />)}</div>
        {pages > 1 && <nav className={styles.pages} aria-label="Property pages">
          {page > 1 && <Link href={href(page - 1)}>← Previous</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link href={href(page + 1)}>Next →</Link>}
        </nav>}
      </>}
    </div>
  </div>;
}
