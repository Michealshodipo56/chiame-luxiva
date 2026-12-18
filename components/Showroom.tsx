'use client';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { type Product, type Category } from '@/lib/catalog';

gsap.registerPlugin(ScrollTrigger);
const roomText: Record<Category, { title: string; intro: string; action: string }> = {
  clothing: {title:'The Wardrobe', intro:'Move along the rail to find the piece that starts your look.', action:'Explore clothing'},
  jewelry: {title:'The Jewel Case', intro:'Open the case and look a little closer.', action:'Explore jewelry'},
  bags: {title:'The Bag Gallery', intro:'A shelf of silhouettes, each with its own point of view.', action:'Explore bags'},
  shoes: {title:'The Runway', intro:'Bring your next pair into the spotlight.', action:'Explore shoes'},
};

export function Showroom({ category, products }: { category: Category; products: Product[] }) {
  const [active,setActive] = useState(0);
  const [lid,setLid] = useState<'auto'|'open'|'closed'>('auto');
  const [inView,setInView] = useState(false);
  const [paused,setPaused] = useState(false);
  const [playing,setPlaying] = useState(true);
  const root = useRef<HTMLElement>(null);
  const finger = useRef<{x:number;y:number} | null>(null);
  const text = roomText[category];
  const product = products[active];
  function step(direction:number) {
    setActive(current => (current+direction+products.length)%products.length);
  }
  useEffect(() => {
    const element = root.current!;
    const observer = new IntersectionObserver(([entry])=>setInView(entry.isIntersecting),{threshold:.25});
    observer.observe(element);
    const motion = gsap.matchMedia(element);
    motion.add('(prefers-reduced-motion: no-preference)',()=>{
      const stage = element.querySelector('.display-stage');
      const scrollTrigger = {trigger:element,start:'top 88%',end:'top 22%',scrub:.65};
      if(category==='clothing') gsap.fromTo(stage,{xPercent:-6,rotate:-1.5},{xPercent:0,rotate:0,scrollTrigger});
      if(category==='jewelry') gsap.fromTo('.case-lid',{rotateX:0},{rotateX:-107,scrollTrigger});
      if(category==='bags') gsap.fromTo(stage,{y:55,clipPath:'inset(0 0 35% 0)'},{y:0,clipPath:'inset(0 0 0% 0)',scrollTrigger});
      if(category==='shoes') gsap.fromTo('.display-track',{xPercent:-17,y:38},{xPercent:0,y:0,scrollTrigger});
      gsap.fromTo('.room-title > span',{yPercent:90},{yPercent:0,scrollTrigger:{trigger:element,start:'top 95%',end:'top 60%',scrub:.5}});
    });
    return ()=>{observer.disconnect();motion.revert()};
  },[category]);
  useEffect(()=>{
    if(category!=='clothing' || !playing || !inView || paused || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const timer=setInterval(()=>{if(!document.hidden)setActive(current=>(current+1)%products.length)},4800);
    return ()=>clearInterval(timer);
  },[category,inView,paused,playing,products.length]);
  return <section id={category} ref={root} className={`room room-${category}`}>
    <header className="room-head"><p className="eyebrow">{category === 'jewelry' ? 'Jewelry & accessories' : category}</p><h2 className="room-title"><span>{text.title}</span></h2><p>{text.intro}</p></header>
    <div className="room-body">
      <div className={`display-stage ${lid==='auto'?'':'case-'+lid}`} onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocus={()=>setPaused(true)} onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setPaused(false)}}
        onTouchStart={e=>{finger.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}}
        onTouchEnd={e=>{const from=finger.current;finger.current=null;if(!from)return;const t=e.changedTouches[0], dx=t.clientX-from.x,dy=t.clientY-from.y;if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy))step(dx<0?1:-1)}}>
        {category==='clothing' && <div className="rail-bar" aria-hidden="true"/>}
        {category==='jewelry' && <div className="case-lid" aria-hidden="true"/>}
        {category==='bags' && <div className="shelf" aria-hidden="true"/>}
        {category==='shoes' && <div className="runway" aria-hidden="true"/>}
        <div className="display-track">
          {products.map((item,index)=>{
            const slot=(index-active+products.length)%products.length;
            return <button key={item.id} aria-label={item.title} aria-pressed={!slot} type="button" className={'display-item '+(!slot?'focused':'')}
              style={{'--slot':slot,'--layer':products.length-slot} as CSSProperties} onClick={()=>{setActive(index);if(category==='jewelry')setLid('open')}}>
              <Image src={category==='clothing'?'/rail-'+item.id.slice(3)+'.webp':item.images[0]} alt="" fill sizes="(max-width: 700px) 65vw, 35vw" unoptimized={category==='clothing'}/>
            </button>
          })}
        </div>
      </div>
      <div className="room-info">
        <div key={product.id} className="room-selection"><span className="eyebrow">{product.kind}</span><h3>{product.title}</h3><Link className="text-link" href={'/shop/'+product.id}>View piece <ArrowUpRight size={15}/></Link></div>
        <div className="room-controls"><button className="circle" type="button" aria-label={'Previous '+category+' piece'} onClick={()=>step(-1)}><ArrowLeft size={18}/></button><span>{String(active+1).padStart(2,'0')} / {String(products.length).padStart(2,'0')}</span><button className="circle" type="button" aria-label={'Next '+category+' piece'} onClick={()=>step(1)}><ArrowRight size={18}/></button></div>
        {category==='clothing' && <><button className="quiet" type="button" onClick={()=>setPlaying(value=>!value)}>{playing?'Pause rail':'Play rail'}</button><p className="rail-note">Illustrated rail. View each piece for its original catalogue photo.</p></>}
        {category==='jewelry' && <button className="quiet" type="button" onClick={()=>setLid(lid==='open'?'closed':'open')} aria-pressed={lid==='open'}>{lid==='open'?'Close display case':'Open display case'}</button>}
        <Link className="text-link room-link" href={'/shop?category='+category}>{text.action} <ArrowUpRight size={15}/></Link>
      </div>
    </div>
  </section>;
}
