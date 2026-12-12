// Shared purchase-link helpers used across gift tracker, recommendations,
// templates, and AI suggestions. Every gift item gets a visible purchase
// path — a saved direct link when available, otherwise a shopping search
// for the title so the user can find and buy it.

/**
 * Returns a direct purchase URL for a gift idea. Uses the saved link when
 * present; otherwise falls back to a Google Shopping search for the title.
 * @param {{ title?: string, link?: string }} gift
 * @returns {string} a URL the user can open to buy the item
 */
import { withAffiliateTag } from '@/lib/affiliateConfig';

export const isSafeUrl = (url) =>
  typeof url === 'string' && /^https?:\/\//i.test(url.trim());

// Each retailer's own search-results page. A gift with no saved product link
// opens the shopper on a real store — never a search engine — so they land
// where the item can actually be bought. The store the user listed first in
// their shopping preferences is used when the app knows it, otherwise Amazon.
const RETAILER_SEARCH = {
  amazon: 'https://www.amazon.com/s?k=',
  etsy: 'https://www.etsy.com/search?q=',
  ebay: 'https://www.ebay.com/sch?q=',
  target: 'https://www.target.com/s?searchTerm=',
  walmart: 'https://www.walmart.com/search?q=',
  costco: 'https://www.costco.com/CatalogSearch?keyword=',
  samsclub: 'https://www.samsclub.com/s?searchTerm=',
  bestbuy: 'https://www.bestbuy.com/site/searchpage.jsp?st=',
  kohls: 'https://www.kohls.com/search.jsp?search=',
  macys: 'https://www.macys.com/shop/search?keyword=',
  nordstrom: 'https://www.nordstrom.com/sr?keyword=',
  zappos: 'https://www.zappos.com/search?term=',
  wayfair: 'https://www.wayfair.com/keyword.php?keyword=',
  ikea: 'https://www.ikea.com/us/en/search/?q=',
  homedepot: 'https://www.homedepot.com/s/',
  lowes: 'https://www.lowes.com/search?searchTerm=',
  chewy: 'https://www.chewy.com/s?query=',
  petco: 'https://www.petco.com/shop/en/petcostore/search?q=',
  petsmart: 'https://www.petsmart.com/search/?q=',
  barnesandnoble: 'https://www.barnesandnoble.com/s/',
  bookshop: 'https://bookshop.org/search?keywords=',
  sephora: 'https://www.sephora.com/search?keyword=',
  ulta: 'https://www.ulta.com/search?Ntt=',
  lush: 'https://www.lush.com/us/en_us/search?q=',
  rei: 'https://www.rei.com/search?q=',
  uncommongoods: 'https://www.uncommongoods.com/search?q=',
  zazzle: 'https://www.zazzle.com/s/',
  shopdisney: 'https://www.shopdisney.com/search?q=',
  lego: 'https://www.lego.com/en-us/search?q=',
  nike: 'https://www.nike.com/w?q=',
  potterybarn: 'https://www.potterybarn.com/search/results.html?words=',
  'williams-sonoma': 'https://www.williams-sonoma.com/search/results.html?words=',
  westelm: 'https://www.westelm.com/search/results.html?words=',
  bathandbodyworks: 'https://www.bathandbodyworks.com/search?q=',
  '1800flowers': 'https://www.1800flowers.com/search?q=',
};

// Turns whatever the user typed into a shopping preference ("Target",
// "target.com", "https://www.target.com/") into the matching store key.
function storeKey(store) {
  const raw = String(store || '')
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('.')[0]
    .replace(/\s+/g, '');
  if (!raw) return '';
  if (RETAILER_SEARCH[raw]) return raw;
  // "Barnes & Noble" → barnesandnoble, "Home Depot" → homedepot
  const squashed = raw.replace(/&/g, '').replace(/-/g, '');
  const hit = Object.keys(RETAILER_SEARCH).find((k) => k.replace(/-/g, '') === squashed);
  return hit || '';
}

/**
 * Builds a specific retailer's own search-results page for a product query.
 * @param {string} query what to look for
 * @param {string} [store] the shopper's preferred store (optional)
 * @returns {string} a URL on that retailer's site
 */
export function retailerSearchUrl(query, store) {
  const q = encodeURIComponent(String(query || '').trim());
  const base = RETAILER_SEARCH[storeKey(store)] || RETAILER_SEARCH.amazon;
  return withAffiliateTag(`${base}${q}`);
}

/**
 * Returns a direct purchase URL for a gift idea. Uses the saved product link
 * when present; otherwise opens the product search on a real retailer's site.
 * @param {{ title?: string, link?: string }} gift
 * @param {string} [store] the shopper's preferred store (optional)
 * @returns {string} a URL the user can open to buy the item
 */
export function purchaseUrlFor(gift, store) {
  if (isSafeUrl(gift?.link)) return withAffiliateTag(gift.link);
  return retailerSearchUrl(gift?.title || '', store);
}

/**
 * Returns true when the gift has a real saved product link (not a search
 * fallback). Used to decide whether to show "Buy" vs "Find online".
 * @param {{ link?: string }} gift
 * @returns {boolean}
 */
export function hasDirectLink(gift) {
  return !!(gift?.link && isSafeUrl(gift.link));
}