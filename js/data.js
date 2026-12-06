/* Al Nahdi catalogue + offer rules. Prices are in PKR. */
window.NAHDI = window.NAHDI || {};

NAHDI.currency = "Rs.";

NAHDI.packs = [
  { id: "1", label: "Single", units: 1, off: 0 },
  { id: "6", label: "6-Pack", units: 6, off: 0.05 },
  { id: "12", label: "Carton x12", units: 12, off: 0.1 },
];

NAHDI.products = [
  {
    id: "mango",
    line: "mango",
    name: "Al Nahdi Mango Fruit Drink",
    short: "Mango Fruit Drink",
    tagline: "Sun-ripened mango. Bottled loud.",
    description:
      "Thick, golden and unapologetically mango. Al Nahdi Mango Fruit Drink is made from real mango pulp, homogenized and pasteurized, ready to serve chilled straight from the bottle. Big on taste, built for every table, lunchbox and dastarkhwan.",
    facts: ["Real mango pulp", "Homogenized & pasteurized", "Ready to serve", "Best served chilled"],
    accent: "#FFA41B",
    variants: [
      { id: "mango-250", size: "250 ml", price: 60, img: "mango-250", badge: "Buy 2 Get 1" },
      { id: "mango-500", size: "500 ml", price: 110, img: "mango-500" },
      { id: "mango-1000", size: "1 Litre", price: 200, img: "mango-1000", badge: "Best Seller" },
      { id: "mango-2100", size: "2.1 Litre Jug", price: 380, img: "mango-2100", badge: "Family" },
      { id: "mango-5000", size: "5 Litre Gallon", price: 850, img: "mango-5000", badge: "Party Size" },
    ],
  },
  {
    id: "water",
    line: "water",
    name: "Al Nahdi Drinking Water",
    short: "Drinking Water",
    tagline: "Good Life. Good Drink.",
    description:
      "Clean, crisp and purified through a multi-stage process, Al Nahdi Drinking Water keeps you going from sunrise to the late-night chai. Light on the bottle, heavy on purity.",
    facts: ["Multi-stage purified", "Balanced minerals", "BPA-free PET", "Good Life · Good Drink"],
    accent: "#3EC1E0",
    variants: [
      { id: "water-600-classic", size: "600 ml Classic", price: 50, img: "water-600-classic" },
      { id: "water-600-sport", size: "600 ml Sport Cap", price: 55, img: "water-600-sport", badge: "New" },
      { id: "water-1500", size: "1.5 Litre", price: 90, img: "water-1500", badge: "Best Seller" },
    ],
  },
];

/* Coupon codes: type "pct" (percent of eligible subtotal) or "flat" (fixed amount). */
NAHDI.coupons = {
  NAHDI10: { label: "10% off everything", type: "pct", value: 0.1 },
  MANGOMANIA: { label: "20% off all mango drinks", type: "pct", value: 0.2, line: "mango" },
  FIRSTSIP: { label: "Rs. 150 off orders over Rs. 1,000", type: "flat", value: 150, min: 1000 },
};

NAHDI.shipping = { fee: 150, freeOver: 2000 };

/* Shown on the homepage / cart. Logic lives in store.js#computeTotals. */
NAHDI.offers = [
  {
    id: "b2g1",
    kicker: "Offer 01",
    title: "Buy 2 Get 1",
    body: "Every 3rd 250 ml Mango is on us. Stack them up.",
    color: "mango",
    link: "product.html?id=mango&v=mango-250",
  },
  {
    id: "water-bulk",
    kicker: "Offer 02",
    title: "15% Off 12+ Waters",
    body: "Grab 12 or more water bottles (any size) and save 15% instantly.",
    color: "aqua",
    link: "product.html?id=water&v=water-1500&p=12",
  },
  {
    id: "family",
    kicker: "Offer 03",
    title: "Family Combo Rs. 200 Off",
    body: "2.1 L Jug + 5 L Gallon in one cart = Rs. 200 off. Feed the whole mohalla.",
    color: "red",
    link: "product.html?id=mango&v=mango-2100",
  },
  {
    id: "freeship",
    kicker: "Offer 04",
    title: "Free Delivery",
    body: "Orders above Rs. 2,000 ship free across the city.",
    color: "blue",
    link: "shop.html",
  },
  {
    id: "code",
    kicker: "Code",
    title: "MANGOMANIA",
    body: "Use code MANGOMANIA at checkout for 20% off all mango drinks.",
    color: "ink",
    link: "shop.html?line=mango",
  },
];

NAHDI.findVariant = function (variantId) {
  for (const p of NAHDI.products) {
    const v = p.variants.find((x) => x.id === variantId);
    if (v) return { product: p, variant: v };
  }
  return null;
};

NAHDI.img = function (slug, size) {
  return "assets/products/" + slug + "-" + (size || "md") + ".webp";
};

NAHDI.money = function (n) {
  return NAHDI.currency + " " + Math.round(n).toLocaleString("en-PK");
};
