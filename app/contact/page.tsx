import { ContactActions } from '@/components/Product';
import { email, phone, phoneDisplay } from '@/lib/catalog';
export const metadata={title:'Contact'};
export default function Page() {
  return <section className="page-shell contact-page"><header className="page-heading"><p className="eyebrow">The boutique</p><h1>Let’s <em>talk style.</em></h1><p>Ask about a piece, styling a look, or arranging delivery.</p></header><div className="contact-card"><p><a href={'mailto:'+email}>{email}</a></p><p><a href={'tel:'+phone}>{phoneDisplay}</a></p><p>Nigeria</p><ContactActions subject="CHIAMÉ LUXIVA inquiry" body="Hello CHIAMÉ LUXIVA, I’d like to ask about…"/></div></section>;
}
