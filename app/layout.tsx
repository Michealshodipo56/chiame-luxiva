import type { Metadata } from 'next';
import { Header, Footer, FloatingContact } from '@/components/Chrome';
import { ShopState } from '@/components/ShopState';
import './globals.css';
import './interior.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
  : undefined);
export const metadata: Metadata = {
  title: { default: 'CHIAMÉ LUXIVA | Fashion and Accessories', template: '%s | CHIAMÉ LUXIVA' },
  description: 'Explore the CHIAMÉ LUXIVA edit of clothing, jewelry, bags and shoes. Style a look and inquire directly with the boutique in Nigeria.',
  metadataBase: new URL(siteUrl || 'https://chiame-luxiva.vercel.app'),
  openGraph: {
    title: 'CHIAMÉ LUXIVA | Fashion and Accessories',
    description: 'Clothing, jewelry, bags and shoes from CHIAMÉ LUXIVA.',
    siteName: 'CHIAMÉ LUXIVA',
    type: 'website',
    images: [{url:'/social-preview-v3.jpg',width:1200,height:630,alt:'CHIAMÉ LUXIVA editorial campaign card featuring a scarlet suit'}],
  },
  twitter: {
    card:'summary_large_image',
    title:'CHIAMÉ LUXIVA | Fashion and Accessories',
    images:['/social-preview-v3.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body id="top"><a className="skip" href="#main">Skip to content</a><ShopState><Header/><main id="main">{children}</main><Footer/><FloatingContact/></ShopState></body></html>;
}
