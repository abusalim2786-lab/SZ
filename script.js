
const products = [
  // MEN'S FASHION
  {id:1,name:"Men's T-Shirt",category:"Men's Fashion",price:799,description:"Cotton casual T-shirt",image:"https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700"},
  {id:2,name:"Men's Jeans",category:"Men's Fashion",price:1799,description:"Classic denim jeans",image:"https://images.unsplash.com/photo-1542272604-787c3835535d?w=700"},
  {id:3,name:"Men's Shirt",category:"Men's Fashion",price:1299,description:"Smart casual shirt",image:"https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700"},
  {id:4,name:"Men's Jacket",category:"Men's Fashion",price:2799,description:"Stylish jacket",image:"https://images.unsplash.com/photo-1551028719-00167b16eac5?w=700"},

  // WOMEN'S FASHION
  {id:5,name:"Women's Dress",category:"Women's Fashion",price:1899,description:"Beautiful summer dress",image:"https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700"},
  {id:6,name:"Women's Top",category:"Women's Fashion",price:899,description:"Casual fashion top",image:"https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=700"},
  {id:7,name:"Women's Handbag",category:"Women's Fashion",price:2199,description:"Premium handbag",image:"https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=700"},
  {id:8,name:"Women's Kurti",category:"Women's Fashion",price:1499,description:"Traditional kurti",image:"https://images.unsplash.com/photo-1583391733956-6c78276477e8?w=700"},

  // SHOES
  {id:9,name:"Classic Sneakers",category:"Shoes",price:2499,description:"Everyday sneakers",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"},
  {id:10,name:"Running Shoes",category:"Shoes",price:2999,description:"Comfortable running shoes",image:"https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=700"},
  {id:11,name:"Women's Sneakers",category:"Shoes",price:2299,description:"Casual sneakers",image:"https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=700"},
  {id:12,name:"Formal Shoes",category:"Shoes",price:2599,description:"Premium formal shoes",image:"https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=700"},

  // ELECTRONICS
  {id:13,name:"Wireless Headphones",category:"Electronics",price:3999,description:"Premium sound quality",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"},
  {id:14,name:"Smart Watch",category:"Electronics",price:5499,description:"Modern smart watch",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"},
  {id:15,name:"Wireless Earbuds",category:"Electronics",price:1999,description:"Wireless audio earbuds",image:"https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=700"},
  {id:16,name:"Laptop",category:"Electronics",price:45999,description:"Laptop for work and study",image:"https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=700"},
  {id:17,name:"Bluetooth Speaker",category:"Electronics",price:2299,description:"Portable speaker",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700"},

  // ELECTRICAL PRODUCTS
  {id:18,name:"Desk Lamp",category:"Electricals",price:1499,description:"Modern LED desk lamp",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700"},
  {id:19,name:"LED Bulb Set",category:"Electricals",price:499,description:"LED lighting set",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700"},
  {id:20,name:"Ceiling Fan",category:"Electricals",price:2499,description:"Modern ceiling fan",image:"https://images.unsplash.com/photo-1635335875457-8f0f0f2e5b0f?w=700"},
  {id:21,name:"Electric Kettle",category:"Electricals",price:1299,description:"Electric kitchen kettle",image:"https://images.unsplash.com/photo-1594213114663-d94db9b171e3?w=700"},
  {id:22,name:"Mixer Grinder",category:"Electricals",price:3299,description:"Kitchen mixer grinder",image:"https://images.unsplash.com/photo-1585515320310-259814833e62?w=700"},

  // ACCESSORIES AND HOME
  {id:23,name:"Backpack",category:"Accessories",price:1799,description:"Travel backpack",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"},
  {id:24,name:"Sunglasses",category:"Accessories",price:1299,description:"Stylish sunglasses",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700"},
  {id:25,name:"Coffee Mug",category:"Home",price:499,description:"Ceramic coffee mug",image:"https://images.unsplash.com/photo-1514228742587-6b1558d7a1b3?w=700"}
];

let cart = JSON.parse(localStorage.getItem("sz_cart") || "[]");
let wishlist = JSON.parse(localStorage.getItem("sz_wishlist") || "[]");
let currentUser = JSON.parse(localStorage.getItem("sz_demo_user") || "null");

const $ = s => document.querySelector(s);
const money = n => "₹" + Number(n).toLocaleString("en-IN");

function saveState() {
  localStorage.setItem("sz_cart", JSON.stringify(cart));
  localStorage.setItem("sz_wishlist", JSON.stringify(wishlist));
  $("#cartCount").textContent =
    cart.reduce((sum, item) => sum + item.quantity, 0);
}

function showToast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2200);
}

function renderProducts() {
  const query = $("#searchInput").value.toLowerCase();
  const category = $("#categoryFilter").value;
  const sort = $("#sortFilter").value;

  let list = products.filter(p =>
    (category === "all" || p.category === category) &&
    (p.name + " " + p.description + " " + p.category)
      .toLowerCase().includes(query)
  );

  if (sort === "low") list.sort((a,b) => a.price-b.price);
  if (sort === "high") list.sort((a,b) => b.price-a.price);
  if (sort === "az") list.sort((a,b) => a.name.localeCompare(b.name));

  $("#resultCount").textContent = list.length + " products";

  $("#productGrid").innerHTML = list.map(p => `
    <article class="product-card">
      <button class="wish-button" data-wish="${p.id}">
        ${wishlist.includes(p.id) ? "♥" : "♡"}
      </button>
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy"
          onerror="this.style.display='none'">
      </div>
      <div class="product-info">
        <small>${p.category}</small>
        <h3>${p.name}</h3>
        <small>${p.description}</small>
        <div class="product-bottom">
          <span class="price">${money(p.price)}</span>
          <button class="add-button" data-add="${p.id}">+</button>
        </div>
      </div>
    </article>
  `).join("") || "<p>No products found.</p>";
}

function addToCart(id) {
  const item = cart.find(x => x.id === id);
  if (item) item.quantity++;
  else cart.push({id, quantity:1});

  saveState();
  showToast("Added to cart!");
}

function openModal(content) {
  $("#modalRoot").innerHTML = `
    <div class="overlay" id="overlay">
      <div class="modal">${content}</div>
    </div>`;
  $("#overlay").onclick = e => {
    if (e.target.id === "overlay") closeModal();
  };
}

function closeModal() {
  $("#modalRoot").innerHTML = "";
}

function cartModal() {
  const rows = cart.map(x => ({
    ...x,
    product: products.find(p => p.id === x.id)
  })).filter(x => x.product);

  const total = rows.reduce(
    (sum,x) => sum + x.product.price*x.quantity, 0
  );

  openModal(`
    <button class="close" id="closeModal">×</button>
    <h2>Your Shopping Cart</h2>
    ${rows.length ? rows.map(x => `
      <div class="cart-line">
        <div>
          <b>${x.product.name}</b><br>
          <small>${money(x.product.price)} each</small>
        </div>
        <div>
          <button data-qty="${x.id}" data-change="-1">−</button>
          ${x.quantity}
          <button data-qty="${x.id}" data-change="1">+</button>
        </div>
      </div>
    `).join("") : "<p>Your cart is empty.</p>"}
    ${rows.length ? `
      <div class="total">
        <span>Total</span><span>${money(total)}</span>
      </div>
      <button class="primary wide" id="checkoutBtn">
        Place demo order
      </button>
      <p class="muted">Demo only. No real payment is collected.</p>
    ` : ""}
  `);

  $("#closeModal").onclick = closeModal;

  $("#checkoutBtn")?.addEventListener("click", () => {
    if (!currentUser) {
      closeModal();
      authModal();
      showToast("Please sign in first.");
      return;
    }
    cart = [];
    saveState();
    closeModal();
    showToast("Demo order placed!");
  });
}

function authModal(mode = "login") {
  openModal(`
    <button class="close" id="closeModal">×</button>
    <h2>${mode === "login" ? "Welcome Back" : "Create Account"}</h2>
    <form id="authForm">
      ${mode === "register" ? `
        <div class="field">
          <label>Your Name</label>
          <input name="name" required>
        </div>` : ""}
      <div class="field">
        <label>Email</label>
        <input type="email" name="email" required>
      </div>
      <div class="field">
        <label>Password</label>
        <input type="password" name="password" minlength="6" required>
      </div>
      <button class="primary wide">
        ${mode === "login" ? "Sign In" : "Register"}
      </button>
    </form>
    <div class="switch" id="switchAuth">
      ${mode === "login" ? "Create an account" : "Already registered? Sign in"}
    </div>
  `);

  $("#closeModal").onclick = closeModal;
  $("#switchAuth").onclick = () =>
    authModal(mode === "login" ? "register" : "login");

  $("#authForm").onsubmit = e => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(e.target));
    let users = JSON.parse(localStorage.getItem("sz_users") || "[]");

    if (mode === "register") {
      if (users.some(u => u.email.toLowerCase() === data.email.toLowerCase())) {
        showToast("Email already registered.");
        return;
      }
      users.push(data);
      localStorage.setItem("sz_users", JSON.stringify(users));
    } else {
      const match = users.find(u =>
        u.email.toLowerCase() === data.email.toLowerCase() &&
        u.password === data.password
      );

      if (!match) {
        showToast("Incorrect email or password.");
        return;
      }
      data.name = match.name;
    }

    currentUser = {name:data.name, email:data.email};
    localStorage.setItem("sz_demo_user", JSON.stringify(currentUser));
    updateAccount();
    closeModal();
    showToast("Signed in!");
  };
}

function updateAccount() {
  $("#accountBtn").textContent =
    currentUser ? currentUser.name.split(" ")[0] : "Sign in";
}

// Product buttons
$("#productGrid").addEventListener("click", e => {
  const add = e.target.closest("[data-add]");
  const wish = e.target.closest("[data-wish]");

  if (add) addToCart(Number(add.dataset.add));

  if (wish) {
    const id = Number(wish.dataset.wish);
    wishlist = wishlist.includes(id)
      ? wishlist.filter(x => x !== id)
      : [...wishlist, id];

    localStorage.setItem("sz_wishlist", JSON.stringify(wishlist));
    renderProducts();
    showToast("Wishlist updated!");
  }
});

// Cart quantity buttons
document.addEventListener("click", e => {
  const btn = e.target.closest("[data-qty]");
  if (!btn) return;

  const id = Number(btn.dataset.qty);
  const item = cart.find(x => x.id === id);
  if (!item) return;

  item.quantity += Number(btn.dataset.change);

  if (item.quantity <= 0) {
    cart = cart.filter(x => x.id !== id);
  }

  saveState();
  cartModal();
});

// Search and filters
$("#searchInput").addEventListener("input", renderProducts);
$("#categoryFilter").addEventListener("change", renderProducts);
$("#sortFilter").addEventListener("change", renderProducts);

// Header buttons
$("#cartBtn").onclick = cartModal;

$("#accountBtn").onclick = () => {
  if (!currentUser) {
    authModal();
  } else {
    openModal(`
      <button class="close" id="closeModal">×</button>
      <h2>Hello, ${currentUser.name}</h2>
      <p>${currentUser.email}</p>
      <button class="primary wide" id="logoutBtn">Sign Out</button>
    `);
    $("#closeModal").onclick = closeModal;
    $("#logoutBtn").onclick = () => {
      currentUser = null;
      localStorage.removeItem("sz_demo_user");
      updateAccount();
      closeModal();
      showToast("Signed out.");
    };
  }
};

// Start website
saveState();
updateAccount();
renderProducts();
