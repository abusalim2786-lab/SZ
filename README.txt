SZ STATIC SHOPPING WEBSITE

PAGES
  index.html              Home page with the shop grid (search, category filter, sorting)
  products/<name>.html    One page per product, with details, size picker, quantity,
                          add to cart / buy now, wishlist and related products

FILES
  style.css      All styling (desktop and mobile)
  products.js    The product catalogue. Edit this to add or change products.
  app.js         Shared code: cart, wishlist, sign-in, toast, product cards
  shop.js        Home page grid logic
  product.js     Product page logic
  build.js       Generates the product pages from products.js

ADDING OR CHANGING A PRODUCT
  1. Edit products.js (give each product a unique id and slug).
  2. Run:  node build.js
  3. Commit the updated files, including everything in the products/ folder.

RUN
  Open index.html in a browser, or use VS Code Live Server. Also works on GitHub Pages.

IMPORTANT
  This is a frontend-only static demo. Login and account data are stored in browser
  localStorage and are NOT secure real authentication. Checkout does not collect payment
  or create a server-side order. A real store needs a backend, database and payment gateway.
