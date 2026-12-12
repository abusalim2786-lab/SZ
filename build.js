#!/usr/bin/env node
/* Generates one HTML page per product in /products from products.js.
   Run after editing the catalogue:   node build.js                      */

const fs = require("fs");
const path = require("path");
const { PRODUCTS } = require("./products.js");

const outDir = path.join(__dirname, "products");
fs.mkdirSync(outDir, { recursive: true });

// remove pages for products that no longer exist
const keep = new Set(PRODUCTS.map(p => p.slug + ".html"));
for (const f of fs.readdirSync(outDir)) if (f.endsWith(".html") && !keep.has(f)) fs.unlinkSync(path.join(outDir, f));

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const code = p => "SZ-" + String(p.id).padStart(3, "0");

function page(p) {
  const sizes = p.sizes.length ? `
      <div class="option-block">
        <div class="option-label"><span>Size</span><span class="muted" id="chosenSize">Select a size</span></div>
        <div class="size-options" role="group" aria-label="Size">
          ${p.sizes.map(s => `<button type="button" class="size-btn" data-size="${esc(s)}">${esc(s)}</button>`).join("\n          ")}
        </div>
        <p class="error" id="sizeError" hidden>Please select a size.</p>
      </div>` : "";

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.details,
    image: p.image, sku: code(p), category: p.category,
    offers: { "@type": "Offer", priceCurrency: "INR", price: p.price, availability: "https://schema.org/InStock" }
  };

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#090909">
  <meta name="description" content="${esc(p.description)}. ${esc(p.details)}">
  <meta property="og:title" content="${esc(p.name)} | SZ">
  <meta property="og:description" content="${esc(p.description)} — ${money(p.price)}">
  <meta property="og:image" content="${esc(p.image)}">
  <title>${esc(p.name)} | SZ</title>
  <link rel="stylesheet" href="../style.css">
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body data-root="../" data-product-id="${p.id}">
<header class="header">
  <a class="logo" href="../index.html">SZ<span>.</span></a>
  <nav aria-label="Main">
    <a href="../index.html">Home</a>
    <a href="../index.html#shop">Shop</a>
    <a href="../index.html#about">About</a>
    <a href="../order.html">Orders</a>
  </nav>
  <div class="header-actions">
    <button id="accountBtn">Sign in</button>
    <button id="cartBtn" class="cart-button">Cart (<span id="cartCount">0</span>)</button>
  </div>
</header>

<main class="product-page">
  <nav class="breadcrumb" aria-label="Breadcrumb">
    <a href="../index.html">Home</a><span>/</span>
    <a href="../index.html#shop">Shop</a><span>/</span>
    <span aria-current="page">${esc(p.name)}</span>
  </nav>

  <section class="product-detail">
    <div class="detail-gallery">
      <img src="${esc(p.image)}" alt="${esc(p.name)}" data-fallback>
    </div>

    <div class="detail-info">
      <p class="eyebrow">${esc(p.category)}</p>
      <h1>${esc(p.name)}</h1>
      <p class="detail-price">${money(p.price)} <small>Inclusive of all taxes</small></p>
      <p class="detail-lead">${esc(p.details)}</p>
      ${sizes}
      <div class="option-block">
        <div class="option-label"><span>Quantity</span></div>
        <div class="qty qty-lg">
          <button type="button" id="qtyMinus" aria-label="Decrease quantity">−</button>
          <span id="qtyVal">1</span>
          <button type="button" id="qtyPlus" aria-label="Increase quantity">+</button>
        </div>
      </div>

      <div class="detail-actions">
        <button type="button" class="primary" id="addToCartBtn">Add to cart</button>
        <button type="button" class="outline" id="buyNowBtn">Buy now</button>
        <button type="button" class="wish-inline" data-wish="${p.id}" aria-label="Toggle wishlist"><span class="heart">♡</span></button>
      </div>

      <ul class="perks">
        <li>Available to order</li>
        <li>Save it to your wishlist to come back later</li>
        <li>Demo store: no real payment is taken</li>
      </ul>
    </div>
  </section>

  <section class="detail-more">
    <div>
      <h2>Highlights</h2>
      <ul class="feature-list">
        ${p.features.map(f => `<li>${esc(f)}</li>`).join("\n        ")}
      </ul>
    </div>
    <div>
      <h2>Product details</h2>
      <dl class="spec-table">
        <dt>Product code</dt><dd>${code(p)}</dd>
        <dt>Category</dt><dd>${esc(p.category)}</dd>
        <dt>Price</dt><dd>${money(p.price)}</dd>
        ${p.sizes.length ? `<dt>Sizes</dt><dd>${p.sizes.map(esc).join(", ")}</dd>` : ""}
        <dt>Availability</dt><dd>In stock</dd>
      </dl>
    </div>
  </section>

  <section class="related">
    <p class="eyebrow">You may also like</p>
    <h2>More from SZ</h2>
    <div class="product-grid" id="relatedGrid"></div>
  </section>
</main>

<footer class="footer">
  <a class="logo" href="../index.html">SZ<span>.</span></a>
  <p>© 2026 SZ Shopping. Demo website.</p>
</footer>

<div id="modalRoot"></div>
<div id="toast" class="toast" role="status" aria-live="polite"></div>
<script src="../products.js"></script>
<script src="../app.js"></script>
<script src="../product.js"></script>
</body>
</html>
`;
}

for (const p of PRODUCTS) fs.writeFileSync(path.join(outDir, p.slug + ".html"), page(p));
console.log(`Built ${PRODUCTS.length} product pages in products/`);
