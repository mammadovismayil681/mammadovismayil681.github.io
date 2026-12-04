/* login.js – the sign-in screen: preview cards, show/hide password and the sign-in form. */
(() => {
  const { stores, period, rules } = SR_DATA;
  const { fmt, icon, sum } = App;

  // ---------- Brand panel preview (calculated from data.js) ----------
  const monthly = period.months.map((_, i) => sum(stores.map((s) => s.revenue2026[i])));
  const last = monthly[monthly.length - 1];
  const prev = monthly[monthly.length - 2];
  const max = Math.max(...monthly);

  document.getElementById("preview-revenue").textContent = fmt.money(last);
  document.getElementById("preview-growth").textContent = fmt.arrowPct((last / prev - 1) * 100);
  document.getElementById("preview-bars").innerHTML = monthly
    .map((v, i) => `<div title="${period.months[i]}: ${fmt.money(v)}"><span style="height:${Math.round((v / max) * 72)}px"></span><small>${period.months[i][0]}</small></div>`)
    .join("");
  document.getElementById("preview-alerts").innerHTML = stores
    .map((s) => {
      const critical = s.lowStockItems >= rules.criticalStoreAlerts;
      return `<li><span class="dot" style="--c:${critical ? "var(--danger)" : "var(--amber)"}"></span>${App.esc(s.name.split(" ")[0])}
        <b style="--c:${critical ? "var(--danger-text)" : "var(--amber)"}">${s.lowStockItems}</b></li>`;
    })
    .join("");

  // ---------- Show / hide password ----------
  const form = document.getElementById("login-form");
  const username = document.getElementById("username");
  const password = document.getElementById("password");
  const toggle = document.getElementById("toggle-password");
  const error = document.getElementById("login-error");

  function renderToggle() {
    const shown = password.type === "text";
    toggle.innerHTML = icon(shown ? "eyeOff" : "eye");
    toggle.setAttribute("aria-label", shown ? "Hide password" : "Show password");
    toggle.setAttribute("aria-pressed", String(shown));
  }
  toggle.addEventListener("click", () => {
    password.type = password.type === "password" ? "text" : "password";
    renderToggle();
    password.focus();
  });

  // ---------- Sign in ----------
  function showError(message, field) {
    error.querySelector("span").textContent = message;
    error.hidden = false;
    [username, password].forEach((f) => f.setAttribute("aria-invalid", String(f === field)));
    field.focus();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = username.value.trim();
    if (!name) return showError("Please enter your username.", username);
    if (name.length < 3) return showError("Your username must be at least 3 characters.", username);
    if (!password.value) return showError("Please enter your password.", password);
    if (password.value.length < 4) return showError("Your password must be at least 4 characters.", password);

    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    button.classList.add("is-loading");
    // A short pause so it feels like signing in
    setTimeout(() => {
      const user = App.signIn(name, document.getElementById("remember").checked);
      button.disabled = false;
      button.classList.remove("is-loading");
      App.go("dashboard");
      App.toast(`Welcome back, ${user.name.split(" ")[0]}!`);
    }, 600);
  });

  [username, password].forEach((f) =>
    f.addEventListener("input", () => {
      f.removeAttribute("aria-invalid");
      error.hidden = true;
    })
  );

  document.querySelectorAll("[data-help]").forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault();
      App.toast("Password resets and new accounts are handled by your store administrator.");
    })
  );

  App.registerLogin({
    onShow() {
      password.value = "";
      password.type = "password";
      renderToggle();
      error.hidden = true;
      [username, password].forEach((f) => f.removeAttribute("aria-invalid"));
      (username.value ? password : username).focus();
    },
  });
})();
