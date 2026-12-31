// Keep checkout calculations in cents. Product savings and coupon deductions
// are separate: the server's order_price has already had coupons deducted.
export function toCents(value) {
  const amount = Number(value)
  return Number.isFinite(amount) ? Math.round((amount + Number.EPSILON) * 100) : 0
}

function hasAmount(value) {
  return value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value))
}

export function formatCheckoutMoney(cents) {
  return 'MXN$' + (Number(cents || 0) / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

export function checkoutDepositCents(payable, rate) {
  return Math.round(payable * rate / 100)
}

export function checkoutLinePrice(line = {}, orderClass = 1) {
  const attr = line.productAttr || {}
  const product = line.product || {}
  const quantity = Math.max(0, Number(line.cart_num) || 0)
  let price = attr.price
  if (Number(line.order_class || orderClass) !== 1) {
    price = attr.i_price
  } else if (Number(line.product_type) === 2) {
    price = (line.productPresellAttr || {}).presell_price
  } else if (Number(line.product_type) === 3) {
    price = (line.productAssistAttr || {}).assist_price
  } else if (Number(line.product_type) === 4) {
    price = (line.activeSku || {}).active_price
  }
  if (!hasAmount(price)) price = hasAmount(attr.price) ? attr.price : product.price
  const subtotal = hasAmount(line.total_price) ? toCents(line.total_price) : toCents(price) * quantity
  const unit = quantity ? Math.round(subtotal / quantity) : toCents(price)
  const hasOriginal = (hasAmount(attr.ot_price) && Number(attr.ot_price) > 0) ||
    (hasAmount(product.ot_price) && Number(product.ot_price) > 0)
  const originalUnit = Math.max(unit, toCents(hasAmount(attr.ot_price) && Number(attr.ot_price) > 0
    ? attr.ot_price
    : hasAmount(product.ot_price) && Number(product.ot_price) > 0 ? product.ot_price : unit / 100))
  return {
    quantity,
    unit,
    originalUnit,
    subtotal,
    original: hasOriginal ? Math.max(subtotal, originalUnit * quantity) : subtotal,
    name: product.store_name || '',
    sku: attr.sku || line.sku || '',
    productId: line.product_id || product.product_id
  }
}

function isTrue(value) {
  return value === true || value === 1 || value === '1'
}

export function appliedCouponIds(merchant = {}) {
  const ids = (merchant.order || {}).useCouponIds
  if (Array.isArray(ids)) return ids.slice()
  return (merchant.coupon || []).filter(coupon => isTrue(coupon.checked)).map(coupon => coupon.coupon_user_id)
}

export function normalizeCouponState(state = {}) {
  return Object.keys(state).sort().reduce((result, key) => {
    // An absent merchant key means automatic coupons; [] explicitly opts out.
    result[key] = Array.isArray(state[key]) ? state[key].map(String).sort() : []
    return result
  }, {})
}

function couponType(coupon) {
  return Number(coupon.coupon && coupon.coupon.type != null ? coupon.coupon.type : coupon.type || 0)
}

function couponTitle(coupon = {}) {
  const title = coupon.coupon_title || (coupon.coupon || {}).title || ''
  // Some legacy responses contain the machine-translated "Completo" label.
  // It is not a coupon name and must never be shown to shoppers.
  return /completo/i.test(String(title)) ? '' : String(title).trim()
}

export function toggleCheckoutCoupon(merchant, selected, couponId) {
  if (selected.some(id => String(id) === String(couponId))) {
    return selected.filter(id => String(id) !== String(couponId))
  }
  const coupons = merchant.coupon || []
  const next = coupons.find(coupon => String(coupon.coupon_user_id) === String(couponId))
  if (!next) return selected.slice()
  const scope = coupon => (coupon.product || []).map(product => String(product.product_id))
  const retained = selected.filter(id => {
    const current = coupons.find(coupon => String(coupon.coupon_user_id) === String(id))
    if (!current) return false
    if (!couponType(next)) return couponType(current) > 0
    if (!couponType(current)) return true
    const nextScope = scope(next)
    const currentScope = scope(current)
    // Product coupons can coexist on different products. Replace competing
    // coupons for the same product so the newly clicked coupon can win.
    return nextScope.length > 0 && currentScope.length > 0 &&
      !nextScope.some(productId => currentScope.includes(productId))
  })
  return retained.concat(couponId)
}

export function canApplyCheckoutCoupon(merchant, coupon, orderClass = 1) {
  if (appliedCouponIds(merchant).some(id => String(id) === String(coupon.coupon_user_id))) return true
  const order = merchant.order || {}
  const minimum = toCents(coupon.use_min_price)
  const type = couponType(coupon)
  if (type > 0) {
    // For product coupons the server flag includes product scope and threshold.
    return !isTrue(coupon.disabled)
  }
  // The server also disables alternate store coupons merely because one is
  // selected. They must remain switchable when their own threshold is met.
  const eligible = hasAmount(order.valid_total_price) ? toCents(order.valid_total_price)
    : (merchant.list || []).reduce((sum, line) => sum + (Number(line.product_type) > 0 ? 0 : checkoutLinePrice(line, orderClass).subtotal), 0)
  return eligible > 0 && eligible >= minimum
}

export function buildCheckoutPricing(response = {}) {
  const merchants = Array.isArray(response.order) ? response.order : []
  const lines = []
  const couponGroups = []
  let subtotal = 0
  let original = 0
  let linesSubtotal = 0
  let hasMerchantCouponAmounts = true
  merchants.forEach((merchant, merchantIndex) => {
    const order = merchant.order || {}
    if (!hasAmount(order.coupon_price)) hasMerchantCouponAmounts = false
    const merchantLines = (merchant.list || []).map((line, index) => ({
      ...checkoutLinePrice(line, response.order_class),
      key: merchantIndex + ':' + index,
      merchant: merchant.mer_name || ''
    }))
    lines.push(...merchantLines)
    const lineSum = merchantLines.reduce((sum, line) => sum + line.subtotal, 0)
    linesSubtotal += lineSum
    subtotal += hasAmount(order.total_price) ? toCents(order.total_price) : lineSum
    original += merchantLines.reduce((sum, line) => sum + line.original, 0)
    const ids = appliedCouponIds(merchant).map(String)
    const selected = (merchant.coupon || []).filter(coupon => ids.includes(String(coupon.coupon_user_id)))
    if (toCents(order.coupon_price) > 0) {
      couponGroups.push({
        key: String(merchant.mer_id || merchantIndex),
        name: merchant.mer_name || '',
        amount: toCents(order.coupon_price),
        coupons: selected.map(coupon => ({
          id: coupon.coupon_user_id,
          title: couponTitle(coupon),
          minimum: toCents(coupon.use_min_price)
        }))
      })
    }
  })
  const coupons = hasAmount(response.order_coupon_price) ? toCents(response.order_coupon_price)
    : couponGroups.reduce((sum, group) => sum + group.amount, 0)
  const couponDetailsMatch = !hasMerchantCouponAmounts || couponGroups.reduce((sum, group) => sum + group.amount, 0) === coupons
  const shipping = toCents(response.postage_price)
  const payable = toCents(response.total_price)
  const difference = subtotal - coupons + shipping - payable
  // Some servers report available point savings without actually deducting
  // them. Show points only when they are reflected in the payable amount.
  const points = isTrue(response.useIntegral) && difference > 0 && difference === toCents(response.order_total_integral_price)
    ? difference : 0
  return {
    lines,
    couponGroups,
    original,
    hasOriginal: lines.some(line => line.original > line.subtotal),
    subtotal,
    productSavings: original - subtotal,
    coupons,
    shipping,
    points,
    payable,
    consistent: merchants.length > 0 && hasAmount(response.total_price) && couponDetailsMatch && linesSubtotal === subtotal && original >= subtotal &&
      coupons >= 0 && payable >= 0 && subtotal - coupons + shipping - points === payable
  }
}
