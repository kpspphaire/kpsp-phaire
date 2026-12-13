import { defaults } from '@/lib/siteContent';
import Link from 'next/link';
import { getContent } from '@/lib/db';
import styles from './about.module.css';

export async function generateMetadata() {
  const c = await getContent();
  return { title: c.aboutSeoTitle, description: c.aboutSeoDescription };
}

export default async function About() {
  const c = await getContent();
  const services = [
  ['Residential', c.residentialTitle, c.residentialText, c.residentialImage],
  ['Commercial', c.commercialTitle, c.commercialText, c.commercialImage],
];

const steps = [
  [c.aboutStep1Title, c.aboutStep1Text],
  [c.aboutStep2Title, c.aboutStep2Text],
  [c.aboutStep3Title, c.aboutStep3Text],
  [c.aboutStep4Title, c.aboutStep4Text],
];
  return <div className={styles.page}>
    <section className={styles.hero}>
      <img src={c.aboutImage} alt="" fetchPriority="high" />
      <div className="wrap">
        <span className={styles.label}>{c.aboutLabel}</span>
        <h1>{c.aboutTitle} <em>{c.aboutAccent}</em></h1>
        <p>{c.aboutSubtitle}</p>
        <Link className="btn" href="/contact">{c.talkButton} <span aria-hidden="true">↗</span></Link>
      </div>
    </section>
    <div className="wrap">
      <section className={styles.intro}>
        <div><span className={styles.label}>{c.introLabel}</span><h2>{c.introHeading}</h2></div>
        <div>
          <p>{c.about}</p>
          <p>{c.aboutMore}</p>
        </div>
      </section>
      <section aria-label="Property services" className={styles.services}>
        {services.map(([type, title, text, image]) =>
          <Link key={type} href={`/properties?category=${type}`} className={styles.service}>
            <img src={image} loading="lazy" alt="" />
            <div><h2>{title}</h2><p>{text}</p><strong>Explore {type.toLowerCase()} <span aria-hidden="true">→</span></strong></div>
          </Link>
        )}
      </section>
    </div>
    <section className={styles.process}>
      <div className="wrap">
        <span className={styles.label}>{c.aboutProcess}</span>
        <h2>{c.aboutStepsHeading}</h2>
        <ol>{steps.map(([heading, text], i) => <li key={heading}>
          <span aria-hidden="true">0{i + 1}</span><h3>{heading}</h3><p>{text}</p>
        </li>)}</ol>
      </div>
    </section>
    <div className={`wrap ${styles.questions}`}>
      <div><span className={styles.label}>{c.aboutFaqLabel}</span><h2>{c.aboutFaqTitle}</h2></div>
      <div>
        <details open><summary>{c.aboutQuestion1}</summary><p>{c.aboutAnswer1}</p></details>
        <details><summary>{c.aboutQuestion2}</summary><p>{c.aboutAnswer2 === defaults.aboutAnswer2 ? <>Yes. Browse <Link href="/properties?listing=New+Project">new launches</Link> for upcoming options or <Link href="/properties?possession=Ready+to+Move">ready-to-move properties</Link> if you need a shorter timeline.</> : c.aboutAnswer2}</p></details>
        <details><summary>{c.aboutQuestion3}</summary><p>{c.aboutAnswer3}</p></details>
      </div>
    </div>
  </div>;
}

