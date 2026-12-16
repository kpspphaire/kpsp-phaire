import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getContent } from '@/lib/db';
import styles from './legal.module.css';

const pages = {
  privacy: {
    title: 'Privacy Policy',
    description: 'How KP Spphaire handles property enquiries, contact details and site visit requests.',
  },
  terms: {
    title: 'Terms & Conditions',
    description: 'Terms for browsing KP Spphaire listings, sending enquiries and requesting property visits.',
  },
  disclaimer: {
    title: 'Disclaimer',
    description: 'Important details about property prices, availability, project images and verification.',
  },
};

function getPage(key) {
  if (!Object.hasOwn(pages, key)) notFound();
  return pages[key];
}

export async function generateMetadata({ params }) {
  const { title, description } = getPage((await params).page);
  return { title: `${title} | KP Spphaire`, description };
}

export default async function Legal({ params }) {
  const { page } = await params;
  const { title } = getPage(page);
  const content = await getContent();
  const blocks = content[page].split(/\n\s*\n/);
  return <div className={styles.page}>
    <div className={styles.banner}>
      <div className="wrap">
        <Link href="/">Home</Link> / Legal
        <h1>{title}</h1>
      </div>
    </div>
    <div className={`wrap ${styles.layout}`}>
      <nav aria-label="Legal pages" className={styles.links}>
        {Object.entries(pages).map(([key, item]) =>
          <Link key={key} aria-current={page === key ? 'page' : undefined} href={`/legal/${key}`}>{item.title}</Link>
        )}
      </nav>
      <article className={styles.article}>
        {blocks.map((block, index) => {
          const [heading, ...body] = block.split('\n');
          return body.length && heading.length < 100
            ? <section key={index}><h2>{heading}</h2><p className={styles.custom}>{body.join('\n')}</p></section>
            : <section key={index} className={styles.custom}>{block}</section>;
        })}
        <div className={styles.contact}>
          <h2>Contact KP Spphaire</h2>
          <a href={'mailto:' + content.email}>{content.email}</a>
          <a href={'tel:' + content.phone.replace(/[^+0-9]/g, '')}>{content.phone}</a>
        </div>
      </article>
    </div>
  </div>;
}
