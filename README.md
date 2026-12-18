# CHIAMÉ LUXIVA

A Next.js fashion showroom for a Nigerian clothing and accessories boutique.

- `npm ci` and `npm run dev` start the development site.
- `npm run build` creates the production build. `npm start` serves it.
- `npm run typecheck` runs TypeScript checks.

The catalogue is maintained in `lib/catalog.json`. Each stable reference contains a category, photo paths and a name based on the supplied imagery. Multiple photos can be listed per reference. Add an optional `variations` array only after the boutique verifies its contents.

The showroom, search, category and type filters, sorting, catalogue pagination, quick view, galleries, Style Lab, saved pieces and inquiry bag work without an account. The inquiry bag is retained locally in the browser. The email and phone actions hand off to the customer's own app. Email copy and a browser compose link are also available. The boutique confirms prices, stock and delivery. WhatsApp and payments are pending confirmed business details.

The public catalogue photos are resized WebP files from the supplied business.zip. A visually unrelated sponge photograph was omitted. Visually matching images were grouped where identified. The separate hero artwork was retouched from the approved reference. Rail presentation artwork is labeled where illustrative. The HYPE HAUS screenshot served as spatial interaction inspiration and is excluded from the shipped assets. No outside inventory photos were added.

Next Image produces responsive variants and handles caching. Catalogue browsing renders 16 pieces per page. The home route renders featured selections. Deploy to a Next.js-capable host with its standard Next.js build preset.
