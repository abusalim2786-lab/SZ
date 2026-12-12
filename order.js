/* Order page: confirmation for one order (?id=...) or the list of all orders. */

const root = $("#orderRoot");
const orders = readJSON("sz_orders", []);
const orderId = new URLSearchParams(location.search).get("id");

const fmtDate = iso => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
const fmtDay = d => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
const itemCount = o => o.items.reduce((n, i) => n + i.quantity, 0);

function emptyState(title, text) {
  root.innerHTML = `
    <div class="empty-state">
      <h2>${title}</h2>
      <p class="muted">${text}</p>
      <a class="primary-link" href="index.html#shop">Browse products</a>
    </div>`;
}

function renderOrder(o) {
  document.title = "Order " + o.id + " | SZ";
  const placed = new Date(o.date);
  const eta = new Date(placed.getTime() + 5 * 86400000);
  const steps = ["Order placed", "Packed", "Shipped", "Delivered"];

  root.innerHTML = `
    <div class="success-head">
      <div class="tick" aria-hidden="true">✓</div>
      <div>
        <p class="eyebrow">Thank you, ${esc(o.customer.name.split(" ")[0])}</p>
        <h1 class="page-title">Order placed</h1>
        <p class="muted">Order <b class="order-id">${esc(o.id)}</b> · ${fmtDate(o.date)}</p>
      </div>
    </div>
    <p class="demo-banner">This is a demo order. Nothing was charged and nothing will be delivered.</p>

    <ol class="tracker" aria-label="Order status">
      ${steps.map((s, i) => `<li class="${i === 0 ? "done" : ""}"><span class="dot"></span><span>${s}</span></li>`).join("")}
    </ol>
    <p class="muted eta">Estimated delivery (demo): <b>${fmtDay(eta)}</b></p>

    <div class="order-layout">
      <section class="order-card">
        <h2>Items (${itemCount(o)})</h2>
        ${o.items.map(i => `
          <div class="sum-line">
            <img src="${i.image}" alt="" onerror="imgFallback(this)">
            <div class="sum-info">
              <a href="products/${esc(i.slug)}.html"><b>${esc(i.name)}</b></a>
              <small>${i.size ? esc(i.size) + " · " : ""}Qty ${i.quantity} · ${money(i.price)} each</small>
            </div>
            <span>${money(i.price * i.quantity)}</span>
          </div>`).join("")}
        <dl class="totals">
          <dt>Delivery</dt><dd>Free</dd>
          <dt class="grand">Total</dt><dd class="grand">${money(o.total)}</dd>
        </dl>
      </section>

      <section class="order-card">
        <h2>Delivery address</h2>
        <address>
          <b>${esc(o.customer.name)}</b><br>
          ${esc(o.address.line)}<br>
          ${esc(o.address.city)}, ${esc(o.address.state)} ${esc(o.address.pincode)}<br>
          <span class="muted">${esc(o.customer.phone)} · ${esc(o.customer.email)}</span>
        </address>
        <h2 class="gap">Payment</h2>
        <p>${esc(o.payment)} <span class="muted">(demo)</span></p>
      </section>
    </div>

    <div class="order-actions">
      <a class="primary-link" href="index.html#shop">Continue shopping</a>
      <a class="outline" href="order.html">View all orders</a>
    </div>`;
}

function renderList() {
  document.title = "Your orders | SZ";
  root.innerHTML = `
    <p class="eyebrow">Your account</p>
    <h1 class="page-title">Your orders</h1>
    <p class="demo-banner">Demo orders are saved in this browser only.</p>
    <div class="order-list">
      ${orders.map(o => `
        <a class="order-row" href="order.html?id=${encodeURIComponent(o.id)}">
          <div class="thumbs">${o.items.slice(0, 3).map(i => `<img src="${i.image}" alt="" onerror="imgFallback(this)">`).join("")}</div>
          <div class="order-meta">
            <b>${esc(o.id)}</b>
            <small>${fmtDate(o.date)} · ${itemCount(o)} item${itemCount(o) === 1 ? "" : "s"}</small>
          </div>
          <span class="status-pill">Order placed</span>
          <span class="price">${money(o.total)}</span>
        </a>`).join("")}
    </div>`;
}

if (orderId) {
  const order = orders.find(o => o.id === orderId);
  order ? renderOrder(order) : emptyState("Order not found", "We couldn't find that order in this browser.");
} else if (orders.length) {
  renderList();
} else {
  emptyState("No orders yet", "When you place an order it will show up here.");
}
