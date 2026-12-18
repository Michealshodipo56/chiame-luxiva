'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { categories, type Category, type Product } from '@/lib/catalog';
import { useShop } from './ShopState';

export function StyleStudio({ products }: { products:Product[] }) {
  const [look,setLook]=useState<Partial<Record<Category,string>>>({});
  const [added,setAdded]=useState(false);
  const { add }=useShop();
  const chosen=products.filter(p=>look[p.category]===p.id);
  return <>
    <div className="studio-grid">{categories.map(c=>{
      const choices=products.filter(p=>p.category===c.id);
      const selected=choices.find(p=>p.id===look[c.id]);
      function pick(step:number) {
        const index=choices.findIndex(p=>p===selected);
        const next=index<0?(step>0?0:choices.length-1):(index+step+choices.length)%choices.length;
        setLook(current=>({...current,[c.id]:choices[next].id}));setAdded(false);
      }
      return <section className="studio-slot" key={c.id}><div className="slot-photo">
        {selected?<Image src={selected.images[0]} alt={selected.title} fill sizes="(max-width:700px) 45vw, 23vw"/>:<button type="button" onClick={()=>pick(1)}>Choose {c.name.toLowerCase()} <ArrowRight size={16}/></button>}
      </div><div className="slot-controls"><button type="button" className="circle" aria-label={'Previous '+c.name} onClick={()=>pick(-1)}><ChevronLeft size={16}/></button><label><span>{c.name}</span><select aria-label={'Choose '+c.name} value={selected?.id||''} onChange={e=>{setLook(current=>({...current,[c.id]:e.target.value}));setAdded(false)}}><option value="">Choose piece</option>{choices.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label><button type="button" className="circle" aria-label={'Next '+c.name} onClick={()=>pick(1)}><ChevronRight size={16}/></button></div></section>;
    })}</div>
    <div className="studio-actions"><button type="button" className="button cobalt" disabled={!chosen.length||added} onClick={()=>{chosen.forEach(p=>add(p));setAdded(true)}}>Add look to inquiry <ArrowRight size={16}/></button><button className="quiet" type="button" onClick={()=>{setLook({});setAdded(false)}}>Clear look</button>{added&&<span role="status"><Link className="text-link" href="/inquiry">Look added. View inquiry bag →</Link></span>}</div>
  </>;
}
