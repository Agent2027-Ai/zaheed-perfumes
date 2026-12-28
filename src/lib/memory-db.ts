import catalogData from "../../data/zaheed-catalog.json";

const ADMIN_PASS_HASH = "$2a$08$htHBUOAJvcLNo0grqRmPjOI7mTb64wDsEp4dmi7uCEu3tfGkYoGwO";
const CUSTOMER_PASS_HASH = "$2a$08$tSg6M.PyvOW9dgyrP2y7zO.xaFZrB3H6pK3TfO.9Ko5CQbRowZVvO";

type RecordObj = Record<string, unknown>;

let seq = 1000;
function uid(prefix: string) {
  seq += 1;
  return `${prefix}_${Date.now().toString(36)}_${seq}`;
}

function cleanTitle(t: string) {
  return String(t || "").split("|")[0].trim();
}

function formatSize(s: string) {
  return String(s || "Standard").replace(/-ml/i, " ml");
}

function matchesWhere(item: RecordObj, where?: RecordObj): boolean {
  if (!where) return true;
  for (const [key, cond] of Object.entries(where)) {
    if (cond === undefined) continue;
    if (key === "OR" && Array.isArray(cond)) {
      if (!cond.some((sub) => matchesWhere(item, sub as RecordObj))) return false;
      continue;
    }
    if (key === "AND" && Array.isArray(cond)) {
      if (!cond.every((sub) => matchesWhere(item, sub as RecordObj))) return false;
      continue;
    }
    const val = item[key];
    if (cond !== null && typeof cond === "object" && !(cond instanceof Date)) {
      const c = cond as RecordObj;
      if ("not" in c && val === c.not) return false;
      if ("in" in c && Array.isArray(c.in) && !c.in.includes(val)) return false;
      if ("gte" in c) {
        const a = val instanceof Date ? val.getTime() : Number(val);
        const b = c.gte instanceof Date ? c.gte.getTime() : Number(c.gte);
        if (a < b) return false;
      }
      if ("lte" in c) {
        const a = val instanceof Date ? val.getTime() : Number(val);
        const b = c.lte instanceof Date ? c.lte.getTime() : Number(c.lte);
        if (a > b) return false;
      }
      if ("contains" in c) {
        const hay = String(val ?? "");
        const needle = String(c.contains ?? "");
        if (c.mode === "insensitive") {
          if (!hay.toLowerCase().includes(needle.toLowerCase())) return false;
        } else if (!hay.includes(needle)) {
          return false;
        }
      }
    } else if (val !== cond) {
      return false;
    }
  }
  return true;
}

function applyOrderBy<T extends RecordObj>(list: T[], orderBy?: RecordObj | RecordObj[]): T[] {
  if (!orderBy) return list;
  const specs = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...list].sort((a, b) => {
    for (const spec of specs) {
      for (const [field, dir] of Object.entries(spec)) {
        const av = a[field];
        const bv = b[field];
        const aVal = av instanceof Date ? av.getTime() : typeof av === "boolean" ? (av ? 1 : 0) : av;
        const bVal = bv instanceof Date ? bv.getTime() : typeof bv === "boolean" ? (bv ? 1 : 0) : bv;
        if (aVal === bVal) continue;
        if (aVal == null) return 1;
        if (bVal == null) return -1;
        const cmp = aVal < bVal ? -1 : 1;
        return dir === "desc" ? -cmp : cmp;
      }
    }
    return 0;
  });
}

function applySelect<T extends RecordObj>(item: T, select?: RecordObj): RecordObj {
  if (!select) return { ...item };
  const out: RecordObj = {};
  for (const [k, v] of Object.entries(select)) {
    if (v) out[k] = item[k];
  }
  return out;
}

function applyUpdateData(target: RecordObj, data: RecordObj) {
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (v !== null && typeof v === "object" && !(v instanceof Date)) {
      const mod = v as RecordObj;
      if ("increment" in mod) {
        target[k] = Number(target[k] || 0) + Number(mod.increment);
        continue;
      }
      if ("decrement" in mod) {
        target[k] = Number(target[k] || 0) - Number(mod.decrement);
        continue;
      }
    }
    target[k] = v;
  }
  if ("updatedAt" in target) target.updatedAt = new Date();
}

interface StoreState {
  users: RecordObj[];
  products: RecordObj[];
  variants: RecordObj[];
  promos: RecordObj[];
  orders: RecordObj[];
  orderItems: RecordObj[];
  reviews: RecordObj[];
  restockAlerts: RecordObj[];
}

function createInitialState(): StoreState {
  const now = new Date();
  const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);

  const users: RecordObj[] = [
    {
      id: "usr_admin_zaheed",
      name: "Zaheed Admin",
      email: "admin@zaheedperfumes.com",
      phone: "+91 86938 23006",
      password: ADMIN_PASS_HASH,
      role: "ADMIN",
      address: "Near Sunni Jama Masjid, Bandra Plot, Jogeshwari East",
      city: "Mumbai",
      pincode: "400060",
      createdAt: daysAgo(30),
    },
    {
      id: "usr_customer_ayaan",
      name: "Ayaan Shaikh",
      email: "ayaan@example.com",
      phone: "+91 98201 44510",
      password: CUSTOMER_PASS_HASH,
      role: "CUSTOMER",
      address: "Bandra West, Pali Hill",
      city: "Mumbai",
      pincode: "400050",
      createdAt: daysAgo(15),
    },
  ];

  const products: RecordObj[] = [];
  const variants: RecordObj[] = [];

  type RawProd = {
    slug: string;
    title: string;
    categories?: string[];
    shortDescription?: string;
    description?: string;
    notes?: { top?: string; heart?: string; base?: string };
    images?: string[];
    price?: number;
    compareAtPrice?: number | null;
    variants?: Array<{ title: string; price: number; compareAtPrice?: number | null }>;
  };

  const rawProducts = ((catalogData as { products?: RawProd[] }).products || []) as RawProd[];
  rawProducts.forEach((p, i) => {
    const pid = `prod_${String(i + 1).padStart(2, "0")}_${p.slug.replace(/[^a-z0-9]/gi, "_")}`;
    const title = cleanTitle(p.title);
    const category = (p.categories && p.categories[0]) || "For Him";
    const images = Array.isArray(p.images) ? p.images : [];
    const featured = i < 4 || p.slug === "african-oudh" || p.slug === "velvet-muse";

    products.push({
      id: pid,
      slug: p.slug,
      title,
      category,
      shortDescription: p.shortDescription || "Luxury Arabian-inspired fragrance by Zaheed Perfumes.",
      description: p.description || p.shortDescription || "",
      topNotes: p.notes?.top || "Rich Arabian Oudh, bright citrus & warm spice opening.",
      heartNotes: p.notes?.heart || "Opulent floral heart layered with warm amber & caramel.",
      baseNotes: p.notes?.base || "Deep resinous wood, creamy vanilla & velvety musk trail.",
      longevity: "8–12 Hours",
      concentration: "Extrait de Parfum",
      imagesJson: JSON.stringify(images),
      featured,
      active: true,
      createdAt: daysAgo(20 - i),
      updatedAt: daysAgo(1),
    });

    const vList =
      p.variants && p.variants.length > 0
        ? p.variants
            .filter((v) => !/20\s*-?\s*ml/i.test(String(v.title)))
            .map((v) => ({
              label: formatSize(v.title),
              price: Math.round(Number(v.price) || Number(p.price) || 149),
              compareAtPrice: v.compareAtPrice ? Math.round(Number(v.compareAtPrice)) : null,
              stock: 20,
            }))
        : [
            {
              label: category === "Gift Set" ? "Curated Box" : "50 ml",
              price: Math.round(Number(p.price) || 799),
              compareAtPrice: p.compareAtPrice ? Math.round(Number(p.compareAtPrice)) : null,
              stock: 15,
            },
          ];

    vList.forEach((v, vi) => {
      variants.push({
        id: `${pid}_v${vi + 1}`,
        productId: pid,
        label: v.label,
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        stock: v.stock,
        sku: null,
      });
    });
  });

  const promos: RecordObj[] = [
    { id: "promo_zaheed10", code: "ZAHEED10", discountType: "PERCENT", discountValue: 10, minOrder: 499, maxUses: 500, usedCount: 14, active: true, expiresAt: null, createdAt: daysAgo(20), updatedAt: now },
    { id: "promo_oudh100", code: "OUDH100", discountType: "FLAT", discountValue: 100, minOrder: 999, maxUses: 200, usedCount: 7, active: true, expiresAt: null, createdAt: daysAgo(18), updatedAt: now },
    { id: "promo_mumbai15", code: "MUMBAI15", discountType: "PERCENT", discountValue: 15, minOrder: 1499, maxUses: 100, usedCount: 3, active: true, expiresAt: null, createdAt: daysAgo(15), updatedAt: now },
  ];

  const findP = (pred: (p: RecordObj) => boolean, idx: number) => products.find(pred) || products[idx] || products[0];
  const imgOf = (p?: RecordObj) => {
    try {
      const arr = JSON.parse(String(p?.imagesJson || "[]"));
      return arr[0] || "";
    } catch {
      return "";
    }
  };

  const african = findP((p) => p.slug === "african-oudh", 0);
  const baddie = findP((p) => String(p.slug).includes("baddie"), 1);
  const rizz = findP((p) => String(p.slug).includes("rizz"), 2);
  const gift = findP((p) => p.slug === "gift-set", 3);

  const orders: RecordObj[] = [
    { id: "ord_1001", orderNumber: "ZP-2026-1001", userId: "usr_customer_ayaan", customerName: "Ayaan Shaikh", customerEmail: "ayaan@example.com", customerPhone: "9820144510", shippingAddress: "Bandra West, Pali Hill", city: "Mumbai", pincode: "400050", subtotal: 1198, discountAmount: 120, shippingFee: 0, giftWrap: false, giftMessage: null, totalAmount: 1078, promoCode: "ZAHEED10", paymentMethod: "RAZORPAY", paymentStatus: "PAID", orderStatus: "CONFIRMED", razorpayOrderId: "order_demo_1001", razorpayPaymentId: "pay_demo_1001", createdAt: daysAgo(0), updatedAt: now },
    { id: "ord_1002", orderNumber: "ZP-2026-1002", userId: null, customerName: "Zoya Khan", customerEmail: "zoya@example.com", customerPhone: "9819022104", shippingAddress: "Koregaon Park, Lane 5", city: "Pune", pincode: "411001", subtotal: 599, discountAmount: 0, shippingFee: 0, giftWrap: false, giftMessage: null, totalAmount: 599, promoCode: null, paymentMethod: "RAZORPAY", paymentStatus: "PAID", orderStatus: "CONFIRMED", razorpayOrderId: "order_demo_1002", razorpayPaymentId: "pay_demo_1002", createdAt: daysAgo(0), updatedAt: now },
    { id: "ord_1003", orderNumber: "ZP-2026-1003", userId: null, customerName: "Rohan Verma", customerEmail: "rohan@example.com", customerPhone: "9910233411", shippingAddress: "South Extension Part II", city: "New Delhi", pincode: "110049", subtotal: 1398, discountAmount: 100, shippingFee: 0, giftWrap: false, giftMessage: null, totalAmount: 1298, promoCode: "OUDH100", paymentMethod: "RAZORPAY", paymentStatus: "PAID", orderStatus: "SHIPPED", razorpayOrderId: "order_demo_1003", razorpayPaymentId: "pay_demo_1003", createdAt: daysAgo(2), updatedAt: now },
    { id: "ord_1004", orderNumber: "ZP-2026-1004", userId: "usr_customer_ayaan", customerName: "Ayaan Shaikh", customerEmail: "ayaan@example.com", customerPhone: "9820144510", shippingAddress: "Bandra West, Pali Hill", city: "Mumbai", pincode: "400050", subtotal: 798, discountAmount: 0, shippingFee: 0, giftWrap: false, giftMessage: null, totalAmount: 798, promoCode: null, paymentMethod: "RAZORPAY", paymentStatus: "PAID", orderStatus: "DELIVERED", razorpayOrderId: "order_demo_1004", razorpayPaymentId: "pay_demo_1004", createdAt: daysAgo(5), updatedAt: now },
    { id: "ord_1005", orderNumber: "ZP-2026-1005", userId: null, customerName: "Farhan Siddiqui", customerEmail: "farhan@example.com", customerPhone: "9833177420", shippingAddress: "Andheri West, Lokhandwala", city: "Mumbai", pincode: "400053", subtotal: 1598, discountAmount: 240, shippingFee: 0, giftWrap: false, giftMessage: null, totalAmount: 1358, promoCode: "MUMBAI15", paymentMethod: "RAZORPAY", paymentStatus: "PAID", orderStatus: "DELIVERED", razorpayOrderId: "order_demo_1005", razorpayPaymentId: "pay_demo_1005", createdAt: daysAgo(12), updatedAt: now },
  ];

  const orderItems: RecordObj[] = [
    { id: "oi_1001_1", orderId: "ord_1001", productId: african?.id, productName: african?.title, variantName: "50 ml", image: imgOf(african), unitPrice: 599, quantity: 1 },
    { id: "oi_1001_2", orderId: "ord_1001", productId: baddie?.id, productName: baddie?.title, variantName: "50 ml", image: imgOf(baddie), unitPrice: 599, quantity: 1 },
    { id: "oi_1002_1", orderId: "ord_1002", productId: baddie?.id, productName: baddie?.title, variantName: "50 ml", image: imgOf(baddie), unitPrice: 599, quantity: 1 },
    { id: "oi_1003_1", orderId: "ord_1003", productId: rizz?.id, productName: rizz?.title, variantName: "50 ml", image: imgOf(rizz), unitPrice: 599, quantity: 1 },
    { id: "oi_1003_2", orderId: "ord_1003", productId: gift?.id, productName: gift?.title, variantName: "Curated Box", image: imgOf(gift), unitPrice: 799, quantity: 1 },
    { id: "oi_1004_1", orderId: "ord_1004", productId: african?.id, productName: african?.title, variantName: "30 ml", image: imgOf(african), unitPrice: 399, quantity: 2 },
    { id: "oi_1005_1", orderId: "ord_1005", productId: gift?.id, productName: gift?.title, variantName: "Curated Box", image: imgOf(gift), unitPrice: 799, quantity: 2 },
  ];

  return { users, products, variants, promos, orders, orderItems, reviews: [], restockAlerts: [] };
}

const g = globalThis as unknown as { __zaheedMemStore?: StoreState };
function getState(): StoreState {
  if (!g.__zaheedMemStore) {
    g.__zaheedMemStore = createInitialState();
  }
  return g.__zaheedMemStore;
}

function hydrateProduct(p: RecordObj, include?: RecordObj): RecordObj {
  const s = getState();
  const out: RecordObj = { ...p };
  if (include?.variants) {
    let v = s.variants.filter((x) => x.productId === p.id);
    if (typeof include.variants === "object" && (include.variants as RecordObj).orderBy) {
      v = applyOrderBy(v, (include.variants as RecordObj).orderBy as RecordObj);
    }
    out.variants = v.map((x) => ({ ...x }));
  }
  if (include?.reviews) {
    let r = s.reviews.filter((x) => x.productId === p.id);
    if (typeof include.reviews === "object") {
      const rCfg = include.reviews as RecordObj;
      if (rCfg.where) r = r.filter((x) => matchesWhere(x, rCfg.where as RecordObj));
      if (rCfg.orderBy) r = applyOrderBy(r, rCfg.orderBy as RecordObj);
    }
    out.reviews = r.map((x) => ({ ...x }));
  }
  return out;
}

function hydrateOrder(o: RecordObj, include?: RecordObj): RecordObj {
  const s = getState();
  const out: RecordObj = { ...o };
  if (include?.items) {
    out.items = s.orderItems.filter((x) => x.orderId === o.id).map((x) => ({ ...x }));
  }
  return out;
}

function hydrateReview(r: RecordObj, include?: RecordObj): RecordObj {
  const s = getState();
  const out: RecordObj = { ...r };
  if (include?.product) {
    const prod = s.products.find((p) => p.id === r.productId) || null;
    if (prod && typeof include.product === "object" && (include.product as RecordObj).select) {
      out.product = applySelect(prod, (include.product as RecordObj).select as RecordObj);
    } else {
      out.product = prod ? { ...prod } : null;
    }
  }
  return out;
}

export function createMemoryPrisma() {
  return {
    user: {
      async findMany(args: RecordObj = {}) {
        let rows = getState().users.filter((u) => matchesWhere(u, args.where as RecordObj));
        rows = applyOrderBy(rows, args.orderBy as RecordObj);
        return rows.map((u) => applySelect(u, args.select as RecordObj));
      },
      async findUnique(args: RecordObj) {
        const found = getState().users.find((u) => matchesWhere(u, args.where as RecordObj));
        return found ? applySelect(found, args.select as RecordObj) : null;
      },
      async create(args: RecordObj) {
        const d = (args.data || {}) as RecordObj;
        const user: RecordObj = {
          id: uid("usr"),
          name: "",
          email: "",
          phone: null,
          password: "",
          role: "CUSTOMER",
          address: null,
          city: null,
          pincode: null,
          createdAt: new Date(),
          ...d,
        };
        getState().users.push(user);
        return applySelect(user, args.select as RecordObj);
      },
      async update(args: RecordObj) {
        const found = getState().users.find((u) => matchesWhere(u, args.where as RecordObj));
        if (!found) throw new Error("User not found");
        applyUpdateData(found, (args.data || {}) as RecordObj);
        return applySelect(found, args.select as RecordObj);
      },
    },

    product: {
      async findMany(args: RecordObj = {}) {
        let rows = getState().products.filter((p) => matchesWhere(p, args.where as RecordObj));
        rows = applyOrderBy(rows, args.orderBy as RecordObj);
        if (typeof args.take === "number") rows = rows.slice(0, args.take);
        return rows.map((p) =>
          args.select ? applySelect(p, args.select as RecordObj) : hydrateProduct(p, args.include as RecordObj)
        );
      },
      async findUnique(args: RecordObj) {
        const found = getState().products.find((p) => matchesWhere(p, args.where as RecordObj));
        if (!found) return null;
        return args.select ? applySelect(found, args.select as RecordObj) : hydrateProduct(found, args.include as RecordObj);
      },
      async create(args: RecordObj) {
        const d = { ...((args.data || {}) as RecordObj) };
        const nestedVariants = (d.variants as { create?: RecordObj[] } | undefined)?.create;
        delete d.variants;
        const prod: RecordObj = {
          id: uid("prod"),
          shortDescription: "",
          description: "",
          topNotes: "",
          heartNotes: "",
          baseNotes: "",
          longevity: "8–12 Hours",
          concentration: "Extrait de Parfum",
          imagesJson: "[]",
          featured: false,
          active: true,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...d,
        };
        getState().products.push(prod);
        if (Array.isArray(nestedVariants)) {
          nestedVariants.forEach((v) => {
            getState().variants.push({
              id: uid("var"),
              productId: prod.id,
              compareAtPrice: null,
              stock: 20,
              sku: null,
              ...v,
            });
          });
        }
        return hydrateProduct(prod, args.include as RecordObj);
      },
      async update(args: RecordObj) {
        const found = getState().products.find((p) => matchesWhere(p, args.where as RecordObj));
        if (!found) throw new Error("Product not found");
        applyUpdateData(found, (args.data || {}) as RecordObj);
        return hydrateProduct(found, args.include as RecordObj);
      },
      async delete(args: RecordObj) {
        const s = getState();
        const idx = s.products.findIndex((p) => matchesWhere(p, args.where as RecordObj));
        if (idx === -1) throw new Error("Product not found");
        const [removed] = s.products.splice(idx, 1);
        s.variants = s.variants.filter((v) => v.productId !== removed.id);
        return removed;
      },
    },

    productVariant: {
      async deleteMany(args: RecordObj = {}) {
        const s = getState();
        const before = s.variants.length;
        s.variants = s.variants.filter((v) => !matchesWhere(v, args.where as RecordObj));
        return { count: before - s.variants.length };
      },
      async createMany(args: RecordObj) {
        const rows = ((args.data || []) as RecordObj[]).map((v) => ({
          id: uid("var"),
          compareAtPrice: null,
          stock: 20,
          sku: null,
          ...v,
        }));
        getState().variants.push(...rows);
        return { count: rows.length };
      },
      async update(args: RecordObj) {
        const found = getState().variants.find((v) => matchesWhere(v, args.where as RecordObj));
        if (!found) throw new Error("Variant not found");
        applyUpdateData(found, (args.data || {}) as RecordObj);
        return { ...found };
      },
    },

    promoCode: {
      async findMany(args: RecordObj = {}) {
        let rows = getState().promos.filter((p) => matchesWhere(p, args.where as RecordObj));
        rows = applyOrderBy(rows, args.orderBy as RecordObj);
        return rows.map((p) => ({ ...p }));
      },
      async findUnique(args: RecordObj) {
        const found = getState().promos.find((p) => matchesWhere(p, args.where as RecordObj));
        return found ? { ...found } : null;
      },
      async create(args: RecordObj) {
        const pr: RecordObj = {
          id: uid("promo"),
          discountType: "PERCENT",
          minOrder: 0,
          maxUses: 100,
          usedCount: 0,
          active: true,
          expiresAt: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...((args.data || {}) as RecordObj),
        };
        getState().promos.push(pr);
        return { ...pr };
      },
      async update(args: RecordObj) {
        const found = getState().promos.find((p) => matchesWhere(p, args.where as RecordObj));
        if (!found) throw new Error("Promo not found");
        applyUpdateData(found, (args.data || {}) as RecordObj);
        return { ...found };
      },
      async delete(args: RecordObj) {
        const s = getState();
        const idx = s.promos.findIndex((p) => matchesWhere(p, args.where as RecordObj));
        if (idx === -1) throw new Error("Promo not found");
        return s.promos.splice(idx, 1)[0];
      },
    },

    order: {
      async findMany(args: RecordObj = {}) {
        let rows = getState().orders.filter((o) => matchesWhere(o, args.where as RecordObj));
        rows = applyOrderBy(rows, args.orderBy as RecordObj);
        return rows.map((o) => hydrateOrder(o, args.include as RecordObj));
      },
      async findUnique(args: RecordObj) {
        const found = getState().orders.find((o) => matchesWhere(o, args.where as RecordObj));
        return found ? hydrateOrder(found, args.include as RecordObj) : null;
      },
      async findFirst(args: RecordObj = {}) {
        let rows = getState().orders.filter((o) => matchesWhere(o, args.where as RecordObj));
        rows = applyOrderBy(rows, args.orderBy as RecordObj);
        return rows[0] ? hydrateOrder(rows[0], args.include as RecordObj) : null;
      },
      async create(args: RecordObj) {
        const d = { ...((args.data || {}) as RecordObj) };
        const nestedItems = (d.items as { create?: RecordObj[] } | undefined)?.create;
        delete d.items;
        const order: RecordObj = {
          id: uid("ord"),
          userId: null,
          city: "Mumbai",
          pincode: "400060",
          discountAmount: 0,
          shippingFee: 0,
          giftWrap: false,
          giftMessage: null,
          promoCode: null,
          paymentMethod: "RAZORPAY",
          paymentStatus: "PENDING",
          orderStatus: "PENDING",
          razorpayOrderId: null,
          razorpayPaymentId: null,
          createdAt: new Date(),
          updatedAt: new Date(),
          ...d,
        };
        getState().orders.push(order);
        if (Array.isArray(nestedItems)) {
          nestedItems.forEach((it) => {
            getState().orderItems.push({
              id: uid("oi"),
              orderId: order.id,
              productId: null,
              image: "",
              ...it,
            });
          });
        }
        return hydrateOrder(order, args.include as RecordObj);
      },
      async update(args: RecordObj) {
        const found = getState().orders.find((o) => matchesWhere(o, args.where as RecordObj));
        if (!found) throw new Error("Order not found");
        applyUpdateData(found, (args.data || {}) as RecordObj);
        return hydrateOrder(found, args.include as RecordObj);
      },
    },

    review: {
      async findMany(args: RecordObj = {}) {
        let rows = getState().reviews.filter((r) => matchesWhere(r, args.where as RecordObj));
        rows = applyOrderBy(rows, args.orderBy as RecordObj);
        return rows.map((r) => hydrateReview(r, args.include as RecordObj));
      },
      async create(args: RecordObj) {
        const rev: RecordObj = {
          id: uid("rev"),
          city: "Mumbai",
          rating: 5,
          approved: false,
          createdAt: new Date(),
          ...((args.data || {}) as RecordObj),
        };
        getState().reviews.push(rev);
        return hydrateReview(rev, args.include as RecordObj);
      },
      async update(args: RecordObj) {
        const found = getState().reviews.find((r) => matchesWhere(r, args.where as RecordObj));
        if (!found) throw new Error("Review not found");
        applyUpdateData(found, (args.data || {}) as RecordObj);
        return hydrateReview(found, args.include as RecordObj);
      },
      async delete(args: RecordObj) {
        const s = getState();
        const idx = s.reviews.findIndex((r) => matchesWhere(r, args.where as RecordObj));
        if (idx === -1) throw new Error("Review not found");
        return s.reviews.splice(idx, 1)[0];
      },
    },

    restockAlert: {
      async create(args: RecordObj) {
        const alert: RecordObj = {
          id: uid("rst"),
          createdAt: new Date(),
          ...((args.data || {}) as RecordObj),
        };
        getState().restockAlerts.push(alert);
        return { ...alert };
      },
    },
  };
}
