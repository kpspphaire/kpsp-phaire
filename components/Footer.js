import Link from 'next/link';

function ContactIcon({ path }) {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>;
}

const platforms = [
  ['Instagram', 'instagramUrl', <><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1.2"/></>],
  ['Facebook', 'facebookUrl', <path d="M14 22v-9h3l.5-3.5H14V7.2c0-1 .3-1.7 1.8-1.7H18V2.3C17.5 2.2 16.4 2 15 2c-3 0-5 1.8-5 5v2.5H7V13h3v9Z"/>],
  ['X', 'xUrl', <path fillRule="evenodd" d="M2 3h6.2l5.1 6.9L19.3 3H22l-7.5 8.5L22 21h-6.2l-5.4-7.2L4.1 21H1.5l7.7-8.8ZM5.5 4.8l11.2 14.4h1.8L7.3 4.8Z"/>],
  ['YouTube', 'youtubeUrl', <path fillRule="evenodd" d="M2 7Q2.5 5 5 4.8Q12 4 19 4.8Q21.5 5 22 7Q23 12 22 17Q21.5 19 19 19.2Q12 20 5 19.2Q2.5 19 2 17Q1 12 2 7ZM10 8.5v7l6-3.5Z"/>],
];



function SocialLinks({ content }) {
  const links = platforms.map(([name, key, icon]) => {
    const url = content[key]?.trim();
    const href = url && /^https?:\/\//i.test(url) && URL.canParse(url) ? url : '#';
    const symbol = <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{icon}</svg>;
    return <a key={key} data-social={key} href={href} aria-label={name} target="_blank" rel="noopener noreferrer">{symbol}</a>;
  });
  return <div className="footer-social" role="group" aria-label="Social media">{links}</div>;
}

export default function Footer({ content: c }) {
  return <footer className="site-footer">
    <div className="wrap">
      <div className="footer-invite">
        <h2>{c.footerTitle} <em>{c.footerAccent}</em></h2>
        <Link className="btn" href="/contact">{c.visitButton} <span aria-hidden="true">↗</span></Link>
      </div>
      <div className="footer-grid">
        <div className="footer-brand">
          <Link href="/" aria-label="KPSP PHAIRE home">
            <img src={c.footerLogo} width="768" height="210" loading="lazy" alt="KPSP PHAIRE — Real Estate Channel Partner" />
          </Link>
          <p>{c.footer}</p>
          <SocialLinks content={c} />
        </div>
        <nav aria-label="Footer">
          <h3>{c.quickLinks}</h3>
          <Link href="/">{c.linkHome}</Link>
          <Link href="/about">{c.linkAbout}</Link>
          <Link href="/properties">{c.linkProperties}</Link>
          <Link href="/contact">{c.linkContact}</Link>
        </nav>
        <nav aria-label="Explore properties">
          <h3>{c.propertyLinks}</h3>
          <Link href="/properties?category=Residential">{c.linkResidential}</Link>
          <Link href="/properties?category=Commercial">{c.linkCommercial}</Link>
          <Link href="/properties?listing=New+Project">{c.linkNew}</Link>
          <Link href="/properties?possession=Ready+to+Move">{c.linkReady}</Link>
        </nav>
        <div className="footer-contact">
          <h3>{c.getInTouch}</h3>
          <address>
            <span><ContactIcon path="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z" />{c.address || 'Greater Noida, Uttar Pradesh'}</span>
            <a href={'tel:' + c.phone.replace(/[^+0-9]/g, '')}><ContactIcon path="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z" />{c.phone}</a>
            <a href={'mailto:' + c.email}><ContactIcon path="M2 5h20v14H2ZM2 5l10 8L22 5" />{c.email}</a>
          </address>
          <Link className="footer-admin" href="/admin">{c.linkAdmin}</Link>
        </div>
      </div>
      <div className="footer-base">
        <span>© {new Date().getFullYear()} {c.copyright}</span>
        <nav aria-label="Legal">
          <Link href="/legal/privacy">{c.linkPrivacy}</Link>
          <Link href="/legal/terms">{c.linkTerms}</Link>
          <Link href="/legal/disclaimer">{c.linkDisclaimer}</Link>
        </nav>
      </div>
    </div>
  </footer>;
}
