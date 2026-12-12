/* Home page: product grid with search, category filter and sorting. */

const grid = $("#productGrid");
const searchInput = $("#searchInput");
const categoryFilter = $("#categoryFilter");
const sortFilter = $("#sortFilter");

categoryFilter.innerHTML = `<option value="all">All categories</option>` +
  CATEGORIES.map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join("");

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const sort = sortFilter.value;

  const list = PRODUCTS.filter(p =>
    (category === "all" || p.category === category) &&
    (p.name + " " + p.description + " " + p.category).toLowerCase().includes(query)
  );

  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  if (sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));

  $("#resultCount").textContent = list.length + (list.length === 1 ? " product" : " products");
  grid.innerHTML = list.map(productCard).join("") ||
    `<p class="empty">No products match your search.</p>`;
}

[searchInput, categoryFilter, sortFilter].forEach(el =>
  el.addEventListener(el === searchInput ? "input" : "change", renderProducts));

renderProducts();
