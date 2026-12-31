export const parseObject = (value, fallback = {}) => {
  if (value && typeof value === 'object') return value
  try { return JSON.parse(value) || fallback } catch (_) { return fallback }
}

export const normalizeSocialAccounts = (profile = {}) => {
  const accounts = parseObject(profile.social_accounts, [])
  if (Array.isArray(accounts) && accounts.length) return accounts.filter((item) => item && typeof item === 'object').map((item) => ({
    platform: String(item.platform || '').trim(), url: String(item.url || '').trim(),
    followers: item.followers === null || item.followers === undefined ? '' : String(item.followers)
  }))
  return profile.channel || profile.social_media_link
    ? [{ platform: profile.channel || '', url: profile.social_media_link || '', followers: '' }] : []
}

export const validSocialAccounts = (channels, accounts) => Array.isArray(channels) && channels.length > 0 && channels.length <= 10 &&
  channels.every((channel) => typeof channel === 'string' && channel.trim().length > 0 && channel.trim().length <= 64) &&
  Array.isArray(accounts) && accounts.length > 0 && accounts.length <= 10 && accounts.every((item) => {
    if (!item || !String(item.platform || '').trim() || String(item.platform).length > 64 || String(item.url || '').length > 255) return false
    try { const url = new URL(item.url); if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) return false } catch (_) { return false }
    return item.followers === '' || item.followers === null || item.followers === undefined || (/^\d+$/.test(String(item.followers)) && Number(item.followers) <= 999999999)
  })

export const normalizePayoutProfile = (profile = {}) => {
  const value = parseObject(profile.payout_profile)
  return { account_name: value.account_name || '', account_number: value.account_number || '',
    bank_name: value.bank_name || '', rfc: value.rfc || '', payment_method: '银行卡' }
}

export const validPayoutProfile = (value) => !!String(value.account_name || '').trim() && /^\d{18}$/.test(String(value.account_number || ''))

export const commissionStatus = (order) => {
  const explicit = ['unpaid', 'pending', 'available', 'payout_pending', 'paid', 'frozen', 'reversed']
  if (explicit.includes(order.commission_status)) return order.commission_status
  // settle_status=2 is paid and awaiting settlement, not an abnormal freeze.
  return ({ 0: 'unpaid', 1: 'available', 2: 'pending', 3: 'reversed' })[Number(order.settle_status)] || 'pending'
}

export const normalizeOrderItems = (order) => {
  const items = parseObject(order.items || order.products, [])
  if (!Array.isArray(items)) return []
  return items.map((item) => ({ ...item, product_id: item.product_id || item.id,
    name: item.name || item.store_name || item.product_name || '', image: item.image || '',
    quantity: Number(item.quantity || item.product_num || 1), unit_price: Number(item.unit_price || item.price || 0),
    commission: item.commission === null || item.commission === undefined ? null : Number(item.commission),
    commission_base: item.commission_base === null || item.commission_base === undefined ? null : Number(item.commission_base)
  }))
}
