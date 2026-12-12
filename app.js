/* SZ shared code: cart, wishlist, sign-in, toast, product cards.
   Used by index.html and every page in /products.
   Pages set <body data-root=""> (home) or <body data-root="../"> (product pages). */

const ROOT = document.body.dataset.root || "";
const $ = (s, el = document) => el.querySelector(s);
const money = n => "₹" + Number(n).toLocaleString("en-IN");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const FALLBACK_IMG = "data:image/svg+xml;utf8," + encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='#141414'/>" +
  "<text x='200' y='235' font-family='Georgia,serif' font-size='120' font-weight='700' fill='#D4AF37' text-anchor='middle'>SZ</text></svg>");
function imgFallback(img) { img.onerror = null; img.src = FALLBACK_IMG; }

function readJSON(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
let cart = readJSON("sz_cart", []);
let wishlist = readJSON("sz_wishlist", []);
let currentUser = readJSON("sz_demo_user", null);

const byId = id => PRODUCTS.find(p => p.id === Number(id));
const cartCount = () => cart.reduce((n, i) => n + i.quantity, 0);

function saveState() {
  localStorage.setItem("sz_cart", JSON.stringify(cart));
  localStorage.setItem("sz_wishlist", JSON.stringify(wishlist));
  const el = $("#cartCount");
  if (el) el.textContent = cartCount();
}

let toastTimer;
function showToast(message) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}

/* ---------- product card (used on the shop grid and "related" lists) ---------- */
function productCard(p) {
  const href = ROOT + "products/" + p.slug + ".html";
  const action = p.sizes.length
    ? `<a class="add-button wide-add" href="${href}" aria-label="Choose options for ${esc(p.name)}">Options</a>`
    : `<button class="add-button" data-add="${p.id}" aria-label="Add ${esc(p.name)} to cart">+</button>`;
  return `
    <article class="product-card">
      <button class="wish-button${wishlist.includes(p.id) ? " active" : ""}" data-wish="${p.id}"
        aria-label="Toggle wishlist for ${esc(p.name)}">${wishlist.includes(p.id) ? "♥" : "♡"}</button>
      <a class="product-image" href="${href}" aria-label="View ${esc(p.name)}">
        <img src="${p.image}" alt="${esc(p.name)}" loading="lazy" onerror="imgFallback(this)">
      </a>
      <div class="product-info">
        <small class="cat">${esc(p.category)}</small>
        <h3><a href="${href}">${esc(p.name)}</a></h3>
        <small class="desc">${esc(p.description)}</small>
        <div class="product-bottom">
          <span class="price">${money(p.price)}</span>
          ${action}
        </div>
      </div>
    </article>`;
}

/* ---------- cart ---------- */
function addToCart(id, quantity = 1, size = "") {
  const item = cart.find(x => x.id === id && (x.size || "") === size);
  if (item) item.quantity += quantity;
  else cart.push({ id, quantity, size });
  saveState();
  showToast("Added to cart!");
}

function openModal(content) {
  $("#modalRoot").innerHTML = `<div class="overlay" id="overlay"><div class="modal" role="dialog" aria-modal="true">${content}</div></div>`;
  $("#overlay").onclick = e => { if (e.target.id === "overlay") closeModal(); };
  const close = $("#closeModal");
  if (close) close.onclick = closeModal;
}
function closeModal() { $("#modalRoot").innerHTML = ""; }
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

function cartModal() {
  const rows = cart.map((x, index) => ({ ...x, index, product: byId(x.id) })).filter(x => x.product);
  const total = rows.reduce((sum, x) => sum + x.product.price * x.quantity, 0);

  openModal(`
    <button class="close" id="closeModal" aria-label="Close">×</button>
    <h2>Your Shopping Cart</h2>
    ${rows.length ? rows.map(x => `
      <div class="cart-line">
        <img src="${x.product.image}" alt="" onerror="imgFallback(this)">
        <div class="cart-info">
          <a href="${ROOT}products/${x.product.slug}.html"><b>${esc(x.product.name)}</b></a>
          <small>${x.size ? esc(x.size) + " · " : ""}${money(x.product.price)} each</small>
        </div>
        <div class="qty">
          <button data-line="${x.index}" data-change="-1" aria-label="Decrease quantity">−</button>
          <span>${x.quantity}</span>
          <button data-line="${x.index}" data-change="1" aria-label="Increase quantity">+</button>
        </div>
      </div>`).join("") : "<p class='muted'>Your cart is empty.</p>"}
    ${rows.length ? `
      <div class="total"><span>Total</span><span>${money(total)}</span></div>
      <button class="primary wide" id="checkoutBtn">Place demo order</button>
      <p class="muted small">Demo only. No real payment is collected.</p>` : ""}
  `);

  const checkout = $("#checkoutBtn");
  if (checkout) checkout.onclick = () => {
    if (!currentUser) { authModal(); showToast("Please sign in first."); return; }
    cart = [];
    saveState();
    closeModal();
    showToast("Demo order placed!");
  };
}

/* ---------- account ---------- */
function authModal(mode = "login") {
  openModal(`
    <button class="close" id="closeModal" aria-label="Close">×</button>
    <h2>${mode === "login" ? "Welcome Back" : "Create Account"}</h2>
    <form id="authForm">
      ${mode === "register" ? `<div class="field"><label>Your Name</label><input name="name" required></div>` : ""}
      <div class="field"><label>Email</label><input type="email" name="email" required></div>
      <div class="field"><label>Password</label><input type="password" name="password" minlength="6" required></div>
      <button class="primary wide">${mode === "login" ? "Sign In" : "Register"}</button>
    </form>
    <div class="switch" id="switchAuth" role="button" tabindex="0">
      ${mode === "login" ? "Create an account" : "Already registered? Sign in"}
    </div>`);

  $("#switchAuth").onclick = () => authModal(mode === "login" ? "register" : "login");
  $("#authForm").onsubmit = e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    const users = readJSON("sz_users", []);

    if (mode === "register") {
      if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) { showToast("Email already registered."); return; }
      users.push(data);
      localStorage.setItem("sz_users", JSON.stringify(users));
    } else {
      const match = users.find(u => u.email.toLowerCase() === data.email.toLowerCase() && u.password === data.password);
      if (!match) { showToast("Incorrect email or password."); return; }
      data.name = match.name;
    }
    currentUser = { name: data.name, email: data.email };
    localStorage.setItem("sz_demo_user", JSON.stringify(currentUser));
    updateAccount();
    closeModal();
    showToast("Signed in!");
  };
}

function updateAccount() {
  const btn = $("#accountBtn");
  if (btn) btn.textContent = currentUser ? currentUser.name.split(" ")[0] : "Sign in";
}

function accountClick() {
  if (!currentUser) return authModal();
  openModal(`
    <button class="close" id="closeModal" aria-label="Close">×</button>
    <h2>Hello, ${esc(currentUser.name)}</h2>
    <p class="muted">${esc(currentUser.email)}</p>
    <button class="primary wide" id="logoutBtn">Sign Out</button>`);
  $("#logoutBtn").onclick = () => {
    currentUser = null;
    localStorage.removeItem("sz_demo_user");
    updateAccount();
    closeModal();
    showToast("Signed out.");
  };
}

/* ---------- global click handling ---------- */
document.addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  if (add) { addToCart(Number(add.dataset.add)); return; }

  const wish = e.target.closest("[data-wish]");
  if (wish) {
    const id = Number(wish.dataset.wish);
    wishlist = wishlist.includes(id) ? wishlist.filter(x => x !== id) : [...wishlist, id];
    saveState();
    const on = wishlist.includes(id);
    document.querySelectorAll(`[data-wish="${id}"]`).forEach(b => {
      b.classList.toggle("active", on);
      const heart = b.querySelector(".heart");
      if (heart) heart.textContent = on ? "♥" : "♡"; else b.textContent = on ? "♥" : "♡";
    });
    showToast(on ? "Saved to wishlist" : "Removed from wishlist");
    return;
  }

  const qty = e.target.closest("[data-line]");
  if (qty) {
    const item = cart[Number(qty.dataset.line)];
    if (!item) return;
    item.quantity += Number(qty.dataset.change);
    if (item.quantity <= 0) cart.splice(Number(qty.dataset.line), 1);
    saveState();
    cartModal();
  }
});

const cartBtn = $("#cartBtn");
if (cartBtn) cartBtn.onclick = cartModal;
const accountBtn = $("#accountBtn");
if (accountBtn) accountBtn.onclick = accountClick;

// images already in the page markup (product pages): swap in the fallback if they fail,
// including the case where they failed before this script ran
document.querySelectorAll("img[data-fallback]").forEach(img => {
  if (img.complete && !img.naturalWidth) imgFallback(img);
  else img.addEventListener("error", () => imgFallback(img), { once: true });
});

// show saved state on hearts that are already in the page markup
document.querySelectorAll("[data-wish]").forEach(b => {
  if (!wishlist.includes(Number(b.dataset.wish))) return;
  b.classList.add("active");
  const heart = b.querySelector(".heart");
  if (heart) heart.textContent = "♥";
});

saveState();
updateAccount();
