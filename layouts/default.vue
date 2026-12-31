<template>
  <div>
    <SiteAnnouncementBar />
    <div v-if="show">
      <pay></pay>
    </div>
    <div v-else ref="tsRoot">
      <divHeader ref="tsHeader" v-if="$store.state.headers"></divHeader>
      <divLogin ref="tsLogin" v-if="$store.state.login"></divLogin>
      <divNotice ref="tsNotice" v-if="$store.state.notice && enableLandingNotice"></divNotice>
      <nuxt ref="tsNuxt" :class="{ 'pb-14 md:pb-0': !isAffiliatePage }" />
      <divFooter v-if="$store.state.footers"></divFooter>
      <MobileBottomNav v-if="!isAffiliatePage" />
    </div>
  </div>
</template>
<script>
  // +----------------------------------------------------------------------
  // | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
  // +----------------------------------------------------------------------
  // | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
  // +----------------------------------------------------------------------
  // | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
  // +----------------------------------------------------------------------
  // | Author: CRMEB Team <admin@crmeb.com>
  // +----------------------------------------------------------------------
  import divHeader from '~/components/headers.vue'
  import divFooter from '~/components/footers.vue'
  import SiteAnnouncementBar from '~/components/SiteAnnouncementBar.vue'
  export default {
    components: {
      SiteAnnouncementBar,
      divHeader,
      divFooter,
      divLogin: () => import('~/components/login.vue'),
      pay: () => import('~/components/pay.vue'),
      divNotice: () => import('~/components/notice.vue'),
      MobileBottomNav: () => import('~/components/mobile-bottom-nav.vue')
    },
    data() {
      return {
        show: false,
        // 关闭首进站落地页图片弹窗（notice）
        enableLandingNotice: false
      }
    },
    computed: {
      isAffiliatePage() {
        return this.$route.path.indexOf('/user/affiliate') === 0
      }
    },
    // beforeMount() {
    //   var ua = window.navigator.userAgent,
    //   agents = ['Android', 'iPhone', 'SymbianOS', 'Windows Phone', 'iPod'],
    //   isPC = true
    //   if (/\sVR\s/g.test(ua)) return
    //   for (var i = 0, len = agents.length; i < len; i++) {
    //     if (ua.indexOf(agents[i]) > 0) {
    //       isPC = false
    //       break
    //     }
    //   }
    //   console.log(this.$router)
    //   if (!isPC) {
    //     //window.location.href = 'https://m.leiej.com'
    //   }
    // },
    created() {
      // ✅ SSR 兼容：添加空值检查
      this.show = this.$route.name && this.$route.name.indexOf('visa') !== -1

      // ✅ SSR 兼容：将语言设置移到 created 钩子
      // created 在服务端和客户端都会执行，确保状态一致
      const currentLang = this.$i18n.locale;
      if (currentLang && this.$store.state.locale !== currentLang) {
        this.$store.commit("SET_LANG", currentLang);
      }
    },
    mounted() {
      // ✅ 确保隐藏初始加载动画（app.html 中的 #initial-loading）
      this.$nextTick(() => {
        const initialLoading = document.getElementById('initial-loading');
        if (initialLoading) {
          // 等待一小段时间确保页面完全渲染
          setTimeout(() => {
            initialLoading.classList.add('hidden');
            // 动画完成后移除元素
            setTimeout(() => {
              if (initialLoading.parentNode) {
                initialLoading.parentNode.removeChild(initialLoading);
              }
            }, 400);
          }, 100);
        }
      });
    }
  }
</script>
