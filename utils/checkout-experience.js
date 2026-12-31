export const FREE_SHIPPING_THRESHOLD = 19900

export function formatFreeShippingAmount(cents) {
  const value = Number(cents)
  const amount = (Number.isFinite(value) ? value : 0) / 100
  return `$${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} MXN`
}

export function cartShippingProgress(subtotal) {
  const merchandise = Math.max(0, Math.round(Number(subtotal || 0) * 100))
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - merchandise)
  return {
    threshold: FREE_SHIPPING_THRESHOLD,
    remaining,
    qualified: remaining === 0,
    percent: Math.min(100, Math.max(0, Math.floor(merchandise * 100 / FREE_SHIPPING_THRESHOLD)))
  }
}

export function checkoutShippingProgress(pricing, orderClass = 1, loaded = false) {
  // Match /api/v2/order/check: local orders qualify using merchandise after
  // coupons, excluding freight. The returned freight is still authoritative.
  const merchandise = Math.max(0, pricing.subtotal - pricing.coupons)
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - merchandise)
  const qualified = loaded && pricing.consistent && pricing.shipping === 0
  return {
    visible: Number(orderClass) === 1,
    loaded,
    threshold: FREE_SHIPPING_THRESHOLD,
    remaining,
    qualified,
    verify: loaded && remaining === 0 && !qualified,
    percent: qualified ? 100 : Math.min(100, Math.max(0, Math.floor(merchandise * 100 / FREE_SHIPPING_THRESHOLD)))
  }
}
