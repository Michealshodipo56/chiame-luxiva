import entries from './catalog.json';
export const categories = [
  { id: 'clothing', name: 'Clothing', room: 'The Wardrobe' },
  { id: 'jewelry', name: 'Jewelry', room: 'The Jewel Case' },
  { id: 'bags', name: 'Bags', room: 'The Bag Gallery' },
  { id: 'shoes', name: 'Shoes', room: 'The Runway' },
] as const;
export type Category = typeof categories[number]['id'];
export type Product = { id: string; title: string; category: Category; kind: string; images: string[]; variations?: string[] };
export const catalog = entries as Product[];
export const email = 'Jennyjames8189@gmail.com';
export const phone = '+2349060305924';
export const phoneDisplay = '0906 030 5924';
export const getSelection = (ids: string[]) => ids.flatMap(id => catalog.find(product => product.id === id) ?? []);
export const categoryName = (id: Category) => categories.find(item => item.id === id)!.name;
export function emailLinks(subject: string, body: string) {
  const query = new URLSearchParams({ subject, body });
  return {
    mail: 'mailto:' + email + '?' + query.toString().replaceAll('+', '%20'),
    web: 'https://mail.google.com/mail/?' + new URLSearchParams({view:'cm',fs:'1',to:email,su:subject,body}),
  };
}
