import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { getSelection } from '@/lib/catalog';
import { Showroom } from '@/components/Showroom';

const selection = {
  clothing:['cl-028','cl-002','cl-005','cl-061','cl-079'],
  jewelry:['cl-033','cl-137','cl-053','cl-083'],
  bags:['cl-091','cl-071','cl-103','cl-096'],
  shoes:['cl-210','cl-236','cl-129','cl-225'],
} as const;

export default function Home() {
  return <>
    <section className="hero" aria-label="CHIAMÉ LUXIVA">
      <Image className="hero-art" src="/hero.webp" alt="Cobalt couture with sculptural chrome in a dark fashion studio" fill priority sizes="100vw"/>
      <div className="hero-copy"><h1>Style is an<br/><em>attitude.</em></h1><p>Clothing, jewelry, bags and shoes for the modern woman who expresses herself, effortlessly.</p><Link className="button paper" href="#the-edit">Explore the edit <ArrowRight size={19}/></Link></div>
      <a className="hero-scroll" href="#the-edit">Scroll <ArrowDown size={17}/></a>
      <p className="hero-caption">Fashion<br/>& accessories<br/>boutique</p>
      <nav className="hero-index" aria-label="Showroom categories">{Object.keys(selection).map((category,i)=><a key={category} href={'#'+category} aria-label={category}>0{i+1}</a>)}</nav>
    </section>
    <section id="the-edit" className="edit-intro"><p className="eyebrow">The edit</p><h2>Get dressed <em>with feeling.</em></h2><Link className="text-link" href="/shop">Browse all collections <ArrowUpRight size={17}/></Link></section>
    {Object.entries(selection).map(([category,ids])=><Showroom key={category} category={category as keyof typeof selection} products={getSelection([...ids])}/>)}
    <section className="studio-promo"><div><p className="eyebrow">Style Lab</p><h2>Make it <em>yours.</em></h2><p>Try pieces together and send your edit to the boutique.</p><Link href="/studio" className="button paper">Build a look <ArrowRight size={18}/></Link></div><Image src="/images/cl-090.webp" alt="A pearl necklace styled with a white neckline" width={540} height={620} sizes="(max-width: 700px) 90vw, 45vw"/></section>
  </>;
}
