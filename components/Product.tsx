'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Heart, X } from 'lucide-react';
import { useRef, useState } from 'react';
import { categoryName, email, emailLinks, phone, type Product } from '@/lib/catalog';
import { useShop } from './ShopState';

export function ContactActions({ subject, body, compact=false }: { subject:string; body:string; compact?:boolean }) {
  const [copied,setCopied]=useState('');
  const links=emailLinks(subject,body);
  async function copy(value:string, label:string) {
    try {await navigator.clipboard.writeText(value);setCopied(label+' copied.');}
    catch {setCopied('Copy unavailable. You can select the email address or draft to copy it.');}
  }
  return <div className="contact-actions">
    <a className="button cobalt" href={links.mail}>Email inquiry <ArrowUpRight size={16}/></a>
    <a className="button outline" href={links.web} target="_blank" rel="noreferrer">Open Gmail <ArrowUpRight size={16}/></a>
    {!compact && <><a className="text-link" href={'tel:'+phone}>Call the boutique</a><button type="button" className="quiet" onClick={()=>copy(email,'Email address')}>Copy email address</button>{body && <button type="button" className="quiet" onClick={()=>copy(body,'Inquiry')}>Copy inquiry</button>}</>}
    <span className="status" role="status">{copied}</span>
  </div>;
}

export function ProductDetails({ product }: { product:Product }) {
  const [selected,setSelected]=useState(0);
  const [quantity,setQuantity]=useState(1);
  const [variation,setVariation]=useState('');
  const [notes,setNotes]=useState('');
  const [added,setAdded]=useState(false);
  const { add, saved, toggle }=useShop();
  const zoom=useRef<HTMLDialogElement>(null);
  const src=product.images[selected];
  const message=`Hello CHIAMÉ LUXIVA, I’d like to ask about ${product.title} (${product.id.toUpperCase()}).\nCategory: ${categoryName(product.category)}\nQuantity: ${quantity}${variation ? '\nVariation: '+variation : ''}${notes.trim() ? '\nNotes: '+notes.trim() : ''}\nPlease confirm availability and price. Thank you.`;
  return <div className="product-detail">
    <div>
      <button type="button" className="detail-image" aria-label={'Enlarge photo '+(selected+1)} onClick={()=>zoom.current?.showModal()}>
        <Image src={src} alt={product.title} fill sizes="(max-width: 700px) 90vw, 46vw" />
      </button>
      {product.images.length>1 && <div className="thumbnails">{product.images.map((image,i)=><button type="button" key={image} aria-label={'Photo '+(i+1)} aria-pressed={i===selected} onClick={()=>setSelected(i)}><Image src={image} alt="" width={68} height={80}/></button>)}</div>}
      <dialog className="zoom" ref={zoom} aria-label={product.title+' photo'} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
        <button className="circle close-dialog" type="button" aria-label="Close enlarged photo" onClick={()=>zoom.current?.close()}><X/></button>
        <Image src={src} alt={product.title} width={900} height={1000} sizes="90vw"/>
      </dialog>
    </div>
    <div className="detail-copy">
      <p className="eyebrow">{categoryName(product.category)} · {product.id.toUpperCase()}</p>
      <h1>{product.title}</h1>
      <p>Reference from the boutique’s photo catalogue. Ask the boutique to confirm the current price, options and availability.</p>
      <div className="detail-fields">
        <label>Quantity<input type="number" min={1} max={99} value={quantity} onChange={e=>setQuantity(Math.min(99,Math.max(1,Number(e.target.value)||1)))}/></label>
        {product.variations?.length ? <label>Variation<select value={variation} onChange={e=>setVariation(e.target.value)}><option value="">Ask about options</option>{product.variations.map(v=><option key={v}>{v}</option>)}</select></label> : null}
      </div>
      <label className="notes">Notes for the boutique<textarea maxLength={400} value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Ask about a size, colour or delivery"/></label>
      <ContactActions subject={'Inquiry about '+product.title} body={message} compact/>
      <div className="detail-actions"><button type="button" className="button outline" onClick={()=>{add(product,quantity,variation);setAdded(true)}}>{added?'Add another':'Add to inquiry bag'} <ArrowRight size={17}/></button>
        <button type="button" className="circle" aria-label="Save this piece" aria-pressed={saved.includes(product.id)} onClick={()=>toggle(product.id)}><Heart size={20}/></button></div>
      {added && <span role="status"><Link className="text-link status" href="/inquiry">Added to inquiry bag <ArrowUpRight size={15}/></Link></span>}
    </div>
  </div>;
}

export function ProductCard({ product }: { product:Product }) {
  const { saved, toggle }=useShop();
  const quick=useRef<HTMLDialogElement>(null);
  const [opened,setOpened]=useState(false);
  const links=emailLinks('Inquiry about '+product.title,`Hello CHIAMÉ LUXIVA, please tell me the price and availability for ${product.title} (${product.id.toUpperCase()}).\nCategory: ${categoryName(product.category)}\nQuantity: 1`);
  return <article className="product-card">
    <div className="product-visual">
      <Link href={'/shop/'+product.id} aria-label={'View '+product.title}><Image src={product.images[0]} alt={product.title} fill sizes="(max-width: 600px) 47vw, (max-width: 1000px) 32vw, 24vw"/></Link>
      <button className="circle save" type="button" aria-label={'Save '+product.title} aria-pressed={saved.includes(product.id)} onClick={()=>toggle(product.id)}><Heart size={17}/></button>
    </div>
    <div className="product-meta"><Link href={'/shop/'+product.id}><h2>{product.title}</h2></Link><p>{product.kind} <span>{product.id.toUpperCase()}</span></p>
    <div><button type="button" className="quiet" onClick={()=>{setOpened(true);quick.current?.showModal()}}>Quick view</button><a className="text-link" href={links.mail}>Email inquiry <ArrowUpRight size={13}/></a></div></div>
    <dialog className="quick" ref={quick} aria-label={'Quick view of '+product.title} onClose={()=>setOpened(false)} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close()}}>
      <button type="button" aria-label="Close quick view" className="circle close-dialog" onClick={()=>quick.current?.close()}><X/></button>
      {opened && <ProductDetails product={product}/>}
    </dialog>
  </article>;
}
