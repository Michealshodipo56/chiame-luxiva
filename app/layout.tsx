import type { Metadata } from 'next';
import { Header, Footer } from '@/components/Chrome';
import { ShopState } from '@/components/ShopState';
import './globals.css';
import './interior.css';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
  : undefined);
export const metadata: Metadata = {
  title: { default: 'CHIAMÉ LUXIVA | Fashion and Accessories', template: '%s | CHIAMÉ LUXIVA' },
  description: 'Explore the CHIAMÉ LUXIVA edit of clothing, jewelry, bags and shoes. Style a look and inquire directly with the boutique in Nigeria.',
  ...(siteUrl ? {metadataBase:new URL(siteUrl),openGraph:{images:['/hero.webp']}} : {}),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body id="top"><a className="skip" href="#main">Skip to content</a><ShopState><Header/><main id="main">{children}</main><Footer/></ShopState></body></html>;
}
