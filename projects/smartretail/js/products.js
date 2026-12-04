/*
 * products.js – the Products screen:
 * search, category tabs, stock-status filter, sorting, pages,
 * selecting rows, adding and deleting products, and CSV export.
 * Changes are saved in the browser (localStorage) so they survive a page reload.
 */
(() => {
  const { categories, stores, rules } = SR_DATA;
  const { fmt, icon, esc, sum, storage } = App;
  const SAVE_KEY = "sr-products";
  const catBy = Object.fromEntries(categories.map((c) => [c.key, c]));
  const SKU_PREFIX = { electronics: "EL", groceries: "GR", home: "HL", apparel: "AP", beauty: "BE" };
  const STATUS = {
    in: { label: "In stock", pill: "pill-success", bar: "var(--success)" },
    low: { label: "Low stock", pill: "pill-amber", bar: "var(--amber)" },
    out: { label: "Out of stock", pill: "pill-danger", bar: "var(--danger)" },
  };

  // ---------- Product list (saved copy, or the original sample from data.js) ----------
  function loadProducts() {
    const saved = storage.get(SAVE_KEY, null);
    return Array.isArray(saved) ? saved : SR_DATA.products.map((p) => ({ ...p, stock: [...p.stock] }));
  }
  let products = loadProducts();
  const save = () => storage.set(SAVE_KEY, products);

  // ---------- What the table is currently showing ----------
  const freshState = () => ({ category: "all", status: "all", query: "", sortKey: null, sortDir: 1, page: 1, selected: new Set(), justAdded: null });
  let state = freshState();

  // Stock for the selected store, or the total for all stores
  function stockOf(p) {
    const i = App.getStoreIndex();
    return i < 0 ? sum(p.stock) : p.stock[i];
  }
  function statusOf(p) {
    const n = stockOf(p);
    const lowBelow = App.getStoreIndex() < 0 ? rules.lowStockAllStores : rules.lowStockOneStore;
    return n === 0 ? "out" : n < lowBelow ? "low" : "in";
  }

  function matchesSearch(p) {
    const q = state.query.trim().toLowerCase();
    return !q || [p.name, p.sku, catBy[p.category].name].some((text) => text.toLowerCase().includes(q));
  }
  function visibleProducts({ ignoreCategory = false } = {}) {
    return products.filter(
      (p) =>
        matchesSearch(p) &&
        (state.status === "all" || statusOf(p) === state.status) &&
        (ignoreCategory || state.category === "all" || p.category === state.category)
    );
  }
  function sortList(list) {
    if (!state.sortKey) return list;
    const value = {
      name: (p) => p.name.toLowerCase(),
      category: (p) => catBy[p.category].name,
      price: (p) => p.price,
      stock: (p) => stockOf(p),
    }[state.sortKey];
    return [...list].sort((a, b) => (value(a) > value(b) ? 1 : value(a) < value(b) ? -1 : 0) * state.sortDir);
  }

  // ---------- Drawing the screen ----------
  const tbody = document.getElementById("product-rows");

  function render() {
    renderTabs();
    renderFilterButton();
    renderSortHeaders();

    const list = sortList(visibleProducts());
    const perPage = rules.productsPerPage;
    const pages = Math.max(1, Math.ceil(list.length / perPage));
    state.page = Math.min(state.page, pages);
    const start = (state.page - 1) * perPage;
    const pageItems = list.slice(start, start + perPage);

    const storeIndex = App.getStoreIndex();
    document.getElementById("stock-heading").textContent = storeIndex < 0 ? "Stock" : `Stock · ${stores[storeIndex].name}`;

    tbody.innerHTML = pageItems.length
      ? pageItems.map((p) => rowHtml(p, storeIndex)).join("")
      : `<tr class="empty-row"><td colspan="8"><div class="empty-state">
          <strong>No products match</strong>
          <p>Try another search, category or stock status.</p>
          <button type="button" class="btn" data-action="clear-filters">Clear filters</button>
        </div></td></tr>`;

    // Footer: "Showing 1–8 of 19 products" and page buttons
    document.getElementById("showing").innerHTML = list.length
      ? `Showing <b>${start + 1}–${start + pageItems.length}</b> of <b>${list.length}</b> products`
      : "Showing <b>0</b> products";
    renderPagination(pages);

    // "Select all" checkbox reflects the rows on this page
    const selectAll = document.getElementById("select-all");
    const onPage = pageItems.filter((p) => state.selected.has(p.sku)).length;
    selectAll.checked = pageItems.length > 0 && onPage === pageItems.length;
    selectAll.indeterminate = onPage > 0 && onPage < pageItems.length;

    const bar = document.getElementById("selection-bar");
    bar.hidden = state.selected.size === 0;
    document.getElementById("selection-count").textContent = `${state.selected.size} selected`;

    document.getElementById("page-subtitle").textContent = subtitle();
    state.justAdded = null;
  }

  function rowHtml(p, storeIndex) {
    const cat = catBy[p.category];
    const n = stockOf(p);
    const status = STATUS[statusOf(p)];
    const full = storeIndex < 0 ? 500 : 200; // units that fill the bar
    const width = n ? Math.max(4, Math.round((Math.min(n, full) / full) * 100)) : 0;
    const thumb = p.image
      ? `<img src="assets/products/${esc(p.image)}.svg" alt="" width="44" height="44" />`
      : `<span class="thumb-fallback" style="--c:${cat.color}">${esc(initials(p.name))}</span>`;
    const byStore = stores
      .map((s, i) => `<span class="${i === storeIndex ? "is-current" : ""}" title="${esc(s.name)}: ${p.stock[i]} units"><span class="dot" style="--c:${s.color}"></span>${p.stock[i]}</span>`)
      .join("");

    return `<tr class="${state.selected.has(p.sku) ? "is-selected" : ""} ${state.justAdded === p.sku ? "is-new" : ""}">
      <td><input class="checkbox" type="checkbox" data-select="${esc(p.sku)}" aria-label="Select ${esc(p.name)}" ${state.selected.has(p.sku) ? "checked" : ""} /></td>
      <td><div class="product-cell">${thumb}<div><strong>${esc(p.name)}</strong><small>SKU ${esc(p.sku)}</small></div></div></td>
      <td><span class="pill ${cat.pill}">${esc(cat.name)}</span></td>
      <td class="strong">${fmt.price(p.price)}</td>
      <td><div class="stock ${n ? "" : "is-empty"}">${fmt.number(n)} units<span class="bar"><span style="width:${width}%;--c:${status.bar}"></span></span></div></td>
      <td><span class="pill has-dot ${status.pill}">${status.label}</span></td>
      <td><div class="by-store">${byStore}</div></td>
      <td><button type="button" class="row-btn" data-delete="${esc(p.sku)}" title="Delete" aria-label="Delete ${esc(p.name)}">${icon("trash")}</button></td>
    </tr>`;
  }

  function initials(name) {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  }

  function renderTabs() {
    const base = visibleProducts({ ignoreCategory: true });
    const tabs = [{ key: "all", name: "All", count: base.length }].concat(
      categories.map((c) => ({ key: c.key, name: c.name, count: base.filter((p) => p.category === c.key).length }))
    );
    document.getElementById("category-tabs").innerHTML = tabs
      .map(
        (t) => `<button type="button" class="tab" data-category="${t.key}" aria-pressed="${state.category === t.key}">
          ${esc(t.name)} <small>${t.count}</small></button>`
      )
      .join("");
  }

  function renderFilterButton() {
    document.querySelectorAll("input[name='status']").forEach((r) => (r.checked = r.value === state.status));
    document.getElementById("filter-on").hidden = state.status === "all";
    document.getElementById("filter-label").textContent = state.status === "all" ? "Filters" : STATUS[state.status].label;
  }

  function renderSortHeaders() {
    document.querySelectorAll("[data-sort]").forEach((btn) => {
      const on = state.sortKey === btn.dataset.sort;
      btn.closest("th").setAttribute("aria-sort", on ? (state.sortDir > 0 ? "ascending" : "descending") : "none");
      btn.querySelector(".sort-icon").innerHTML = icon(on ? (state.sortDir > 0 ? "sortUp" : "sortDown") : "sort", "icon-sm");
      btn.classList.toggle("is-sorted", on);
    });
  }

  function renderPagination(pages) {
    const nav = document.getElementById("pagination");
    const button = (label, page, opts = {}) =>
      `<button type="button" class="page-btn" data-page="${page}" ${opts.disabled ? "disabled" : ""}
        ${opts.current ? 'aria-current="page"' : ""} aria-label="${opts.aria || `Page ${page}`}">${label}</button>`;
    let html = button(icon("chevL", "icon-sm"), state.page - 1, { disabled: state.page === 1, aria: "Previous page" });
    for (let i = 1; i <= pages; i++) html += button(i, i, { current: i === state.page });
    html += button(icon("chevR", "icon-sm"), state.page + 1, { disabled: state.page === pages, aria: "Next page" });
    nav.innerHTML = html;
  }

  function subtitle() {
    const i = App.getStoreIndex();
    return `${fmt.number(products.length)} products · ${i < 0 ? `All ${stores.length} stores` : stores[i].name}`;
  }

  // ---------- Reacting to clicks and typing ----------
  document.getElementById("category-tabs").addEventListener("click", (e) => {
    const tab = e.target.closest("[data-category]");
    if (!tab) return;
    state.category = tab.dataset.category;
    state.page = 1;
    render();
  });

  document.querySelectorAll("input[name='status']").forEach((radio) =>
    radio.addEventListener("change", () => {
      state.status = radio.value;
      state.page = 1;
      render();
    })
  );

  document.querySelectorAll("[data-sort]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const key = btn.dataset.sort;
      if (state.sortKey !== key) {
        state.sortKey = key;
        state.sortDir = 1;
      } else if (state.sortDir === 1) {
        state.sortDir = -1;
      } else {
        state.sortKey = null; // third click: back to the original order
      }
      render();
    })
  );

  document.getElementById("pagination").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-page]");
    if (!btn || btn.disabled) return;
    state.page = Number(btn.dataset.page);
    render();
    document.getElementById("product-table").scrollIntoView({ block: "nearest", behavior: "smooth" });
  });

  // Row checkboxes, delete buttons and "Clear filters"
  tbody.addEventListener("change", (e) => {
    const sku = e.target.dataset.select;
    if (!sku) return;
    if (e.target.checked) state.selected.add(sku);
    else state.selected.delete(sku);
    render();
  });
  tbody.addEventListener("click", (e) => {
    const del = e.target.closest("[data-delete]");
    if (del) deleteProducts([del.dataset.delete]);
    if (e.target.closest("[data-action='clear-filters']")) clearFilters();
  });

  document.getElementById("select-all").addEventListener("change", (e) => {
    const list = sortList(visibleProducts());
    const start = (state.page - 1) * rules.productsPerPage;
    list.slice(start, start + rules.productsPerPage).forEach((p) => (e.target.checked ? state.selected.add(p.sku) : state.selected.delete(p.sku)));
    render();
  });
  document.getElementById("delete-selected").addEventListener("click", () => {
    if (confirm(`Delete ${state.selected.size} selected product${state.selected.size > 1 ? "s" : ""}?`)) deleteProducts([...state.selected]);
  });
  document.getElementById("clear-selection").addEventListener("click", () => {
    state.selected.clear();
    render();
  });

  function clearFilters() {
    state.category = "all";
    state.status = "all";
    state.query = "";
    state.page = 1;
    document.getElementById("global-search").value = "";
    render();
  }

  // ---------- Deleting (with Undo) ----------
  function deleteProducts(skus) {
    const before = products.map((p) => ({ ...p, stock: [...p.stock] }));
    const removed = products.filter((p) => skus.includes(p.sku));
    products = products.filter((p) => !skus.includes(p.sku));
    skus.forEach((sku) => state.selected.delete(sku));
    save();
    render();
    App.toast(removed.length === 1 ? `Deleted “${removed[0].name}”.` : `Deleted ${removed.length} products.`, {
      label: "Undo",
      onClick() {
        products = before;
        save();
        render();
        App.toast("Restored.");
      },
    });
  }

  // ---------- Adding a product ----------
  const dialog = document.getElementById("product-dialog");
  const form = document.getElementById("product-form");
  const formError = document.getElementById("product-error");
  const skuInput = form.elements.sku;
  let skuEdited = false;

  form.elements.category.innerHTML = categories.map((c) => `<option value="${c.key}">${esc(c.name)}</option>`).join("");
  document.getElementById("stock-fields").innerHTML = stores
    .map(
      (s, i) => `<div class="field"><label for="stock-${i}"><span class="dot" style="--c:${s.color}"></span>${esc(s.name)}</label>
        <input class="input" id="stock-${i}" name="stock-${i}" type="number" min="0" step="1" value="0" inputmode="numeric" required /></div>`
    )
    .join("");

  function suggestSku(category) {
    const prefix = SKU_PREFIX[category];
    const used = products.filter((p) => p.sku.startsWith(prefix)).map((p) => Number(p.sku.slice(3)) || 0);
    return `${prefix}-${String(Math.max(0, ...used) + 1).padStart(4, "0")}`;
  }

  document.getElementById("add-product").addEventListener("click", () => {
    form.reset();
    formError.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach((f) => f.removeAttribute("aria-invalid"));
    skuEdited = false;
    form.elements.category.value = state.category === "all" ? "electronics" : state.category;
    skuInput.value = suggestSku(form.elements.category.value);
    dialog.showModal();
    form.elements.name.focus();
  });
  form.elements.category.addEventListener("change", () => {
    if (!skuEdited) skuInput.value = suggestSku(form.elements.category.value);
  });
  skuInput.addEventListener("input", () => (skuEdited = true));
  document.getElementById("cancel-product").addEventListener("click", () => dialog.close());

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = form.elements;
    const name = f.name.value.trim();
    const sku = f.sku.value.trim().toUpperCase();
    const price = Number(f.price.value);
    const stock = stores.map((_, i) => Number(f[`stock-${i}`].value));

    const fail = (message, field) => {
      formError.querySelector("span").textContent = message;
      formError.hidden = false;
      field.setAttribute("aria-invalid", "true");
      field.focus();
    };
    form.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    if (name.length < 3) return fail("Enter a product name of at least 3 characters.", f.name);
    if (!/^[A-Z]{2}-\d{4}$/.test(sku)) return fail("SKU must look like EL-1234 (two letters, a dash, four digits).", f.sku);
    if (products.some((p) => p.sku === sku)) return fail(`SKU ${sku} is already used by another product.`, f.sku);
    if (!f.price.value || !(price > 0)) return fail("Enter a price greater than $0.", f.price);
    const badStock = stock.findIndex((n) => !Number.isInteger(n) || n < 0);
    if (badStock >= 0) return fail("Stock must be a whole number of 0 or more.", f[`stock-${badStock}`]);

    products.unshift({ sku, name, category: f.category.value, price: Math.round(price * 100) / 100, stock, image: null });
    save();
    dialog.close();
    state = { ...freshState(), justAdded: sku };
    document.getElementById("global-search").value = "";
    render();
    App.toast(`Added “${name}”.`);
  });

  // ---------- Export the current list as a CSV file (opens in Excel / Sheets) ----------
  document.getElementById("export-csv").addEventListener("click", () => {
    const list = sortList(visibleProducts());
    if (!list.length) return App.toast("There are no products to export.");
    const quote = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const header = ["SKU", "Name", "Category", "Price", ...stores.map((s) => s.name), "Total stock", "Status"];
    const rows = list.map((p) => [p.sku, p.name, catBy[p.category].name, p.price.toFixed(2), ...p.stock, sum(p.stock), STATUS[statusOf(p)].label]);
    const csv = [header, ...rows].map((r) => r.map(quote).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "smartretail-products.csv" });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    App.toast(`Exported ${list.length} products to smartretail-products.csv.`);
  });

  // ---------- Messages from other parts of the page ----------
  document.addEventListener("sr:search", (e) => {
    state.query = e.detail;
    state.page = 1;
    if (App.isShowing("products")) render();
  });
  document.addEventListener("sr:show-low-stock", () => {
    state = { ...freshState(), status: "low", query: state.query };
    App.go("products");
  });
  document.addEventListener("sr:show-category", (e) => {
    state = { ...freshState(), category: e.detail, query: state.query };
    App.go("products");
  });
  document.addEventListener("sr:reset", () => {
    products = loadProducts();
    state = freshState();
    document.getElementById("global-search").value = "";
    if (App.isShowing("products")) render();
  });
  App.onStoreChange(() => {
    state.page = 1;
    if (App.isShowing("products")) render();
  });

  App.registerView("products", { title: "Products", subtitle, onShow: render });
})();
