export const isVisibleProduct = (product) => product.publicationStatus !== 'draft' && !product.redirectTo;
export const supportedBrands = ['Sea-Doo', 'Yamaha', 'Kawasaki'];
export const isSupportedBrand = (brand) => supportedBrands.includes(brand);
export const hasOEM = (product) =>
  Boolean(product?.reference) &&
  /[0-9]/.test(product.reference) &&
  !/[\u3400-\u9fff]/.test(product.reference) &&
  !/^\d{12,}$/.test(String(product.reference).trim()) &&
  product.reference !== product.alibabaProductId;
export const searchText = (product) =>
  [
    product.name,
    product.sourceName,
    product.reference,
    ...(product.referenceNumbers || []),
    ...(product.legacyReferences || []),
    ...(product.catalogReferences || []),
    product.brand,
    product.category,
  ]
    .filter(Boolean)
    .join(' ');
export const normalizeSearch = (value) => String(value || '').toLowerCase().replace(/[^a-z0-9\u3400-\u9fff]/g, '');
export const isLegacySearch = (value) => /^(?:271001761|271001923|1761|1923)$/.test(normalizeSearch(value));
export const matchesSearch = (text, term, isCanonical) =>
  isLegacySearch(term) ? isCanonical : normalizeSearch(text).includes(normalizeSearch(term));
