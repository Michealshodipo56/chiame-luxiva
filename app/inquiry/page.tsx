'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { ContactActions } from '@/components/Product';
import { useShop } from '@/components/ShopState';
import { categoryName } from '@/lib/catalog';

export default function Page() {
  const {items,update}=useShop();
  const [notes,setNotes]=useState('');
  const message='Hello CHIAMÉ LUXIVA, I’d like to ask about these pieces.\n\n'+items.map(({product,quantity,variation})=>`• ${product.title} (${product.id.toUpperCase()}) · ${categoryName(product.category)} · Qty ${quantity}${variation?' · '+variation:''}`).join('\n')+(notes.trim()?'\n\nNotes: '+notes.trim():'')+'\n\nPlease confirm the available options and prices. Thank you.';
  return <section className="page-shell"><header className="page-heading"><p className="eyebrow">Your selection</p><h1>Inquiry <em>bag.</em></h1></header>
    {items.length===0?<div className="empty"><h2>Your bag is empty.</h2><Link className="button cobalt" href="/shop">Browse the edit</Link></div>:
    <div className="inquiry-grid"><ul className="inquiry-items">{items.map(({product,quantity,variation})=><li key={product.id+variation}>
      <Image src={product.images[0]} alt="" width={90} height={104}/><div><Link href={'/shop/'+product.id}>{product.title}</Link><p>{product.id.toUpperCase()} {variation}</p><button type="button" className="quiet" onClick={()=>update(product.id,variation,0)}>Remove</button></div>
      <label>Quantity<input type="number" min={1} max={99} value={quantity} onChange={e=>update(product.id,variation,Math.max(1,Number(e.target.value)||1))}/></label>
    </li>)}</ul><div className="inquiry-summary"><h2>Send your selection</h2><p>The boutique can confirm options, prices and delivery when they reply.</p><label className="notes">Notes<textarea value={notes} onChange={e=>setNotes(e.target.value)} maxLength={600} placeholder="Any details you want to ask about?"/></label><ContactActions subject="CHIAMÉ LUXIVA selection inquiry" body={message}/></div></div>}
  </section>;
}
