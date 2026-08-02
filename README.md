# ElitezShop

A static storefront for furniture, books, and gaming accessories. Browsing and
cart management run entirely in the browser; checkout hands off to a
companion payment service, [TEST-PAYMENTS](../TEST-PAYMENTS), which processes
the PayPal transaction. See [`../TEST-PAYMENTS/docs/INTEGRATION.md`](../TEST-PAYMENTS/docs/INTEGRATION.md)
for how the two pieces fit together.

## Tech stack

- HTML5 / CSS3, no build step
- Vanilla JavaScript (ES6 classes), no framework or bundler
- `localStorage` for cart persistence — no backend of its own

## Project structure

```
elitezshop/
├── index.html         # Landing page + product catalog
├── about.html          # About page
├── cart.html            # Cart page
├── cart.js               # CartManager: add/remove/update items, localStorage, checkout handoff
├── cart-page.js           # Cart page rendering, quantity controls, checkout button
├── styles.css              # Site-wide styles
└── cart-styles.css          # Cart-page-specific styles
```

## Product catalog

Products are declared as `data-*` attributes on `.product-card` elements in
`index.html`:

```html
<article class="product-card"
  data-product-id="office-chair"
  data-product-name="Office Chair"
  data-product-price="70"
  data-product-category="Furniture">
```

`data-product-id` is the canonical identifier for a product and **must match**
the product catalog (`PRODUCTS`) in `TEST-PAYMENTS/server.js` — that's what
lets the payment service price an order without trusting the browser. Adding
a new product means updating it in both places.

## Running locally

This is a static site — any static file server works. From this directory:

```bash
npx serve .
# or
python -m http.server 8080
```

Then open the printed URL in your browser.

## Checkout flow

1. Shoppers add items to their cart (`cart.js`); the cart is kept in
   `localStorage` under the key `elitez-cart`.
2. On the cart page, "Pay Online" (single item) or "Proceed to Checkout"
   (whole cart) calls `goToPayment()` in `cart.js`, which redirects the
   browser to the payment service with the cart items and a return URL:
   ```
   {PAYMENT_SERVER_URL}/?cart=<json>&return=<this page's URL>
   ```
3. The payment service handles PayPal checkout and, on success, redirects
   back here with `?orderComplete=1`, which clears the cart and shows a
   confirmation (`handleOrderComplete()` in `cart-page.js`).

### Configuration

`PAYMENT_SERVER_URL` at the top of [`cart.js`](cart.js) must point at your
deployed TEST-PAYMENTS instance:

```js
const PAYMENT_SERVER_URL = "http://localhost:3000"; // update after deploying TEST-PAYMENTS
```

## Deployment

Any static host works (GitHub Pages, Netlify, Vercel, S3). There's no build
step — deploy the repository contents as-is. Remember to update
`PAYMENT_SERVER_URL` in `cart.js` to the production TEST-PAYMENTS URL before
deploying.

## License

MIT — see [LICENSE](LICENSE).
