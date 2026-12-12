/* Checkout page: shows the cart, validates the form, saves a demo order. */

const form = $("#checkoutForm");
const lines = cart.map(x => ({ ...x, product: byId(x.id) })).filter(x => x.product);

if (!lines.length) {
  $("#checkoutEmpty").hidden = false;
} else {
  form.hidden = false;

  const subtotal = lines.reduce((s, x) => s + x.product.price * x.quantity, 0);
  $("#summaryItems").innerHTML = lines.map(x => `
    <div class="sum-line">
      <img src="${x.product.image}" alt="" onerror="imgFallback(this)">
      <div class="sum-info">
        <b>${esc(x.product.name)}</b>
        <small>${x.size ? esc(x.size) + " · " : ""}Qty ${x.quantity}</small>
      </div>
      <span>${money(x.product.price * x.quantity)}</span>
    </div>`).join("");
  $("#subtotal").textContent = money(subtotal);
  $("#grandTotal").textContent = money(subtotal);

  if (currentUser) {
    form.name.value = currentUser.name || "";
    form.email.value = currentUser.email || "";
  }

  const rules = {
    name: v => v.trim().length >= 2 || "Enter your full name.",
    phone: v => /^[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) || "Enter a valid 10-digit mobile number.",
    email: v => /^\S+@\S+\.\S+$/.test(v) || "Enter a valid email address.",
    address: v => v.trim().length >= 5 || "Enter your delivery address.",
    city: v => v.trim().length >= 2 || "Enter your city.",
    state: v => v.trim().length >= 2 || "Enter your state.",
    pincode: v => /^\d{6}$/.test(v) || "Enter a 6-digit PIN code."
  };

  function validateField(name) {
    const input = form.elements[name];
    const result = rules[name](input.value);
    let msg = input.parentElement.querySelector(".field-error");
    if (result !== true) {
      if (!msg) { msg = document.createElement("p"); msg.className = "field-error"; input.parentElement.append(msg); }
      msg.textContent = result;
      input.setAttribute("aria-invalid", "true");
      return false;
    }
    if (msg) msg.remove();
    input.removeAttribute("aria-invalid");
    return true;
  }

  Object.keys(rules).forEach(name =>
    form.elements[name].addEventListener("blur", () => validateField(name)));

  form.addEventListener("submit", e => {
    e.preventDefault();
    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      form.querySelector("[aria-invalid]")?.focus();
      showToast("Please fix the highlighted fields.");
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const order = {
      id: "SZ-" + Date.now().toString(36).toUpperCase().slice(-7),
      date: new Date().toISOString(),
      payment: data.payment,
      customer: { name: data.name.trim(), phone: data.phone.replace(/[\s-]/g, ""), email: data.email.trim() },
      address: { line: data.address.trim(), city: data.city.trim(), state: data.state.trim(), pincode: data.pincode },
      // snapshot so later catalogue edits never change past orders
      items: lines.map(x => ({ id: x.id, name: x.product.name, slug: x.product.slug, image: x.product.image,
                               price: x.product.price, size: x.size || "", quantity: x.quantity })),
      total: subtotal
    };

    const orders = readJSON("sz_orders", []);
    orders.unshift(order);
    localStorage.setItem("sz_orders", JSON.stringify(orders));

    cart = [];
    saveState();
    location.href = "order.html?id=" + encodeURIComponent(order.id);
  });
}
