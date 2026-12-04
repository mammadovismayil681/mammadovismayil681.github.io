/*
 * app.js – the shared "engine" of the SmartRetail page.
 * - icons and number formatting
 * - saving data in the browser (localStorage)
 * - demo sign-in / sign-out
 * - the selected store, shared by every screen
 * - switching screens with the address (#login, #dashboard, #products)
 * - header, sidebar, menus and toast messages
 */
const App = (() => {
  // ---------- Icons (20 x 20 outline icons from the design system) ----------
  const ICONS = {
    dashboard: '<rect x="2.5" y="2.5" width="6.5" height="6.5" rx="1.5"/><rect x="11" y="2.5" width="6.5" height="6.5" rx="1.5"/><rect x="2.5" y="11" width="6.5" height="6.5" rx="1.5"/><rect x="11" y="11" width="6.5" height="6.5" rx="1.5"/>',
    box: '<path d="M10 2 L17.5 5.75 L17.5 14.25 L10 18 L2.5 14.25 L2.5 5.75 Z"/><path d="M2.5 5.75 L10 9.5 L17.5 5.75 M10 9.5 L10 18"/>',
    dollar: '<path d="M13.5 6.5 C13.5 5 12 4 10 4 C8 4 6.5 5 6.5 6.75 C6.5 10 13.5 9 13.5 12.75 C13.5 14.75 12 16 10 16 C8 16 6.5 15 6.5 13.5"/><path d="M10 2 L10 18"/>',
    bag: '<path d="M4 7 L16 7 L15 17.5 L5 17.5 Z"/><path d="M7.5 7 L7.5 5.5 A2.5 2.5 0 0 1 12.5 5.5 L12.5 7"/>',
    trend: '<path d="M2.5 14.5 L8 9 L11 12 L17.5 5.5"/><path d="M13 5.5 L17.5 5.5 L17.5 10"/>',
    eye: '<path d="M1.5 10 C4.5 4.5 15.5 4.5 18.5 10 C15.5 15.5 4.5 15.5 1.5 10 Z"/><circle cx="10" cy="10" r="2.5"/>',
    eyeOff: '<path d="M1.5 10 C4.5 4.5 15.5 4.5 18.5 10 C15.5 15.5 4.5 15.5 1.5 10 Z"/><circle cx="10" cy="10" r="2.5"/><path d="M3 17 L17 3"/>',
    check: '<path d="M5 10.5 L8.5 14 L15 6.5"/>',
    alert: '<path d="M10 3 L18 17 L2 17 Z"/><path d="M10 8.5 L10 12 M10 14.5 L10 14.6"/>',
    trash: '<path d="M3.5 5.5 L16.5 5.5 M8 5.5 L8 3.5 L12 3.5 L12 5.5 M5 5.5 L6 17 L14 17 L15 5.5"/><path d="M8.5 8.5 L8.5 14 M11.5 8.5 L11.5 14"/>',
    sort: '<path d="M7 8 L10 5 L13 8 M7 12 L10 15 L13 12"/>',
    sortUp: '<path d="M7 11 L10 8 L13 11"/>',
    sortDown: '<path d="M7 9 L10 12 L13 9"/>',
    chevL: '<path d="M12 5 L7 10 L12 15"/>',
    chevR: '<path d="M8 5 L13 10 L8 15"/>',
  };

  function icon(name, extraClass = "") {
    return `<svg class="icon ${extraClass}" viewBox="0 0 20 20" aria-hidden="true">${ICONS[name]}</svg>`;
  }

  // ---------- Formatting ----------
  const money0 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
  const money2 = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
  const num = new Intl.NumberFormat("en-US");

  const fmt = {
    money: (n) => money0.format(n),
    price: (n) => money2.format(n),
    number: (n) => num.format(n),
    compact(n) {
      if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
      if (n >= 1e3) return `$${(n / 1e3).toFixed(1)}K`;
      return money0.format(n);
    },
    signedPct: (p) => `${p >= 0 ? "+" : "−"}${Math.abs(p).toFixed(1)}%`,
    arrowPct: (p) => `${p >= 0 ? "▲" : "▼"} ${Math.abs(p).toFixed(1)}%`,
  };

  // Makes text safe to put inside HTML
  function esc(text) {
    return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  const sum = (arr) => arr.reduce((a, b) => a + b, 0);

  // ---------- Saving in the browser ----------
  const storage = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
    },
    remove(key) {
      localStorage.removeItem(key);
    },
  };

  // ---------- Demo sign-in ----------
  // There is no server, so any username and password are accepted.
  // Only the username is remembered – never the password.
  const USER_KEY = "sr-user";

  function getUser() {
    const saved = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  }

  function signIn(username, remember) {
    const name = username
      .split(/[._\-\s]+/)
      .filter(Boolean)
      .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
      .join(" ");
    const user = {
      username,
      name: name || username,
      initials: (name.match(/\b\w/g) || ["?"]).slice(0, 2).join("").toUpperCase(),
      role: "Regional Manager",
    };
    signOutQuietly();
    (remember ? localStorage : sessionStorage).setItem(USER_KEY, JSON.stringify(user));
    return user;
  }

  function signOutQuietly() {
    sessionStorage.removeItem(USER_KEY);
    localStorage.removeItem(USER_KEY);
  }

  function signOut() {
    signOutQuietly();
    closeMenus();
    go("login");
    toast("You have been signed out.");
  }

  // ---------- Selected store (shared by every screen) ----------
  const STORE_KEY = "sr-store";
  const storeListeners = [];

  function getStoreId() {
    const id = storage.get(STORE_KEY, "all");
    return id === "all" || SR_DATA.stores.some((s) => s.id === id) ? id : "all";
  }
  function getStoreIndex() {
    return SR_DATA.stores.findIndex((s) => s.id === getStoreId()); // -1 = all stores
  }
  function setStoreId(id) {
    storage.set(STORE_KEY, id);
    document.getElementById("store-select").value = id;
    storeListeners.forEach((fn) => fn(id));
  }
  function onStoreChange(fn) {
    storeListeners.push(fn);
  }

  // ---------- Toast messages (with an optional button, e.g. "Undo") ----------
  let toastTimer;
  function toast(message, action) {
    const el = document.getElementById("toast");
    el.innerHTML = `${icon("check")}<span>${esc(message)}</span>`;
    if (action) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "toast-action";
      btn.textContent = action.label;
      btn.addEventListener("click", () => {
        el.classList.remove("is-visible");
        action.onClick();
      });
      el.append(btn);
    }
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), action ? 6000 : 2800);
  }

  // ---------- Drop-down menus (<details>): close on outside click or Escape ----------
  function closeMenus(except) {
    document.querySelectorAll("details.menu[open]").forEach((d) => {
      if (d !== except) d.open = false;
    });
  }
  document.addEventListener("click", (e) => closeMenus(e.target.closest("details.menu")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenus();
  });

  // ---------- Screens and views ----------
  // Screens: the login screen and the app screen (sidebar + header).
  // Views inside the app screen: dashboard and products.
  const views = {};
  let loginView = null;
  let currentView = null;

  function registerView(name, view) {
    views[name] = view; // view = { title, subtitle(), onShow() }
  }
  function registerLogin(view) {
    loginView = view;
  }

  // Go to a screen: App.go("products")
  function go(name) {
    if (location.hash === `#${name}`) route();
    else location.hash = name;
  }

  function route() {
    const name = location.hash.slice(1);
    const user = getUser();
    document.getElementById("nav-toggle").checked = false;
    closeMenus();

    if (!user) {
      if (name !== "login") history.replaceState(null, "", "#login");
      showScreen("login");
      currentView = null;
      loginView.onShow();
      return;
    }
    if (!views[name]) {
      history.replaceState(null, "", "#dashboard");
      return route();
    }

    showScreen("app");
    currentView = name;
    Object.keys(views).forEach((key) => {
      document.getElementById(`view-${key}`).hidden = key !== name;
    });
    document.querySelectorAll("[data-nav]").forEach((link) => {
      const active = link.dataset.nav === name;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    document.getElementById("user-initials").textContent = user.initials;
    document.getElementById("user-name").textContent = user.name;
    document.getElementById("user-handle").textContent = user.username;
    document.getElementById("page-title").textContent = views[name].title;
    document.title = `${views[name].title} | SmartRetail`;
    refreshSubtitle();
    views[name].onShow();
    window.scrollTo(0, 0);
  }

  function showScreen(which) {
    document.getElementById("screen-login").hidden = which !== "login";
    document.getElementById("screen-app").hidden = which !== "app";
    if (which === "login") document.title = "Sign in | SmartRetail";
  }

  function refreshSubtitle() {
    if (currentView) document.getElementById("page-subtitle").textContent = views[currentView].subtitle();
  }

  function isShowing(name) {
    return currentView === name;
  }

  // ---------- Header and sidebar (filled once, when the page loads) ----------
  function setupShell() {
    const { stores, rules } = SR_DATA;

    // Store selector
    const select = document.getElementById("store-select");
    select.innerHTML =
      `<option value="all">All stores</option>` + stores.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("");
    select.value = getStoreId();
    select.addEventListener("change", () => setStoreId(select.value));

    // Sidebar: stores list and the low-stock badge
    document.getElementById("store-list").innerHTML = stores
      .map(
        (s) => `<li><button type="button" class="store-link" data-store="${s.id}" title="Show ${esc(s.name)} only">
          <span class="dot" style="--c:${s.color}"></span>${esc(s.name)}<span class="store-open">Open</span></button></li>`
      )
      .join("");
    document.getElementById("store-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-store]");
      if (!btn) return;
      setStoreId(getStoreId() === btn.dataset.store ? "all" : btn.dataset.store);
    });
    onStoreChange(highlightSidebarStore);
    highlightSidebarStore();

    document.getElementById("low-badge").textContent = sum(stores.map((s) => s.lowStockItems));

    // Notifications
    document.getElementById("notif-list").innerHTML = stores
      .map((s) => {
        const critical = s.lowStockItems >= rules.criticalStoreAlerts;
        return `<button type="button" class="popover-item" data-alert-store="${s.id}">
          <span class="dot" style="--c:${critical ? "var(--danger)" : "var(--amber)"}"></span>
          <span><strong>${esc(s.name)}</strong>${s.lowStockItems} items are running low</span></button>`;
      })
      .join("");
    document.getElementById("notif-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-alert-store]");
      if (!btn) return;
      setStoreId(btn.dataset.alertStore);
      document.dispatchEvent(new CustomEvent("sr:show-low-stock"));
    });

    // Sign out buttons
    document.querySelectorAll("[data-action='logout']").forEach((b) => b.addEventListener("click", signOut));

    // Reset demo data
    document.getElementById("reset-demo").addEventListener("click", () => {
      if (!confirm("Reset all demo data? Products you added or deleted will be restored to the original list.")) return;
      storage.remove("sr-products");
      storage.remove(STORE_KEY);
      document.getElementById("store-select").value = "all";
      document.dispatchEvent(new CustomEvent("sr:reset"));
      storeListeners.forEach((fn) => fn("all"));
      closeMenus();
      toast("Demo data has been reset.");
    });

    // Features that are not part of this demo
    document.querySelectorAll("[data-soon]").forEach((btn) =>
      btn.addEventListener("click", () => toast(`${btn.dataset.soon} is coming soon.`))
    );

    // Search: typing jumps to the Products screen, which filters as you type
    const search = document.getElementById("global-search");
    search.addEventListener("input", () => {
      if (!isShowing("products") && search.value.trim()) go("products");
      document.dispatchEvent(new CustomEvent("sr:search", { detail: search.value }));
    });
    document.getElementById("search-form").addEventListener("submit", (e) => {
      e.preventDefault();
      go("products");
    });
    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && getUser()) {
        e.preventDefault();
        search.focus();
        search.select();
      }
    });
    document.getElementById("kbd-hint").textContent = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K";

    // "Last update … ago" in the sidebar counts up; clicking "Sync now" resets it
    let lastSync = Date.now();
    const syncText = document.getElementById("sync-time");
    const updateSync = () => {
      const minutes = Math.floor((Date.now() - lastSync) / 60000);
      syncText.textContent = minutes < 1 ? "Last update just now" : `Last update ${minutes} min ago`;
    };
    document.getElementById("sync-now").addEventListener("click", () => {
      lastSync = Date.now();
      updateSync();
      toast("All 3 stores are synced.");
    });
    setInterval(updateSync, 30000);
    updateSync();

    // Header date label
    document.getElementById("date-label").textContent = SR_DATA.period.label;
  }

  function highlightSidebarStore() {
    const id = getStoreId();
    document.querySelectorAll(".store-link").forEach((b) => {
      const on = b.dataset.store === id;
      b.classList.toggle("is-selected", on);
      b.setAttribute("aria-pressed", String(on));
    });
  }

  // ---------- Start ----------
  document.addEventListener("DOMContentLoaded", () => {
    setupShell();
    onStoreChange(refreshSubtitle);
    window.addEventListener("hashchange", route);
    route();
  });

  return {
    icon, fmt, esc, sum, storage,
    getUser, signIn, signOut,
    getStoreId, getStoreIndex, setStoreId, onStoreChange,
    toast, go, isShowing, registerView, registerLogin,
  };
})();
