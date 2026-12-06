/* Order summary panel shared by cart + checkout. */
(function () {
  const esc = (s) => NAHDI.ui.esc(s);

  function promoBlock(t) {
    if (t.code) {
      return `
        <div class="promo-applied">
          <span>CODE <b>${esc(t.code)}</b></span>
          <button type="button" data-promo-remove>Remove</button>
        </div>
        ${t.couponNote ? `<p class="promo-msg err">${esc(t.couponNote)}</p>` : ""}`;
    }
    return `
      <form class="promo" data-promo-form>
        <input name="code" placeholder="Promo code" aria-label="Promo code" autocomplete="off" />
        <button type="submit">Apply</button>
      </form>
      <p class="promo-msg" data-promo-msg></p>
      <div class="codes-hint">Try:
        ${Object.keys(NAHDI.coupons)
          .map((c) => `<button type="button" class="code-chip" data-code="${c}">${c}</button>`)
          .join("")}
      </div>`;
  }

  function render(t, opts) {
    opts = opts || {};
    const pct = Math.min(100, ((NAHDI.shipping.freeOver - t.toFreeShipping) / NAHDI.shipping.freeOver) * 100);
    return `
      <aside class="summary" data-summary>
        <div class="summary__head"><h2>Order Summary</h2></div>
        <div class="summary__body">
          <div class="ship-meter" style="margin:0">
            <p>${t.toFreeShipping > 0 ? `Add <b>${NAHDI.money(t.toFreeShipping)}</b> more for FREE delivery` : "<b>FREE delivery unlocked!</b>"}</p>
            <div class="ship-meter__bar"><i style="width:${pct}%"></i></div>
          </div>
          ${
            opts.withItems
              ? `<ul class="mini-lines">${t.lines
                  .map(
                    (l) => `
                <li>
                  <img src="${NAHDI.img(l.variant.img, "xs")}" alt="" />
                  <div><b>${esc(l.product.short)}</b><span>${esc(l.variant.size)} · ${esc(l.pack.label)} × ${l.qty}</span></div>
                  <strong>${NAHDI.money(l.total)}</strong>
                </li>`
                  )
                  .join("")}</ul>`
              : ""
          }
          <div class="sum-row"><span>Subtotal (${t.units} bottles)</span><b>${NAHDI.money(t.subtotal)}</b></div>
          ${t.discounts.map((d) => `<div class="sum-row sum-row--deal"><span>★ ${esc(d.label)}</span><span>−${NAHDI.money(d.amount)}</span></div>`).join("")}
          ${t.couponDiscount ? `<div class="sum-row sum-row--deal"><span>★ Code ${esc(t.code)}</span><span>−${NAHDI.money(t.couponDiscount)}</span></div>` : ""}
          <div class="sum-row"><span>Delivery</span><b>${t.shipping ? NAHDI.money(t.shipping) : "FREE"}</b></div>
          <div class="sum-row sum-row--total"><span>Total</span><span>${NAHDI.money(t.total)}</span></div>
          ${t.savings > 0 ? `<div class="sum-save">You save ${NAHDI.money(t.savings)}!</div>` : ""}
          ${opts.withPromo !== false ? promoBlock(t) : ""}
          ${opts.cta || ""}
          <p class="small" style="margin:4px 0 0;text-align:center;opacity:.7">Cash on Delivery · JazzCash · EasyPaisa · Card</p>
        </div>
      </aside>`;
  }

  function bind(root) {
    root.addEventListener("submit", (e) => {
      if (!e.target.matches("[data-promo-form]")) return;
      e.preventDefault();
      const res = NAHDI.cart.applyCoupon(e.target.code.value);
      if (res.ok) NAHDI.ui.toast(res.message);
      else {
        const msg = root.querySelector("[data-promo-msg]");
        msg.textContent = res.message;
        msg.classList.add("err");
      }
    });
    root.addEventListener("click", (e) => {
      const chip = e.target.closest("[data-code]");
      if (chip) {
        const res = NAHDI.cart.applyCoupon(chip.dataset.code);
        NAHDI.ui.toast(res.message);
      }
      if (e.target.closest("[data-promo-remove]")) NAHDI.cart.removeCoupon();
    });
  }

  NAHDI.summary = { render, bind };
})();
