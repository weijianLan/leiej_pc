function cents(value) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.round(number * 100) : 0
}

function truthy(value) {
  return value === true || value === 1 || value === '1'
}

function couponType(coupon = {}) {
  return Number(coupon.coupon && coupon.coupon.type != null ? coupon.coupon.type : coupon.type || 0)
}

function couponField(coupon = {}, field) {
  if (coupon[field] !== undefined && coupon[field] !== null && coupon[field] !== '') {
    return coupon[field]
  }
  return coupon.coupon && coupon.coupon[field]
}

function couponAmount(coupon) {
  return cents(couponField(coupon, 'coupon_price'))
}

function couponMinimum(coupon) {
  return cents(couponField(coupon, 'use_min_price'))
}

function couponId(coupon) {
  return coupon && (coupon.coupon_user_id != null ? coupon.coupon_user_id : coupon.coupon_id)
}

function couponScope(coupon = {}) {
  const products = coupon.product || (coupon.coupon && coupon.coupon.product) || []
  return (Array.isArray(products) ? products : [])
    .map(product => product && (product.product_id != null ? product.product_id : product.id))
    .filter(value => value !== undefined && value !== null && value !== '')
    .map(String)
    .sort()
}

function couponOfferKey(coupon, amount, minimum, type) {
  return [type, amount, minimum, couponScope(coupon).join(',')].join(':')
}

function couponScopeKey(coupon) {
  return couponScope(coupon).join(',')
}

function shouldReplaceCoupon(current, candidate) {
  if (candidate.isSelected !== current.isSelected) return candidate.isSelected
  return candidate.minimum > current.minimum
}

/**
 * Keep the checkout coupon list useful and deterministic. Store coupons with
 * the same discount and near-identical thresholds are one offer, so keep the
 * higher threshold (for example 350-30 and 399-30 -> 399-30). Product
 * coupons are kept separate because their product scopes can differ.
 */
export function prepareCheckoutCoupons(coupons, selectedIds = []) {
  const rows = Array.isArray(coupons) ? coupons.filter(Boolean) : []
  const selected = new Set((Array.isArray(selectedIds) ? selectedIds : []).map(String))
  const result = []
  const grouped = []
  const exactOffers = new Map()
  rows.forEach((coupon, index) => {
    const id = couponId(coupon)
    const minimum = couponMinimum(coupon)
    const amount = couponAmount(coupon)
    const type = couponType(coupon)
    const isSelected = id != null && selected.has(String(id))
    const entry = { coupon, index, minimum, amount, type, isSelected }
    const key = couponOfferKey(coupon, amount, minimum, type)
    const existing = exactOffers.get(key)
    if (existing) {
      // Different user-coupon IDs can represent the same offer. Keep one card,
      // preferring the currently selected record so it remains visible.
      if (isSelected && !existing.isSelected) exactOffers.set(key, entry)
      return
    }
    exactOffers.set(key, entry)
  })
  exactOffers.forEach(({ coupon, index, minimum, amount, type, isSelected }) => {
    // Product coupons with the same product scope are also mutually
    // exclusive. Keep one visual offer for them just like store coupons;
    // coupons for different products remain separate cards.
    const scope = couponScopeKey(coupon)
    const duplicate = grouped.find(item => item.type === type && item.amount === amount && item.scope === scope && Math.abs(item.minimum - minimum) <= 5000)
    if (duplicate) {
      // Keep one card for near-duplicate store offers. If the customer has
      // selected one of the records, retain that record instead of rendering
      // the selected and unselected copies side by side.
      if (shouldReplaceCoupon(duplicate.entry, { isSelected, minimum })) {
        duplicate.entry = { coupon, index, minimum, amount, isSelected }
      }
      return
    }
    const entry = { coupon, index, minimum, amount, isSelected }
    grouped.push({ type, scope, amount, minimum, entry })
  })
  result.push(...grouped.map(item => item.entry))
  return result
    .sort((left, right) => {
      if (left.isSelected !== right.isSelected) return left.isSelected ? -1 : 1
      if ((left.minimum === 0) !== (right.minimum === 0)) return left.minimum === 0 ? -1 : 1
      if (left.minimum !== right.minimum) return left.minimum - right.minimum
      return right.amount - left.amount || left.index - right.index
    })
    .map(item => item.coupon)
}

