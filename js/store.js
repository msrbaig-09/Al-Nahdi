/* Cart state (localStorage) and pricing engine. */
(function () {
  const CART_KEY = "nahdi.cart.v1";
  const COUPON_KEY = "nahdi.coupon.v1";
  const ORDER_KEY = "nahdi.lastOrder.v1";

  const listeners = new Set();

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getCart() {
    return read(CART_KEY, []).filter((i) => NAHDI.findVariant(i.variantId));
  }

  function setCart(items) {
    write(CART_KEY, items);
    listeners.forEach((fn) => fn());
  }

  function packOf(id) {
    return NAHDI.packs.find((p) => p.id === String(id)) || NAHDI.packs[0];
  }

  function add(variantId, packId, qty) {
    const items = getCart();
    const existing = items.find((i) => i.variantId === variantId && i.pack === String(packId));
    if (existing) existing.qty = Math.min(99, existing.qty + qty);
    else items.push({ variantId, pack: String(packId), qty: Math.max(1, qty) });
    setCart(items);
  }

  function update(index, qty) {
    const items = getCart();
    if (!items[index]) return;
    if (qty <= 0) items.splice(index, 1);
    else items[index].qty = Math.min(99, qty);
    setCart(items);
  }

  function remove(index) {
    update(index, 0);
  }

  function clear() {
    setCart([]);
    localStorage.removeItem(COUPON_KEY);
  }

  function count() {
    return getCart().reduce((n, i) => n + i.qty, 0);
  }

  function getCoupon() {
    return read(COUPON_KEY, null);
  }

  function applyCoupon(code) {
    const key = String(code || "").trim().toUpperCase();
    if (!key) return { ok: false, message: "Enter a code first." };
    const coupon = NAHDI.coupons[key];
    if (!coupon) return { ok: false, message: "That code doesn't exist. Try MANGOMANIA." };
    write(COUPON_KEY, key);
    listeners.forEach((fn) => fn());
    const totals = computeTotals();
    if (!totals.couponDiscount) {
      return { ok: true, message: key + " saved. It will kick in once your cart qualifies." };
    }
    return { ok: true, message: key + " applied: " + coupon.label + "." };
  }

  function removeCoupon() {
    localStorage.removeItem(COUPON_KEY);
    listeners.forEach((fn) => fn());
  }

  function computeTotals(items) {
    items = items || getCart();

    const lines = items.map((item) => {
      const { product, variant } = NAHDI.findVariant(item.variantId);
      const pack = packOf(item.pack);
      const units = pack.units * item.qty;
      const gross = variant.price * units;
      const packSaving = gross * pack.off;
      return {
        ...item,
        product,
        variant,
        pack,
        units,
        gross,
        packSaving,
        total: gross - packSaving,
      };
    });

    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const unitsOf = (vid) => lines.filter((l) => l.variant.id === vid).reduce((n, l) => n + l.units, 0);
    const discounts = [];

    // Buy 2 Get 1 on 250 ml mango, free units priced at the cheapest effective unit price.
    const smallMango = lines.filter((l) => l.variant.id === "mango-250");
    const smallUnits = unitsOf("mango-250");
    if (smallUnits >= 3) {
      const cheapest = Math.min(...smallMango.map((l) => l.total / l.units));
      const free = Math.floor(smallUnits / 3);
      discounts.push({ id: "b2g1", line: "mango", label: `Buy 2 Get 1 · ${free} free 250 ml`, amount: free * cheapest });
    }

    // 15% total saving on water at 12+ units; pack savings already given count towards it.
    const waterLines = lines.filter((l) => l.product.line === "water");
    const waterUnits = waterLines.reduce((n, l) => n + l.units, 0);
    if (waterUnits >= 12) {
      const gross = waterLines.reduce((s, l) => s + l.gross, 0);
      const already = waterLines.reduce((s, l) => s + l.packSaving, 0);
      const extra = gross * 0.15 - already;
      if (extra > 0) discounts.push({ id: "water-bulk", line: "water", label: "Bulk Water · 15% off 12+", amount: extra });
    }

    // Family Combo: Rs. 200 off per 2.1 L + 5 L pair.
    const pairs = Math.min(unitsOf("mango-2100"), unitsOf("mango-5000"));
    if (pairs > 0) {
      discounts.push({ id: "family", line: "mango", label: `Family Combo x${pairs}`, amount: pairs * 200 });
    }

    const autoDiscount = discounts.reduce((s, d) => s + d.amount, 0);
    const afterAuto = Math.max(0, subtotal - autoDiscount);

    const code = getCoupon();
    const coupon = code ? NAHDI.coupons[code] : null;
    let couponDiscount = 0;
    let couponNote = "";
    if (coupon) {
      if (coupon.type === "pct") {
        let base = afterAuto;
        if (coupon.line) {
          const lineSub = lines.filter((l) => l.product.line === coupon.line).reduce((s, l) => s + l.total, 0);
          const lineAuto = discounts.filter((d) => d.line === coupon.line).reduce((s, d) => s + d.amount, 0);
          base = Math.max(0, lineSub - lineAuto);
          if (!base) couponNote = "Add mango drinks to use this code.";
        }
        couponDiscount = base * coupon.value;
      } else if (coupon.type === "flat") {
        if (afterAuto >= (coupon.min || 0)) couponDiscount = Math.min(coupon.value, afterAuto);
        else couponNote = `Spend ${NAHDI.money(coupon.min - afterAuto)} more to unlock ${code}.`;
      }
    }

    const merch = Math.max(0, afterAuto - couponDiscount);
    const shipping = lines.length === 0 || merch >= NAHDI.shipping.freeOver ? 0 : NAHDI.shipping.fee;
    const packSavings = lines.reduce((s, l) => s + l.packSaving, 0);

    return {
      lines,
      subtotal,
      discounts,
      autoDiscount,
      code,
      coupon,
      couponDiscount,
      couponNote,
      shipping,
      toFreeShipping: Math.max(0, NAHDI.shipping.freeOver - merch),
      savings: packSavings + autoDiscount + couponDiscount + (lines.length && !shipping ? NAHDI.shipping.fee : 0),
      total: merch + shipping,
      units: lines.reduce((n, l) => n + l.units, 0),
    };
  }

  function placeOrder(customer) {
    const totals = computeTotals();
    const order = {
      id: "AN-" + Date.now().toString(36).toUpperCase().slice(-6),
      placedAt: new Date().toISOString(),
      customer,
      items: totals.lines.map((l) => ({
        name: l.product.name,
        size: l.variant.size,
        pack: l.pack.label,
        qty: l.qty,
        img: l.variant.img,
        total: l.total,
      })),
      discounts: totals.discounts.map((d) => ({ label: d.label, amount: d.amount })),
      code: totals.couponDiscount ? totals.code : null,
      couponDiscount: totals.couponDiscount,
      subtotal: totals.subtotal,
      shipping: totals.shipping,
      total: totals.total,
      savings: totals.savings,
    };
    write(ORDER_KEY, order);
    clear();
    return order;
  }

  function lastOrder() {
    return read(ORDER_KEY, null);
  }

  window.addEventListener("storage", (e) => {
    if (e.key === CART_KEY || e.key === COUPON_KEY) listeners.forEach((fn) => fn());
  });

  NAHDI.cart = {
    get: getCart,
    add,
    update,
    remove,
    clear,
    count,
    getCoupon,
    applyCoupon,
    removeCoupon,
    computeTotals,
    placeOrder,
    lastOrder,
    onChange: (fn) => listeners.add(fn),
  };
})();
