function cleanTitlePart(value) {
  const text = value == null ? '' : String(value).trim()
  if (!text || text === 'undefined' || text === 'null') return ''
  return text
}

export function normalizeSiteTitle(value, fallback = 'LEIEJ') {
  return cleanTitlePart(value) || fallback
}

export function buildProductTitle(productTitle, siteTitle, fallback = 'LEIEJ') {
  const product = cleanTitlePart(productTitle) || fallback
  const site = cleanTitlePart(siteTitle)
  return site && site !== product ? `${product}-${site}` : product
}
