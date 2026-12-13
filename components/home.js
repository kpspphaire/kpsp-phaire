import Link from 'next/link';
import { F } from '@/lib/fields';

function Filter({ name, label }) {
  const options = F.properties.find(([key]) => key === name)[2];
  return <label>{label}<select name={name}>
    <option value="">Any {label.toLowerCase()}</option>
    {options.map(option => <option key={option}>{option}</option>)}
  </select></label>;
}

export default function HomeHero({ content: c }) {
  return <section className="hx" aria-labelledby="home-title">
    <div className="wrap hx-in">
      <div className="hx-copy">
        <span className="hx-kicker">{c.heroKicker}</span>
        <h1 id="home-title">{c.heroTitle}{c.heroAccent && <> <em>{c.heroAccent}</em></>}</h1>
        <p>{c.heroSubtitle}</p>
        <div className="hx-actions">
          <Link className="btn" href="/properties">{c.exploreButton}
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>
          </Link>
          <Link href="/contact">{c.talkButton}</Link>
        </div>
      </div>
      <div className="hx-photo">
        <img src={c.heroImage[0]} fetchPriority="high" alt="" />
      </div>
    </div>
    <form className="wrap panel" action="/properties" role="search" aria-label="Find properties">
      <label>{c.searchLocation}<input name="q" placeholder="e.g. Sector Pi" /></label>
      <Filter name="category" label={c.searchCategory} />
      <Filter name="propertyType" label={c.searchType} />
      <label>{c.searchBudget}<select name="max">
        <option value="">Any budget</option>
        <option value="5000000">Up to ₹50 lakh</option>
        <option value="10000000">Up to ₹1 crore</option>
        <option value="20000000">Up to ₹2 crore</option>
      </select></label>
      <button className="btn" type="submit">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        {c.searchButton}
      </button>
    </form>
  </section>;
}
