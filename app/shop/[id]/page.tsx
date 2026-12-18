import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ProductDetails } from '@/components/Product';
import { catalog } from '@/lib/catalog';

export function generateStaticParams() { return catalog.map(({id})=>({id})); }
export default async function Page({params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  const product=catalog.find(p=>p.id===id);
  if(!product)notFound();
  return <section className="page-shell"><Link className="text-link back" href={'/shop?category='+product.category}>← Back to collection</Link><ProductDetails product={product}/></section>;
}
