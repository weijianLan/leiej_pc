<template>
  <section id="samples" class="sample-section">
    <div class="sample-heading">
      <div>
        <h2>{{ $t('affiliate.samples_title') }}</h2>
        <p>{{ $t('affiliate.samples_description') }}</p>
      </div>
      <button type="button" class="btn-secondary" @click="openApplication">{{ $t('affiliate.apply_sample') }}</button>
    </div>
    <div class="sample-toolbar">
      <el-select v-model="status" size="small" :aria-label="$t('affiliate.sample_filter')" @change="filterChanged">
        <el-option :label="$t('affiliate.sample_all')" value="" />
        <el-option v-for="value in 6" :key="value" :value="value - 1" :label="statusLabel(value - 1)" />
      </el-select>
      <button type="button" class="sample-link" :disabled="loading" @click="loadApplications">{{ $t('affiliate.sample_refresh') }}</button>
    </div>
    <div v-if="listError" class="sample-error" role="alert">
      {{ listError }} <button type="button" class="sample-link" @click="loadApplications">{{ $t('affiliate.retry') }}</button>
    </div>
    <div v-loading="loading" class="sample-list">
      <p v-if="!loading && !listError && !applications.length" class="sample-empty">{{ $t('affiliate.sample_empty') }}</p>
      <article v-for="item in applications" :key="item.id" class="sample-row">
        <div class="sample-product">
          <img v-if="item.image" :src="item.image" alt="" loading="lazy">
          <div>
            <strong>{{ item.store_name || `#${item.product_id}` }}</strong>
            <p>#{{ item.id }} · {{ $t('affiliate.sample_quantity') }}: {{ item.quantity }}</p>
            <p>{{ item.create_time || '-' }}</p>
            <p v-if="item.reject_reason" class="sample-rejected">{{ $t('affiliate.sample_reject_reason') }}: {{ item.reject_reason }}</p>
          </div>
        </div>
        <div class="sample-actions">
          <span class="sample-status" :class="`status-${item.status}`">{{ statusLabel(item.status) }}</span>
          <button type="button" class="sample-link" @click="openDetail(item.id)">{{ $t('affiliate.sample_detail') }}</button>
          <button v-if="canCancel(item)" type="button" class="sample-link sample-rejected" :disabled="cancellingId !== null" @click="cancelApplication(item)">{{ $t('affiliate.cancel_sample') }}</button>
        </div>
      </article>
    </div>
    <div v-if="total > pageSize" class="sample-pagination">
      <el-pagination small background :disabled="loading" layout="prev, pager, next" :pager-count="5"
        :current-page="page" :page-size="pageSize" :total="total" @current-change="changePage" />
    </div>

    <el-dialog :title="$t('affiliate.apply_sample')" :visible.sync="formVisible" width="560px" custom-class="affiliate-sample-dialog"
      :close-on-click-modal="false" :close-on-press-escape="!submitting" :show-close="!submitting">
      <el-form label-position="top" size="small" @submit.native.prevent="submitApplication">
        <el-form-item :label="$t('affiliate.sample_product')">
          <el-select v-model="form.product_id" class="sample-full-width" filterable remote clearable
            :remote-method="searchProducts" :loading="productsLoading" :placeholder="$t('affiliate.sample_search_placeholder')" @change="productChanged">
            <el-option v-for="product in productOptions" :key="product.product_id" :value="product.product_id"
              :label="`${product.store_name} (#${product.product_id})`" :disabled="product.stock < 1" />
          </el-select>
          <div class="sample-product-pager">
            <button type="button" class="sample-link" :disabled="productsLoading || productPage <= 1" @click="loadProducts(productPage - 1)">{{ $t('affiliate.sample_previous') }}</button>
            <span>{{ productPage }} / {{ Math.max(1, Math.ceil(productTotal / productPageSize)) }}</span>
            <button type="button" class="sample-link" :disabled="productsLoading || productPage * productPageSize >= productTotal" @click="loadProducts(productPage + 1)">{{ $t('affiliate.sample_next') }}</button>
          </div>
          <p v-if="productError" class="sample-error" role="alert">{{ productError }} <button type="button" class="sample-link" @click="loadProducts(productPage)">{{ $t('affiliate.retry') }}</button></p>
          <p v-else-if="!productsLoading && !products.length" class="sample-muted">{{ $t('affiliate.sample_no_products') }}</p>
        </el-form-item>
        <el-form-item :label="$t('affiliate.sample_address')" v-loading="addressesLoading">
          <el-select v-model="form.address_id" class="sample-full-width" :placeholder="$t('affiliate.sample_address_placeholder')">
            <el-option v-for="address in addresses" :key="address.address_id" :value="address.address_id" :label="addressLabel(address)" />
          </el-select>
          <p v-if="addressError" class="sample-error" role="alert">{{ addressError }}</p>
          <p v-else-if="!addressesLoading && !addresses.length" class="sample-muted">{{ $t('affiliate.sample_no_address') }}</p>
          <div class="sample-address-actions">
            <button type="button" class="sample-link" @click="addressEditor = !addressEditor">{{ $t('affiliate.sample_manage_addresses') }}</button>
            <button type="button" class="sample-link" :disabled="addressesLoading" @click="loadAddresses">{{ $t('affiliate.sample_refresh') }}</button>
          </div>
        </el-form-item>
        <AffiliateAddress v-if="addressEditor" @saved="addressSaved" />
        <el-form-item :label="$t('affiliate.sample_quantity')">
          <el-input-number :key="selectedProduct ? `${selectedProduct.product_id}:${selectedProduct.stock}` : 'empty'" v-model="form.quantity" :min="1" :max="selectedProduct ? Math.max(1, selectedProduct.stock) : 1" :step="1" step-strictly :precision="0" :disabled="!selectedProduct || selectedProduct.stock < 1" />
          <p v-if="selectedProduct" class="sample-muted">{{ $t('affiliate.sample_stock', { count: selectedProduct.stock }) }}</p>
        </el-form-item>
        <el-form-item :label="$t('affiliate.sample_remark')"><el-input v-model.trim="form.remark" type="textarea" maxlength="500" show-word-limit /></el-form-item>
        <p class="sample-muted">{{ $t('affiliate.sample_sku_hint') }}</p>
      </el-form>
      <span slot="footer" class="sample-footer">
        <button type="button" class="btn-secondary" :disabled="submitting" @click="formVisible = false">{{ $t('affiliate.cancel') }}</button>
        <button type="button" class="btn-primary" :disabled="!canSubmit" @click="submitApplication"><i v-if="submitting" class="el-icon-loading"></i> {{ $t('affiliate.submit_apply') }}</button>
      </span>
    </el-dialog>

    <el-dialog :title="$t('affiliate.sample_detail')" :visible.sync="detailVisible" width="600px" custom-class="affiliate-sample-dialog">
      <div v-loading="detailLoading" class="sample-detail">
        <div v-if="detailError" class="sample-error" role="alert">{{ detailError }} <button type="button" class="sample-link" @click="openDetail(detailId)">{{ $t('affiliate.retry') }}</button></div>
        <template v-else-if="detail">
          <div class="sample-product">
            <img v-if="detail.image" :src="detail.image" alt="">
            <div><strong>{{ detail.store_name || `#${detail.product_id}` }}</strong><p>#{{ detail.id }}</p></div>
          </div>
          <dl>
            <dt>{{ $t('affiliate.sample_filter') }}</dt><dd><span class="sample-status" :class="`status-${detail.status}`">{{ statusLabel(detail.status) }}</span></dd>
            <dt>{{ $t('affiliate.sample_quantity') }}</dt><dd>{{ detail.quantity }}</dd>
            <dt>{{ $t('affiliate.sample_sku') }}</dt><dd>{{ skuLabel(detail.sku_snapshot) || $t('affiliate.sample_sku_pending') }}</dd>
            <dt>{{ $t('affiliate.sample_address') }}</dt><dd>{{ addressLabel(detail.address_snapshot) || '-' }}</dd>
            <dt>{{ $t('affiliate.sample_remark') }}</dt><dd>{{ detail.remark || '-' }}</dd>
            <dt>{{ $t('affiliate.sample_created_at') }}</dt><dd>{{ detail.create_time || '-' }}</dd>
            <template v-if="detail.reviewed_at"><dt>{{ $t('affiliate.sample_reviewed_at') }}</dt><dd>{{ detail.reviewed_at }}</dd></template>
            <template v-if="detail.reject_reason"><dt>{{ $t('affiliate.sample_reject_reason') }}</dt><dd class="sample-rejected">{{ detail.reject_reason }}</dd></template>
            <template v-if="detail.shipped_at"><dt>{{ $t('affiliate.sample_shipped_at') }}</dt><dd>{{ detail.shipped_at }}</dd></template>
            <template v-if="detail.received_at"><dt>{{ $t('affiliate.sample_received_at') }}</dt><dd>{{ detail.received_at }}</dd></template>
            <template v-if="detail.tracking_number"><dt>{{ $t('affiliate.sample_tracking_number') }}</dt><dd>{{ detail.tracking_number }}</dd></template>
          </dl>
          <section v-if="[2, 5].includes(detail.status) && detail.tracking_number" class="sample-tracking">
            <div class="sample-heading"><h3>{{ $t('affiliate.sample_tracking') }} · iMile</h3><button type="button" class="sample-link" :disabled="trackingLoading" @click="loadTracking">{{ $t('affiliate.sample_refresh') }}</button></div>
            <div v-loading="trackingLoading" class="sample-tracking-body">
              <p v-if="trackingError" class="sample-error" role="alert">{{ trackingError }}</p>
              <template v-else>
                <p v-if="tracking.status"><strong>{{ tracking.status }}</strong> {{ tracking.time }} {{ tracking.site }}</p>
                <ol v-if="tracking.nodes.length" class="sample-timeline">
                  <li v-for="(node, index) in tracking.nodes" :key="index"><time>{{ node.time }}</time><p>{{ node.status }}</p><p v-if="node.detail">{{ node.detail }}</p><small>{{ node.site }}</small></li>
                </ol>
                <p v-else-if="!trackingLoading" class="sample-muted">{{ $t('affiliate.sample_tracking_empty') }}</p>
              </template>
            </div>
          </section>
        </template>
      </div>
      <span slot="footer" class="sample-footer">
        <button v-if="detail && !detailLoading && !detailError && canCancel(detail)" type="button" class="btn-secondary" :disabled="cancellingId !== null" @click="cancelApplication(detail)">{{ $t('affiliate.cancel_sample') }}</button>
        <button v-if="detail && !detailLoading && !detailError && detail.status === 2" type="button" class="btn-secondary" :disabled="receivingId !== null" @click="receiveApplication(detail)">{{ $t('affiliate.sample_receive') }}</button>
        <button type="button" class="btn-primary" @click="detailVisible = false">{{ $t('affiliate.confirm') }}</button>
      </span>
    </el-dialog>
  </section>
</template>

<script>
import { createAffiliateApi, getAffiliateErrorMessage } from '@/utils/affiliate-api'
import { sampleSkuLabel } from '@/utils/affiliate-samples'
import AffiliateAddress from '@/components/AffiliateAddress.vue'

const emptyForm = () => ({ product_id: '', address_id: '', quantity: 1, remark: '' })
const emptyTracking = () => ({ status: '', time: '', site: '', nodes: [] })

export default {
  name: 'AffiliateSamples',
  components: { AffiliateAddress },
  data() {
    return {
      applications: [], total: 0, page: 1, pageSize: 5, status: '', loading: false, listError: '', listRequest: 0,
      formVisible: false, form: emptyForm(), submitting: false,
      products: [], selectedProduct: null, productPage: 1, productPageSize: 20, productTotal: 0,
      keyword: '', productsLoading: false, productError: '', productRequest: 0, searchTimer: null,
      addressEditor: false, addresses: [], addressesLoading: false, addressError: '',
      detailVisible: false, detail: null, detailId: null, detailLoading: false, detailError: '', detailRequest: 0,
      tracking: emptyTracking(), trackingLoading: false, trackingError: '', trackingRequest: 0, cancellingId: null, receivingId: null
    }
  },
  computed: {
    productOptions() {
      if (!this.selectedProduct || this.products.some((item) => item.product_id === this.selectedProduct.product_id)) return this.products
      return [this.selectedProduct, ...this.products]
    },
    canSubmit() {
      return !this.submitting && !this.productsLoading && !this.addressesLoading && !this.addressError &&
        this.selectedProduct && this.form.product_id === this.selectedProduct.product_id &&
        this.addresses.some((item) => item.address_id === this.form.address_id) &&
        Number.isInteger(this.form.quantity) && this.form.quantity > 0 && this.form.quantity <= this.selectedProduct.stock
    }
  },
  created() { this.loadApplications() },
  beforeDestroy() {
    clearTimeout(this.searchTimer)
    this.productRequest++
    this.listRequest++
    this.detailRequest++
    this.trackingRequest++
  },
  methods: {
    api() { return createAffiliateApi(this.$axios, this.$cookies, this.$auth && this.$auth.user) },
    errorText(error, fallback = 'sample_load_failed') {
      if (!this.api().hasSession()) this.$emit('auth-error', error)
      return getAffiliateErrorMessage(error, this.$t(`affiliate.${fallback}`))
    },
    statusLabel(status) { return this.$t(`affiliate.${[0, 1, 2, 3, 4, 5].includes(status) ? `sample_status_${status}` : 'sample_unknown'}`) },
    canCancel(item) { return [0, 1].includes(item.status) },
    skuLabel: sampleSkuLabel,
    async addressSaved(id) { await this.loadAddresses(); if (id) this.form.address_id = id; this.addressEditor = false },
    addressLabel(address = {}) {
      return [address.real_name || address.name, address.phone, address.province, address.city, address.district, address.street, address.external_number, address.detail || address.address, address.post_code].filter(Boolean).join(' · ')
    },
    async loadApplications() {
      const request = ++this.listRequest
      this.loading = true
      this.listError = ''
      try {
        let result = await this.api().fetchSampleApplications({ page: this.page, limit: this.pageSize, status: this.status })
        if (request !== this.listRequest) return
        const lastPage = Math.max(1, Math.ceil(result.count / this.pageSize))
        if (this.page > lastPage) {
          this.page = lastPage
          result = await this.api().fetchSampleApplications({ page: this.page, limit: this.pageSize, status: this.status })
        }
        if (request !== this.listRequest) return
        this.applications = result.list
        this.total = result.count
      } catch (error) {
        if (request === this.listRequest) { this.applications = []; this.total = 0; this.listError = this.errorText(error) }
      } finally { if (request === this.listRequest) this.loading = false }
    },
    changePage(page) { this.page = page; this.loadApplications() },
    filterChanged() { this.page = 1; this.loadApplications() },
    async openApplication() {
      this.form = emptyForm()
      this.selectedProduct = null
      this.keyword = ''
      this.formVisible = true
      await Promise.all([this.loadProducts(1), this.loadAddresses()])
    },
    searchProducts(keyword) {
      clearTimeout(this.searchTimer)
      this.productRequest++
      this.keyword = keyword.trim()
      this.productsLoading = true
      this.searchTimer = setTimeout(() => this.loadProducts(1), 250)
    },
    async loadProducts(page) {
      clearTimeout(this.searchTimer)
      const request = ++this.productRequest
      this.productsLoading = true
      this.productError = ''
      try {
        const result = await this.api().fetchSampleProducts({ page, limit: this.productPageSize, keyword: this.keyword })
        if (request !== this.productRequest) return
        this.products = result.list
        this.productPage = page
        this.productTotal = result.count
        const current = result.list.find((item) => item.product_id === this.form.product_id)
        if (current) { this.selectedProduct = current; this.productChanged(current.product_id) }
      } catch (error) {
        if (request === this.productRequest) { this.products = []; this.productTotal = 0; this.productError = this.errorText(error) }
      } finally { if (request === this.productRequest) this.productsLoading = false }
    },
    productChanged(id) {
      this.selectedProduct = this.productOptions.find((item) => item.product_id === id) || null
      this.form.quantity = Math.max(1, Math.min(this.form.quantity || 1, this.selectedProduct ? this.selectedProduct.stock : 1))
    },
    async loadAddresses() {
      this.addressesLoading = true
      this.addressError = ''
      try {
        const response = await this.$axios.get('/api/user/address/lst', { params: { page: 1, limit: 100 } })
        const body = response && response.data && response.data.status ? response.data : response
        if (!body || Number(body.status) !== 200) throw new Error(body && body.message)
        const data = body.data
        this.addresses = (Array.isArray(data) ? data : (data && data.list) || []).map((item) => ({ ...item, address_id: Number(item.address_id || item.id) }))
        if (!this.addresses.some((item) => item.address_id === this.form.address_id)) {
          const preferred = this.addresses.find((item) => Number(item.is_default) === 1) || this.addresses[0]
          this.form.address_id = preferred ? preferred.address_id : ''
        }
      } catch (error) { this.addresses = []; this.form.address_id = ''; this.addressError = this.errorText(error) }
      finally { this.addressesLoading = false }
    },
    async submitApplication() {
      if (!this.canSubmit) return
      this.submitting = true
      try {
        await this.api().applyForSample(this.form)
        this.$message.success(this.$t('affiliate.sample_submitted'))
        this.formVisible = false
        this.status = ''
        this.page = 1
        await this.loadApplications()
      } catch (error) { this.$message.error(this.errorText(error, 'submit_failed')) }
      finally { this.submitting = false }
    },
    async openDetail(id) {
      const request = ++this.detailRequest
      this.trackingRequest++
      this.detailId = id
      this.detail = null
      this.detailVisible = true
      this.detailLoading = true
      this.detailError = ''
      this.tracking = emptyTracking()
      this.trackingError = ''
      this.trackingLoading = false
      try {
        const detail = await this.api().fetchSampleDetail(id)
        if (request !== this.detailRequest) return
        this.detail = detail
        if ([2, 5].includes(detail.status) && detail.tracking_number) this.loadTracking()
      } catch (error) { if (request === this.detailRequest) this.detailError = this.errorText(error) }
      finally { if (request === this.detailRequest) this.detailLoading = false }
    },
    async loadTracking() {
      if (!this.detail || ![2, 5].includes(this.detail.status) || !this.detail.tracking_number) return
      const request = ++this.trackingRequest
      this.trackingLoading = true
      this.trackingError = ''
      try {
        const result = await this.api().fetchSampleTracking(this.detail.id)
        if (request === this.trackingRequest) this.tracking = result
      } catch (error) { if (request === this.trackingRequest) this.trackingError = this.errorText(error) }
      finally { if (request === this.trackingRequest) this.trackingLoading = false }
    },
    async receiveApplication(item) {
      if (item.status !== 2 || this.receivingId !== null) return
      this.receivingId = item.id
      try {
        await this.$confirm(this.$t('affiliate.sample_receive_confirm'), this.$t('affiliate.sample_receive'), { confirmButtonText: this.$t('affiliate.confirm'), cancelButtonText: this.$t('affiliate.cancel'), type: 'warning' })
        await this.api().receiveSample(item.id)
        this.$message.success(this.$t('affiliate.sample_received'))
        await this.loadApplications()
        if (this.detailVisible && this.detailId === item.id) await this.openDetail(item.id)
      } catch (error) { if (error !== 'cancel' && error !== 'close') this.$message.error(this.errorText(error, 'submit_failed')) }
      finally { this.receivingId = null }
    },
    async cancelApplication(item) {
      if (!this.canCancel(item) || this.cancellingId !== null) return
      this.cancellingId = item.id
      try {
        await this.$confirm(this.$t('affiliate.cancel_sample_confirm'), this.$t('affiliate.cancel_sample'), { confirmButtonText: this.$t('affiliate.confirm'), cancelButtonText: this.$t('affiliate.cancel'), type: 'warning' })
        await this.api().cancelSample(item.id)
        this.$message.success(this.$t('affiliate.sample_cancelled'))
        await this.loadApplications()
        if (this.detailVisible && this.detailId === item.id) await this.openDetail(item.id)
      } catch (error) { if (error !== 'cancel' && error !== 'close') this.$message.error(this.errorText(error, 'submit_failed')) }
      finally { this.cancellingId = null }
    }
  }
}
</script>

<style scoped>
.sample-section { margin-top: 24px; border-top: 1px solid #e5e7eb; color: #374151; font-size: 13px; }
.sample-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 0; }
.sample-heading h2, .sample-heading h3 { font-weight: 600; font-size: 14px; color: #1f2937; }
.sample-heading p, .sample-muted { color: #6b7280; font-size: 12px; margin-top: 5px; line-height: 1.6; }
.sample-heading .btn-secondary { flex-shrink: 0; }
.sample-toolbar, .sample-address-actions, .sample-footer, .sample-product-pager { display: flex; align-items: center; gap: 16px; }
.sample-toolbar { justify-content: space-between; padding-bottom: 12px; }
.sample-toolbar .el-select { max-width: 200px; }
.sample-link { color: #c45200; background: transparent; border: 0; font-size: 12px; cursor: pointer; }
.sample-link:disabled { color: #9ca3af; cursor: default; }
.sample-link:hover:not(:disabled) { text-decoration: underline; }
.sample-error { color: #b91c1c; padding: 8px 0; font-size: 12px; overflow-wrap: anywhere; }
.sample-list, .sample-detail, .sample-tracking-body { min-height: 60px; }
.sample-empty { color: #6b7280; padding: 24px 0; text-align: center; }
.sample-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 0; border-top: 1px solid #e5e7eb; }
.sample-product { display: flex; align-items: flex-start; gap: 12px; min-width: 0; }
.sample-product img { width: 48px; height: 48px; border-radius: 6px; object-fit: cover; flex-shrink: 0; }
.sample-product strong { font-size: 13px; overflow-wrap: anywhere; }
.sample-product p { font-size: 12px; color: #6b7280; margin-top: 4px; overflow-wrap: anywhere; }
.sample-actions { display: flex; align-items: center; justify-content: flex-end; gap: 12px; flex-shrink: 0; flex-wrap: wrap; }
.sample-status { display: inline-flex; padding: 3px 8px; border-radius: 4px; font-size: 12px; color: #4b5563; background: #f3f4f6; white-space: nowrap; }
.status-0, .status-1 { color: #1d4ed8; background: #eff6ff; }
.status-2, .status-5 { color: #047857; background: #ecfdf5; }
.status-3, .sample-rejected, .sample-product .sample-rejected { color: #b91c1c; }
.status-3 { background: #fef2f2; }
.sample-pagination { display: flex; justify-content: center; padding-top: 16px; }
.sample-full-width { width: 100%; }
.sample-product-pager { justify-content: flex-end; font-size: 12px; color: #6b7280; line-height: 1.5; padding-top: 8px; }
.sample-footer { justify-content: flex-end; flex-wrap: wrap; }
.sample-detail { color: #374151; overflow-wrap: anywhere; }
.sample-detail dl { display: grid; grid-template-columns: minmax(90px, 1fr) minmax(0, 2fr); gap: 12px 16px; margin-top: 20px; font-size: 13px; }
.sample-detail dt { color: #6b7280; overflow-wrap: normal; word-break: normal; }
.sample-detail dd { margin: 0; white-space: pre-line; }
.sample-tracking { margin-top: 20px; border-top: 1px solid #e5e7eb; }
.sample-timeline { margin: 16px 0 0 6px; padding-left: 20px; border-left: 2px solid #fed7aa; list-style: none; }
.sample-timeline li { position: relative; padding-bottom: 18px; }
.sample-timeline li::before { content: ''; position: absolute; top: 5px; left: -25px; width: 8px; height: 8px; border-radius: 50%; background: #fc780e; }
.sample-timeline time, .sample-timeline small { color: #6b7280; font-size: 12px; }
.sample-timeline p { margin-top: 4px; font-size: 13px; }
@media (max-width: 639px) {
  .sample-row { flex-direction: column; align-items: stretch; gap: 12px; }
  .sample-actions { justify-content: flex-start; }
  .sample-heading { align-items: flex-start; }
  .sample-detail dl { grid-template-columns: minmax(80px, 1fr) minmax(0, 2fr); gap: 10px; }
}
</style>
<style>
.affiliate-sample-dialog { max-width: calc(100% - 24px); margin-top: 6vh !important; }
.affiliate-sample-dialog .el-dialog__body { max-height: 70vh; overflow-y: auto; padding: 16px 20px; }
.affiliate-sample-dialog .el-dialog__header { padding-right: 40px; }
.affiliate-sample-dialog .el-dialog__footer { padding: 12px 20px 20px; }
</style>
