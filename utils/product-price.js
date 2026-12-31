/**
 * Product-card price presentation rules.
 * Cards show the lowest sell price for a variant range. A discount is only
 * valid when it has a higher, positive original price to cross out.
 */

function numeric(value) {
  if (value === null || value === undefined || value === '') return null
  const parsed = Number(String(value).replace(/,/g, '').trim())
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null
}

export function priceValues(value) {
  if (Array.isArray(value)) {
    return value.map(numeric).filter(value => value !== null)
  }
  if (typeof value === 'number') {
    const parsed = numeric(value)
    return parsed === null ? [] : [parsed]
  }
  if (typeof value !== 'string') return []
  return value
    .split(/\s*(?:~|至|[-–—])\s*/)
    .map(numeric)
    .filter(value => value !== null)
}

export function lowestPrice(value) {
  const values = priceValues(value)
  return values.length ? Math.min(...values) : null
}

export function isPriceRange(value) {
  return priceValues(value).length > 1
}

export function priceText(value) {
  const amount = lowestPrice(value)
  if (amount === null) return ''
  return Number.isInteger(amount) ? String(amount) : String(Number(amount.toFixed(2)))
}

export function productPricePresentation(product = {}, locale = 'es-ES') {
  const sellValue = product.price !== undefined && product.price !== null && product.price !== ''
    ? product.price
    : product.productAttr && product.productAttr.price
  const originalValue = product.ot_price !== undefined && product.ot_price !== null && product.ot_price !== ''
    ? product.ot_price
    : product.productAttr && product.productAttr.ot_price
  const sell = lowestPrice(sellValue)
  const original = lowestPrice(originalValue)
  const hasOriginal = sell !== null && original !== null && original > sell
  const discount = hasOriginal ? Math.round((1 - sell / original) * 100) : null
  const isRange = isPriceRange(sellValue)
  const rangeLabel = {
    'es-ES': { prefix: 'Desde', suffix: '' },
    'en-US': { prefix: 'From', suffix: '' },
    'zh-CN': { prefix: '', suffix: '起' },
  }[locale] || { prefix: 'Desde', suffix: '' }

  return {
    price: sell,
    priceText: priceText(sellValue),
    isRange,
    original: hasOriginal ? original : null,
    originalText: hasOriginal ? priceText(original) : '',
    discount: hasOriginal && discount > 0 ? discount : null,
    pricePrefix: isRange ? rangeLabel.prefix : '',
    priceSuffix: isRange ? rangeLabel.suffix : '',
  }
}

export function hasOriginalPrice(product = {}) {
  return productPricePresentation(product).original !== null
}

