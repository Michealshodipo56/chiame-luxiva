import { Suspense } from 'react';
import { Catalogue } from '@/components/Catalogue';
import { catalog, getSelection } from '@/lib/catalog';
export const metadata = { title:'Collections' };
const lead = getSelection(['cl-028','cl-033','cl-091','cl-210','cl-002','cl-137','cl-103','cl-236']);
const products = [...lead,...catalog.filter(p=>!lead.includes(p))];
export default function Page() {
  return <section className="page-shell"><header className="page-heading"><p className="eyebrow">Collections</p><h1>The <em>Edit.</em></h1></header><Suspense fallback={<p>Loading the edit…</p>}><Catalogue products={products}/></Suspense></section>;
}
