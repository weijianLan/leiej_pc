const SITE_URL = 'https://m.leiej.com'

export function cleanSeoText(value) {
  if (value == null || typeof value === 'object') return ''
  return String(value)
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim()
}

export function toAbsoluteSeoUrl(value) {
  const url = String(value || '').trim()
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  if (url.startsWith('//')) return `https:${url}`
  return `${SITE_URL}/${url.replace(/^\/+/, '')}`
}

export function getOpenGraphLocale(locale) {
  const locales = {
    'es-ES': 'es_MX',
    'en-US': 'en_US',
    'zh-CN': 'zh_CN'
  }
  return locales[locale] || locales['es-ES']
}

export function buildOrganizationSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'LEIEJ',
    url: `${SITE_URL}/`
  }
}

export function buildProductCanonicalUrl(productId, productName) {
  const id = String(productId || '').trim()
  const slug = cleanSeoText(productName)
    .replace(/[\\/#?%]+/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '') || 'product'

  return `${SITE_URL}/goods_detail/${encodeURIComponent(id)}/${encodeURIComponent(slug)}`
}

export function buildProductSchema(product, canonicalUrl) {
  const item = product || {}
  const name = cleanSeoText(item.store_name || item.name)
  if (!name) return null

  const images = [
    ...(Array.isArray(item.slider_image) ? item.slider_image : []),
    item.image
  ].map(toAbsoluteSeoUrl).filter(Boolean)
  const description = cleanSeoText(item.description || item.store_info).slice(0, 5000)
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name,
    url: canonicalUrl
  }

  if (images.length) schema.image = Array.from(new Set(images))
  if (description) schema.description = description
  if (item.sku) schema.sku = String(item.sku)

  const rawPrice = item.price != null && String(item.price).trim() !== ''
    ? String(item.price).replace(/,/g, '')
    : ''
  const price = Number(rawPrice)
  if (rawPrice && Number.isFinite(price) && price >= 0) {
    const offer = {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'MXN',
      price: price.toFixed(2)
    }
    const stock = Number(item.stock)
    if (Number.isFinite(stock) && String(item.stock).trim() !== '') {
      offer.availability = stock > 0
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock'
    }
    schema.offers = offer
  }

  return schema
}

export function serializeJsonLd(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029')
}
