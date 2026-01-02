(() => {
  const $ = (sel, root=document) => root.querySelector(sel);
  const $$ = (sel, root=document) => [...root.querySelectorAll(sel)];

  // ----- Mobile menu (optional) -----
  const headerContainer = document.querySelector("header .container");
  if (headerContainer && !$("[data-mobile-menu]")) {
    const menu = document.createElement("div");
    menu.className = "mobile-menu";
    menu.setAttribute("data-mobile-menu", "true");
    menu.innerHTML = `
      <a href="index.html">Home</a>
      <a href="apparel.html">Apparel</a>
      <a href="singles.html">Singles</a>
      <a href="bundles.html">Bundles</a>
      <a href="accessories.html">Accessories</a>
      <a href="about.html">About</a>
    `;
    headerContainer.appendChild(menu);
  }

  const mobileToggle = $("[data-mobile-toggle]");
  if (mobileToggle) {
    mobileToggle.addEventListener("click", () => {
      const menu = $("[data-mobile-menu]");
      if (!menu) return;
      const isOpen = getComputedStyle(menu).display !== "none";
      menu.style.display = isOpen ? "none" : "grid";
      mobileToggle.textContent = isOpen ? "☰" : "✕";
    });
  }

  // ----- Cart (local, demo) -----
  const CART_KEY = "vishiz_cart_v1";
  const cartBadge = $("[data-cart-badge]");

  const readCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY) || "[]"); }
    catch { return []; }
  };
  const writeCart = (items) => localStorage.setItem(CART_KEY, JSON.stringify(items));

  const cartCount = (items) => items.reduce((acc, it) => acc + (it.qty || 1), 0);
  const cartTotal = (items) => items.reduce((acc, it) => acc + (Number(it.price) * (it.qty || 1)), 0);

  const updateBadge = () => {
    const items = readCart();
    const count = cartCount(items);
    if (!cartBadge) return;
    cartBadge.textContent = String(count);
    cartBadge.style.display = count > 0 ? "grid" : "none";
  };

  const addToCart = (p) => {
    const items = readCart();
    const idx = items.findIndex(x => x.id === p.id);
    if (idx >= 0) items[idx].qty = (items[idx].qty || 1) + 1;
    else items.push({ ...p, qty: 1 });
    writeCart(items);
    updateBadge();
  };

  // Hook product buttons
  $$("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      const p = {
        id: btn.getAttribute("data-id"),
        title: btn.getAttribute("data-title"),
        type: btn.getAttribute("data-type"),
        price: btn.getAttribute("data-price"),
      };
      addToCart(p);
      btn.textContent = "Added";
      setTimeout(() => (btn.textContent = "Add"), 900);
    });
  });

  // ----- Cart modal UI -----
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-label="Cart">
      <div class="modal-head">
        <div class="modal-title">Cart (demo)</div>
        <button class="mini-btn" data-close>Close</button>
      </div>
      <div class="modal-body">
        <div class="cart-items" data-cart-items></div>
        <div class="cart-total">
          <div><strong>Total</strong></div>
          <div><strong data-cart-total>$0.00</strong></div>
        </div>
        <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap">
          <button class="mini-btn" data-clear>Clear</button>
          <a class="mini-btn" href="https://discord.gg/XQyhgFJEfh" target="_blank" rel="noreferrer">Checkout (coming soon)</a>
        </div>
        <p class="small" style="margin-top:10px">This cart is local-only (no payments yet). Ready to connect Shopify or Stripe when you are.</p>
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);

  const renderCart = () => {
    const items = readCart();
    const list = backdrop.querySelector("[data-cart-items]");
    const totalEl = backdrop.querySelector("[data-cart-total]");
    if (!list || !totalEl) return;

    if (items.length === 0) {
      list.innerHTML = `<div class="small">Your cart is empty.</div>`;
    } else {
      list.innerHTML = items.map((it, i) => `
        <div class="cart-item">
          <div>
            <div style="font-weight:900">${escapeHtml(it.title || "Item")}</div>
            <div class="small">${escapeHtml(it.type || "")} • $${Number(it.price).toFixed(2)} • Qty ${it.qty || 1}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="mini-btn" data-dec="${i}" aria-label="Decrease">-</button>
            <button class="mini-btn" data-inc="${i}" aria-label="Increase">+</button>
            <button class="mini-btn" data-rem="${i}" aria-label="Remove">Remove</button>
          </div>
        </div>
      `).join("");
    }

    totalEl.textContent = `$${cartTotal(items).toFixed(2)}`;
  };

  const openCart = () => {
    renderCart();
    backdrop.style.display = "flex";
  };
  const closeCart = () => (backdrop.style.display = "none");

  // open cart buttons
  $$("[data-open-cart]").forEach(b => b.addEventListener("click", openCart));

  // close handlers
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) closeCart();
  });
  backdrop.querySelector("[data-close]")?.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeCart();
  });

  // cart item controls
  backdrop.addEventListener("click", (e) => {
    const t = e.target;
    if (!(t instanceof HTMLElement)) return;

    const items = readCart();
    const dec = t.getAttribute("data-dec");
    const inc = t.getAttribute("data-inc");
    const rem = t.getAttribute("data-rem");

    if (dec != null) {
      const i = Number(dec);
      if (!items[i]) return;
      items[i].qty = Math.max(1, (items[i].qty || 1) - 1);
      writeCart(items);
      updateBadge(); renderCart();
    } else if (inc != null) {
      const i = Number(inc);
      if (!items[i]) return;
      items[i].qty = (items[i].qty || 1) + 1;
      writeCart(items);
      updateBadge(); renderCart();
    } else if (rem != null) {
      const i = Number(rem);
      if (!items[i]) return;
      items.splice(i, 1);
      writeCart(items);
      updateBadge(); renderCart();
    }
  });

  backdrop.querySelector("[data-clear]")?.addEventListener("click", () => {
    writeCart([]);
    updateBadge(); renderCart();
  });

  function escapeHtml(s) {
    return String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  // initial
  updateBadge();
})();
