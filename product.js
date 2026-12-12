/* Product page: size picker, quantity, add to cart, related products. */

const product = byId(document.body.dataset.productId);
let selectedSize = "";
let quantity = 1;

const sizeError = $("#sizeError");

document.querySelectorAll("[data-size]").forEach(btn =>
  btn.addEventListener("click", () => {
    selectedSize = btn.dataset.size;
    document.querySelectorAll("[data-size]").forEach(b => b.classList.toggle("selected", b === btn));
    $("#chosenSize").textContent = selectedSize;
    if (sizeError) sizeError.hidden = true;
  }));

function setQty(n) {
  quantity = Math.min(10, Math.max(1, n));
  $("#qtyVal").textContent = quantity;
}
$("#qtyMinus").onclick = () => setQty(quantity - 1);
$("#qtyPlus").onclick = () => setQty(quantity + 1);

function addSelected() {
  if (product.sizes.length && !selectedSize) {
    sizeError.hidden = false;
    $(".size-options").scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }
  addToCart(product.id, quantity, selectedSize);
  return true;
}

$("#addToCartBtn").onclick = addSelected;
$("#buyNowBtn").onclick = () => { if (addSelected()) cartModal(); };

// Related products: same category first, then fill with others.
const related = [
  ...PRODUCTS.filter(p => p.id !== product.id && p.category === product.category),
  ...PRODUCTS.filter(p => p.id !== product.id && p.category !== product.category)
].slice(0, 4);
$("#relatedGrid").innerHTML = related.map(productCard).join("");
