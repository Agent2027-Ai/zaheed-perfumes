import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const IMG_DIR = path.join(ROOT, 'public', 'images', 'zaheed');
const BASE_URL = 'https://zaheedperfumes.com';

const HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  Accept: 'application/json, text/html, */*',
};

await fs.mkdir(DATA_DIR, { recursive: true });
await fs.mkdir(IMG_DIR, { recursive: true });

function slugify(str) {
  return String(str || 'item')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function stripHtml(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchJson(url) {
  try {
    const res = await fetch(url, { headers: HEADERS, redirect: 'follow' });
    if (!res.ok) return null;
    const ct = res.headers.get('content-type') || '';
    if (!ct.includes('json')) {
      const txt = await res.text();
      try {
        return JSON.parse(txt);
      } catch {
        return null;
      }
    }
    return await res.json();
  } catch {
    return null;
  }
}

async function fetchText(url) {
  try {
    const res = await fetch(url, { headers: HEADERS, redirect: 'follow' });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

const downloadedMap = new Map();

async function downloadImage(url, prefix = 'img') {
  if (!url || url.startsWith('data:')) return null;
  let fullUrl = url.trim();
  if (fullUrl.startsWith('//')) fullUrl = 'https:' + fullUrl;
  else if (fullUrl.startsWith('/')) fullUrl = BASE_URL + fullUrl;
  if (!/^https?:\/\//i.test(fullUrl)) return null;

  if (downloadedMap.has(fullUrl)) return downloadedMap.get(fullUrl);

  try {
    const res = await fetch(fullUrl, { headers: HEADERS, redirect: 'follow' });
    if (!res.ok) return null;
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.startsWith('image/') && !/\.(jpg|jpeg|png|webp|gif|svg|avif)(\?|$)/i.test(fullUrl)) {
      return null;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 500) return null; // skip tiny 1px trackers

    let ext = '.jpg';
    if (ct.includes('webp') || /\.webp(\?|$)/i.test(fullUrl)) ext = '.webp';
    else if (ct.includes('png') || /\.png(\?|$)/i.test(fullUrl)) ext = '.png';
    else if (ct.includes('svg') || /\.svg(\?|$)/i.test(fullUrl)) ext = '.svg';
    else if (ct.includes('avif') || /\.avif(\?|$)/i.test(fullUrl)) ext = '.avif';
    else if (ct.includes('gif') || /\.gif(\?|$)/i.test(fullUrl)) ext = '.gif';

    const hash = Math.abs(
      Array.from(fullUrl).reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
    ).toString(36);
    const filename = `${slugify(prefix)}-${hash}${ext}`;
    const filepath = path.join(IMG_DIR, filename);
    await fs.writeFile(filepath, buf);
    const publicPath = `/images/zaheed/${filename}`;
    downloadedMap.set(fullUrl, publicPath);
    return publicPath;
  } catch {
    return null;
  }
}

async function tryShopify() {
  console.log('Checking Shopify endpoints...');
  const prodData = await fetchJson(`${BASE_URL}/products.json?limit=250`);
  if (!prodData || !Array.isArray(prodData.products) || prodData.products.length === 0) {
    return null;
  }
  console.log(`Shopify detected! Found ${prodData.products.length} products on page 1.`);
  const allProducts = [...prodData.products];
  for (let page = 2; page <= 10; page++) {
    const next = await fetchJson(`${BASE_URL}/products.json?limit=250&page=${page}`);
    if (!next || !Array.isArray(next.products) || next.products.length === 0) break;
    allProducts.push(...next.products);
  }

  const colData = await fetchJson(`${BASE_URL}/collections.json?limit=250`);
  const collections = [];
  const productToCollections = new Map();

  if (colData && Array.isArray(colData.collections)) {
    for (const c of colData.collections) {
      const colImg = c.image?.src ? await downloadImage(c.image.src, `col-${c.handle}`) : null;
      collections.push({
        id: String(c.id),
        title: c.title,
        slug: c.handle,
        description: stripHtml(c.body_html),
        image: colImg,
        productsCount: c.products_count || 0,
      });
      const cp = await fetchJson(`${BASE_URL}/collections/${c.handle}/products.json?limit=250`);
      if (cp && Array.isArray(cp.products)) {
        for (const p of cp.products) {
          const list = productToCollections.get(p.id) || [];
          list.push(c.title);
          productToCollections.set(p.id, list);
        }
      }
    }
  }

  const products = [];
  for (const p of allProducts) {
    const localImages = [];
    for (let i = 0; i < (p.images || []).length; i++) {
      const local = await downloadImage(p.images[i].src, `${p.handle}-${i + 1}`);
      if (local) localImages.push(local);
    }
    const variants = (p.variants || []).map((v) => ({
      id: String(v.id),
      title: v.title || 'Standard',
      price: Number(v.price) || 0,
      compareAtPrice: v.compare_at_price ? Number(v.compare_at_price) : null,
      available: v.available !== false,
      sku: v.sku || null,
    }));
    const firstVar = variants[0] || { price: 0, compareAtPrice: null };
    products.push({
      id: String(p.id),
      title: p.title,
      slug: p.handle,
      description: stripHtml(p.body_html),
      htmlDescription: p.body_html || '',
      vendor: p.vendor || 'Zaheed Perfumes',
      productType: p.product_type || 'Perfume',
      categories: productToCollections.get(p.id) || (p.product_type ? [p.product_type] : ['Signature Collection']),
      tags: Array.isArray(p.tags) ? p.tags : String(p.tags || '').split(',').map((s) => s.trim()).filter(Boolean),
      price: firstVar.price,
      compareAtPrice: firstVar.compareAtPrice,
      variants,
      images: localImages,
      sourceUrl: `${BASE_URL}/products/${p.handle}`,
    });
  }

  return { platform: 'shopify', collections, products };
}

async function tryWooCommerce() {
  console.log('Checking WooCommerce Store API...');
  const first = await fetchJson(`${BASE_URL}/wp-json/wc/store/v1/products?per_page=100`);
  if (!Array.isArray(first) || first.length === 0) return null;
  console.log(`WooCommerce detected! Found ${first.length} products on page 1.`);

  const allProducts = [...first];
  for (let page = 2; page <= 10; page++) {
    const next = await fetchJson(`${BASE_URL}/wp-json/wc/store/v1/products?per_page=100&page=${page}`);
    if (!Array.isArray(next) || next.length === 0) break;
    allProducts.push(...next);
  }

  const rawCats = (await fetchJson(`${BASE_URL}/wp-json/wc/store/v1/products/categories?per_page=100`)) || [];
  const collections = [];
  for (const c of rawCats) {
    if (c.slug === 'uncategorized') continue;
    const colImg = c.image?.src ? await downloadImage(c.image.src, `col-${c.slug}`) : null;
    collections.push({
      id: String(c.id),
      title: c.name,
      slug: c.slug,
      description: stripHtml(c.description),
      image: colImg,
      productsCount: c.count || 0,
    });
  }

  const products = [];
  for (const p of allProducts) {
    const localImages = [];
    for (let i = 0; i < (p.images || []).length; i++) {
      const local = await downloadImage(p.images[i].src, `${p.slug}-${i + 1}`);
      if (local) localImages.push(local);
    }
    const minorUnit = p.prices?.currency_minor_unit ?? 2;
    const divisor = Math.pow(10, minorUnit);
    let price = Number(p.prices?.price || 0) / divisor;
    let regularPrice = Number(p.prices?.regular_price || 0) / divisor;

    const variants = [];
    for (const v of p.variations || []) {
      let vPrice = price;
      let vRegular = regularPrice;
      const vData = await fetchJson(`${BASE_URL}/wp-json/wc/store/v1/products/${v.id}`);
      if (vData && vData.prices) {
        const vDiv = Math.pow(10, vData.prices.currency_minor_unit ?? minorUnit);
        const vp = Number(vData.prices.price || 0) / vDiv;
        const vr = Number(vData.prices.regular_price || 0) / vDiv;
        if (vp > 0) vPrice = vp;
        if (vr > 0) vRegular = vr;
      }
      variants.push({
        id: String(v.id),
        title: (v.attributes || []).map((a) => a.value).join(' / ') || 'Standard',
        price: vPrice,
        compareAtPrice: vRegular > vPrice ? vRegular : null,
        available: vData ? vData.is_in_stock !== false : p.is_in_stock !== false,
      });
    }

    if (price === 0 && variants.length > 0) {
      const validPrices = variants.map((v) => v.price).filter((n) => n > 0);
      if (validPrices.length > 0) price = Math.min(...validPrices);
    }
    if (price === 0 && regularPrice > 0) price = regularPrice;

    const desc = stripHtml(p.description || p.short_description);
    const topMatch = desc.match(/TOP NOTES\s*(?:\([^)]*\))?\s*:?\s*([\s\S]*?)(?=HEART NOTES|$)/i);
    const heartMatch = desc.match(/HEART NOTES\s*(?:\([^)]*\))?\s*:?\s*([\s\S]*?)(?=BASE NOTES|$)/i);
    const baseMatch = desc.match(/BASE NOTES\s*(?:\([^)]*\))?\s*:?\s*([\s\S]*?)(?=When to Wear|Why You|$)/i);

    products.push({
      id: String(p.id),
      title: stripHtml(p.name),
      slug: p.slug,
      description: desc,
      shortDescription: stripHtml(p.short_description),
      notes: {
        top: topMatch ? topMatch[1].trim() : '',
        heart: heartMatch ? heartMatch[1].trim() : '',
        base: baseMatch ? baseMatch[1].trim() : '',
      },
      vendor: 'Zaheed Perfumes',
      productType: p.categories?.[0]?.name || 'Perfume',
      categories: (p.categories || []).map((c) => c.name),
      tags: (p.tags || []).map((t) => t.name),
      price,
      compareAtPrice: regularPrice > price ? regularPrice : null,
      variants,
      images: localImages,
      sourceUrl: p.permalink || `${BASE_URL}/product/${p.slug}`,
    });
  }

  return { platform: 'woocommerce', collections, products };
}

async function fallbackHtmlCrawl() {
  console.log('Falling back to HTML / Sitemap crawl...');
  const homeHtml = await fetchText(BASE_URL);
  const siteImages = [];
  const urlsToVisit = new Set();

  if (homeHtml) {
    // Extract image URLs from homepage
    const imgMatches = homeHtml.matchAll(/(?:src|data-src|content)=["']([^"']+\.(?:jpg|jpeg|png|webp|avif|svg)(?:\?[^"']*)?)["']/gi);
    for (const m of imgMatches) {
      const local = await downloadImage(m[1], 'home');
      if (local && !siteImages.includes(local)) siteImages.push(local);
    }
    // Extract internal links
    const linkMatches = homeHtml.matchAll(/href=["']([^"'#]+)["']/gi);
    for (const m of linkMatches) {
      let href = m[1];
      if (href.startsWith('/')) href = BASE_URL + href;
      if (href.startsWith(BASE_URL) && !/\.(css|js|ico|png|jpg|jpeg|webp|svg|pdf|xml)$/i.test(href)) {
        urlsToVisit.add(href.split('?')[0]);
      }
    }
  }

  // Also check sitemap.xml
  const sitemap = await fetchText(`${BASE_URL}/sitemap.xml`);
  if (sitemap) {
    const locs = sitemap.matchAll(/<loc>([^<]+)<\/loc>/gi);
    for (const m of locs) {
      const u = m[1].trim();
      if (u.endsWith('.xml')) {
        const sub = await fetchText(u);
        if (sub) {
          for (const sm of sub.matchAll(/<loc>([^<]+)<\/loc>/gi)) {
            urlsToVisit.add(sm[1].trim());
          }
        }
      } else {
        urlsToVisit.add(u);
      }
    }
  }

  const products = [];
  const seenSlugs = new Set();
  const visited = Array.from(urlsToVisit).slice(0, 60);
  console.log(`Found ${urlsToVisit.size} candidate URLs, scanning up to ${visited.length}...`);

  for (const url of visited) {
    const html = await fetchText(url);
    if (!html) continue;

    // Look for JSON-LD Product schema
    const ldMatches = html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi);
    for (const m of ldMatches) {
      try {
        const json = JSON.parse(m[1]);
        const items = Array.isArray(json) ? json : json['@graph'] ? json['@graph'] : [json];
        for (const item of items) {
          if (item && (item['@type'] === 'Product' || (Array.isArray(item['@type']) && item['@type'].includes('Product')))) {
            const slug = slugify(item.name || url.split('/').filter(Boolean).pop());
            if (seenSlugs.has(slug)) continue;
            seenSlugs.add(slug);
            const rawImgs = Array.isArray(item.image) ? item.image : item.image ? [item.image] : [];
            const localImages = [];
            for (let i = 0; i < rawImgs.length; i++) {
              const src = typeof rawImgs[i] === 'string' ? rawImgs[i] : rawImgs[i]?.url;
              const local = await downloadImage(src, `${slug}-${i + 1}`);
              if (local) localImages.push(local);
            }
            const offer = Array.isArray(item.offers) ? item.offers[0] : item.offers;
            products.push({
              id: slug,
              title: stripHtml(item.name),
              slug,
              description: stripHtml(item.description),
              vendor: 'Zaheed Perfumes',
              productType: item.category || 'Perfume',
              categories: item.category ? [item.category] : ['Signature Collection'],
              tags: [],
              price: Number(offer?.price || offer?.lowPrice || 0),
              compareAtPrice: null,
              variants: [],
              images: localImages,
              sourceUrl: url,
            });
          }
        }
      } catch {
        // ignore invalid json-ld
      }
    }
  }

  return { platform: 'html-crawl', collections: [], products, siteImages };
}

async function downloadHomepageMedia() {
  const html = await fetchText(BASE_URL);
  if (!html) return { brandAssets: [], metaTitle: 'Zaheed Perfumes', metaDescription: '' };
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i);
  const brandAssets = [];
  const imgMatches = html.matchAll(/(?:src|data-src|content)=["']([^"']+\.(?:jpg|jpeg|png|webp|avif|svg)(?:\?[^"']*)?)["']/gi);
  for (const m of imgMatches) {
    const src = m[1];
    if (/logo|banner|hero|slide|icon|brand|zaheed/i.test(src)) {
      const local = await downloadImage(src, 'brand');
      if (local && !brandAssets.includes(local)) brandAssets.push(local);
    }
  }
  return {
    metaTitle: stripHtml(titleMatch?.[1] || 'Zaheed Perfumes'),
    metaDescription: stripHtml(descMatch?.[1] || ''),
    brandAssets,
  };
}

async function main() {
  const homeMeta = await downloadHomepageMedia();
  let result = await tryShopify();
  if (!result) result = await tryWooCommerce();
  if (!result) result = await fallbackHtmlCrawl();

  const output = {
    scrapedAt: new Date().toISOString(),
    source: BASE_URL,
    platform: result.platform,
    brand: {
      name: 'Zaheed Perfumes',
      title: homeMeta.metaTitle,
      description: homeMeta.metaDescription,
      address: 'Near Sunni Jama Masjid, Bandra Plot, Jogeshwari East, Mumbai, Maharashtra 400060',
      phone: '+91 86938 23006',
      email: 'zaheedperfumes@gmail.com',
      assets: homeMeta.brandAssets,
    },
    collections: result.collections || [],
    products: result.products || [],
    totalImagesDownloaded: downloadedMap.size,
  };

  await fs.writeFile(path.join(DATA_DIR, 'zaheed-catalog.json'), JSON.stringify(output, null, 2), 'utf8');
  console.log('\n=== SCRAPE SUMMARY ===');
  console.log('Platform:', output.platform);
  console.log('Collections:', output.collections.length);
  console.log('Products:', output.products.length);
  console.log('Total unique images downloaded:', output.totalImagesDownloaded);
  console.log('Brand assets:', output.brand.assets.length);
  if (output.products.length > 0) {
    console.log('Sample products:', output.products.slice(0, 8).map((p) => `${p.title} (₹${p.price}, ${p.images.length} imgs)`));
  }
}

main().catch((err) => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
