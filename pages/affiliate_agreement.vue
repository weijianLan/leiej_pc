<template>
  <div class="creator-agreement">
    <h1>{{ $t('affiliate.view_agreement') }}</h1>
    <div v-loading="loading">
      <div v-if="content" class="agreement-text">{{ content }}</div>
      <p v-else>{{ $t('affiliate.agreement_unavailable') }}</p>
    </div>
  </div>
</template>
<script>
export default {
  auth: false, data: () => ({ content: '', loading: true }),
  async mounted() {
    try { const response = await this.$axios.get('/api/influencer/agreement'); this.content = (response.data && response.data.content) || '' }
    catch (_) { this.content = '' }
    finally { this.loading = false }
  }
}
</script>
<style scoped>
.creator-agreement{max-width:900px;margin:32px auto;padding:24px;background:white;color:#374151}.creator-agreement h1{font-size:24px;margin-bottom:24px}.agreement-text{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.9;font-size:14px}
</style>
