'use client';
import { useEffect,useRef,useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { categories, type Product } from '@/lib/catalog';
import { ProductCard } from './Product';
import { useShop } from './ShopState';

const pageSize=16;
export function Catalogue({ products }: { products:Product[] }) {
  const params=useSearchParams();
  const [category,setCategory]=useState(params.get('category')||'all');
  const [search,setSearch]=useState(params.get('q')||'');
  const [type,setType]=useState('all');
  const [sort,setSort]=useState('edit');
  const [savedOnly,setSavedOnly]=useState(params.has('saved'));
  const [page,setPage]=useState(1);
  const {saved}=useShop();
  const searchRef=useRef<HTMLInputElement>(null);
  const top=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    setCategory(params.get('category')||'all');setSavedOnly(params.has('saved'));setPage(1);setType('all');setSearch(params.get('q')||'');
    if(params.has('search'))searchRef.current?.focus();
  },[params]);
  const available=products.filter(p=>category==='all'||p.category===category);
  const types=[...new Set(available.map(p=>p.kind))].sort();
  const query=search.trim().toLowerCase();
  const filtered=available.filter(p=>(type==='all'||p.kind===type)&&(!savedOnly||saved.includes(p.id))&&[p.title,p.kind,p.id,p.category].some(text=>text.toLowerCase().includes(query)));
  if(sort==='az') filtered.sort((a,b)=>a.title.localeCompare(b.title));
  if(sort==='za') filtered.sort((a,b)=>b.title.localeCompare(a.title));
  const max=Math.max(1,Math.ceil(filtered.length/pageSize)), current=Math.min(page,max);
  function changePage(next:number){setPage(next);top.current?.scrollIntoView({block:'start'});}
  return <div ref={top} className="catalogue">
    <div className="category-tabs" aria-label="Categories">{[{id:'all',name:'All pieces'},...categories].map(c=><button type="button" aria-pressed={category===c.id} key={c.id} onClick={()=>{setCategory(c.id);setType('all');setPage(1)}}>{c.name}</button>)}</div>
    <div className="filters"><label className="find"><Search size={18}/><input ref={searchRef} type="search" placeholder="Search pieces" aria-label="Search pieces" value={search} onChange={e=>{setSearch(e.target.value);setPage(1)}}/></label>
      <label>Type<select value={type} onChange={e=>{setType(e.target.value);setPage(1)}}><option value="all">All types</option>{types.map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Sort<select value={sort} onChange={e=>{setSort(e.target.value);setPage(1)}}><option value="edit">Curated</option><option value="az">Name A–Z</option><option value="za">Name Z–A</option></select></label>
      <button type="button" className="button outline" aria-pressed={savedOnly} onClick={()=>{setSavedOnly(!savedOnly);setPage(1)}}>Saved only</button>
    </div>
    <p className="result-count" role="status">{filtered.length} {filtered.length===1?'piece':'pieces'}{max>1 && ' · Page '+current+' of '+max}</p>
    {filtered.length===0?<div className="empty"><h2>{savedOnly?'No saved pieces here':'No pieces found'}</h2><button className="button cobalt" type="button" onClick={()=>{setSavedOnly(false);setSearch('');setType('all');setCategory('all');setPage(1)}}>Show all pieces</button></div>:
      <div className="product-grid">{filtered.slice((current-1)*pageSize,current*pageSize).map(p=><ProductCard key={p.id} product={p}/>)}</div>}
    {max>1&&<nav aria-label="Catalogue pages" className="pagination"><button type="button" className="button outline" disabled={current===1} onClick={()=>changePage(current-1)}>Previous</button><span>{current} / {max}</span><button type="button" className="button outline" disabled={current===max} onClick={()=>changePage(current+1)}>Next</button></nav>}
  </div>;
}
