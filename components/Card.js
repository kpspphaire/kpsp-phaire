import Link from 'next/link';
export const price = p => p.priceLabel || (p.price ? '₹' + p.price.toLocaleString('en-IN') : 'Price on Request');
export default function Card({ p }) {
  return (
    <Link className="card" href={`/properties/${p.slug}`}>
      <figure>{p.images?.[0] && <img src={p.images[0]} alt={p.imageAlt || p.title} loading="lazy" />}{p.possession && <span>{p.possession}</span>}</figure>
      <div><b>{price(p)}</b><h3>{p.title}</h3><p>{p.location}</p>
        <ul>{[p.propertyType, p.bhk, p.area].filter(Boolean).map(x => <li key={x}>{x}</li>)}</ul></div>
    </Link>
  );
}
