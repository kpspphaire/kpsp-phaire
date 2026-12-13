import Link from 'next/link';
import { db, M, getContent } from '@/lib/db';
import { Reveal } from '@/components/client';
import Questions from '@/components/Questions';
import ContactSection from '@/components/ContactSection';
import HomeHero from '@/components/home';
import Card from '@/components/Card';
export default async function Home() {
  const c = await getContent();
  let list = [];
  try { await db(); list = await M.properties.find({ status: 'Published' }).sort('-featured -createdAt').limit(6).lean(); } catch {}
  const types = [
    [c.residentialLabel, 'category=Residential', c.residentialImage],
    [c.commercialLabel, 'category=Commercial', c.commercialImage],
    [c.newLabel, 'listing=New+Project', c.newImage],
    [c.readyLabel, 'possession=Ready+to+Move', c.readyImage],
  ];
  return (<>
    <HomeHero content={c} />
    <div className="ticker" aria-hidden="true">
      <div>
        {[0, 1, 2, 3].map(i => <span key={i}>
          {c.ticker.split('\n').filter(Boolean).map((item, index) => <span key={index}>{item}</span>)}
        </span>)}
      </div>
    </div>
    <section className="wrap"><h2>{c.categoryHeading}</h2><div className="tiles">
      {types.map(([t, q, n], i) => <Reveal key={q} i={i}><Link className="tile" href={`/properties?${q}`}><img src={n} width="534" height="712" loading="lazy" alt="" /><span>{t}</span></Link></Reveal>)}
    </div></section>
    {list.length > 0 && <section className="wrap"><div className="head"><h2>{c.featuredHeading}</h2><Link className="btn ghost" href="/properties">{c.viewAll}</Link></div>
      <div className="grid">{list.map((p, i) => <Reveal key={p.slug} i={i % 3}><Card p={p} /></Reveal>)}</div></section>}
    <div className="band"><section className="wrap"><h2>{c.stepHeading}</h2><ol className="steps">
      {[[c.step1Title, c.step1Text], [c.step2Title, c.step2Text], [c.step3Title, c.step3Text], [c.step4Title, c.step4Text]].map(([h, t], i) => <li key={h}><Reveal i={i}><h3>{h}</h3><p>{t}</p></Reveal></li>)}
    </ol></section></div>
    <Questions content={c} />
    <ContactSection content={c} embedded />
  </>);
}
