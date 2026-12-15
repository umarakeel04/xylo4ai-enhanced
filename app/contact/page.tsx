import type { Metadata } from 'next';
import ContactSection from '../components/ContactSection';

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact XYLO4AI to discuss a business workflow or book a demo.',
};

export default function ContactPage() {
  return <ContactSection standalone />;
}
