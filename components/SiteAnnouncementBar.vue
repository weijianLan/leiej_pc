<template>
  <aside
    class="site-announcement-bar"
    role="region"
    :aria-label="$t('site_notice.label')"
    @mouseenter="stopRotation"
    @mouseleave="startRotation"
    @focusin="stopRotation"
    @focusout="handleFocusOut"
  >
    <div class="site-announcement-bar__inner">
      <button
        type="button"
        class="site-announcement-bar__control"
        :aria-label="$t('site_notice.previous')"
        :title="$t('site_notice.previous')"
        @click="showPrevious"
      >
        <i class="el-icon-arrow-left" aria-hidden="true"></i>
      </button>
      <p class="site-announcement-bar__message" aria-live="polite" aria-atomic="true">
        {{ currentNotice }}
      </p>
      <button
        type="button"
        class="site-announcement-bar__control"
        :aria-label="$t('site_notice.next')"
        :title="$t('site_notice.next')"
        @click="showNext"
      >
        <i class="el-icon-arrow-right" aria-hidden="true"></i>
      </button>
    </div>
  </aside>
</template>

<script>
import { normalizeSiteNotices } from '~/utils/site-notices'

const SITE_NOTICE_GROUP_KEY = 'pc_site_notice'

export default {
  name: 'SiteAnnouncementBar',
  data() {
    return {
      noticeRows: null,
      currentIndex: 0,
      rotationTimer: null
    }
  },
  computed: {
    fallbackNotices() {
      return [
        this.$t('site_notice.free_shipping'),
        this.$t('site_notice.secure_payments'),
        this.$t('site_notice.local_shipping')
      ]
    },
    notices() {
      return normalizeSiteNotices(this.noticeRows, this.$i18n.locale, this.fallbackNotices)
    },
    currentNotice() {
      return this.notices[this.currentIndex] || this.fallbackNotices[0]
    }
  },
  watch: {
    '$i18n.locale'() {
      this.currentIndex = 0
    }
  },
  mounted() {
    this.loadNotices()
    this.startRotation()
  },
  beforeDestroy() {
    this.stopRotation()
  },
  methods: {
    async loadNotices() {
      try {
        const response = await this.$axios.get('/api/common/home/getgroupdata', {
          params: { key: SITE_NOTICE_GROUP_KEY }
        })
        const rows = response && response.data
        if (Array.isArray(rows) && rows.length) this.noticeRows = rows
      } catch (error) {
        // Keep the localized defaults when the optional group is not configured yet.
      }
    },
    showNext() {
      this.currentIndex = (this.currentIndex + 1) % this.notices.length
    },
    showPrevious() {
      this.currentIndex = (this.currentIndex + this.notices.length - 1) % this.notices.length
    },
    startRotation() {
      this.stopRotation()
      if (this.notices.length < 2) return
      this.rotationTimer = setInterval(this.showNext, 5000)
    },
    stopRotation() {
      if (this.rotationTimer) clearInterval(this.rotationTimer)
      this.rotationTimer = null
    },
    handleFocusOut(event) {
      if (event.relatedTarget && this.$el.contains(event.relatedTarget)) return
      this.startRotation()
    }
  }
}
</script>

<style scoped>
.site-announcement-bar {
  position: sticky;
  top: 0;
  z-index: 1200;
  min-height: 34px;
  background: #1f2937;
  color: #fff;
}
.site-announcement-bar__inner {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) 28px;
  align-items: center;
  width: 100%;
  max-width: 1280px;
  min-height: 34px;
  margin: 0 auto;
  padding: 4px 8px;
}
.site-announcement-bar__message {
  margin: 0;
  text-align: center;
  font-size: 12px;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.site-announcement-bar__control {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border: 0;
  border-radius: 3px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}
.site-announcement-bar__control:hover,
.site-announcement-bar__control:focus-visible {
  background: rgba(255, 255, 255, .14);
  outline: none;
}
.site-announcement-bar__control:focus-visible {
  box-shadow: inset 0 0 0 2px #fff;
}
@media (max-width: 480px) {
  .site-announcement-bar__inner {
    padding-right: 4px;
    padding-left: 4px;
  }
  .site-announcement-bar__message {
    font-size: 11px;
  }
}
</style>
