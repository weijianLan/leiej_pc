<template>
  <div class="min-h-screen" style="background: #F9F9F9;" :class="{ 'has-type': hasChildContent }">
    <div class="max-w-7xl mx-auto px-2 lg:px-8 py-2 lg:py-4">
      <!-- Breadcrumb -->
      <div class="hidden lg:flex items-center gap-1 text-sm text-[#666] mb-4">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/">
          {{ $t('goods.index') }}
        </nuxt-link>
        <!-- affiliate 子页：首页 > 网红分销 > 当前页 -->
        <template v-if="isAffiliateSub">
          <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
          <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/user/affiliate">
            {{ $t('affiliate.menu_title') }}
          </nuxt-link>
          <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
          <span class="text-gray-900">{{ affiliateSubTitle }}</span>
        </template>
        <template v-else-if="$route.query.type">
          <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
          <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors" to="/user">
            {{ $t('order.user_info') }}
          </nuxt-link>
          <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
          <span class="text-gray-900">{{ $t(currentMenu.title) }}</span>
        </template>
        <template v-else>
          <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400"></i>
          <span class="text-gray-900">{{ $t('order.user_info') }}</span>
        </template>
      </div>

      <!-- 主内容区 -->
      <div class="user-layout grid grid-cols-1 gap-4" :class="{ 'has-sidebar': !!$auth.user }">
        <!-- 左侧菜单 -->
        <div class="user-menu-wrapper" v-if="$auth.user">
          <!-- MOBILE LAYOUT -->
          <div class="lg:hidden pb-16">
            <!-- 用户卡片 -->
            <div class="bg-white rounded-xl p-4 mb-2">
              <div class="flex items-center gap-3">
                <img class="w-12 h-12 rounded-full object-cover"
                  :src="$auth.user.avatar || require('~/assets/svg/DefaultAvatar.svg')" alt="avatar">
                <div class="flex-1 min-w-0">
                  <p class="text-base font-semibold text-gray-900 truncate">{{ $auth.user.nickname }}</p>
                  <p class="text-xs text-gray-400 mt-0.5 truncate">{{ $auth.user.email || $auth.user.phone || '' }}</p>
                </div>
                <i class="el-icon-arrow-right text-gray-400" @click="goPage(userMenu.find(m => m.key === 0))"></i>
              </div>
            </div>

            <!-- 订单快捷入口 -->
            <div class="bg-white rounded-xl mb-2 px-2 py-3">
              <div class="flex items-center justify-between px-2 mb-2">
                <span class="text-sm font-semibold text-gray-900">{{ $t('home.my_order') }}</span>
                <span class="text-xs text-gray-400 flex items-center gap-0.5" @click="goPage(userMenu.find(m => m.key === 5))">
                  {{ $t('user.all_order') }}
                  <i class="el-icon-arrow-right text-[10px]"></i>
                </span>
              </div>
              <div class="grid grid-cols-5">
                <div v-for="item in orderQuickAccess" :key="item.status"
                     class="flex flex-col items-center gap-1 py-2 active:bg-gray-50 rounded-lg"
                     @click="goOrderTab(item)">
                  <component :is="item.icon" theme="outline" size="22" fill="#333" />
                  <span class="text-[10px] text-gray-500 text-center leading-tight truncate w-full px-0.5">{{ item.label }}</span>
                </div>
              </div>
            </div>

            <!-- 服务菜单 -->
            <div class="bg-white rounded-xl mb-2 px-2 py-3">
              <div class="grid grid-cols-4 gap-y-4">
                <div v-for="item in mobileServiceMenu" :key="item.key"
                     class="flex flex-col items-center gap-1 active:opacity-70"
                     @click="goPage(item)">
                  <div class="w-9 h-9 rounded-full bg-orange-50 flex items-center justify-center">
                    <component :is="item.icon" theme="outline" size="18" fill="#FF6B35" />
                  </div>
                  <span class="text-[10px] text-gray-600 text-center leading-tight">{{ $t(item.title) }}</span>
                </div>
              </div>
            </div>

            <!-- 询价/商家入驻 -->
            <div class="bg-white rounded-xl mb-2 overflow-hidden">
              <div class="flex items-center gap-3 px-4 py-3 border-b border-gray-50 active:bg-gray-50" @click="goInquiry('1')">
                <icon-edit theme="outline" size="18" fill="#999" />
                <span class="text-sm text-gray-700 flex-1">{{ $t('inquiry.issue_inquiry') }}</span>
                <i class="el-icon-arrow-right text-gray-300 text-xs"></i>
              </div>
              <div class="flex items-center gap-3 px-4 py-3 border-b border-gray-50 active:bg-gray-50" @click="goInquiry('2')">
                <icon-message theme="outline" size="18" fill="#999" />
                <span class="text-sm text-gray-700 flex-1">{{ $t('inquiry.my_inquiry') }}</span>
                <i class="el-icon-arrow-right text-gray-300 text-xs"></i>
              </div>
              <div class="flex items-center gap-3 px-4 py-3 active:bg-gray-50" @click="goMerchant">
                <icon-shop theme="outline" size="18" fill="#999" />
                <span class="text-sm text-gray-700 flex-1">{{ $t('home.bus_settled') }}</span>
                <i class="el-icon-arrow-right text-gray-300 text-xs"></i>
              </div>
            </div>

            <!-- Footer 条款/联系方式 -->
            <div class="bg-white rounded-xl mb-2 overflow-hidden" v-if="mobileFooterLoaded && (mobileHelpInfo.length || mobileAboutInfo.length)">
              <!-- 帮助类条款 -->
              <template v-for="(item, index) in mobileHelpInfo">
                <a :href="item.url" v-if="item.url !== '#'" target="_blank" :key="'help-'+index"
                   class="flex items-center gap-3 px-4 py-3 border-b border-gray-50 active:bg-gray-50">
                  <component :is="getFooterIcon(item.name)" theme="outline" size="18" fill="#999" />
                  <span class="text-sm text-gray-700 flex-1">{{ translateFooterText(item.name) }}</span>
                  <i class="el-icon-arrow-right text-gray-300 text-xs"></i>
                </a>
                <div v-else :key="'help-s-'+index"
                     class="flex items-center gap-3 px-4 py-3 border-b border-gray-50">
                  <component :is="getFooterIcon(item.name)" theme="outline" size="18" fill="#999" />
                  <span class="text-sm text-gray-700 flex-1">{{ translateFooterText(item.name) }}</span>
                </div>
              </template>
              <!-- 关于类条款 -->
              <template v-for="(item, index) in mobileAboutInfo">
                <a :href="item.url" v-if="item.url !== '#'" target="_blank" :key="'about-'+index"
                   class="flex items-center gap-3 px-4 py-3 border-b border-gray-50 active:bg-gray-50">
                  <component :is="getFooterIcon(item.name)" theme="outline" size="18" fill="#999" />
                  <span class="text-sm text-gray-700 flex-1">{{ translateFooterText(item.name) }}</span>
                  <i class="el-icon-arrow-right text-gray-300 text-xs"></i>
                </a>
                <div v-else :key="'about-s-'+index"
                     class="flex items-center gap-3 px-4 py-3 border-b border-gray-50">
                  <component :is="getFooterIcon(item.name)" theme="outline" size="18" fill="#999" />
                  <span class="text-sm text-gray-700 flex-1">{{ translateFooterText(item.name) }}</span>
                </div>
              </template>
              <!-- 联系邮箱 -->
              <a href="mailto:support@leiej.com" class="flex items-center gap-3 px-4 py-3 active:bg-gray-50">
                <icon-mail theme="outline" size="18" fill="#999" />
                <span class="text-sm text-gray-700 flex-1">support@leiej.com</span>
                <i class="el-icon-arrow-right text-gray-300 text-xs"></i>
              </a>
            </div>

            <!-- 社交媒体 -->
            <div class="bg-white rounded-xl mb-2 px-4 py-4" v-if="mobileFooterLoaded && mobileSocialLinks.length">
              <div class="text-xs text-gray-400 mb-3 text-center">{{ socialMediaTitle }}</div>
              <div class="flex justify-center gap-6">
                <template v-for="(item, index) in mobileSocialLinks">
                  <a :href="item.url" v-if="item.url !== '#'" target="_blank" :key="'social-'+index"
                     class="flex items-center justify-center w-10 h-10 rounded-full bg-gray-50 hover:bg-gray-100 active:bg-gray-200 transition-colors">
                    <img v-if="item.img" :src="item.img" alt="" class="w-5 h-5">
                  </a>
                </template>
              </div>
            </div>

            <!-- 退出登录 -->
            <div class="mb-2 mt-2">
              <button class="w-full py-3 rounded-xl text-red-400 text-sm bg-white active:bg-gray-50" @click="logout">
                {{ $t('user.log_out') }}
              </button>
            </div>
          </div>

          <!-- PC LAYOUT -->
          <div class="hidden lg:block sticky top-4 space-y-3">
            <!-- 用户信息卡片 -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden">
              <div
                class="relative p-6 border-b border-gray-200 bg-gradient-to-br from-orange-50 to-white overflow-hidden">
                <div class="absolute right-0 top-1/2 -translate-y-1/2 opacity-10">
                  <img v-if="$store.state.logoUrl" :src="$store.state.logoUrl" alt="Logo"
                    class="h-24 w-auto object-contain">
                </div>

                <div class="relative z-10 flex items-center gap-3">
                  <img class="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md"
                    :src="$auth.user.avatar || require('~/assets/svg/DefaultAvatar.svg')" alt="avatar">
                  <div>
                    <p class="text-base font-semibold text-gray-900">{{ $auth.user.nickname }}</p>
                    <img src="~/assets/images/king.png" class="w-4 h-3 mt-1"
                      v-if="$auth.user.is_open_member && $auth.user.is_money_level">
                  </div>
                </div>
                <button class="switch-account-btn" @click="openAccountSwitch">
                  {{ $t('login.switch_account') }}
                </button>
              </div>

              <!-- 主菜单列表 -->
              <div class="p-0 lg:p-2">
                <div v-for="menu in userMenu" :key="menu.key" @click="goPage(menu)" class="mobile-menu-item"
                  :class="{ 'active-menu': menuCur === menu.key }">
                  <component :is="menu.icon" theme="outline" size="22" fill="currentColor"
                    class="menu-icon transition-colors" />
                  <span class="menu-text">{{ $t(menu.title) }}</span>
                  <i class="el-icon-arrow-right ml-auto lg:hidden" style="color: #999;"></i>
                </div>
              </div>
            </div>

            <!-- 询价单卡片 -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden p-0 lg:p-2">
              <div class="mobile-menu-item" @click="goInquiry('1')">
                <icon-edit theme="outline" size="22" fill="currentColor" class="menu-icon transition-colors" />
                <span class="menu-text">{{ $t('inquiry.issue_inquiry') }}</span>
                <i class="el-icon-arrow-right ml-auto lg:hidden" style="color: #999;"></i>
              </div>

              <div class="mobile-menu-item" @click="goInquiry('2')">
                <icon-message theme="outline" size="22" fill="currentColor" class="menu-icon transition-colors" />
                <span class="menu-text">{{ $t('inquiry.my_inquiry') }}</span>
                <i class="el-icon-arrow-right ml-auto lg:hidden" style="color: #999;"></i>
              </div>
            </div>

            <!-- 商家入驻卡片 -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden p-0 lg:p-2">
              <div class="mobile-menu-item" @click="goMerchant">
                <icon-shop theme="outline" size="22" fill="currentColor" class="menu-icon transition-colors" />
                <span class="menu-text">{{ $t('home.bus_settled') }}</span>
                <i class="el-icon-arrow-right ml-auto lg:hidden" style="color: #999;"></i>
              </div>
            </div>

            <!-- 退出登录卡片 -->
            <div class="bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden p-0 lg:p-2">
              <div class="mobile-menu-item logout-item" @click="logout">
                <span class="menu-text">{{ $t('user.log_out') }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 右侧内容区 -->
        <div
          class="user-content-wrapper bg-white rounded-lg shadow-sm border border-gray-300 p-4 sm:p-6 lg:p-8 min-h-[600px]"
          :class="{ 'affiliate-content-wrapper': isAffiliateRoute }">
          <NuxtChild v-if="hasChildContent" :key="$route.fullPath" />
        </div>
      </div>
    </div>
  </div>
</template>
<script>
  export default {
    name: "user",
    auth: "guest",
    data ()
    {
      return {
        menuCur: 0,
        mobileAboutInfo: [],
        mobileHelpInfo: [],
        mobileSocialLinks: [],
        mobileCompanyData: [],
        mobileFooterLoaded: false
      }
    },
    computed: {
      socialMediaTitle() {
        const titles = {
          'zh-CN': '关注我们',
          'en-US': 'Follow us',
          'es-ES': 'Síguenos'
        };
        return titles[this.$i18n.locale] || '关注我们';
      },
      getFooterIcon() {
        return (name) => {
          const iconMap = {
            'Ayuda': 'icon-info',
            'Sobre compras y devoluciones': 'icon-return',
            'Transporte logístico': 'icon-truck',
            'método de pago': 'icon-credit',
            'Método de pago': 'icon-credit',
            'Intercambio de información': 'icon-document-folder',
            'Sobre nosotros': 'icon-every-user',
            'About us': 'icon-every-user',
            'Terms-of-service': 'icon-file-text',
            'Contact us': 'icon-file-text',
            'Contáctenos': 'icon-file-text'
          };
          return iconMap[name] || 'icon-help';
        };
      },
      userMenu ()
      {
        return [
          {
            key: 0,
            link: '/user',
            title: 'user.account_admin',
            icon: 'icon-avatar'
          },
          {
            key: 5,
            title: 'home.my_order',
            link: '/user/order_list',
            icon: 'icon-order'
          },
          {
            key: 8,
            title: 'order.post_sale',
            link: '/user/refund_list',
            icon: 'icon-return'
          },
          {
            key: 7,
            title: 'user.mine_collcet',
            link: '/user/collect',
            icon: 'icon-star'
          },
          {
            key: 4,
            title: 'user.address_admin',
            link: '/user/address_list',
            icon: 'icon-local'
          },
          {
            key: 1,
            title: 'user.my_coupon',
            link: '/user/my_coupon',
            icon: 'icon-coupon'
          },
          {
            key: 9,
            title: 'user.settled_record',
            link: '/user/settle_record',
            icon: 'icon-file-text'
          },
          {
            key: 11,
            title: 'affiliate.menu_title',
            link: '/user/affiliate',
            icon: 'icon-wallet'
          },
          {
            key: 10,
            title: 'user.problem_feedback',
            link: '/user/feedback',
            icon: 'icon-help'
          }
        ]
      },
      currentMenu ()
      {
        // affiliate 子路径 → 高亮"网红分销"菜单项
        const affiliateSubs = ['/user/affiliate', '/user/affiliate_apply', '/user/affiliate_promote', '/user/affiliate_orders', '/user/affiliate_withdraw']
        if ( affiliateSubs.includes( this.$route.path ) )
        {
          return this.userMenu.find( el => el.key === 11 ) || this.userMenu[ 0 ];
        }
        // 优先根据 type 参数查找
        if ( this.$route.query.type )
        {
          return this.userMenu.find( el => el.key == this.$route.query.type ) || this.userMenu[ 0 ];
        }
        // 其次根据路径查找
        const menuByPath = this.userMenu.find( el => el.link === this.$route.path );
        return menuByPath || this.userMenu[ 0 ];
      },
      isAffiliateSub ()
      {
        return [ '/user/affiliate_apply', '/user/affiliate_promote', '/user/affiliate_orders', '/user/affiliate_withdraw' ].includes( this.$route.path )
      },
      isAffiliateRoute ()
      {
        return this.$route.path === '/user/affiliate' || this.isAffiliateSub
      },
      affiliateSubTitle ()
      {
        const map = {
          '/user/affiliate_apply': 'affiliate.apply_title',
          '/user/affiliate_promote': 'affiliate.promote_title',
          '/user/affiliate_orders': 'affiliate.orders_title',
          '/user/affiliate_withdraw': 'affiliate.withdraw_title'
        }
        return this.$t( map[ this.$route.path ] || 'affiliate.menu_title' )
      },
      hasChildContent ()
      {
        return this.$route.path !== '/user' || this.$route.query.type !== undefined;
      },
      orderQuickAccess() {
        return [
          { status: -1, icon: 'icon-order', label: this.$t('user.all_order'), route: '/user/order_list', type: 5 },
          { status: 0, icon: 'icon-wallet', label: this.$t('user.wait_payment'), route: '/user/order_list', type: 5 },
          { status: 1, icon: 'icon-truck', label: this.$t('user.wait_deliver'), route: '/user/order_list', type: 5 },
          { status: 2, icon: 'icon-inbox-in', label: this.$t('user.wait_received'), route: '/user/order_list', type: 5 },
          { status: 'refund', icon: 'icon-return', label: this.$t('order.post_sale'), route: '/user/refund_list', type: 8 }
        ]
      },
      mobileServiceMenu() {
        return [
          this.userMenu.find(m => m.key === 0),
          this.userMenu.find(m => m.key === 11),
          this.userMenu.find(m => m.key === 7),
          this.userMenu.find(m => m.key === 1),
          this.userMenu.find(m => m.key === 4),
          this.userMenu.find(m => m.key === 9),
          this.userMenu.find(m => m.key === 10)
        ].filter(Boolean)
      }
    },
    watch: {
      '$route.fullPath' ()
      {
        this.syncMenuCur();
      }
    },
    fetch ( { store } )
    {
      store.commit( 'isHeader', true );
      store.commit( 'isFooter', false );
    },
    head ()
    {
      const siteTitle = this.$store.state.titleCon || 'LEIEJ';
      return {
        title: this.$t('order.user_info') + "-" + siteTitle
      }
    },
    mounted ()
    {
      // 异步发送访问统计，不阻塞渲染
      this.$axios.get( '/api/common/userVisit' + '?page=' + this.$route.fullPath ).catch( () => { } );

      // 初始化 menuCur（先执行，避免等待）
      this.syncMenuCur();

      // PC端访问 /user 时，自动跳转到 type=0
      if ( process.client && window.innerWidth >= 1024 )
      {
        if ( this.$route.path === '/user' && !this.$route.query.type )
        {
          this.$nextTick( () =>
          {
            this.$router.replace( {
              path: '/user',
              query: { type: 0 }
            } );
          } );
        }
      }

      // 移动端获取 footer 数据
      this.fetchMobileFooterData();
    },
    created ()
    {
      // 预加载常用子页面组件，减少首次点击延迟
      if ( process.client )
      {
        this.$nextTick( () =>
        {
          // 预加载账号管理页面
          import( '~/pages/user/index.vue' ).catch( () => { } );
          // 预加载订单列表页面
          import( '~/pages/user/order_list.vue' ).catch( () => { } );
        } );
      }
    },
    methods: {
      syncMenuCur ()
      {
        this.menuCur = this.currentMenu ? this.currentMenu.key : 0;
      },
      goPage ( menu )
      {
        // 立即更新选中状态，给用户即时反馈
        this.menuCur = menu.key;

        // 如果是账号管理（key=0），直接跳转到 /user?type=0，不走 menu.link
        if ( menu.key === 0 )
        {
          this.$router.push( {
            path: '/user',
            query: { type: 0 }
          } );
        } else
        {
          this.$router.push( {
            path: menu.link,
            query: { type: menu.key }
          } );
        }
      },
      goInquiry ( type )
      {
        const path = type == '1' ? '/inquiry' : '/inquiry/list';
        this.$router.push( { path } );
      },
      goMerchant ()
      {
        this.$router.push( { path: '/merchant_settled' } );
      },
      openAccountSwitch ()
      {
        this.$store.commit( "isRegister", false );
        this.$store.commit( "setLoginMode", "switch" );
        this.$store.commit( "isLogin", true );
      },
      async logout ()
      {
        try
        {
          let val = this.$cookies.get( "auth.strategy" );
          window.localStorage.setItem( 'status', '0' );
          await this.$auth.logout( val );
          this.$store.commit( "cartNum", 0 );
          this.$router.replace( { path: "/" } );
        } catch ( err )
        {
          this.$message.error( this.$t( 'user.logout_failed' ) || 'Logout failed' );
        }
      },
      goOrderTab(item) {
        if (item.status === 'refund') {
          this.$router.push({ path: item.route, query: { type: item.type } });
        } else {
          this.$router.push({ path: item.route, query: { type: item.type, status: item.status } });
        }
      },
      fetchMobileFooterData() {
        if (process.client && window.innerWidth < 1024) {
          this.$axios.get('/api/pc/config').then(res => {
            const copyright = res.data.copyright || [];
            this.mobileHelpInfo = copyright.filter(c => c.type == '2' && c.show != '2');
            this.mobileAboutInfo = copyright.filter(c => c.type == '3' && c.show != '2');
            this.mobileSocialLinks = copyright.filter(c => c.show == '2');
            this.mobileCompanyData = copyright.filter(c => c.type != '1' && c.type != '2' && c.type != '3' && c.show != '2');
            this.mobileFooterLoaded = true;
          }).catch(() => {});
        }
      },
      translateFooterText(text) {
        const translations = {
          'About us': { 'zh-CN': '关于我们', 'en-US': 'About us', 'es-ES': 'Sobre nosotros' },
          'Terms-of-service': { 'zh-CN': '服务条款', 'en-US': 'Terms of service', 'es-ES': 'Términos de servicio' },
          'Intercambio de información': { 'zh-CN': '信息交流', 'en-US': 'Information exchange', 'es-ES': 'Intercambio de información' },
          'Sobre compras y devoluciones': { 'zh-CN': '关于购买和退货', 'en-US': 'About purchases and returns', 'es-ES': 'Sobre compras y devoluciones' },
          'Transporte logístico': { 'zh-CN': '物流运输', 'en-US': 'Logistics transport', 'es-ES': 'Transporte logístico' },
          'método de pago': { 'zh-CN': '支付方式', 'en-US': 'Payment method', 'es-ES': 'Método de pago' },
          'Método de pago': { 'zh-CN': '支付方式', 'en-US': 'Payment method', 'es-ES': 'Método de pago' },
          'Contact us': { 'zh-CN': '联系我们', 'en-US': 'Contact us', 'es-ES': 'Contáctenos' },
          'Ayuda': { 'zh-CN': '帮助', 'en-US': 'Help', 'es-ES': 'Ayuda' }
        };
        const locale = this.$i18n.locale;
        return translations[text] && translations[text][locale] ? translations[text][locale] : text;
      }
    }
  }
</script>
<style lang="scss" scoped>

  /* 移动端：无type参数时显示菜单，有type参数时显示内容 */
  @media (max-width: 1023px) {
    .user-menu-wrapper {
      display: block;
    }

    .user-content-wrapper {
      display: none;
    }

    /* 有type参数时 */
    .has-type .user-menu-wrapper {
      display: none;
    }

    .has-type .user-content-wrapper {
      display: block;
    }
  }

  /* PC端：始终显示菜单和内容 */
  @media (min-width: 1024px) {

    .user-layout.has-sidebar {
      grid-template-columns: 280px minmax(0, 1fr);
    }

    .user-menu-wrapper,
    .user-content-wrapper {
      display: block !important;
    }

  }

  .user-content-wrapper.affiliate-content-wrapper {
    min-height: 0;
  }

  @media (max-width: 1023px) {
    .user-content-wrapper.affiliate-content-wrapper {
      padding: 0;
      border: 0;
      border-radius: 0;
      background: transparent;
      box-shadow: none;
    }
  }

  @media (min-width: 1024px) {
    .user-content-wrapper.affiliate-content-wrapper {
      padding: 32px;
      border: 1px solid #d1d5db;
      border-radius: 8px;
      background: #fff;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
  }

  .switch-account-btn {
    margin-top: 12px;
    padding: 6px 12px;
    border: 1px solid #FF6B35;
    color: #FF6B35;
    background: #FFF7ED;
    border-radius: 999px;
    font-size: 12px;
    line-height: 1;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      background: #FFE6D5;
    }
  }

  /* 移动端菜单项样式 */
  .mobile-menu-item {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 16px 18px;
    cursor: pointer;
    transition: all 0.3s ease;
    border-bottom: 1px solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    &:active {
      background: #f8f8f8;
      transform: scale(0.98);
    }

    .menu-icon {
      color: #666;
    }

    .menu-text {
      font-size: 15px;
      font-weight: 500;
      color: #333;
    }

    &.logout-item {
      justify-content: center;

      .menu-text {
        color: #ff4d4f;
      }
    }
  }

  /* PC端菜单项样式 - 恢复原来的样式 */
  @media (min-width: 1024px) {
    .mobile-menu-item {
      border-bottom: none;
      border-radius: 8px;
      margin-bottom: 4px;
      padding: 12px 16px;
      gap: 12px;
      color: #4b5563;

      &:active {
        transform: none;
        background: transparent;
      }

      &:hover {
        background: #f3f4f6;
      }

      .menu-icon {
        color: #6b7280;
      }

      .menu-text {
        font-size: 14px;
        color: #4b5563;
      }

      &.active-menu {
        background: #fff7ed;

        .menu-icon {
          color: #FF6B35;
        }

        .menu-text {
          color: #FF6B35;
        }
      }

      &.logout-item {
        justify-content: center;

        .menu-text {
          color: #ff4d4f;
        }
      }
    }
  }

</style>
