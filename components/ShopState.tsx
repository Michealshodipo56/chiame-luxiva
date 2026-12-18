'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { type Product } from '@/lib/catalog';

export type InquiryItem = { product: Product; quantity: number; variation: string };
type Data = { saved: string[]; items: InquiryItem[] };
type Shop = Data & {
  toggle: (id: string) => void;
  add: (product: Product, quantity?: number, variation?: string) => void;
  update: (id: string, variation: string, quantity: number) => void;
};
const Store = createContext<Shop | null>(null);
export function ShopState({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<Data>({ saved: [], items: [] });
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const value = JSON.parse(localStorage.getItem('chiame-edit-v1') || 'null');
      if (value && Array.isArray(value.saved) && Array.isArray(value.items)) setData(value);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) try { localStorage.setItem('chiame-edit-v1', JSON.stringify(data)); } catch {}
  }, [data, ready]);
  function toggle(id: string) {
    setData(current => ({...current, saved: current.saved.includes(id) ? current.saved.filter(value => value !== id) : [...current.saved,id]}));
  }
  function add(product: Product, quantity = 1, variation = '') {
    setData(current => {
      const exists = current.items.find(item => item.product.id === product.id && item.variation === variation);
      return {...current, items: exists
        ? current.items.map(item => item === exists ? {...item, quantity: Math.min(99,item.quantity + quantity)} : item)
        : [...current.items,{product,quantity,variation}]};
    });
  }
  function update(id: string, variation: string, quantity: number) {
    setData(current => ({...current, items: current.items.flatMap(item => item.product.id === id && item.variation === variation
      ? quantity > 0 ? {...item, quantity: Math.min(99,quantity)} : []
      : item)}));
  }
  return <Store.Provider value={{...data,toggle,add,update}}>{children}</Store.Provider>;
}
export function useShop() {
  const store = useContext(Store);
  if (!store) throw new Error('ShopState is missing');
  return store;
}
