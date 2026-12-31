<template>
  <div class="affiliate-page affiliate-promote">
    <AffNav :title="$t('affiliate.promote_title')" />

    <div v-if="loadError" class="bg-white rounded-lg border border-red-100 px-6 py-10 text-center">
      <span class="el-icon-warning-outline text-4xl text-red-300 block mb-3"></span>
      <p class="text-sm text-gray-500 mb-5">{{ loadError }}</p>
      <button class="btn-secondary w-full lg:w-auto" @click="loadPage">{{ $t('affiliate.retry') }}</button>
    </div>

    <div v-else-if="loading" v-loading="true" class="bg-white rounded-lg border border-gray-200 h-48"></div>

    <div v-else-if="!isApproved" class="bg-white rounded-lg border border-gray-200 px-6 py-10 text-center">
      <span class="el-icon-warning text-4xl text-amber-400 block mb-3"></span>
      <p class="text-sm text-gray-500 mb-5">{{ $t('affiliate.unauthorized') }}</p>
      <button class="btn-primary w-full lg:w-auto" @click="$router.push('/user/affiliate_apply')">{{ $t('affiliate.go_apply') }}</button>
    </div>

    <template v-else>
      <div class="bg-white rounded-lg border border-gray-200 mb-4">
        <div class="px-4 lg:px-5 py-4 border-b border-gray-100">
          <p class="text-sm font-semibold text-gray-800">{{ $t('affiliate.create_link') }}</p>
        </div>
        <el-form label-position="top" size="small" class="px-4 lg:px-5 py-4">
          <el-form-item :label="$t('affiliate.link_type')">
            <div class="link-type-control">
              <button v-for="item in linkTypes" :key="item.value" type="button"
                :class="{ active: form.link_type === item.value }" @click="selectLinkType(item.value)">
                {{ item.label }}
              </button>
            </div>
          </el-form-item>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-x-4">
            <el-form-item v-if="form.link_type === LINK_TYPE.CATEGORY" :label="$t('affiliate.category_select')">
              <el-cascader v-model="form.type_id" class="w-full" :options="categoryOptions" :props="categoryProps"
                :placeholder="$t('affiliate.category_placeholder')" v-loading="categoriesLoading" filterable clearable />
            </el-form-item>
            <el-form-item v-else-if="form.link_type === LINK_TYPE.PRODUCT" :label="$t('affiliate.product_select')">
              <el-select v-model="form.type_id" class="w-full" filterable remote reserve-keyword clearable
                :remote-method="searchProducts" :loading="productSearchLoading"
                :placeholder="$t('affiliate.product_search_placeholder')" @focus="preloadProducts">
                <el-option v-for="product in productOptions" :key="product.product_id"
                  :label="product.store_name" :value="String(product.product_id)"
                  style="height:48px;padding-top:5px;padding-bottom:5px;line-height:normal">
                  <div class="flex items-center gap-2 min-w-0">
                    <img v-if="product.image" :src="product.image" alt="" class="w-8 h-8 rounded object-cover flex-shrink-0">
                    <span v-else class="el-icon-picture-outline w-8 h-8 rounded bg-gray-100 text-gray-400 flex items-center justify-center flex-shrink-0"></span>
                    <div class="min-w-0 leading-tight">
                      <p class="text-xs text-gray-700 truncate">{{ product.store_name }}</p>
                      <p class="text-xs text-gray-400 mt-0.5">#{{ product.product_id }}</p>
                    </div>
                  </div>
                </el-option>
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('affiliate.utm_source')">
              <el-select v-model="form.utm_source" class="w-full" filterable allow-create clearable
                :placeholder="$t('affiliate.utm_source_optional')">
                <el-option v-for="channel in channels" :key="channel" :label="channel" :value="channel" />
              </el-select>
            </el-form-item>
          </div>

          <button class="btn-primary w-full lg:w-auto" type="button" :disabled="!canSubmit || submitting" @click="createLink">
            <span v-if="submitting" class="el-icon-loading mr-1"></span>
            {{ $t('affiliate.gen_link') }}
          </button>
        </el-form>
      </div>

      <div class="link-list-heading">
        <p class="text-sm font-semibold text-gray-700">{{ $t('affiliate.my_links') }}</p>
        <span v-if="linksTotal" class="text-xs text-gray-400">{{ $t('affiliate.records_total', { total: linksTotal }) }}</span>
      </div>
      <div v-loading="linksLoading" class="bg-white rounded-lg border border-gray-200 overflow-hidden min-h-[120px]">
        <div v-if="!linksLoading && !links.length" class="text-center text-sm text-gray-400 py-10">{{ $t('affiliate.no_links') }}</div>
        <div v-for="link in links" :key="link.id" class="px-4 py-3.5 border-b border-gray-100 last:border-0">
          <div class="flex items-start justify-between gap-3 mb-2">
            <div class="flex items-start gap-3 min-w-0">
              <img v-if="link.link_type === LINK_TYPE.PRODUCT && link.product_image" :src="link.product_image"
                :alt="link.product_name || ''" class="link-product-image">
              <div class="min-w-0">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="text-xs px-1.5 py-0.5 rounded" :style="scopeStyle(link.link_type)">{{ scopeLabel(link.link_type) }}</span>
                <span v-if="link.link_type !== 1" class="text-xs text-gray-500">#{{ link.target_id }}</span>
                <span class="text-xs text-gray-400">{{ formatRate(link.commission_rate) }}%</span>
                <span v-if="link.utm_source" class="text-xs text-gray-400">{{ link.utm_source }}</span>
              </div>
              <p v-if="targetName(link)" class="text-sm text-gray-700 mt-1 truncate" :title="targetName(link)">{{ targetName(link) }}</p>
              <p v-if="link.created_at" class="text-xs text-gray-400 mt-1">{{ link.created_at }}</p>
              </div>
            </div>
            <div class="flex items-center gap-1 flex-shrink-0">
              <el-tooltip :content="$t('affiliate.disable_link')" placement="top">
                <button class="icon-action danger" type="button" :aria-label="$t('affiliate.disable_link')" @click="disableLink(link)">
                  <i class="el-icon-delete"></i>
                </button>
              </el-tooltip>
            </div>
          </div>
          <div class="link-performance-grid">
            <div v-for="metric in linkPerformance(link)" :key="metric.key" class="link-performance-item"
              :class="{ emphasized: metric.emphasis, secondary: ['conversion', 'refunds'].includes(metric.key) }">
              <span>{{ metric.label }}</span>
              <strong>{{ metric.value }}</strong>
              <small v-if="metric.secondary">{{ metric.secondary }}</small>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <span class="flex-1 text-xs text-gray-500 bg-gray-50 rounded px-2 py-2 truncate">{{ link.url }}</span>
            <button class="copy-btn flex-shrink-0" type="button" @click="copy(link.url)">{{ $t('affiliate.copy') }}</button>
          </div>
        </div>
      </div>
      <div v-if="linksTotal > pageSize" class="list-pagination">
        <el-pagination background small layout="prev, pager, next" :current-page="page"
          :page-size="pageSize" :total="linksTotal" @current-change="handlePageChange" />
      </div>

      <AffiliateSamples @auth-error="redirectToAffiliateLogin()" />
    </template>
  </div>
</template>

<script>
import AffNav from '@/components/AffNav.vue'
import { createAffiliateApi, getAffiliateErrorMessage, LINK_TYPE } from '@/utils/affiliate-api'

const emptyLinkForm = () => ({ link_type: LINK_TYPE.PRODUCT, type_id: '', utm_source: '' })
const isPositiveInteger = (value) => /^[1-9]\d*$/.test(String(value || ''))

export default {
  name: 'AffiliatePromote',
  middleware: 'affiliate-auth',
  components: { AffNav, AffiliateSamples: () => import('@/components/AffiliateSamples.vue') },
  data() {
    return {
      LINK_TYPE,
      loading: false,
      linksLoading: false,
      loadError: '',
      submitting: false,
      profile: { status: 'none' },
      links: [],
      page: 1,
      pageSize: 10,
      linksTotal: 0,
      categoryOptions: [],
      categoriesLoading: false,
      categoryProps: {
        value: 'store_category_id',
        label: 'cate_name',
        children: 'children',
        emitPath: false,
        checkStrictly: true
      },
      productOptions: [],
      productSearchLoading: false,
      productSearchTimer: null,
      productSearchRequestId: 0,
      form: emptyLinkForm(),
      channels: ['TikTok', 'Instagram', 'YouTube', 'Facebook', 'Affiliate', 'Kol']
    }
  },
  computed: {
    isApproved() {
      return this.profile.status === 'approved'
    },
    linkTypes() {
      return [
        { label: this.$t('affiliate.scope_home'), value: LINK_TYPE.HOME },
        { label: this.$t('affiliate.scope_category'), value: LINK_TYPE.CATEGORY },
        { label: this.$t('affiliate.scope_product'), value: LINK_TYPE.PRODUCT }
      ]
    },
    requiresTarget() {
      return this.form.link_type !== LINK_TYPE.HOME
    },
    canSubmit() {
      return !this.requiresTarget || isPositiveInteger(this.form.type_id)
    },
  },
  created() {
    if (this.affiliateApi().hasSession()) {
      this.loadPage()
    } else {
      this.redirectToAffiliateLogin(false)
    }
  },
  beforeDestroy() {
    if (this.productSearchTimer) clearTimeout(this.productSearchTimer)
    this.productSearchRequestId += 1
  },
  methods: {
    affiliateApi() {
      return createAffiliateApi(this.$axios, this.$cookies, this.$auth && this.$auth.user)
    },
    redirectToAffiliateLogin(expired = true) {
      if (expired) this.$message.warning(this.$t('affiliate.session_expired'))
      this.$router.replace({ path: '/user/affiliate', query: { redirect: this.$route.fullPath } })
    },
    handleApiError(error, fallback) {
      if (!this.affiliateApi().hasSession()) {
        this.redirectToAffiliateLogin()
        return
      }
      this.$message.error(getAffiliateErrorMessage(error, fallback))
    },
    async loadPage() {
      const api = this.affiliateApi()
      if (!api.hasSession()) {
        this.redirectToAffiliateLogin(false)
        return
      }

      this.loading = true
      this.loadError = ''
      try {
        this.profile = await api.fetchProfile()
        if (this.profile.channel) this.form.utm_source = this.profile.channel
        if (this.isApproved) await Promise.all([this.loadLinks(), this.loadCategories()])
      } catch (error) {
        if (!api.hasSession()) {
          this.redirectToAffiliateLogin()
        } else {
          this.loadError = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed'))
        }
      } finally {
        this.loading = false
      }
    },
    async loadLinks() {
      const api = this.affiliateApi()
      this.linksLoading = true
      try {
        let data = await api.fetchLinks({ page: this.page, limit: this.pageSize })
        const lastPage = Math.max(1, Math.ceil(data.count / this.pageSize))
        if (this.page > lastPage) {
          this.page = lastPage
          data = await api.fetchLinks({ page: this.page, limit: this.pageSize })
        }
        this.links = data.list
        this.linksTotal = data.count
      } catch (error) {
        this.handleApiError(error, this.$t('affiliate.load_failed'))
      } finally {
        this.linksLoading = false
      }
    },
    async handlePageChange(page) {
      if (page === this.page) return
      this.page = page
      try {
        await this.loadLinks()
      } catch (error) {
        this.handleApiError(error, this.$t('affiliate.load_failed'))
      }
    },
    normalizeCategoryOptions(list) {
      return (Array.isArray(list) ? list : []).map((item) => {
        const option = { ...item }
        const children = this.normalizeCategoryOptions(item.children)
        if (children.length) option.children = children
        else delete option.children
        return option
      })
    },
    async loadCategories() {
      if (this.categoryOptions.length || this.categoriesLoading) return
      this.categoriesLoading = true
      try {
        const response = await this.$axios.get('/api/store/product/category/lst')
        this.categoryOptions = this.normalizeCategoryOptions(response.data)
      } catch (error) {
        this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.category_load_failed')))
      } finally {
        this.categoriesLoading = false
      }
    },
    normalizeProductOptions(data) {
      const list = Array.isArray(data && data.list) ? data.list : []
      return list.map((product) => ({
        product_id: product.product_id,
        store_name: product.store_name || `#${product.product_id}`,
        image: product.image || ''
      }))
    },
    async fetchProductOptions(keyword, requestId) {
      this.productSearchLoading = true
      try {
        const response = await this.$axios.get('/api/product/spu/lst', {
          params: { page: 1, limit: 20, keyword, common: 1 }
        })
        if (requestId === this.productSearchRequestId) {
          this.productOptions = this.normalizeProductOptions(response.data)
        }
      } catch (error) {
        if (requestId === this.productSearchRequestId) {
          this.productOptions = []
          this.$message.error(getAffiliateErrorMessage(error, this.$t('affiliate.product_search_failed')))
        }
      } finally {
        if (requestId === this.productSearchRequestId) this.productSearchLoading = false
      }
    },
    searchProducts(query) {
      const keyword = String(query || '').trim()
      if (this.productSearchTimer) clearTimeout(this.productSearchTimer)
      if (!keyword) {
        if (!this.productOptions.length && !this.productSearchLoading) {
          const requestId = ++this.productSearchRequestId
          this.fetchProductOptions('', requestId)
        }
        return
      }
      const requestId = ++this.productSearchRequestId
      this.productSearchTimer = setTimeout(() => {
        this.fetchProductOptions(keyword, requestId)
      }, 250)
    },
    preloadProducts() {
      if (this.productOptions.length || this.productSearchLoading) return
      if (this.productSearchTimer) clearTimeout(this.productSearchTimer)
      const requestId = ++this.productSearchRequestId
      this.fetchProductOptions('', requestId)
    },
    selectLinkType(type) {
      this.form.link_type = type
      this.form.type_id = ''
      if (type === LINK_TYPE.CATEGORY) this.loadCategories()
    },
    async createLink() {
      if (!this.canSubmit || this.submitting) return
      this.submitting = true
      try {
        await this.affiliateApi().addLink(this.form, this.profile.influencer_id)
        this.page = 1
        await this.loadLinks()
        const source = this.form.utm_source
        this.form = { ...emptyLinkForm(), utm_source: source }
        this.$message.success(this.$t('affiliate.link_generated'))
      } catch (error) {
        this.handleApiError(error, this.$t('affiliate.gen_failed'))
      } finally {
        this.submitting = false
      }
    },
    async disableLink(link) {
      try {
        await this.$confirm(this.$t('affiliate.disable_link_confirm'), this.$t('affiliate.disable_link'), {
          confirmButtonText: this.$t('affiliate.confirm'),
          cancelButtonText: this.$t('affiliate.cancel'),
          type: 'warning'
        })
        await this.affiliateApi().disableLink(link.id)
        await this.loadLinks()
        this.$message.success(this.$t('affiliate.link_disabled'))
      } catch (error) {
        if (error === 'cancel' || error === 'close') return
        this.handleApiError(error, this.$t('affiliate.submit_failed'))
      }
    },
    scopeLabel(type) {
      const item = this.linkTypes.find((linkType) => linkType.value === Number(type))
      return item ? item.label : '-'
    },
    scopeStyle(type) {
      if (Number(type) === LINK_TYPE.HOME) return 'color:#16a34a;background:#f0fdf4'
      if (Number(type) === LINK_TYPE.CATEGORY) return 'color:#8b5cf6;background:#f5f3ff'
      return 'color:#3b82f6;background:#eff6ff'
    },
    targetName(link) {
      if (Number(link.link_type) === LINK_TYPE.CATEGORY) return link.cate_name || ''
      if (Number(link.link_type) === LINK_TYPE.PRODUCT) return link.product_name || ''
      return ''
    },
    linkPerformance(link) {
      return [
        {
          key: 'visitors',
          label: this.$t('affiliate.performance_visitors'),
          value: this.formatCount(link.visitor_count)
        },
        {
          key: 'orders',
          label: this.$t('affiliate.performance_paid_orders'),
          value: this.formatCount(link.pay_order_count)
        },
        {
          key: 'order_amount',
          label: this.$t('affiliate.performance_paid_amount'),
          value: this.formatMoney(link.pay_amount)
        },
        {
          key: 'conversion',
          label: this.$t('affiliate.performance_conversion'),
          value: `${this.formatRate(link.conversion_rate)}%`
        },
        {
          key: 'refunds',
          label: this.$t('affiliate.performance_refunds'),
          value: this.formatCount(link.refund_order_count),
          secondary: `${this.$t('affiliate.performance_refund_amount')} ${this.formatMoney(link.refund_amount)}`
        },
        {
          key: 'commission',
          label: this.$t('affiliate.commission'),
          value: this.formatMoney(link.commission_money),
          emphasis: true
        },
        {
          key: 'cart_num',
          label: this.$t('affiliate.cart_items'),
          value: this.formatCount(link.cart_num)
        }
      ].map(metric => link.performance_available === false
        ? { ...metric, value: '—', secondary: '' } : metric)
    },
    formatCount(value) {
      return String(Math.max(0, Math.trunc(Number(value) || 0)))
    },
    formatRate(value) {
      return Number(value || 0).toFixed(2).replace(/\.00$/, '')
    },
    formatMoney(value) {
      return `$${Number(value || 0).toFixed(2)}`
    },
    copy(value) {
      const success = () => this.$message.success(this.$t('affiliate.copied'))
      if (this.$copyText) return this.$copyText(value).then(success)
      if (process.client && navigator.clipboard) navigator.clipboard.writeText(value).then(success)
    }
  }
}
</script>

<style scoped>
.link-type-control {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  max-width: 420px;
  border: 1px solid #d1d5db;
  border-radius: 4px;
  overflow: hidden;
}
.link-type-control button {
  min-height: 36px;
  padding: 0 12px;
  border: 0;
  border-right: 1px solid #d1d5db;
  color: #4b5563;
  background: #fff;
  cursor: pointer;
}
.link-type-control button:last-child { border-right: 0; }
.link-type-control button.active { color: #fff; background: #fc780e; }
.copy-btn {
  height: 32px;
  padding: 0 14px;
  border: 1px solid #fed7aa;
  border-radius: 4px;
  color: #fc780e;
  background: #fff7ed;
  font-size: 13px;
  cursor: pointer;
}
.copy-btn:hover { color: #fff; border-color: #fc780e; background: #fc780e; }
.icon-action {
  width: 32px;
  height: 32px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  color: #6b7280;
  background: #fff;
  cursor: pointer;
}
.icon-action:hover { color: #fc780e; border-color: #fed7aa; background: #fff7ed; }
.icon-action.danger:hover { color: #dc2626; border-color: #fecaca; background: #fef2f2; }
.link-product-image {
  width: 48px;
  height: 48px;
  flex-shrink: 0;
  border: 1px solid #f3f4f6;
  border-radius: 6px;
  object-fit: cover;
}
.link-list-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0 4px 8px;
}
.list-pagination {
  display: flex;
  justify-content: center;
  margin-top: 16px;
}
.link-performance-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin-bottom: 10px;
}
.link-performance-item {
  min-width: 0;
  padding: 8px 10px;
  border-radius: 5px;
  background: #f9fafb;
}
.link-performance-item span,
.link-performance-item small {
  display: block;
  color: #9ca3af;
  font-size: 11px;
  line-height: 1.4;
  overflow-wrap: anywhere;
  white-space: normal;
}
.link-performance-item strong {
  display: block;
  margin: 2px 0;
  overflow: hidden;
  color: #374151;
  font-size: 14px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.link-performance-item.secondary { background: transparent; padding-top: 4px; padding-bottom: 4px; }
.link-performance-item.secondary strong { font-size:12px; color:#9ca3af; font-weight:400; }
.link-performance-item.emphasized { background: #ecfdf5; }
.link-performance-item.emphasized span,
.link-performance-item.emphasized strong { color: #047857; }
.link-performance-item.emphasized strong { font-size: 18px; }
@media (max-width: 480px) {
  .link-type-control { max-width: none; }
  .link-type-control button { padding: 0 6px; font-size: 12px; }
  .link-performance-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
