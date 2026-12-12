import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function cleanTitle(t: string) {
  return String(t || "").split("|")[0].trim();
}

function formatSize(s: string) {
  return String(s || "Standard").replace(/-ml/i, " ml");
}

async function main() {
  console.log("Seeding Zaheed Perfumes database...");

  const catalogPath = path.resolve(process.cwd(), "data", "zaheed-catalog.json");
  const raw = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

  // 1. Seed Users (Admin + Demo Customer)
  const adminPassword = await bcrypt.hash("admin123", 10);
  const customerPassword = await bcrypt.hash("customer123", 10);

  await prisma.user.upsert({
    where: { email: "admin@zaheedperfumes.com" },
    update: {},
    create: {
      name: "Zaheed Admin",
      email: "admin@zaheedperfumes.com",
      phone: "+91 86938 23006",
      password: adminPassword,
      role: "ADMIN",
      address: "Near Sunni Jama Masjid, Bandra Plot, Jogeshwari East",
      city: "Mumbai",
      pincode: "400060",
    },
  });

  const customer = await prisma.user.upsert({
    where: { email: "ayaan@example.com" },
    update: {},
    create: {
      name: "Ayaan Shaikh",
      email: "ayaan@example.com",
      phone: "+91 98201 44510",
      password: customerPassword,
      role: "CUSTOMER",
      address: "Bandra West, Pali Hill",
      city: "Mumbai",
      pincode: "400050",
    },
  });

  // 2. Seed all 10 real Zaheed Perfumes products + variants
  const seededProducts = [];
  for (let i = 0; i < (raw.products || []).length; i++) {
    const p = raw.products[i];
    const title = cleanTitle(p.title);
    const category = (p.categories && p.categories[0]) || "For Him";
    const images = Array.isArray(p.images) ? p.images : [];
    const variantsData =
      p.variants && p.variants.length > 0
        ? p.variants
            .filter((v: { title: string }) => !/20\s*-?\s*ml/i.test(String(v.title)))
            .map((v: { title: string; price: number; compareAtPrice?: number | null }) => ({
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

    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!existing) {
      const created = await prisma.product.create({
        data: {
          slug: p.slug,
          title,
          category,
          shortDescription: p.shortDescription || `Luxury Arabian-inspired fragrance by Zaheed Perfumes.`,
          description: p.description || p.shortDescription || "",
          topNotes: p.notes?.top || "Rich Arabian Oudh, bright citrus & warm spice opening.",
          heartNotes: p.notes?.heart || "Opulent floral heart layered with warm amber & caramel.",
          baseNotes: p.notes?.base || "Deep resinous wood, creamy vanilla & velvety musk trail.",
          longevity: "8–12 Hours",
          concentration: "Extrait de Parfum",
          imagesJson: JSON.stringify(images),
          featured: i < 4 || p.slug === "african-oudh" || p.slug === "velvet-muse",
          active: true,
          variants: { create: variantsData },
        },
        include: { variants: true },
      });
      seededProducts.push(created);
    } else {
      const found = await prisma.product.findUnique({ where: { slug: p.slug }, include: { variants: true } });
      if (found) seededProducts.push(found);
    }
  }

  // 3. Seed Promo Codes
  const promos = [
    { code: "ZAHEED10", discountType: "PERCENT", discountValue: 10, minOrder: 499, maxUses: 500, usedCount: 14, active: true },
    { code: "OUDH100", discountType: "FLAT", discountValue: 100, minOrder: 999, maxUses: 200, usedCount: 7, active: true },
    { code: "MUMBAI15", discountType: "PERCENT", discountValue: 15, minOrder: 1499, maxUses: 100, usedCount: 3, active: true },
  ];
  for (const pr of promos) {
    await prisma.promoCode.upsert({
      where: { code: pr.code },
      update: {},
      create: pr,
    });
  }

  // 4. Seed Sample Historical Orders (across today, last 7 days, and this month for rich Reports!)
  const existingOrders = await prisma.order.count();
  if (existingOrders === 0 && seededProducts.length >= 4) {
    const now = new Date();
    const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
    const african = seededProducts.find((p) => p.slug === "african-oudh") || seededProducts[0];
    const baddie = seededProducts.find((p) => p.slug.includes("baddie")) || seededProducts[1];
    const rizz = seededProducts.find((p) => p.slug.includes("rizz")) || seededProducts[2];
    const gift = seededProducts.find((p) => p.slug === "gift-set") || seededProducts[3];

    const sampleOrders = [
      {
        orderNumber: "ZP-2026-1001",
        userId: customer.id,
        customerName: "Ayaan Shaikh",
        customerEmail: "ayaan@example.com",
        customerPhone: "+91 98201 44510",
        shippingAddress: "Bandra West, Pali Hill",
        city: "Mumbai",
        pincode: "400050",
        subtotal: 1198,
        discountAmount: 120,
        shippingFee: 0,
        totalAmount: 1078,
        promoCode: "ZAHEED10",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        orderStatus: "CONFIRMED",
        razorpayOrderId: "order_demo_1001",
        razorpayPaymentId: "pay_demo_1001",
        createdAt: daysAgo(0),
        items: [
          { productId: african.id, productName: african.title, variantName: "50 ml", image: JSON.parse(african.imagesJson)[0] || "", unitPrice: 599, quantity: 1 },
          { productId: baddie.id, productName: baddie.title, variantName: "50 ml", image: JSON.parse(baddie.imagesJson)[0] || "", unitPrice: 599, quantity: 1 },
        ],
      },
      {
        orderNumber: "ZP-2026-1002",
        customerName: "Zoya Khan",
        customerEmail: "zoya@example.com",
        customerPhone: "+91 98190 22104",
        shippingAddress: "Koregaon Park, Lane 5",
        city: "Pune",
        pincode: "411001",
        subtotal: 599,
        discountAmount: 0,
        shippingFee: 0,
        totalAmount: 599,
        paymentMethod: "COD",
        paymentStatus: "PENDING",
        orderStatus: "PENDING",
        createdAt: daysAgo(0),
        items: [
          { productId: baddie.id, productName: baddie.title, variantName: "50 ml", image: JSON.parse(baddie.imagesJson)[0] || "", unitPrice: 599, quantity: 1 },
        ],
      },
      {
        orderNumber: "ZP-2026-1003",
        customerName: "Rohan Verma",
        customerEmail: "rohan@example.com",
        customerPhone: "+91 99102 33411",
        shippingAddress: "South Extension Part II",
        city: "New Delhi",
        pincode: "110049",
        subtotal: 1398,
        discountAmount: 100,
        shippingFee: 0,
        totalAmount: 1298,
        promoCode: "OUDH100",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        orderStatus: "SHIPPED",
        razorpayOrderId: "order_demo_1003",
        razorpayPaymentId: "pay_demo_1003",
        createdAt: daysAgo(2),
        items: [
          { productId: rizz.id, productName: rizz.title, variantName: "50 ml", image: JSON.parse(rizz.imagesJson)[0] || "", unitPrice: 599, quantity: 1 },
          { productId: gift.id, productName: gift.title, variantName: "Curated Box", image: JSON.parse(gift.imagesJson)[0] || "", unitPrice: 799, quantity: 1 },
        ],
      },
      {
        orderNumber: "ZP-2026-1004",
        userId: customer.id,
        customerName: "Ayaan Shaikh",
        customerEmail: "ayaan@example.com",
        customerPhone: "+91 98201 44510",
        shippingAddress: "Bandra West, Pali Hill",
        city: "Mumbai",
        pincode: "400050",
        subtotal: 798,
        discountAmount: 0,
        shippingFee: 0,
        totalAmount: 798,
        paymentMethod: "COD",
        paymentStatus: "PAID",
        orderStatus: "DELIVERED",
        createdAt: daysAgo(5),
        items: [
          { productId: african.id, productName: african.title, variantName: "30 ml", image: JSON.parse(african.imagesJson)[0] || "", unitPrice: 399, quantity: 2 },
        ],
      },
      {
        orderNumber: "ZP-2026-1005",
        customerName: "Farhan Siddiqui",
        customerEmail: "farhan@example.com",
        customerPhone: "+91 98331 77420",
        shippingAddress: "Andheri West, Lokhandwala",
        city: "Mumbai",
        pincode: "400053",
        subtotal: 1598,
        discountAmount: 240,
        shippingFee: 0,
        totalAmount: 1358,
        promoCode: "MUMBAI15",
        paymentMethod: "RAZORPAY",
        paymentStatus: "PAID",
        orderStatus: "DELIVERED",
        createdAt: daysAgo(12),
        items: [
          { productId: gift.id, productName: gift.title, variantName: "Curated Box", image: JSON.parse(gift.imagesJson)[0] || "", unitPrice: 799, quantity: 2 },
        ],
      },
    ];

    for (const o of sampleOrders) {
      const { items, ...orderData } = o;
      await prisma.order.create({
        data: {
          ...orderData,
          items: { create: items },
        },
      });
    }
  }

  console.log(`Seed complete! Products: ${seededProducts.length}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
