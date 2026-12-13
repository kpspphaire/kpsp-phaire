import { Enquiry } from './client';
import styles from '../app/contact/contact.module.css';

const icons = {
  phone: 'M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z',
  chat: 'M4 17a9.5 9.5 0 1 1 3 3l-5 1ZM8 7h2l1 3-1.3 1.2a8 8 0 0 0 3.4 3.2l1.2-1.5 3 1.4c0 2-1.4 3-3.3 2.5C10 16 5 10 8 7Z',
  email: 'M2 5h20v14H2ZM2 5l10 8L22 5',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
};

export default function ContactSection({ content: c, embedded = false }) {
  const Heading = embedded ? 'h2' : 'h1';
  const phone = c.phone?.trim() || '+91 82965 31599';
  const email = c.email?.trim() || 'kpspphaire@gmail.com';
  const address = c.address?.trim() || 'Greater Noida, Uttar Pradesh';
  const digits = c.whatsapp?.replace(/\D/g, '') || phone.replace(/\D/g, '');
  const whatsapp = digits.length === 10 ? '91' + digits : digits;
  const message = encodeURIComponent(c.contactMessage);
  const links = [
    ['phone', 'Call us', phone, 'tel:' + phone.replace(/[^+0-9]/g, '')],
    ['chat', 'WhatsApp', 'Start a chat', 'https://wa.me/' + whatsapp + '?text=' + message],
    ['email', 'Email us', email, 'mailto:' + email],
    ['pin', 'Location', address, 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address)],
  ];

  return <div style={{ '--contact-photo': `url(${JSON.stringify(c.contactImage)})` }} className={`${styles.page} ${embedded ? styles.embedded : 'contact-page'}`}>
    <div className={`wrap ${styles.layout}`}>
      <section className={styles.info}>
        <span className={styles.eyebrow}>{c.contactLabel}</span>
        <Heading className={styles.heading}><span className={styles.shortTitle}>{c.contactLabel}</span><span className={styles.longTitle}>{c.contactHeading} <em>{c.contactAccent}</em></span></Heading>
        <p>{c.contactIntro}</p>
        <div className={styles.links}>
          {links.map(([icon, label, text, href]) =>
            <a key={icon} aria-label={label + " " + text} href={href} target={href.startsWith('https:') ? '_blank' : undefined} rel="noopener noreferrer">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={icons[icon]} /></svg>
              <span><small>{label}</small><b style={{fontWeight: 500}}>{text}</b></span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      </section>
      <Enquiry source={embedded ? "Home" : "Contact"} contactLayout visit copy={{ title: c.formTitle, submit: c.submitButton, note: c.privacyNote,
        nameLabel: c.nameLabel, mobileLabel: c.mobileLabel, emailLabel: c.emailLabel, budgetLabel: c.budgetLabel, locationLabel: c.locationLabel, dateLabel: c.dateLabel, messageLabel: c.messageLabel, successMessage: c.successMessage }} />
    </div>
  </div>;
}
