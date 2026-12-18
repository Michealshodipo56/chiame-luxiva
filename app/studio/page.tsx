import { StyleStudio } from '@/components/StyleStudio';
import { catalog } from '@/lib/catalog';
export const metadata={title:'Style Lab'};
export default function Page() {
  return <section className="page-shell"><header className="page-heading"><p className="eyebrow">Style Lab</p><h1>Put a look <em>together.</em></h1><p>Pair clothing with jewelry, a bag and shoes. Send the pieces you like in one inquiry.</p></header><StyleStudio products={catalog}/></section>;
}
