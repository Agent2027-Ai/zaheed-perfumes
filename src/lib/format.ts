export function parseImages(imagesJson: string | null | undefined): string[] {
  if (!imagesJson) return [];
  try {
    const parsed = JSON.parse(imagesJson);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string" && x.length > 0) : [];
  } catch {
    return [];
  }
}

export function getVariantImage(images: string[], label: string): string {
  const fallback = images[0] || "/images/zaheed/brand-rbwei5.webp";
  if (images.length <= 1) return fallback;
  const clean = label.toLowerCase().replace(/\s+/g, "");
  if (clean.includes("10ml")) return images[1] || fallback;
  if (clean.includes("50ml")) return images[2] || images[0] || fallback;
  if (clean.includes("30ml")) return images[0] || fallback;
  return fallback;
}

export function calculateBundleRewards(items: { variantName: string; price: number; quantity: number }[]) {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const tenMlCount = items
    .filter((i) => /10\s*ml/i.test(i.variantName))
    .reduce((s, i) => s + i.quantity, 0);
  const hamperSavings = Math.floor(tenMlCount / 3) * 48;
  const afterHamper = Math.max(0, subtotal - hamperSavings);
  const tier3Bonus = afterHamper >= 1499 ? 100 : 0;
  const bundleDiscount = hamperSavings + tier3Bonus;
  const netSubtotal = Math.max(0, subtotal - bundleDiscount);
  return { subtotal, hamperSavings, afterHamper, tier3Bonus, bundleDiscount, netSubtotal };
}
