import {
  clearAffiliateSession,
  getAffiliateToken,
  resolveMallUserId,
  setAffiliateSession
} from '@/utils/affiliate-auth'
import { normalizeSample, normalizeSampleTracking } from '@/utils/affiliate-samples'
import { commissionStatus, normalizeOrderItems, normalizeSocialAccounts, normalizePayoutProfile } from '@/utils/affiliate-creator'

export const PROFILE_STATUS = {
  NONE: 'none',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  DISABLED: 'disabled'
}

export const LINK_TYPE = {
  HOME: 1,
  CATEGORY: 2,
  PRODUCT: 3
}

const PROFILE_STATUS_MAP = {
  '-1': PROFILE_STATUS.REJECTED,
  0: PROFILE_STATUS.PENDING,
  1: PROFILE_STATUS.APPROVED,
  2: PROFILE_STATUS.DISABLED,
  3: PROFILE_STATUS.DISABLED
}

const hasOwn = (value, key) => Object.prototype.hasOwnProperty.call(value, key)

const isApiEnvelope = (value) => {
  if (!value || typeof value !== 'object' || !hasOwn(value, 'status')) return false
  const status = Number(value.status)
  return Number.isFinite(status) && status >= 100 && (hasOwn(value, 'data') || hasOwn(value, 'message'))
}

const toNumber = (value, fallback = 0) => {
  const number = Number(value)
  return Number.isFinite(number) ? number : fallback
}
const MANUAL_WITHDRAW_MIN = 1000

const unwrapResponse = (response) => {
  const body = isApiEnvelope(response && response.data)
    ? response.data
    : response

  if (!body || Number(body.status) !== 200) {
    throw new Error((body && body.message) || 'Request failed')
  }

  return body
}

export const getAffiliateErrorMessage = (error, fallback = '') => {
  if (typeof error === 'string') return error
  if (error && error.response && error.response.data && error.response.data.message) {
    return error.response.data.message
  }
  if (error && error.message) return error.message
  return fallback
}

export const normalizeProfile = (data) => {
  if (!data || Array.isArray(data) || !Object.keys(data).length) {
    return {
      status: PROFILE_STATUS.NONE,
      commission_rate: 0
    }
  }

  return {
    ...data,
    status: PROFILE_STATUS_MAP[String(data.status)] || PROFILE_STATUS.NONE,
    social_accounts: normalizeSocialAccounts(data),
    channels: Array.isArray(data.channels) ? data.channels : [data.channel].filter(Boolean),
    payout_profile: normalizePayoutProfile(data),
    commission_rate: toNumber(data.commission_rate),
    reject_reason: data.cause || ''
  }
}

export const normalizeLink = (data) => {
  const linkType = toNumber(data.link_type)
  return {
    ...data,
    id: data.influencer_link_id,
    link_type: linkType,
    target_id: toNumber(data.type_id),
    commission_rate: toNumber(data.commission_rate),
    url: data.ref_url || '',
    active: Number(data.status) === 1,
    created_at: data.create_time || '',
    visit_count: toNumber(data.visit_count),
    visitor_count: toNumber(data.visitor_count),
    cart_count: toNumber(data.cart_count),
    cart_num: toNumber(data.cart_num),
    order_count: toNumber(data.order_count),
    pay_order_count: toNumber(data.pay_order_count),
    unpay_order_count: toNumber(data.unpay_order_count),
    pay_price: toNumber(data.pay_price),
    pay_amount: toNumber(data.pay_amount),
    unpay_amount: toNumber(data.unpay_amount),
    conversion_rate: toNumber(data.conversion_rate),
    refund_order_count: toNumber(data.refund_order_count),
    refund_amount: toNumber(data.refund_amount),
    commission_money: toNumber(data.commission_money)
  }
}

const normalizeApplicationPayload = (payload, userId) => ({
  user_id: toNumber(userId),
  name: String(payload.name || '').trim(),
  email: String(payload.email || '').trim().toLowerCase(),
  password: String(payload.password || ''),
  phone: String(payload.phone || '').trim(),
  country: String(payload.country || '').trim(),
  channel: String(payload.channel || '').trim(),
  social_media_link: String(payload.social_media_link || '').trim()
})

const normalizeProfilePayload = (payload) => {
  return {
    name: String(payload.name || '').trim(),
    phone: String(payload.phone || '').trim(),
    country: String(payload.country || '').trim(),
    channel: String(payload.channel || '').trim(),
    social_media_link: String(payload.social_media_link || '').trim(),
    channels: payload.channels, social_accounts: payload.social_accounts
  }
}

const normalizeLinkPayload = (payload) => ({
  utm_source: String(payload.utm_source || '').trim(),
  link_type: toNumber(payload.link_type),
  type_id: toNumber(payload.link_type) === LINK_TYPE.HOME ? 0 : toNumber(payload.type_id)
})

const normalizePerformance = (item) => ({
    ...item,
    visit_count: toNumber(item.visit_count),
    visitor_count: toNumber(item.visitor_count),
    cart_count: toNumber(item.cart_count),
    cart_num: toNumber(item.cart_num),
    order_count: toNumber(item.order_count),
    pay_order_count: toNumber(item.pay_order_count),
    pay_amount: toNumber(item.pay_amount),
    refund_order_count: toNumber(item.refund_order_count),
    refund_amount: toNumber(item.refund_amount),
    commission_money: toNumber(item.commission_money),
    conversion_rate: toNumber(item.conversion_rate)
})
const PERFORMANCE_FIELDS = ['visit_count', 'visitor_count', 'cart_count', 'cart_num', 'order_count',
  'pay_order_count', 'pay_amount', 'refund_order_count', 'refund_amount', 'commission_money', 'conversion_rate']

const extractList = (data) => {
  if (Array.isArray(data)) return data
  return Array.isArray(data && data.list) ? data.list : []
}

const normalizePagination = (params = {}) => ({
  page: Math.max(1, Math.trunc(toNumber(params.page, 1))),
  limit: Math.min(100, Math.max(1, Math.trunc(toNumber(params.limit, 20))))
})

const normalizePage = (data, mapper, pagination) => {
  const list = extractList(data).map(mapper)
  return {
    list,
    count: Math.max(list.length, toNumber(data && data.count, list.length)),
    ...pagination
  }
}

const normalizeOrderStatus = (value) => {
  const semanticStatuses = new Set([
    'unpaid',
    'paid',
    'refunded',
    'part_refunded'
  ])
  if (typeof value === 'string' && semanticStatuses.has(value)) return value

  switch (toNumber(value, 0)) {
    case 3:
      return 'refunded'
    case 0:
      return 'unpaid'
    default:
      return 'paid'
  }
}

const normalizeOrder = (data) => {
  const commissionBase = hasOwn(data, 'commission_base')
    ? toNumber(data.commission_base)
    : toNumber(data.pay_price) - toNumber(data.total_postage)
  const rawOrderStatus = hasOwn(data, 'order_status') ? data.order_status : data.paid
  const hasOrderStatus = rawOrderStatus !== undefined && rawOrderStatus !== null && rawOrderStatus !== ''

  return {
    ...data,
    id: data.influencer_order_id || data.id || data.order_id || data.order_sn,
    order_no: data.order_sn || data.order_no || String(data.order_id || ''),
    link_type: toNumber(data.link_type),
    target_id: toNumber(
      data.type_id || data.target_id || String(data.product_id || '').split(',')[0]
    ),
    utm_source: data.utm_source || data.channel || '',
    commission_base: commissionBase,
    commission_rate: toNumber(data.commission_rate),
    commission: toNumber(data.commission_money || data.commission),
    order_status: hasOrderStatus ? normalizeOrderStatus(rawOrderStatus) : '',
    commission_status: commissionStatus(data),
    items: normalizeOrderItems(data),
    order_amount: toNumber(data.customer_paid_amount ?? data.pay_price ?? data.order_amount),
    freight_amount: toNumber(data.freight_amount ?? data.total_postage),
    refund_amount: hasOwn(data, 'refund_amount') ? toNumber(data.refund_amount) : null,
    created_at: data.create_time || data.created_at || '',
    settled_at: data.settle_time || data.settled_at || ''
  }
}

const normalizeBill = (data) => {
  const type = toNumber(data.type)
  const amount = toNumber(data.amount)
  const signedAmount = type === 1 ? amount : -Math.abs(amount)

  return {
    ...data,
    id: data.influencer_bill_id || data.id,
    type: type === 1 ? 'commission_release' : (type === 2 ? 'withdrawal_payment' : 'refund_reversal'),
    order_no: data.order_sn || data.order_no || String(data.link_id || ''),
    amount: signedAmount,
    balance: toNumber(data.balance),
    created_at: data.create_time || data.created_at || ''
  }
}

const normalizeWithdrawalStatus = (value, financialStatus) => {
  if (toNumber(financialStatus) === 1) return 'paid'
  if (toNumber(value) === -1) return 'rejected'
  if (toNumber(value) === 1) return 'reviewing'
  return 'submitted'
}

const normalizeVoucherList = (value) => {
  if (Array.isArray(value)) return value.filter(Boolean)
  if (typeof value === 'string') return value.split(',').map((item) => item.trim()).filter(Boolean)
  return []
}

const normalizeWithdrawal = (data) => {
  const paid = toNumber(data.financial_status) === 1
  let account = data.influencer_account
  if (typeof account === 'string') {
    try {
      account = JSON.parse(account)
    } catch (error) {
      account = null
    }
  }
  const accountNumber = account && (account.bank_code || account.account_number)
  return {
    ...data,
    id: data.influencer_financial_id || data.id || data.financial_sn,
    amount: toNumber(data.money || data.amount),
    status: normalizeWithdrawalStatus(data.status, data.financial_status),
    apply_at: data.create_time || data.apply_at || '',
    paid_at: paid ? (data.payment_recorded_at || data.transfer_time || data.paid_at || '') : '',
    account_name: (account && account.name) || '',
    bank_name: (account && account.bank) || '',
    account_number: accountNumber ? String(accountNumber) : '',
    account_tail: accountNumber ? String(accountNumber).replace(/\D/g, '').slice(-4) : '',
    vouchers: normalizeVoucherList(data.image || data.voucher),
    financial_sn: data.financial_sn || '',
    allocations: Array.isArray(data.allocations) ? data.allocations : [],
    unattributed_amount: data.unattributed_amount == null ? toNumber(data.money || data.amount) : toNumber(data.unattributed_amount)
  }
}

const normalizeWithdrawalPayload = (amount, payout = {}) => ({
  money: toNumber(amount),
  account_name: String(payout.account_name || '').trim(),
  bank_name: String(payout.bank_name || '').trim(),
  account_number: String(payout.account_number || '').trim(),
  payment_method: String(payout.payment_method || '').trim()
})

const isAffiliateAuthError = (error) => {
  const status = error && error.response && error.response.status
  if (status === 401 || status === 403) return true

  const message = getAffiliateErrorMessage(error)
  return /(无效的?\s*token|token\s*已过期|请登录|invalid\s*token|token\s*(?:has\s*)?expired|please\s+log\s*in|please\s+login|inicie\s+sesi[oó]n|账号不存在)/i.test(message)
}

const createSessionRequiredError = () => {
  const error = new Error('Affiliate login required')
  error.code = 'AFFILIATE_SESSION_REQUIRED'
  return error
}

export const createAffiliateApi = ($axios, $cookies, mallUser) => {
  const mallUserId = typeof mallUser === 'object' ? resolveMallUserId(mallUser) : mallUser
  const hasSession = () => !!getAffiliateToken($cookies, mallUserId)

  const protectedRequest = async (request) => {
    if (!hasSession()) throw createSessionRequiredError()

    try {
      return unwrapResponse(await request())
    } catch (error) {
      if (isAffiliateAuthError(error)) clearAffiliateSession($cookies)
      throw error
    }
  }

  const fetchProfile = async () => {
    const response = await protectedRequest(() => $axios.get('/api/influencer/info', { affiliateAuth: true }))
    return normalizeProfile(response.data)
  }

  const fetchPerformancePage = async (params = {}) => {
    const pagination = normalizePagination(params)
    const date = ['today', 'yesterday', 'lately7', 'lately30', 'month', 'year'].includes(params.date)
      ? params.date : ''
    const response = await protectedRequest(() => $axios.get('/api/influencer/link/perf', {
      params: { ...pagination, ...(date ? { date } : {}) },
      affiliateAuth: true
    }))
    return normalizePage(response.data, normalizePerformance, pagination)
  }

  return {
    hasSession,

    clearSession() {
      clearAffiliateSession($cookies)
    },

    async loginWithPassword(payload) {
      const response = unwrapResponse(await $axios.post('/api/influencer/pswLogin', {
        email: String(payload.email || '').trim().toLowerCase(),
        password: String(payload.password || '')
      }, { skipAuth: true }))
      const data = response.data || {}

      if (!data.token) throw new Error('Affiliate token missing from login response')
      setAffiliateSession($cookies, data.token, mallUserId)
      return data
    },

    async sendEmailCode(email) {
      return unwrapResponse(await $axios.post('/api/influencer/emailCode', {
        email: String(email || '').trim().toLowerCase(),
        type: 'login'
      }, { skipAuth: true }))
    },

    async loginWithEmailCode(payload) {
      const response = unwrapResponse(await $axios.post('/api/influencer/emailLogin', {
        email: String(payload.email || '').trim().toLowerCase(),
        code: String(payload.code || '').trim()
      }, { skipAuth: true }))
      const data = response.data || {}

      if (!data.token) throw new Error('Affiliate token missing from login response')
      setAffiliateSession($cookies, data.token, mallUserId)
      return data
    },

    async logout() {
      try {
        if (hasSession()) {
          await protectedRequest(() => $axios.post('/api/influencer/loginOut', null, { affiliateAuth: true }))
        }
      } finally {
        clearAffiliateSession($cookies)
      }
    },

    fetchProfile,

    async submitApplication(payload) {
      if (!mallUserId) throw new Error('Mall user ID is required')
      return unwrapResponse(await $axios.post(
        '/api/influencer/apply',
        normalizeApplicationPayload(payload, mallUserId),
        { skipAuth: true }
      ))
    },

    async updateProfile(payload) {
      const data = normalizeProfilePayload(payload)
      await protectedRequest(() => $axios.post(
        '/api/influencer/edit',
        data,
        { affiliateAuth: true }
      ))
      return fetchProfile()
    },

    async fetchLinks(params = {}) {
      const pagination = normalizePagination(params)
      const [response, performance] = await Promise.all([
        protectedRequest(() => $axios.get('/api/influencer/link/lst', {
          params: pagination,
          affiliateAuth: true
        })),
        fetchPerformancePage(pagination)
      ])
      const result = normalizePage(response.data, normalizeLink, pagination)
      const byId = new Map(performance.list.map(item => [String(item.influencer_link_id), item]))
      result.list = result.list.map(link => {
        const metrics = byId.get(String(link.id))
        const values = {}
        PERFORMANCE_FIELDS.forEach(key => { values[key] = metrics ? metrics[key] : null })
        return { ...link, ...values, performance_available: !!metrics }
      })
      return result
    },

    async fetchPerformance(params = {}) {
      const pagination = normalizePagination({ page: params.page || 1, limit: params.limit || 100 })
      const fetchPage = (page) => fetchPerformancePage({ ...params, ...pagination, page })
      const firstPage = await fetchPage(pagination.page)
      const pageCount = Math.ceil(firstPage.count / pagination.limit)
      if (pageCount <= pagination.page) return firstPage.list
      const remainingPages = await Promise.all(Array.from({ length: pageCount - pagination.page }, (_, index) =>
        fetchPage(pagination.page + index + 1)
      ))
      return firstPage.list.concat(...remainingPages.map((page) => page.list))
    },

    async fetchKpi(params = {}) {
      const pagination = normalizePagination(params)
      const response = await protectedRequest(() => $axios.get('/api/influencer/link/kpi', {
        params: pagination,
        affiliateAuth: true
      }))
      return normalizePage(response.data, normalizePerformance, pagination)
    },

    async fetchOrders(params = {}) {
      const pagination = normalizePagination(params)
      const date = ['lately7', 'lately30'].includes(params.date) ? params.date : ''
      const response = await protectedRequest(() => $axios.get('/api/influencer/order/lst', {
        params: { ...pagination, ...(date ? { date } : {}) },
        affiliateAuth: true
      }))
      return normalizePage(response.data, normalizeOrder, pagination)
    },

    async fetchAllOrders(params = {}) {
      const limit = 100
      const first = await this.fetchOrders({ ...params, page: 1, limit })
      const pageCount = Math.ceil(first.count / limit)
      if (pageCount <= 1) return first.list
      const remaining = await Promise.all(Array.from({ length: pageCount - 1 }, (_, index) =>
        this.fetchOrders({ ...params, page: index + 2, limit })
      ))
      return first.list.concat(...remaining.map((page) => page.list))
    },

    async fetchOrderDetail(id) {
      const response = await protectedRequest(() => $axios.get(`/api/influencer/order/detail/${id}`, { affiliateAuth: true }))
      return normalizeOrder(response.data)
    },

    async savePayoutProfile(payload) {
      await protectedRequest(() => $axios.post('/api/influencer/payout', payload, { affiliateAuth: true }))
      return fetchProfile()
    },

    async fetchSampleProducts(params = {}) {
      const pagination = normalizePagination(params)
      const response = await protectedRequest(() => $axios.get('/api/influencer/sample/products', {
        params: { ...pagination, keyword: params.keyword || '' },
        affiliateAuth: true
      }))
      return normalizePage(response.data, (item) => ({
        ...item,
        product_id: toNumber(item.product_id),
        price: toNumber(item.price),
        stock: toNumber(item.stock),
        store_name: item.store_name || '',
        image: item.image || ''
      }), pagination)
    },

    async fetchSampleApplications(params = {}) {
      const pagination = normalizePagination(params)
      const status = [0, 1, 2, 3, 4, 5].includes(Number(params.status)) && params.status !== '' && params.status != null
        ? { status: Number(params.status) } : {}
      const response = await protectedRequest(() => $axios.get('/api/influencer/sample/list', {
        params: { ...pagination, ...status },
        affiliateAuth: true
      }))
      return normalizePage(response.data, normalizeSample, pagination)
    },

    async fetchSampleDetail(applicationId) {
      const response = await protectedRequest(() => $axios.get(`/api/influencer/sample/detail/${applicationId}`, { affiliateAuth: true }))
      return normalizeSample(response.data)
    },

    async applyForSample(payload) {
      return protectedRequest(() => $axios.post('/api/influencer/sample/apply', {
        product_id: toNumber(payload.product_id),
        address_id: toNumber(payload.address_id),
        quantity: toNumber(payload.quantity, 1),
        remark: String(payload.remark || '').trim()
      }, { affiliateAuth: true }))
    },

    async cancelSample(applicationId) {
      return protectedRequest(() => $axios.post(`/api/influencer/sample/cancel/${applicationId}`, null, { affiliateAuth: true }))
    },

    async receiveSample(applicationId) {
      return protectedRequest(() => $axios.post(`/api/influencer/sample/receive/${applicationId}`, null, { affiliateAuth: true }))
    },

    async fetchSampleTracking(applicationId) {
      const response = await protectedRequest(() => $axios.get(`/api/influencer/sample/tracking/${applicationId}`, { affiliateAuth: true }))
      return normalizeSampleTracking(response.data)
    },

    async fetchFinance(params = {}) {
      const ledgerPagination = normalizePagination({ page: params.ledgerPage, limit: params.limit })
      const withdrawalPagination = normalizePagination({ page: params.withdrawalPage, limit: params.limit })
      const [profileResponse, billResponse, financialResponse, commissionResponse] = await Promise.all([
        protectedRequest(() => $axios.get('/api/influencer/info', { affiliateAuth: true })),
        protectedRequest(() => $axios.get('/api/influencer/bill/lst', {
          params: ledgerPagination,
          affiliateAuth: true
        })),
        protectedRequest(() => $axios.get('/api/influencer/financial/lst', {
          params: withdrawalPagination,
          affiliateAuth: true
        })),
        protectedRequest(() => $axios.get('/api/influencer/order/lst', { params: ledgerPagination, affiliateAuth: true }))
      ])
      const profile = profileResponse.data || {}
      const balance = toNumber(profile.balance)
      const pendingWithdrawal = toNumber(profile.pending_withdrawal)
      const available = hasOwn(profile, 'withdrawable_balance')
        ? toNumber(profile.withdrawable_balance)
        : Math.max(0, balance - pendingWithdrawal)
      const frozen = toNumber(profile.frozen_balance)
      const withdrawn = toNumber(profile.withdrawn)
      const financeFields = [
        'total_promotion_money',
        'total_freight',
        'cumulative_refund',
        'total_commission_amount',
        'total_commission',
        'cumulative_refund_commission',
        'unpaid_order_amount',
        'unpaid_commission'
      ].reduce((result, key) => {
        result[key] = toNumber(profile[key])
        return result
      }, {})
      const ledgerPage = normalizePage(billResponse.data, normalizeBill, ledgerPagination)
      const withdrawalPage = normalizePage(financialResponse.data, normalizeWithdrawal, withdrawalPagination)

      return {
        summary: {
          available,
          frozen,
          withdrawn,
          pending_withdrawal: pendingWithdrawal,
          commission_balance: balance + frozen,
          ...financeFields,
          min_withdraw: MANUAL_WITHDRAW_MIN
        },
        payoutProfile: normalizePayoutProfile(profile),
        commissions: normalizePage(commissionResponse.data, normalizeOrder, ledgerPagination).list,
        commissionCount: toNumber(commissionResponse.data && commissionResponse.data.count),
        ledger: ledgerPage.list,
        ledgerCount: ledgerPage.count,
        withdrawals: withdrawalPage.list,
        withdrawalCount: withdrawalPage.count
      }
    },

    async requestWithdrawal(amount, payout) {
      const data = normalizeWithdrawalPayload(amount, payout)
      return protectedRequest(() => $axios.post(
        '/api/influencer/financial/add',
        data,
        { affiliateAuth: true }
      ))
    },

    async addLink(payload, influencerId) {
      const normalizedPayload = normalizeLinkPayload(payload)
      const data = {
        ...normalizedPayload,
        influencer_id: toNumber(influencerId)
      }
      if (!data.influencer_id) throw new Error('Influencer ID is required')
      return protectedRequest(() => $axios.post('/api/influencer/link/add', data, { affiliateAuth: true }))
    },

    async updateLink(id, payload) {
      const data = normalizeLinkPayload(payload)
      return protectedRequest(() => $axios.post(
        `/api/influencer/link/edit/${id}`,
        data,
        { affiliateAuth: true }
      ))
    },

    async disableLink(id) {
      return protectedRequest(() => $axios.delete(`/api/influencer/link/delete/${id}`, { affiliateAuth: true }))
    }
  }
}
