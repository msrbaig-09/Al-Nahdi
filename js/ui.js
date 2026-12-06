/* Shared chrome: header, footer, mini-cart drawer, toasts, product cards. */
(function () {
  const $ = (sel, root) => (root || document).querySelector(sel);

  const LOGO = `
    <svg class="logo-mark" viewBox="0 0 40 40" aria-hidden="true">
      <g transform="rotate(45 20 20)">
        <rect x="8" y="8" width="7" height="7" fill="#1D3E9E"/>
        <rect x="16.5" y="8" width="7" height="7" fill="#2BB673"/>
        <rect x="25" y="8" width="7" height="7" fill="#6B3FA0"/>
        <rect x="8" y="16.5" width="7" height="7" fill="#2BB673"/>
        <rect x="25" y="16.5" width="7" height="7" fill="#E3262B"/>
        <rect x="8" y="25" width="7" height="7" fill="#6B3FA0"/>
        <rect x="16.5" y="25" width="7" height="7" fill="#E3262B"/>
        <rect x="25" y="25" width="7" height="7" fill="#1D3E9E"/>
      </g>
    </svg>`;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function header() {
    const page = document.body.dataset.page;
    const link = (href, label, key) =>
      `<a href="${href}" class="${page === key ? "is-active" : ""}">${label}</a>`;
    return `
      <div class="ticker" aria-label="Current offers">
        <div class="ticker__track">
          ${Array(2)
            .fill(
              `<span>★ Buy 2 Get 1 on 250 ml Mango</span>
               <span>★ 15% off 12+ Waters</span>
               <span>★ Free delivery over Rs. 2,000</span>
               <span>★ Code MANGOMANIA = 20% off Mango</span>
               <span>★ Family Combo Rs. 200 off</span>`
            )
            .join("")}
        </div>
      </div>
      <header class="site-header">
        <a class="brand" href="index.html" aria-label="Al Nahdi home">
          ${LOGO}
          <span class="brand__word">AL&nbsp;NAHDI<small>الــنــهــدي</small></span>
        </a>
        <nav class="site-nav" id="site-nav">
          ${link("index.html", "Home", "home")}
          ${link("shop.html?line=mango", "Mango", "mango")}
          ${link("shop.html?line=water", "Water", "water")}
          ${link("index.html#offers", "Offers", "offers")}
          ${link("shop.html", "Shop All", "shop")}
        </nav>
        <div class="header-actions">
          <button class="cart-btn" type="button" data-open-cart aria-label="Open cart">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M3 4h2.2l2.3 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 1.9-1.4L21 8H7.1L6.6 5.6A2 2 0 0 0 4.6 4H3zm6.5 14a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zm8 0a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z"/></svg>
            <span>Cart</span>
            <b class="cart-count" data-cart-count>0</b>
          </button>
          <button class="menu-btn" type="button" aria-label="Menu" aria-expanded="false" data-menu>
            <span></span><span></span><span></span>
          </button>
        </div>
      </header>`;
  }

  function footer() {
    return `
      <footer class="site-footer">
        <div class="footer-slogan">GOOD LIFE<span>/</span>GOOD DRINK</div>
        <div class="footer-grid">
          <div>
            <a class="brand brand--light" href="index.html">${LOGO}<span class="brand__word">AL&nbsp;NAHDI<small>الــنــهــدي</small></span></a>
            <p>Mango fruit drinks and purified drinking water, bottled bold and delivered to your door.</p>
          </div>
          <div>
            <h4>Shop</h4>
            <a href="shop.html?line=mango">Mango Fruit Drink</a>
            <a href="shop.html?line=water">Drinking Water</a>
            <a href="index.html#offers">Offers</a>
            <a href="cart.html">Cart</a>
          </div>
          <div>
            <h4>Help</h4>
            <a href="#">Delivery Areas</a>
            <a href="#">Bulk & Wholesale</a>
            <a href="#">Returns</a>
            <a href="#">Contact</a>
          </div>
          <div>
            <h4>Join the Movement</h4>
            <form class="newsletter" onsubmit="event.preventDefault(); NAHDI.ui.toast('You\\'re in! Watch your inbox for drops.'); this.reset();">
              <input type="email" required placeholder="you@email.com" aria-label="Email" />
              <button type="submit">Join</button>
            </form>
            <p class="small">Cash on Delivery · JazzCash · EasyPaisa · Card</p>
          </div>
        </div>
        <div class="footer-base">© ${new Date().getFullYear()} Al Nahdi Beverages. All rights reserved.</div>
      </footer>
      <div class="drawer-scrim" data-close-cart></div>
      <aside class="drawer" id="cart-drawer" aria-label="Cart" aria-hidden="true">
        <div class="drawer__head">
          <h3>Your Crate</h3>
          <button type="button" class="drawer__close" data-close-cart aria-label="Close cart">×</button>
        </div>
        <div class="drawer__body" data-drawer-body></div>
      </aside>
      <div class="toast" role="status" aria-live="polite"></div>`;
  }

  function productCard(product, variant) {
    const url = `product.html?id=${product.id}&v=${variant.id}`;
    return `
      <article class="card card--${product.line}">
        ${variant.badge ? `<span class="stamp">${esc(variant.badge)}</span>` : ""}
        <a class="card__media" href="${url}">
          <img src="${NAHDI.img(variant.img, "md")}" srcset="${NAHDI.img(variant.img, "sm")} 300w, ${NAHDI.img(variant.img, "md")} 600w" sizes="(max-width: 700px) 45vw, 280px" alt="${esc(product.name)} ${esc(variant.size)}" loading="lazy" />
        </a>
        <div class="card__body">
          <p class="card__kicker">${esc(product.short)}</p>
          <h3 class="card__title"><a href="${url}">${esc(variant.size)}</a></h3>
          <div class="card__row">
            <span class="price">${NAHDI.money(variant.price)}</span>
            <button class="btn btn--sm" type="button" data-quick-add="${variant.id}">+ Add</button>
          </div>
        </div>
      </article>`;
  }

  function renderDrawer() {
    const body = $("[data-drawer-body]");
    if (!body) return;
    const t = NAHDI.cart.computeTotals();
    if (!t.lines.length) {
      body.innerHTML = `
        <div class="empty">
          <p class="empty__big">Empty crate.</p>
          <p>Your thirst deserves better.</p>
          <a class="btn" href="shop.html">Start Shopping</a>
        </div>`;
      return;
    }
    const pct = Math.min(100, ((NAHDI.shipping.freeOver - t.toFreeShipping) / NAHDI.shipping.freeOver) * 100);
    body.innerHTML = `
      <div class="ship-meter">
        <p>${t.toFreeShipping > 0 ? `Add <b>${NAHDI.money(t.toFreeShipping)}</b> for FREE delivery` : "<b>FREE delivery unlocked!</b>"}</p>
        <div class="ship-meter__bar"><i style="width:${pct}%"></i></div>
      </div>
      <ul class="mini-lines">
        ${t.lines
          .map(
            (l, i) => `
          <li>
            <img src="${NAHDI.img(l.variant.img, "xs")}" alt="" />
            <div>
              <b>${esc(l.product.short)}</b>
              <span>${esc(l.variant.size)} · ${esc(l.pack.label)}</span>
              <div class="qty qty--sm">
                <button type="button" data-mini-qty="${i}" data-delta="-1" aria-label="Decrease">−</button>
                <span>${l.qty}</span>
                <button type="button" data-mini-qty="${i}" data-delta="1" aria-label="Increase">+</button>
              </div>
            </div>
            <strong>${NAHDI.money(l.total)}</strong>
          </li>`
          )
          .join("")}
      </ul>
      ${t.discounts.map((d) => `<p class="mini-deal">★ ${esc(d.label)} <b>−${NAHDI.money(d.amount)}</b></p>`).join("")}
      <div class="drawer__foot">
        <div class="drawer__total"><span>Total</span><b>${NAHDI.money(t.total)}</b></div>
        <a class="btn btn--block btn--ghost" href="cart.html">View Cart</a>
        <a class="btn btn--block" href="checkout.html">Checkout →</a>
      </div>`;
  }

  function openCart() {
    renderDrawer();
    document.body.classList.add("cart-open");
    $("#cart-drawer").setAttribute("aria-hidden", "false");
  }

  function closeCart() {
    document.body.classList.remove("cart-open");
    $("#cart-drawer").setAttribute("aria-hidden", "true");
  }

  let toastTimer;
  function toast(msg) {
    const el = $(".toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-on"), 2600);
  }

  function refreshCount() {
    const n = NAHDI.cart.count();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = n;
      el.classList.remove("bump");
      void el.offsetWidth;
      el.classList.add("bump");
    });
  }

  function init() {
    document.body.insertAdjacentHTML("afterbegin", header());
    document.body.insertAdjacentHTML("beforeend", footer());
    refreshCount();

    NAHDI.cart.onChange(() => {
      refreshCount();
      if (document.body.classList.contains("cart-open")) renderDrawer();
    });

    document.addEventListener("click", (e) => {
      const t = e.target.closest("[data-open-cart],[data-close-cart],[data-quick-add],[data-mini-qty],[data-menu]");
      if (!t) return;
      if (t.matches("[data-open-cart]")) openCart();
      else if (t.matches("[data-close-cart]")) closeCart();
      else if (t.matches("[data-quick-add]")) {
        const found = NAHDI.findVariant(t.dataset.quickAdd);
        NAHDI.cart.add(t.dataset.quickAdd, "1", 1);
        toast(`Added ${found.product.short} ${found.variant.size}`);
        openCart();
      } else if (t.matches("[data-mini-qty]")) {
        const i = Number(t.dataset.miniQty);
        const item = NAHDI.cart.get()[i];
        if (item) NAHDI.cart.update(i, item.qty + Number(t.dataset.delta));
      } else if (t.matches("[data-menu]")) {
        const open = document.body.classList.toggle("menu-open");
        t.setAttribute("aria-expanded", String(open));
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeCart();
    });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((en) => en.isIntersecting && en.target.classList.add("in")),
      { threshold: 0.15 }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    NAHDI.ui.observe = (root) => root.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  NAHDI.ui = { esc, productCard, toast, openCart, closeCart, renderDrawer, observe: () => {} };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
