import './globals.css';
import { headers } from 'next/headers';
import Footer from '@/components/Footer';
import { Outfit } from 'next/font/google';
import { getContent } from '@/lib/db';
import { Nav, Motion, PublicOnly } from '@/components/client';
const font = Outfit({ subsets: ['latin'] });
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const c = await getContent();
  const requestHeaders = await headers();
  const host = requestHeaders.get('host');
  let metadataBase = new URL(process.env.SITE_URL || 'https://kpspphaire.in');
  // Serve the preview from the same public domain as the shared page.
  if (host && /^[a-z0-9.-]+(?::\d{1,5})?$/i.test(host) &&
      !/^(localhost|127\.0\.0\.1|0\.0\.0\.0)(:|$)/i.test(host)) {
    metadataBase = new URL('https://' + host);
  }
  const image = {
    url: new URL('/kp-spphaire-share.png', metadataBase).href,
    width: 1730, height: 909, type: 'image/png',
    alt: 'KP Spphaire - Real Estate Channel Partner',
  };
  return {
    metadataBase,
    title: c.seoTitle,
    description: c.seoDescription,
    openGraph: { type: 'website', siteName: 'KP Spphaire', locale: 'en_IN', images: [image] },
    twitter: { card: 'summary_large_image', images: [image] },
  };
}
function ContactButtons({ content: c }) {
  const phone = c.phone?.replace(/[^+0-9]/g, '') || '+918296531599';
  const number = c.whatsapp?.replace(/\D/g, '') || phone.replace(/\D/g, '');
  const whatsapp = number.length === 10 ? '91' + number : number;
  const message = encodeURIComponent(c.whatsappMessage);
  return (
    <div className="floating-contact" role="group" aria-label="Contact KP Spphaire">
      <a href={'tel:' + phone} aria-label="Call KP Spphaire" title="Call us">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M5 3h4l2 5-3 2a16 16 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2Z"/>
        </svg>
      </a>
      <a href={'https://wa.me/' + whatsapp + '?text=' + message} target="_blank" rel="noopener noreferrer" aria-label="Message KP Spphaire on WhatsApp" title="WhatsApp us">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path fill="none" stroke="currentColor" strokeWidth="1.8" d="M4 17a9.5 9.5 0 1 1 3 3l-5 1Z"/>
          <path d="M8 7h2l1 3-1.3 1.2a8 8 0 0 0 3.4 3.2l1.2-1.5 3 1.4c0 2-1.4 3-3.3 2.5C10 16 5 10 8 7Z"/>
        </svg>
      </a>
    </div>
  );
}

export default async function Layout({ children }) {
  const c = await getContent();
  return (
    <html lang="en"><body className={font.className}><Motion>
      <PublicOnly><Nav content={{ menuHome: c.menuHome, menuAbout: c.menuAbout, menuProperties: c.menuProperties, menuNew: c.menuNew, menuReady: c.menuReady, menuContact: c.menuContact, menuLogin: c.menuLogin, menuEnquire: c.menuEnquire, headerLogo: c.headerLogo }} /></PublicOnly>
      <main>{children}</main>
      <PublicOnly>
        <Footer content={c} />
        <div className="dock"><a href="/properties">Properties</a>{c.phone && <a href={`tel:${c.phone}`}>Call</a>}<a href="/contact">Enquire</a></div>
        <ContactButtons content={c} />
      </PublicOnly>
    </Motion></body></html>
  );
}
