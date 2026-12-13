'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useSelectedLayoutSegment } from 'next/navigation';
import { motion, MotionConfig, useScroll } from 'framer-motion';

export function PublicOnly({ children }) {
  const segment = useSelectedLayoutSegment();
  return segment === 'admin' ? null : children;
}

export const Motion = ({ children }) => <MotionConfig reducedMotion="user">{children}</MotionConfig>;
export const Reveal = ({ children, i = 0, className }) => (
  <motion.div className={className} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: .6, delay: i * .08 }}>{children}</motion.div>
);
export function Hero({ title, subtitle, image }) {
  return (
    <section className="hero">
      {image && <motion.img src={image} alt="" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease: 'easeOut' }} />}
      <motion.div className="wrap" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .8 }}>
        <h1>{title}</h1><p>{subtitle}</p>
        <motion.svg viewBox="0 0 400 30" className="arc"><motion.path d="M2 28 Q200 -12 398 20" fill="none" stroke="#D4A017" strokeWidth="4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: .5, duration: 1.2 }} /></motion.svg>
      </motion.div>
    </section>
  );
}
function SendIcon() {
  return (<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2 15 22l-4-9-9-4 20-7ZM11 13 22 2" />
    </svg>);
}

export function Nav({ content: c }) {
  const links = [[c.menuHome,'/'],[c.menuAbout,'/about'],[c.menuProperties,'/properties'],[c.menuNew,'/properties?listing=New+Project'],[c.menuReady,'/properties?possession=Ready+to+Move'],[c.menuContact,'/contact']];
  const { scrollYProgress } = useScroll();
  const drawer = useRef(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 961px)');
    function closeOnDesktop() {
      if (desktop.matches) drawer.current?.close();
    }
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);
  useEffect(() => {
    function onScroll() {
      setCompact(window.scrollY > 12);
    }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  const list = links.map(([t, h]) => <Link key={h} href={h} onClick={() => drawer.current?.close()}>{t}</Link>);
  return (
    <>
    <div className={compact ? 'scroll-track compact' : 'scroll-track'} aria-hidden="true">
      <motion.div style={{ scaleX: scrollYProgress }} />
    </div>
    <dialog ref={drawer} id="mobile-menu" aria-label="Main menu"
      onClick={e => { if (e.clientX > e.currentTarget.getBoundingClientRect().right) e.currentTarget.close(); }}>
      <div className="drawer-top">
        <img src={c.headerLogo} alt="KPSP PHAIRE" />
        <button type="button" aria-label="Close menu" onClick={() => drawer.current.close()}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
      <nav>
        {list}
        <Link className="btn mobile-enquire" href="/contact#enquire" onClick={() => drawer.current.close()}>
          {c.menuEnquire} <SendIcon />
        </Link>
        <Link className="btn" href="/admin" onClick={() => drawer.current.close()}>{c.menuLogin}</Link>
      </nav>
    </dialog>
    <header className={compact ? 'compact' : ''}>
      <div className="wrap bar"><Link href="/"><img src={c.headerLogo} alt="KPSP PHAIRE, Real Estate Channel Partner" /></Link>
        <nav className="desk">
          {list}
          <Link className="btn" href="/contact">
            {c.menuEnquire}
            <SendIcon />
          </Link>
        </nav>
        <button className="burger" type="button" aria-label="Open menu" aria-haspopup="dialog" aria-controls="mobile-menu" onClick={() => drawer.current.showModal()}>
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5H21M3 12H21M3 19H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </button>
      </div>
    </header>
    </>
  );
}
export function Enquiry({ property = '', source = 'Website', visit, contactLayout = false, copy = {} }) {
  const [msg, set] = useState(''), [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const confirmation = useRef(null);
  useEffect(() => {
    if (submitted) confirmation.current?.focus();
  }, [submitted]);

  async function send(e) {
    e.preventDefault();
    if (busy) return;
    set('');
    setBusy(true);
    const form = e.currentTarget, d = Object.fromEntries(new FormData(form));
    try {
      const r = await fetch('/api/enquiry', { method: 'POST', body: JSON.stringify({ ...d, property, source }) });
      const j = await r.json();
      if (r.ok && j.ok === true) {
        setSubmitted(true);
      } else {
        set(j.error || 'We could not send your enquiry. Please try again.');
      }
    } catch {
      set('We could not confirm your enquiry. Please check your connection and try again.');
    } finally {
      setBusy(false);
    }
  }
  if (submitted) return (
    <div className="form enquiry-success" id="enquire" ref={confirmation} tabIndex={-1}
      role="region" aria-labelledby="enquiry-result" aria-describedby="enquiry-message">
      <svg aria-hidden="true" viewBox="0 0 48 48" width="64" height="64">
        <circle cx="24" cy="24" r="24" fill="#dbf6e7" />
        <path d="m13 24 7 7 15-15" fill="none" stroke="#117344" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 id="enquiry-result">Enquiry submitted!</h2>
      <p id="enquiry-message" role="status">{copy.successMessage || 'Thank you! Our team will call you to discuss your enquiry.'}</p>
      <button type="button" className="btn" onClick={() => setSubmitted(false)}>Send another enquiry</button>
    </div>
  );
  return (
    <form className="form" onSubmit={send} id="enquire">
      {contactLayout ? (
        <>
          <h2>{copy.title}</h2>
          <label>{copy.nameLabel}<input name="name" autoComplete="name" placeholder="Your name" required /></label>
          <label>{copy.mobileLabel}<input type="tel" name="mobile" autoComplete="tel-national" placeholder="10 digits" inputMode="numeric" pattern="[6-9][0-9]{9}" required /></label>
          <label>{copy.emailLabel}<input name="email" type="email" autoComplete="email" placeholder="you@example.com" /></label>
          <label>{copy.budgetLabel}<input name="budget" placeholder="e.g. 75 lakh" /></label>
          <label>{copy.locationLabel}<input name="location" placeholder="Sector or locality" /></label>
          <label>{copy.dateLabel}<input name="visitDate" type="date" /></label>
          <label>{copy.messageLabel}<textarea name="message" rows={2} placeholder="Property or project name" /></label>
        </>
      ) : (
        <>
          <h3>{visit ? 'Enquire or book a site visit' : 'Send an enquiry'}</h3>
          <input name="name" placeholder="Your name" required />
          <input name="mobile" placeholder="10-digit mobile number" inputMode="numeric" pattern="[6-9][0-9]{9}" required />
          <input name="email" type="email" placeholder="Email (optional)" />
          <input name="budget" placeholder="Budget" />
          <input name="location" placeholder="Preferred sector / location" />
          {visit && <label>Visit date (optional)<input name="visitDate" type="date" /></label>}
          <textarea name="message" placeholder="Message" />
        </>
      )}
      <input name="website" className="hp" tabIndex={-1} autoComplete="off" />
      <small>{copy.note || 'We use your details to respond to your enquiry.'}</small>
      <label className="enquiry-agreement">
        <input type="checkbox" name="agreement" defaultChecked required />
        <span>I agree to the <Link href="/legal/terms">Terms &amp; Conditions</Link> and have read the <Link href="/legal/privacy">Privacy Policy</Link>.</span>
      </label>
      <button className="btn" disabled={busy}>{busy ? 'Sending…' : copy.submit || 'Send enquiry'}</button>
      <p className="enquiry-error" role="alert">{msg}</p>
    </form>
  );
}
