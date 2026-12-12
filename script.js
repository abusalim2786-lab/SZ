const products=[
{id:1,name:"Classic Sneakers",category:"Fashion",price:2499,description:"Comfortable everyday sneakers.",image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700"},
{id:2,name:"Wireless Headphones",category:"Electronics",price:3999,description:"Immersive sound and all-day comfort.",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700"},
{id:3,name:"Smart Watch",category:"Electronics",price:5499,description:"Track your day in style.",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700"},
{id:4,name:"Everyday Backpack",category:"Accessories",price:1799,description:"A durable bag for work and travel.",image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700"},
{id:5,name:"Ceramic Coffee Mug",category:"Home",price:499,description:"A simple mug for your daily brew.",image:"https://images.unsplash.com/photo-1514228742587-6b1558d7a1b3?w=700"},
{id:6,name:"Sunglasses",category:"Fashion",price:1299,description:"Lightweight frame for sunny days.",image:"https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700"},
{id:7,name:"Desk Lamp",category:"Home",price:1499,description:"Warm lighting for your workspace.",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700"},
{id:8,name:"Bluetooth Speaker",category:"Electronics",price:2299,description:"Portable sound for every occasion.",image:"https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=700"}
];
let cart=JSON.parse(localStorage.getItem("sz_cart")||"[]");
let wishlist=JSON.parse(localStorage.getItem("sz_wishlist")||"[]");
let currentUser=JSON.parse(localStorage.getItem("sz_demo_user")||"null");
const $=s=>document.querySelector(s);
const money=n=>"₹"+Number(n).toLocaleString("en-IN");
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function saveState(){localStorage.setItem("sz_cart",JSON.stringify(cart));localStorage.setItem("sz_wishlist",JSON.stringify(wishlist));$("#cartCount").textContent=cart.reduce((sum,item)=>sum+item.quantity,0);}
function showToast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
function renderProducts(){
 let query=$("#searchInput").value.toLowerCase(),category=$("#categoryFilter").value,sort=$("#sortFilter").value;
 let list=products.filter(p=>(category==="all"||p.category===category)&&(p.name+" "+p.description+" "+p.category).toLowerCase().includes(query));
 if(sort==="low")list.sort((a,b)=>a.price-b.price);if(sort==="high")list.sort((a,b)=>b.price-a.price);if(sort==="az")list.sort((a,b)=>a.name.localeCompare(b.name));
 $("#resultCount").textContent=list.length+" products";
 $("#productGrid").innerHTML=list.map(p=>`<article class="product-card"><button class="wish-button" data-wish="${p.id}" aria-label="Wishlist">${wishlist.includes(p.id)?"♥":"♡"}</button><div class="product-image"><img src="${p.image}" alt="${escapeHTML(p.name)}" onerror="this.style.display='none';this.parentElement.textContent='SZ'"></div><div class="product-info"><small>${escapeHTML(p.category)}</small><h3>${escapeHTML(p.name)}</h3><small>${escapeHTML(p.description)}</small><div class="product-bottom"><span class="price">${money(p.price)}</span><button class="add-button" data-add="${p.id}" aria-label="Add to cart">+</button></div></div></article>`).join("")||'<p class="empty">No products found. Try another search.</p>';
}
function openModal(content){$("#modalRoot").innerHTML=`<div class="overlay" id="overlay"><div class="modal">${content}</div></div>`;$("#overlay").addEventListener("click",e=>{if(e.target.id==="overlay")closeModal();});}
function closeModal(){$("#modalRoot").innerHTML="";}
function authModal(mode="login"){
 openModal(`<button class="close" id="closeModal">×</button><h2>${mode==="login"?"Welcome back":"Create an account"}</h2><p class="muted">${mode==="login"?"Sign in to your SZ demo account.":"Register for this demo store."}</p><form id="authForm">${mode==="register"?'<div class="field"><label>Your name</label><input name="name" required maxlength="60"></div>':""}<div class="field"><label>Email address</label><input type="email" name="email" required></div><div class="field"><label>Password</label><input type="password" name="password" minlength="6" required></div><button class="primary wide">${mode==="login"?"Sign in":"Create account"}</button></form><div class="switch" id="switchAuth">${mode==="login"?"New customer? Create an account":"Already registered? Sign in"}</div>`);
 $("#closeModal").onclick=closeModal;$("#switchAuth").onclick=()=>authModal(mode==="login"?"register":"login");
 $("#authForm").onsubmit=e=>{e.preventDefault();const data=Object.fromEntries(new FormData(e.target));let users=JSON.parse(localStorage.getItem("sz_users")||"[]");
 if(mode==="register"){if(users.some(u=>u.email.toLowerCase()===data.email.toLowerCase()))return showToast("Email already registered.");users.push(data);localStorage.setItem("sz_users",JSON.stringify(users));}
 else{const match=users.find(u=>u.email.toLowerCase()===data.email.toLowerCase()&&u.password===data.password);if(!match)return showToast("Incorrect email or password.");data.name=match.name;}
 currentUser={name:data.name,email:data.email};localStorage.setItem("sz_demo_user",JSON.stringify(currentUser));updateAccount();closeModal();showToast("Signed in successfully (demo).");};
}
function updateAccount(){$("#accountBtn").textContent=currentUser?currentUser.name.split(" ")[0]:"Sign in";}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.quantity++;else cart.push({id,quantity:1});saveState();showToast("Added to cart.");}
function cartModal(){
 const rows=cart.map(x=>({...x,product:products.find(p=>p.id===x.id)})).filter(x=>x.product),total=rows.reduce((s,x)=>s+x.product.price*x.quantity,0);
 openModal(`<button class="close" id="closeModal">×</button><h2>Your shopping cart</h2>${rows.length?rows.map(x=>`<div class="cart-line"><div><b>${escapeHTML(x.product.name)}</b><br><small>${money(x.product.price)} each</small></div><div><button data-qty="${x.id}" data-change="-1">−</button> ${x.quantity} <button data-qty="${x.id}" data-change="1">+</button></div></div>`).join(""):'<div class="empty">Your cart is empty.</div>'}${rows.length?`<div class="total"><span>Total</span><span>${money(total)}</span></div><button class="primary wide" id="checkoutBtn">Place demo order</button><p class="muted">Demo only: no real payment is collected.</p>`:""}`);
 $("#closeModal").onclick=closeModal;$("#checkoutBtn")?.addEventListener("click",()=>{if(!currentUser){closeModal();authModal();showToast("Please sign in before checkout.");return;}cart=[];saveState();closeModal();showToast("Demo order placed successfully!");});
}
$("#productGrid").addEventListener("click",e=>{const add=e.target.closest("[data-add]"),wish=e.target.closest("[data-wish]");if(add)addToCart(Number(add.dataset.add));if(wish){const id=Number(wish.dataset.wish);wishlist=wishlist.includes(id)?wishlist.filter(x=>x!==id):[...wishlist,id];localStorage.setItem("sz_wishlist",JSON.stringify(wishlist));renderProducts();showToast(wishlist.includes(id)?"Added to wishlist.":"Removed from wishlist.");}});
document.addEventListener("click",e=>{const btn=e.target.closest("[data-qty]");if(!btn)return;const item=cart.find(x=>x.id===Number(btn.dataset.qty));item.quantity+=Number(btn.dataset.change);if(item.quantity<=0)cart=cart.filter(x=>x.id!==item.id);saveState();cartModal();});
$("#searchInput").addEventListener("input",renderProducts);$("#categoryFilter").addEventListener("change",renderProducts);$("#sortFilter").addEventListener("change",renderProducts);
$("#cartBtn").onclick=cartModal;$("#accountBtn").onclick=()=>currentUser?openModal(`<button class="close" id="closeModal">×</button><h2>Hello, ${escapeHTML(currentUser.name)}</h2><p>${escapeHTML(currentUser.email)}</p><button class="primary wide" id="logoutBtn">Sign out</button>`):authModal();
document.addEventListener("click",e=>{if(e.target.id==="logoutBtn"){currentUser=null;localStorage.removeItem("sz_demo_user");updateAccount();closeModal();showToast("Signed out.");}if(e.target.id==="closeModal")closeModal();});
saveState();updateAccount();renderProducts();
