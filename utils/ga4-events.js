const META_TO_GA4 = Object.freeze({
  ViewContent: 'view_item',
  AddToCart: 'add_to_cart',
  InitiateCheckout: 'begin_checkout',
  AddPaymentInfo: 'add_payment_info',
  Purchase: 'purchase'
})

function numericValue(value) {
  const number = Number(value)
  return Number.isFinite(number) && number >= 0 ? number : undefined
}

export function facebookEventToGa4(eventName, parameters = {}) {
  const ga4Name = META_TO_GA4[eventName]
  if (!ga4Name) return null
  parameters = parameters && typeof parameters === 'object' ? parameters : {}
  if (ga4Name === 'purchase' && !String(parameters.transaction_id || '').trim()) return null

  const eventParameters = {}
  if (parameters.currency) eventParameters.currency = parameters.currency
  if (parameters.payment_type) eventParameters.payment_type = String(parameters.payment_type)
  if (parameters.transaction_id != null && String(parameters.transaction_id)) {
    eventParameters.transaction_id = String(parameters.transaction_id)
  }

  const value = numericValue(parameters.value)
  if (value !== undefined) eventParameters.value = value

  const contents = Array.isArray(parameters.contents)
    ? parameters.contents.map(item => {
      const id = item && (item.id || item.product_id || item.content_id)
      if (id == null) return null
      const price = numericValue(item.item_price != null ? item.item_price : item.price)
      const itemQuantity = numericValue(item.quantity)
      return {
        item_id: String(id),
        ...(item.name || item.item_name ? { item_name: item.name || item.item_name } : {}),
        ...(price !== undefined ? { price } : {}),
        ...(itemQuantity !== undefined ? { quantity: itemQuantity } : {})
      }
    }).filter(Boolean)
    : []
  const ids = Array.isArray(parameters.content_ids)
    ? parameters.content_ids
    : parameters.content_id != null
      ? String(parameters.content_id).split(',')
      : []
  const names = typeof parameters.content_name === 'string'
    ? parameters.content_name.split(',').map(name => name.trim())
    : []
  const quantity = numericValue(parameters.num_items)

  if (contents.length) {
    eventParameters.items = contents
  } else if (ids.length) {
    eventParameters.items = ids.map((id, index) => ({
      item_id: String(id),
      ...(names[index] ? { item_name: names[index] } : {}),
      ...(ids.length === 1 && quantity !== undefined ? { quantity } : {})
    }))
  }

  return { name: ga4Name, parameters: eventParameters }
}
