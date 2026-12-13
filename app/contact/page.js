import { getContent } from '@/lib/db';
import ContactSection from '@/components/ContactSection';

export async function generateMetadata() {
  const c = await getContent();
  return { title: c.contactSeoTitle, description: c.contactSeoDescription };
}

export default async function Contact() {
  return <ContactSection content={await getContent()} />;
}
