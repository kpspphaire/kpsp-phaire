import { videoList } from '@/lib/video';
import { notFound } from 'next/navigation';
import { db, M, getContent } from '@/lib/db';
import { isAdmin } from '@/lib/auth';
import { Enquiry, Reveal } from '@/components/client';
import { price } from '@/components/Card';
async function find(params) {
  await db();
  const p = await M.properties.findOne({ slug: (await params).slug }).lean();
  return p && (p.status === 'Published' || (await isAdmin())) ? p : null;
}
export async function generateMetadata({ params }) {
  const p = await find(params);
  return p ? { title: p.seoTitle || `${p.title} | KPSP PHAIRE`, description: p.seoDescription || p.short } : {};
}
export default async function Detail({ params }) {
  const p = await find(params); if (!p) notFound();
  const c = await getContent();
  const rows = [['Property ID', p.propertyId], ['Category', p.category], ['Type', p.propertyType], ['Configuration', p.bhk], ['Area', p.area], ['Floor', p.floor], ['Possession', p.possession], ['Developer', p.developer], ['RERA', p.rera], ['RERA details', p.reraNotes], ['PIN', p.pin]];
  const where = [p.location, p.city, p.state].filter(Boolean).join(', ');
  return (<section className="wrap detail">
    <div>
      {p.status !== 'Published' && <p className="note">Preview: this listing is {p.status}.</p>}
      <h1>{p.title}</h1><p>{where}</p><h2>{price(p)}</h2>
      <div className="gallery">{p.images?.map((src, i) => <Reveal key={src} i={i % 2}><img src={src} alt={p.imageAlt || p.title} /></Reveal>)}</div>
      {videoList(p.tourVideo).map((url, i) => <video key={url} controls playsInline preload="metadata" aria-label={p.title + ' video tour ' + (i + 1)}
        src={url} style={{width:'100%',maxHeight:'65vh',display:'block',marginTop:12,borderRadius:16,background:'#0b1f36'}} />)}
      <p className="pre">{p.description || p.short}</p>
      <dl>{rows.filter(r => r[1]).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      {p.amenities && <><h3>Amenities</h3><p className="pre">{p.amenities}</p></>}
      {p.specifications && <><h3>Specifications</h3><p className="pre">{p.specifications}</p></>}
      <iframe title="Map" loading="lazy" src={`https://maps.google.com/maps?q=${encodeURIComponent(where)}&output=embed`} />
      <p className="note">Prices and availability are subject to confirmation.</p>
    </div>
    <aside>
      <p><a className="btn" href="#enquire">Book site visit</a>
        {c.phone && <a className="btn" href={`tel:${c.phone}`}>Call</a>}
        {c.whatsapp && <a className="btn" href={`https://wa.me/${c.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Interested in ' + p.title)}`}>WhatsApp</a>}</p>
      <Enquiry visit copy={{ successMessage: c.successMessage }} property={p.title} source={`/properties/${p.slug}`} />
    </aside>
  </section>);
}
