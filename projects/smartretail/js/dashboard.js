/* dashboard.js – KPI cards, monthly revenue chart, category donut and the store table. */
(() => {
  const { stores, period, catalog, categories, rules } = SR_DATA;
  const { fmt, icon, esc, sum } = App;
  const SVG_NS = "http://www.w3.org/2000/svg";
  const lastIndex = period.months.length - 1;

  // ---------- Add up the data for the selected store(s) ----------
  function summarize(storeId) {
    const picked = storeId === "all" ? stores : stores.filter((s) => s.id === storeId);
    const byMonth = (key) => period.months.map((_, i) => sum(picked.map((s) => s[key][i])));
    const revenue26 = byMonth("revenue2026");

    return {
      label: storeId === "all" ? `All ${stores.length} stores` : picked[0].name,
      revenue26,
      revenue25: byMonth("revenue2025"),
      totalRevenue: sum(revenue26),
      totalRevenue25: sum(picked.map((s) => sum(s.revenue2025))),
      totalOrders: sum(picked.map((s) => sum(s.orders2026))),
      totalOrders25: sum(picked.map((s) => s.orders2025Total)),
      products: storeId === "all" ? catalog.totalProducts : picked[0].products,
      newProducts: storeId === "all" ? catalog.newThisMonth : picked[0].newProducts,
      categories: categories.map((c) => ({
        ...c,
        revenue: sum(picked.map((s) => (sum(s.revenue2026) * s.categoryShare[c.key]) / 100)),
      })),
    };
  }

  // ---------- KPI cards ----------
  function renderKpis(d) {
    const n = d.revenue26.length;
    const growth = (d.revenue26[n - 1] / d.revenue26[n - 2] - 1) * 100;
    const prevGrowth = (d.revenue26[n - 2] / d.revenue26[n - 3] - 1) * 100;
    const pts = growth - prevGrowth;
    const revenueYoY = (d.totalRevenue / d.totalRevenue25 - 1) * 100;
    const ordersYoY = (d.totalOrders / d.totalOrders25 - 1) * 100;
    const trend = (v, text) => `<span class="pill ${v >= 0 ? "" : "pill-danger"}">${text}</span>`;

    const cards = [
      { label: "Total Revenue", value: d.totalRevenue, show: fmt.money, pill: trend(revenueYoY, fmt.arrowPct(revenueYoY)), note: "vs 2025 YTD", icon: "dollar", chip: "teal" },
      { label: "Total Orders", value: d.totalOrders, show: fmt.number, pill: trend(ordersYoY, fmt.arrowPct(ordersYoY)), note: "vs 2025 YTD", icon: "bag", chip: "violet" },
      { label: "Total Products", value: d.products, show: fmt.number, pill: `<span class="pill pill-sky">+${d.newProducts}</span>`, note: "new this month", icon: "box", chip: "sky" },
      {
        label: "Revenue Growth",
        value: growth,
        show: fmt.signedPct,
        pill: trend(pts, `${pts >= 0 ? "▲" : "▼"} ${Math.abs(pts).toFixed(1)} pts`),
        note: `${period.months[n - 1]} vs ${period.months[n - 2]}`,
        icon: "trend",
        chip: "amber",
      },
    ];

    const grid = document.getElementById("kpis");
    grid.innerHTML = cards
      .map(
        (c) => `<article class="card kpi">
          <h2 class="kpi-label">${c.label}</h2>
          <span class="kpi-icon ${c.chip}">${icon(c.icon)}</span>
          <p class="kpi-value" aria-live="polite">${c.show(c.value)}</p>
          <p class="kpi-meta">${c.pill}<span>${c.note}</span></p>
        </article>`
      )
      .join("");

    // Count the numbers up from their previous values
    grid.querySelectorAll(".kpi-value").forEach((el, i) => countUp(el, cards[i]));
  }

  const lastValues = {};
  function countUp(el, card) {
    const from = lastValues[card.label] ?? 0;
    const to = card.value;
    lastValues[card.label] = to;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || from === to) return;
    const start = performance.now();
    const duration = 600;
    // Always end on the exact value, even if the browser pauses the animation (e.g. a background tab)
    setTimeout(() => (el.textContent = card.show(to)), duration + 50);
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const value = from + (to - from) * eased;
      el.textContent = card.show(card.label === "Revenue Growth" ? value : Math.round(value));
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // ---------- Monthly revenue line chart (drawn as SVG) ----------
  function niceStep(raw) {
    const mag = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw);
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    return node;
  }

  function renderLineChart(d, animate = true) {
    const box = document.getElementById("revenue-chart");
    const width = box.clientWidth;
    const height = box.clientHeight;
    if (!width) return;

    const pad = { top: 14, right: 14, bottom: 30, left: 52 };
    const innerW = width - pad.left - pad.right;
    const innerH = height - pad.top - pad.bottom;
    const step = niceStep(Math.max(...d.revenue26, ...d.revenue25) / 4);
    const top = step * 4;
    const n = d.revenue26.length;
    const x = (i) => pad.left + (i * innerW) / (n - 1);
    const y = (v) => pad.top + innerH - (v / top) * innerH;
    const line = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

    const svg = svgEl("svg", {
      viewBox: `0 0 ${width} ${height}`,
      role: "img",
      "aria-label": `Monthly revenue for ${d.label}: ` + d.revenue26.map((v, i) => `${period.months[i]} ${fmt.money(v)}`).join(", "),
    });
    svg.innerHTML = `<defs><linearGradient id="area-fill" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2DD4BF" stop-opacity="0.32"/><stop offset="1" stop-color="#2DD4BF" stop-opacity="0"/></linearGradient></defs>`;

    for (let t = 0; t <= 4; t++) {
      const v = step * t;
      svg.append(svgEl("line", { x1: pad.left, x2: width - pad.right, y1: y(v), y2: y(v), stroke: "#1C2843" }));
      const label = svgEl("text", { x: pad.left - 12, y: y(v) + 4, "text-anchor": "end", class: "axis" });
      label.textContent = v === 0 ? "$0" : v >= 1000 ? `$${v / 1000}K` : `$${v}`;
      svg.append(label);
    }
    const monthLabels = period.months.map((m, i) => {
      const t = svgEl("text", { x: x(i), y: height - 8, "text-anchor": "middle", class: "axis month" });
      t.textContent = m;
      svg.append(t);
      return t;
    });

    svg.append(svgEl("path", { d: `${line(d.revenue26)} L${x(n - 1)} ${y(0)} L${x(0)} ${y(0)} Z`, fill: "url(#area-fill)", class: "draw-fade" }));
    svg.append(svgEl("path", { d: line(d.revenue25), fill: "none", stroke: "#7C8BA1", "stroke-width": 1.75, "stroke-dasharray": "5 4" }));
    const mainLine = svgEl("path", { d: line(d.revenue26), fill: "none", stroke: "#2DD4BF", "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round", class: "draw-line" });
    svg.append(mainLine);

    const guide = svgEl("line", { y2: y(0), stroke: "#2DD4BF", "stroke-opacity": 0.45, "stroke-dasharray": "3 3" });
    const dot = svgEl("circle", { r: 6, fill: "#0B1120", stroke: "#2DD4BF", "stroke-width": 3 });
    svg.append(guide, dot);

    const tip = document.createElement("div");
    tip.className = "chart-tooltip";

    function focus(i) {
      const px = x(i);
      const py = y(d.revenue26[i]);
      guide.setAttribute("x1", px);
      guide.setAttribute("x2", px);
      guide.setAttribute("y1", py);
      dot.setAttribute("cx", px);
      dot.setAttribute("cy", py);
      monthLabels.forEach((t, j) => t.classList.toggle("is-active", j === i));
      const change = (d.revenue26[i] / d.revenue25[i] - 1) * 100;
      tip.innerHTML = `<small>${period.months[i]} ${period.year}</small><strong>${fmt.money(d.revenue26[i])}</strong>
        <em class="${change >= 0 ? "up" : "down"}">${fmt.signedPct(change)} vs ${fmt.money(d.revenue25[i])}</em>`;
      tip.style.left = `${px}px`;
      tip.style.top = `${py}px`;
      tip.classList.toggle("flip", px < 200);
    }

    // Invisible columns that react to the mouse and to touch
    const colW = innerW / (n - 1);
    period.months.forEach((_, i) => {
      const hit = svgEl("rect", { x: x(i) - colW / 2, y: pad.top, width: colW, height: innerH + pad.bottom, fill: "transparent" });
      hit.addEventListener("mouseenter", () => focus(i));
      hit.addEventListener("click", () => focus(i));
      svg.append(hit);
    });
    svg.addEventListener("mouseleave", () => focus(n - 1));

    // Arrow keys move through the months
    box.tabIndex = 0;
    let active = n - 1;
    box.onkeydown = (e) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        active = Math.max(0, Math.min(n - 1, active + (e.key === "ArrowRight" ? 1 : -1)));
        focus(active);
      }
    };

    box.replaceChildren(svg, tip);
    focus(n - 1);

    // Draw the line from left to right
    if (!animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const length = mainLine.getTotalLength();
    mainLine.style.strokeDasharray = length;
    mainLine.style.strokeDashoffset = length;
    requestAnimationFrame(() => (mainLine.style.strokeDashoffset = 0));
  }

  // ---------- Sales by category donut ----------
  function arcPath(cx, cy, r, a0, a1) {
    const pt = (a) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
    const [x0, y0] = pt(a0);
    const [x1, y1] = pt(a1);
    return `M${x0.toFixed(2)} ${y0.toFixed(2)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
  }

  function renderDonut(d) {
    const wrap = document.getElementById("category-chart");
    const total = sum(d.categories.map((c) => c.revenue));
    const items = d.categories.map((c) => ({ ...c, pct: (c.revenue / total) * 100 }));

    let angle = 0;
    const segments = items
      .map((c, i) => {
        const span = (c.pct / 100) * 360;
        const path = `<path data-i="${i}" d="${arcPath(78, 78, 69, angle + 1.6, angle + span - 1.6)}" fill="none" stroke="${c.color}" stroke-width="18"></path>`;
        angle += span;
        return path;
      })
      .join("");

    wrap.innerHTML = `
      <div class="donut">
        <svg viewBox="0 0 156 156" role="img" aria-label="Sales by category: ${esc(items.map((c) => `${c.name} ${c.pct.toFixed(0)}%`).join(", "))}">${segments}</svg>
        <div class="donut-center"><strong id="donut-value"></strong><small id="donut-label"></small></div>
      </div>
      <ul class="cat-legend">
        ${items
          .map(
            (c, i) => `<li><button type="button" data-i="${i}" title="Show ${esc(c.name)} products">
              <span class="dot" style="--c:${c.color}"></span>
              <span class="name">${esc(c.name)}</span>
              <span class="pct">${c.pct.toFixed(0)}%</span>
              <span class="amt">${fmt.compact(c.revenue)}</span>
            </button></li>`
          )
          .join("")}
      </ul>`;

    const value = wrap.querySelector("#donut-value");
    const label = wrap.querySelector("#donut-label");
    const paths = wrap.querySelectorAll("path");
    const rows = wrap.querySelectorAll(".cat-legend button");

    function highlight(i) {
      paths.forEach((p, j) => p.classList.toggle("is-dim", i !== null && i !== j));
      rows.forEach((r, j) => r.classList.toggle("is-hover", i === j));
      value.textContent = fmt.compact(i === null ? total : items[i].revenue);
      label.textContent = i === null ? `${period.year} YTD` : items[i].name;
    }
    [...paths, ...rows].forEach((node) => {
      node.addEventListener("mouseenter", () => highlight(Number(node.dataset.i)));
      node.addEventListener("focus", () => highlight(Number(node.dataset.i)));
      node.addEventListener("mouseleave", () => highlight(null));
      node.addEventListener("blur", () => highlight(null));
      // Clicking a category opens the Products screen filtered to it
      node.addEventListener("click", () =>
        document.dispatchEvent(new CustomEvent("sr:show-category", { detail: items[Number(node.dataset.i)].key }))
      );
    });
    highlight(null);
  }

  // ---------- Store performance table ----------
  function renderStores(storeId) {
    document.getElementById("store-rows").innerHTML = stores
      .map((s) => {
        const revenue = sum(s.revenue2026);
        const orders = sum(s.orders2026);
        const target = Math.round((s.revenue2026[lastIndex] / s.monthlyTarget) * 100);
        const critical = s.lowStockItems >= rules.criticalStoreAlerts;
        const selected = s.id === storeId;
        return `<tr class="${selected ? "is-selected" : ""}" data-store="${s.id}" tabindex="0"
              title="${selected ? "Show all stores" : `Show ${esc(s.name)} only`}" aria-selected="${selected}">
          <td><span class="store-cell"><span class="store-chip ${s.chip}">${s.initial}</span>${esc(s.name)}</span></td>
          <td class="strong">${fmt.money(revenue)}</td>
          <td class="dim">${fmt.number(orders)}</td>
          <td class="dim">${fmt.price(revenue / orders)}</td>
          <td><span class="pill ${critical ? "pill-danger" : "pill-amber"}">${s.lowStockItems} items</span></td>
          <td><span class="target ${s.chip}" title="${period.months[lastIndex]}: ${fmt.money(s.revenue2026[lastIndex])} of ${fmt.money(s.monthlyTarget)} target">
            <span class="bar"><span style="width:${Math.min(target, 100)}%"></span></span><b>${target}%</b></span></td>
        </tr>`;
      })
      .join("");
  }

  const storeRows = document.getElementById("store-rows");
  const pickRow = (row) => row && App.setStoreId(App.getStoreId() === row.dataset.store ? "all" : row.dataset.store);
  storeRows.addEventListener("click", (e) => pickRow(e.target.closest("tr")));
  storeRows.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pickRow(e.target.closest("tr"));
    }
  });

  document.getElementById("show-low-stock").addEventListener("click", () =>
    document.dispatchEvent(new CustomEvent("sr:show-low-stock"))
  );

  // ---------- Draw everything; redraw when the store changes ----------
  let current = null;
  function render() {
    const storeId = App.getStoreId();
    current = summarize(storeId);
    document.getElementById("revenue-sub").textContent = `${current.label} · Jan – ${period.months[lastIndex]} ${period.year}`;
    renderKpis(current);
    renderLineChart(current);
    renderDonut(current);
    renderStores(storeId);
  }

  App.onStoreChange(() => {
    if (App.isShowing("dashboard")) render();
  });

  let resizeTimer;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => current && App.isShowing("dashboard") && renderLineChart(current, false), 100);
  }).observe(document.getElementById("revenue-chart"));

  App.registerView("dashboard", {
    title: "Dashboard",
    subtitle: () => `${App.getStoreId() === "all" ? `All ${stores.length} stores` : stores[App.getStoreIndex()].name} · ${period.monthName}`,
    onShow: render,
  });
})();
