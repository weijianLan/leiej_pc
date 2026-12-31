<template>
  <div class="creator-address">
    <p v-if="error" class="address-error" role="alert">{{ error }}</p>
    <div v-loading="loading">
      <div v-for="item in addresses" :key="item.address_id" class="address-summary">
        <span>{{ label(item) }}</span><button type="button" class="sample-link" @click="edit(item)">{{ $t('user.change') }}</button>
      </div>
      <button v-if="!editing" type="button" class="btn-secondary" @click="edit()">{{ $t('user.add_new_address') }}</button>
    </div>
    <div v-if="editing" class="address-editor">
      <div class="address-fields">
        <label>{{ $t('affiliate.name') }}<el-input v-model.trim="form.real_name" maxlength="50" /></label>
        <label>{{ $t('affiliate.phone') }}<el-input v-model.trim="form.phone" maxlength="15" /></label>
        <label>{{ $t('affiliate.country') }}<el-select v-model="form.province"><el-option value="México" label="México" /></el-select></label>
        <label>{{ $t('affiliate.address_postcode') }}<el-input v-model.trim="form.post_code" maxlength="5" @input="lookupPostcode" /></label>
        <label>{{ $t('affiliate.address_state') }}<el-select v-model="form.city_id" filterable @change="stateChanged"><el-option v-for="state in states" :key="state.id" :value="state.id" :label="state.name" /></el-select></label>
        <label>{{ $t('affiliate.address_city') }}<el-select v-model="form.state" filterable><el-option v-for="city in cities" :key="city.id" :value="city.name" :label="city.name" /></el-select></label>
        <label>{{ $t('affiliate.address_street') }}<el-input v-model.trim="form.street" maxlength="128" /></label>
        <label>{{ $t('affiliate.address_number') }}<el-input v-model.trim="form.external_number" maxlength="30" /></label>
        <label>{{ $t('affiliate.address_district') }}<el-input v-model.trim="form.district" maxlength="128" /></label>
        <label>{{ $t('user.address_detail') }}<el-input v-model.trim="form.detail" maxlength="255" /></label>
      </div>
      <p v-if="validationError" class="address-error" role="alert">{{ validationError }}</p>
      <div class="address-buttons"><button type="button" class="btn-secondary" :disabled="saving" @click="editing = false">{{ $t('affiliate.cancel') }}</button><button type="button" class="btn-primary" :disabled="saving" @click="save">{{ $t('affiliate.save_profile') }}</button></div>
    </div>
  </div>
</template>
<script>
import { getAffiliateErrorMessage } from '@/utils/affiliate-api'
import mexicoAddress from '@/plugins/mexico-address-service'
const emptyAddress = () => ({ address_id: 0, real_name: '', phone: '', province: 'México', city_id: '', city: '', state: '', street: '', external_number: '', district: '', detail: '', post_code: '', area_code: '+52', is_default: 0, email: '' })
const bodyOf = (response) => {
  const body = response && response.data && response.data.status !== undefined ? response.data : response
  if (!body || Number(body.status) !== 200) throw new Error((body && body.message) || 'Address request failed')
  return body
}
export default {
  name: 'AffiliateAddress',
  data: () => ({ addresses: [], states: [], cities: [], loading: false, saving: false, editing: false, error: '', validationError: '', form: emptyAddress(), postcodeRequest: 0 }),
  mounted() { this.load(); mexicoAddress.getStates().then((states) => { this.states = states }).catch(() => { this.error = this.$t('affiliate.load_failed') }) },
  beforeDestroy() { this.postcodeRequest++ },
  methods: {
    label(item) { return [item.real_name, item.phone, item.city, item.state, item.street, item.external_number, item.detail, item.post_code].filter(Boolean).join(' · ') },
    async load() {
      this.loading = true; this.error = ''
      try { const res = bodyOf(await this.$axios.get('/api/user/address/lst')); this.addresses = (Array.isArray(res.data) ? res.data : ((res.data && res.data.list) || [])).map((item) => ({ ...item, address_id: Number(item.address_id || item.id) })) }
      catch (error) { this.error = getAffiliateErrorMessage(error, this.$t('affiliate.load_failed')) }
      finally { this.loading = false }
    },
    async edit(item) {
      const request = ++this.postcodeRequest
      this.form = { ...emptyAddress(), ...(item || {}) }; this.form.city_id = this.form.city_id ? String(this.form.city_id) : ''; this.validationError = ''; this.editing = true; this.cities = []
      if (this.form.city_id) { const cities = await mexicoAddress.getCitiesByState(this.form.city_id); if (request === this.postcodeRequest) this.cities = cities }
    },
    async stateChanged(id) {
      const request = ++this.postcodeRequest
      const state = this.states.find((item) => String(item.id) === String(id)); this.form.city = state ? state.name : ''; this.form.state = ''; this.cities = []
      const cities = await mexicoAddress.getCitiesByState(String(id)); if (request === this.postcodeRequest) this.cities = cities
    },
    async lookupPostcode() {
      const request = ++this.postcodeRequest
      if (!/^\d{5}$/.test(this.form.post_code)) return
      const result = await mexicoAddress.findByPostCode(this.form.post_code)
      if (request !== this.postcodeRequest || !result.found || !result.state) return
      this.form.city_id = result.state.id; this.form.city = result.state.name
      this.cities = await mexicoAddress.getCitiesByState(String(result.state.id))
      if (request !== this.postcodeRequest) return
      if (result.city) this.form.state = result.city.name
    },
    async save() {
      this.validationError = ''
      if (!this.form.real_name || !/^\d{10}$/.test(this.form.phone) || !this.form.city_id || !this.form.state || !this.form.street || !this.form.external_number || !/^\d{5}$/.test(this.form.post_code)) { this.validationError = this.$t('affiliate.address_required'); return }
      if (this.saving) return
      this.saving = true
      try {
        const res = bodyOf(await this.$axios.post('/api/user/address/create', { ...this.form, detail: this.form.detail || [this.form.street, this.form.external_number].join(' ') }))
        const savedId = Number((res.data && res.data.address_id) || this.form.address_id)
        this.editing = false; await this.load(); this.$emit('saved', savedId); this.$message.success(this.$t('affiliate.profile_saved'))
      } catch (error) { this.validationError = getAffiliateErrorMessage(error, this.$t('affiliate.submit_failed')) }
      finally { this.saving = false }
    }
  }
}
</script>
<style scoped>
.address-summary {display:flex;align-items:center;gap:12px;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eee;font-size:13px;overflow-wrap:anywhere}.address-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:16px 0}.address-fields label{font-size:12px;color:#4b5563}.address-fields .el-select{width:100%}.address-buttons{display:flex;justify-content:flex-end;gap:12px}.address-error{color:#b91c1c;font-size:13px;margin:10px 0}@media(max-width:600px){.address-fields{grid-template-columns:1fr}.address-summary{align-items:flex-start}}
</style>
