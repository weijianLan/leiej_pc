<template>
  <div>
    <div class="header min_wrapper_1200">
      <div class="header-container" v-show="$route.path !== '/goods_search'">
        <!-- 第1组：Logo -->
        <div class="nav-group nav-group-logo">
          <div class="logo-wrapper" @click="goHome">
            <img :src="$store.state.logoUrl" v-if="$store.state.logoUrl" alt="Logo">
          </div>
        </div>

        <!-- 第2组：分类和菜单 -->
        <div class="nav-group nav-group-menu">
          <!-- 全部分类（PC和平板显示） -->
          <div class="menu-item-wrapper category-wrapper hide-mobile"
               @mouseenter="showCategoryMenu = true"
               @mouseleave="showCategoryMenu = false">
            <a class="menu-item">
              <span>{{ $t('home.classify') }}</span>
              <icon-down class="menu-arrow" theme="outline" size="10" fill="currentColor" />
            </a>

            <!-- 分类下拉菜单 -->
            <transition name="dropdown-fade">
              <div class="category-dropdown" v-if="showCategoryMenu">
                <div class="category-dropdown-inner">
                  <div class="category-item"
                       v-for="(cate, index) in categoryList"
                       :key="cate.store_category_id"
                       :class="{ 'active': currentCategoryIndex === index }"
                       @mouseenter="currentCategoryIndex = index"
                       @click="goCategory(cate.store_category_id)">
                    <span class="category-name">{{ cate.cate_name }}</span>
                    <span class="category-arrow" v-if="cate.children && cate.children.length">›</span>
                  </div>
                </div>

                <!-- 二级分类 -->
                <div class="category-sub" v-if="categoryList[currentCategoryIndex] && categoryList[currentCategoryIndex].children && categoryList[currentCategoryIndex].children.length">
                  <div class="sub-category-group"
                       v-for="subCate in categoryList[currentCategoryIndex].children"
                       :key="subCate.store_category_id">
                    <div class="sub-category-title" @click="goCategory(subCate.store_category_id)">
                      {{ subCate.cate_name }}
                    </div>
                    <div class="sub-category-items" v-if="subCate.children">
                      <a class="sub-category-item"
                         v-for="item in subCate.children"
                         :key="item.store_category_id"
                         @click="goCategory(item.store_category_id)">
                        {{ item.cate_name }}
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </transition>
          </div>

          <!-- 汉堡菜单（平板和手机显示） -->
          <client-only>
            <div class="mobile-menu-toggle show-tablet-mobile" @click="toggleMobileMenu">
              <icon-hamburger-button theme="outline" size="24" fill="currentColor" />
            </div>
          </client-only>

          <!-- 动态菜单项（仅PC显示） -->
          <div class="menu-item-wrapper hide-tablet-mobile"
               v-for="item in headerList"
               :key="item.link">
            <a @click="goUrl(item.link)"
               class="menu-item"
               :class="{ 'active': item.link === $route.path }">
              <span>{{ getMenuLabel(item) }}</span>
            </a>
          </div>
        </div>

        <!-- 第3组：搜索栏 -->
        <div class="nav-group nav-group-search">
          <div class="search-box">
            <input
              @keydown.enter.stop="submit"
              type="text"
              :placeholder="$t('home.search_pro')"
              v-model="search"
              class="search-input" />
            <button class="search-btn bg-color" @click="submit">
              <icon-search theme="outline" size="18" fill="currentColor" />
            </button>
          </div>
        </div>

        <!-- 第4组：用户操作区 -->
        <div class="nav-group nav-group-user">
          <div class="user-actions">
            <!-- 用户头像（PC和平板显示，手机隐藏） -->
            <client-only>
              <div class="nav-item dropdown-wrapper hide-mobile"
                   @mouseenter="user_show = true"
                   @mouseleave="user_show = false"
                   v-if="$auth.loggedIn && $auth.user">
                <a href="javascript:void(0);">
                  <img class="nav-icon" :src="$auth.user.avatar || require('~/assets/svg/DefaultAvatar.svg')" />
                  <img src="~/assets/images/king.png" class="king-badge"
                    v-if="$auth.user.is_open_member && $auth.user.is_money_level">
                  <icon-down class="nav-arrow hide-mobile" theme="outline" size="12" fill="currentColor" />
                </a>
                <div class="dropdown-menu" v-show="user_show">
                  <div class="dropdown-item" @click="$router.push({ path: '/user', query: { type: 0 } })">
                    <div class="dropdown-content">
                      <icon-avatar theme="outline" size="16" fill="currentColor" />
                      <span>{{ $t('user.account_admin') }}</span>
                    </div>
                  </div>
                  <div class="dropdown-divider"></div>
                  <div class="dropdown-item" @click="goInquiry('1')">
                    <div class="dropdown-content">
                      <icon-edit theme="outline" size="16" fill="currentColor" />
                      <span>{{ $t('inquiry.issue_inquiry') }}</span>
                    </div>
                  </div>
                  <div class="dropdown-item" @click="goInquiry('2')">
                    <div class="dropdown-content">
                      <icon-message theme="outline" size="16" fill="currentColor" />
                      <span>{{ $t('inquiry.my_inquiry') }}</span>
                    </div>
                  </div>
                  <div class="dropdown-divider"></div>
                  <div class="dropdown-item" @click="$router.push('/merchant_settled')">
                    <div class="dropdown-content">
                      <icon-shop theme="outline" size="16" fill="currentColor" />
                      <span>{{ $t('home.bus_settled') }}</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="nav-item auth-btns hide-mobile" v-else>
                <span @click="showLogin(0)" class="login-btn">{{ $t('login.login') }}</span>
                <span class="divider">/</span>
                <span @click="showLogin(1)" class="register-btn">{{ $t('login.register') }}</span>
              </div>
            </client-only>

            <!-- 购物车 -->
            <client-only>
              <nuxt-link to="/shopping_cart" class="nav-item" v-if="$auth.loggedIn && $auth.user">
                <icon-shopping class="nav-icon" theme="outline" size="28" fill="currentColor" />
                <span class="cart-badge" v-if="$store.state.cartnumber > 0">{{ $store.state.cartnumber }}</span>
              </nuxt-link>
            </client-only>

            <!-- 语言切换（PC和平板显示，手机隐藏） -->
            <div class="nav-item dropdown-wrapper hide-mobile"
                 @mouseenter="lang_show = true"
                 @mouseleave="lang_show = false">
              <a href="javascript:void(0);">
                <img class="nav-icon"
                  :src="require(`~/assets/svg/${$i18n.locale == 'zh-CN' ? 'cn' : ($i18n.locale == 'en-US' ? 'us' : 'mx')}_circle.svg`)" />
                <span class="nav-text hide-tablet">{{ $i18n.locale == 'zh-CN' ? $t('home.lang_zh') : ($i18n.locale == 'en-US' ? $t('home.lang_en') : $t('home.lang_es')) }}</span>
                <icon-down class="nav-arrow hide-tablet" theme="outline" size="12" fill="currentColor" />
              </a>
              <div class="dropdown-menu" v-show="lang_show">
                <div class="dropdown-item" @click="changeLang('zh-CN')" v-if="$i18n.locale != 'zh-CN'">
                  <div class="dropdown-content">
                    <img class="dropdown-icon" src="~/assets/svg/cn_circle.svg" />
                    <span>{{ $t('home.lang_zh') }}</span>
                  </div>
                </div>
                <div class="dropdown-item" @click="changeLang('en-US')" v-if="$i18n.locale != 'en-US'">
                  <div class="dropdown-content">
                    <img class="dropdown-icon" src="~/assets/svg/us_circle.svg" />
                    <span>{{ $t('home.lang_en') }}</span>
                  </div>
                </div>
                <div class="dropdown-item" @click="changeLang('es-ES')" v-if="$i18n.locale != 'es-ES'">
                  <div class="dropdown-content">
                    <img class="dropdown-icon" src="~/assets/svg/mx_circle.svg" />
                    <span>{{ $t('home.lang_es') }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 移动端菜单面板 -->
      <client-only>
        <transition name="mobile-menu-fade">
          <div class="mobile-menu-panel" v-if="showMobileMenu" @click="closeMobileMenu">
            <div class="mobile-menu-content" @click.stop>
              <!-- 移动端菜单项 -->
              <div class="mobile-menu-item" v-for="item in headerList" :key="item.link" @click="goUrl(item.link); closeMobileMenu()">
                <span>{{ getMenuLabel(item) }}</span>
              </div>
            </div>
          </div>
        </transition>
      </client-only>
    </div>
  </div>
</template>
<script>
  import $ from "@/plugins/jquery";
  export default {
    name: "headers",
    mixins: [],
    data ()
    {
      return {
        lang_show: false,
        inquiry_show: false,
        more_show: false,
        user_show: false,
        showCategoryMenu: false,
        showMobileMenu: false,
        currentCategoryIndex: 0,
        categoryList: [],
        headerList: [],
        search: "",
        userInfo: {},
        showCode: false,
        hotSearchList: [],
        dialogVisible: false,
        current: 1,
        account: "",
        password: "",
        captcha: "",
        keyCode: "",
        info: '',
        isShow: true,
        appidNum: '',
        hosts: '',
        codes: '',
        fromPath: '',
        disabled: false,
      }
    },
    computed: {
      getMenuLabel() {
        return (item) => {
          const locale = this.$i18n.locale;
          let label = locale === 'en-US' ? item.english_label :
                     locale === 'zh-CN' ? item.label : item.spanish_label;

          // 简化为更专业的西班牙语翻译
          if (locale === 'es-ES') {
            const simplifyMap = {
              'Todos los Productos': 'Catálogo',      // 产品目录 - 电商专业术语
              'Ofertas y Promociones': 'Promociones', // 促销 - 保留完整含义
              'boutiques': 'Premium',                 // 高端精选 - 国际化术语
              'Tiendas': 'Tiendas',                   // 店铺 - 保持不变
              'Categorías': 'Categorías'              // 分类 - 保持不变
            };
            label = simplifyMap[label] || label;
          }

          return label;
        }
      }
    },
    watch: {
      $route: {
        handler: function ( newVal, oldVal )
        {
          this.search = newVal.query.title ? newVal.query.title : '';
        },
        // 深度观察监听
        deep: true
      }
    },
    head ()
    {
      return {
        title: this.$store.state.titleCon
      }
    },
    beforeMount ()
    {
      if ( this.$auth.loggedIn )
      {
        this.gainCount();
      }
      this.getHotSearchList();
      this.getHeaderList();
      this.getCategoryList();
    },
    mounted ()
    {
      window.addEventListener( 'keydown', this.keyDown );
      this.hosts = location.origin + location.pathname;
      this.fromPath = this.$cookies.get( "fromPath" );
      if ( this.codes )
      {
        this.loginCode();
      }
      // $.post('https://translate.googleapis.com/translate_a/t?anno=3&client=te&format=html&v=1.0&key&logld=vTE_20220117&sl=zh-CN&tl=es&tc=2&dom=1&sr=1&tk=320532.135774&mode=1',{
      //   q:'哈拉少'
      // })
      // .then((response)=>{
      //  console.log(response) //翻译结果
      // })
      // return

      // 谷歌全栈翻译
      // const s = document.createElement('script');
      // s.type = 'text/javascript';
      // s.src = 'http://translate.google.com/translate_a/element.js?&cb=googleTranslateElementInit';
      // document.body.appendChild(s);
      // var langName = navigator.language ? navigator.language.split('-')[0].toLowerCase() : 'en';
      // var google_translate_element = document.getElementById('google_translate_element');
      // var times = 0
      // console.log(langName)
      // var timer = setInterval(()=>{
      //   if(times>20){
      //     clearInterval(timer);
      //   }
      //   if (google_translate_element&&google){
      //     clearInterval(timer);
      //     new google.translate.TranslateElement({
      //       pageLanguage: langName,
      //       multilanguagePage:false,
      //       // en,zh-CN,hr,cs,da,nl,fr,de,el,iw,hu,ga,it,ja,ko,pt,ro,ru,sr,es,th,vi
      //       includedLanguages: 'en,zh-CN,es',
      //       // google.translate.TranslateElement.InlineLayout.SIMPLE,
      //       layout: /mobile/i.test(navigator.userAgent) ? 0 : 2,
      //       autoDisplay: false,
      //       // pageLanguage: 'en',
      //       // includedLanguages: 'en,zh-CN,hr,cs,da,nl,fr,de,el,iw,hu,ga,it,ja,ko,pt,ro,ru,sr,es,th,vi',
      //       // autoDisplay: false,
      //       gaTrack: true,
      //       // gaId: 'UA-4334041-9',
      //       // layout: google.translate.TranslateElement.InlineLayout.SIMPLE
      //     }, 'google_translate_element');

      //   }
      // },1000)
    },
    destroyed ()
    {
      window.removeEventListener( 'keydown', this.keyDown, false );
      // 确保恢复滚动
      document.body.style.overflow = '';
    },
    methods: {
      toggleMobileMenu() {
        this.showMobileMenu = !this.showMobileMenu;
        // 防止背景滚动
        if (this.showMobileMenu) {
          document.body.style.overflow = 'hidden';
        } else {
          document.body.style.overflow = '';
        }
      },
      closeMobileMenu() {
        this.showMobileMenu = false;
        document.body.style.overflow = '';
      },
      changeLang ( item )
      {
        this.$cookies.set( 'lange', item );
        this.$i18n.locale = item
        this.$store.commit( "SET_LANG", item );
        this.lang_show = false;
        location.reload();
      },
      goInquiry ( type )
      {
        if ( type == '1' )
        {
          this.$router.push( {
            path: '/inquiry'
          } );
        } else
        {
          this.$router.push( {
            path: '/inquiry/list'
          } );
        }

      },
      getHotSearchList ()
      {
        this.$axios.get( "/api/common/hot_keyword" ).then( res =>
        {
          this.hotSearchList = res.data;
        } )
      },
      getHeaderList ()
      {
        this.$axios.get( "/api/pc/home" ).then( res =>
        {
          this.headerList = res.data.pc_home_tab || [];
        } ).catch( err =>
        {
          console.error('Failed to load header menu:', err);
        } )
      },
      goUrl(url) {
        if(!url) return;
        let isHttp = url.substring(0,4) == 'http' ? true : false;
        if(isHttp){
          location.href = url;
        }else{
          this.$router.push({ path: url });
        }
      },
      getCategoryList() {
        this.$axios.get("/api/store/product/category/lst").then(res => {
          this.categoryList = res.data || [];
        }).catch(err => {
          console.error('Failed to load category list:', err);
        });
      },
      goCategory(categoryId) {
        this.showCategoryMenu = false;
        this.$router.push({
          path: '/goods_cate',
          query: { sid: categoryId }
        });
      },
      // AddFavorite() {
      //   let url = window.location;
      //   let title = document.title;
      //   let ua = navigator.userAgent.toLowerCase();
      //   if (ua.indexOf("360se") > -1) {
      //     // this.$message("由于360浏览器功能限制，请按 Ctrl+D 手动收藏！");
      //     this.$message("Plece use Ctrl+D collect!")
      //   } else if (ua.indexOf("msie 8") > -1) {
      //     window.external.AddToFavoritesBar(url, title); //IE8
      //   } else if (document.all) {
      //     try {
      //       window.external.addFavorite(url, title);
      //     } catch (e) {
      //       // this.$message("您的浏览器不支持,请按 Ctrl+D 手动收藏!");
      //       this.$message("Plece use Ctrl+D collect!")
      //     }
      //   } else if (window.sidebar) {
      //     this.$message("Plece use Ctrl+D collect!")
      //     // this.$message("您的浏览器不支持,请按 Ctrl+D 手动收藏!");
      //   } else {
      //     // this.$message("您的浏览器不支持,请按 Ctrl+D 手动收藏!");
      //     this.$message("Plece use Ctrl+D collect!")
      //   }
      // },
      gainCount: function ()
      {
        let that = this;
        that.$axios.get( '/api/user/cart/count' ).then( res =>
        {
          that.$store.commit( 'cartNum', res.data[ 0 ].count || 0 );
        } );
      },
      submit ()
      {
        if ( this.$route.path == '/goods_cate' )
        {
          this.$router.push( {
            path: '/goods_cate',
            query: {
              title: this.search ? this.search.trim() : ''
            }
          } );
          this.search = '';
        } else
        {
          this.$router.push( {
            path: '/goods_search',
            query: {
              title: this.search ? this.search.trim() : ''
            }
          } );
          this.search = '';
        }
      },
      handleClose ()
      {
        this.dialogVisible = false
      },
      showLogin ( type )
      {
        this.$store.commit( "setLoginMode", type == 1 ? "register" : "switch" )
        this.$store.commit( "isLogin", true )
        this.$store.commit( "isRegister", type == 1 )
      },
      keyDown ( e )
      {
        // this.submit()
      },
      goHome ()
      {
        this.$router.push( {
          path: '/'
        } );
      },
      async loginCode ()
      {
        let that = this;
        await that.$auth.loginWith( 'local3', {
          params: {
            code: this.codes
          }
        } ).then( () =>
        {
          that.isShow = false;
          if ( this.fromPath )
          {
            let path = this.fromPath.split( that.$router.history.base );
            let fromPath = path.join( '' );
            that.$router.push( fromPath );
          } else
          {
            that.$router.push( '/' );
          }
          that.$cookies.remove( "fromPath" );
        } ).catch( err =>
        {
          // that.$layer.msg('登录失败');
        } )
      },
      async code ()
      {
        let that = this;
        if ( !that.account ) return that.$message.error( that.$t( 'home.phone_msg' ) );
        if ( !/^\d+$/.test( that.account ) ) return that.$message.error( that.$t( 'home.phone_msg_err' ) );
        await this.$axios.post( "/api/auth/verify", {
          phone: that.account,
          type: 'mobile',
          key: that.keyCode
        } ).then( res =>
        {
          that.$message.success( res.message );
          that.sendCode();
        } ).catch( err =>
        {
          that.$message.error( err );
        } );
      },
    }
  }
</script>
<style lang="scss">
  @import "../static/iconfont.css";

  body {
    top: 0 !important;
  }

  .goog-te-banner-frame {
    visibility: hidden !important;
  }

  .skiptranslate {
    // display: none!important;
  }

  .goog-te-gadget-simple {
    display: flex !important;
    align-items: center !important;
    background-color: transparent !important;
    border: none !important;
  }

  .goog-te-gadget img {
    display: none !important;
  }

  .goog-te-gadget-simple .goog-te-menu-value span {
    border: none !important;
  }

  .lang_box {
    position: absolute;
    top: 50px;
    left: 0;
    // width: 100px;
    z-index: 30;
    font-size: 13px;
    background: #fff;
    border-radius: 4px;
    border: 1px solid #e8e8e8;
    padding: 15px 10px;
    box-shadow: 0 2px 8px 0 #c7c7c7;
    font-weight: bold;

    .lg_item {
      color: #000;
      margin-top: 10px;
      // height: 20px;
      line-height: 22px;
    }

    .lg_item:nth-of-type(1) {
      margin: 0;
    }
  }

  /* 新增：统一下拉菜单样式 */
  .dropdown-wrapper {
    position: relative;

    a {
      color: inherit;

      &:hover {
        color: inherit;
      }
    }
  }

  .dropdown-menu {
    position: absolute;
    top: 100%;
    right: 0;
    margin-top: 8px;
    z-index: 30;
    background: #fff;
    border-radius: 4px;
    border: 1px solid #e8e8e8;
    padding: 2px 0;
    box-shadow: 0 2px 8px 0 rgba(0, 0, 0, 0.08);
    animation: dropdownFadeIn 0.15s ease-out;
    pointer-events: auto;

    /* 添加上方透明区域，防止鼠标移动时消失 */
    &::after {
      content: '';
      position: absolute;
      bottom: 100%;
      left: 0;
      right: 0;
      height: 8px;
    }

    &::before {
      content: '';
      position: absolute;
      top: -4px;
      right: 15px;
      width: 0;
      height: 0;
      border-left: 4px solid transparent;
      border-right: 4px solid transparent;
      border-bottom: 4px solid #fff;
      filter: drop-shadow(0 -1px 1px rgba(0, 0, 0, 0.05));
    }

    .dropdown-item {
      cursor: pointer;
      transition: all 0.2s;

      &:hover {
        background: #f7f8fa;

        .dropdown-content {
          color: #fc780e;

          svg,
          .dropdown-icon {
            color: #fc780e;
          }
        }
      }

      .dropdown-content {
        display: flex;
        align-items: center;
        padding: 8px 24px 8px 16px;
        color: #333;
        font-size: 14px;
        line-height: 1;
        white-space: nowrap;

        svg,
        .dropdown-icon {
          width: 20px;
          height: 20px;
          margin-right: 8px;
          color: #666;
          transition: all 0.2s;
          display: block;
        }

        span {
          line-height: 16px;
        }
      }
    }

    .dropdown-divider {
      height: 1px;
      margin: 4px 0;
      background: #e8e8e8;
    }
  }


  @keyframes dropdownFadeIn {
    from {
      opacity: 0;
      transform: translateY(-8px);
    }

    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  .header {
    width: 100%;
    height: 77px;
    // line-height: 40px;
    background-color: #fff;
    font-size: 12px;
    color: #B4B4B4;
    cursor: pointer;

    .gzhaocode {
      width: 80px;
      // height: 102px;
      position: absolute;
      right: 0;
      top: 30px;
      display: none;

      .code {
        width: 80px;
        // height: 120px;
        padding: 12px 5px 5px 5px;
        background: #fff;
        box-shadow: 0px 3px 20px rgba(0, 0, 0, 0.08);
        text-align: center;
      }

      img {
        width: 70px;
        height: 70px;
      }

      span {
        display: inline-block;
        font-size: 9px;
        color: #666666;
      }
    }

    .headerCon {
      height: 100%;
      position: relative;
      width: 1200px;
      margin: 0 auto 23px;

      .right {
        height: 77px;
        display: flex;
        align-items: center;
      }

      .user-menu-wrapper {
        height: auto;
        line-height: normal;
      }

      .user {
        gap: 0;

        .nav-item {
          display: flex;
          align-items: center;
          color: #333;
          font-size: 15px;
          transition: color 0.3s;
          position: relative;
          padding: 8px 12px;
          border-radius: 50px;

          &::before {
            content: '';
            position: absolute;
            inset: 0;
            background: #fff3e8;
            border-radius: 50px;
            transform: scale(0);
            transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1);
            z-index: 0;
            pointer-events: none;
          }

          > a,
          > span,
          > .nav-icon,
          > .nav-text,
          > .cart-badge {
            position: relative;
            z-index: 1;
          }

          a {
            display: flex;
            align-items: center;
            color: inherit;
            position: relative;
            z-index: 1;
          }

          &:hover > a,
          &:hover {
            color: #fc780e;
          }

          &:hover::before {
            transform: scale(1);
          }

          .nav-icon {
            width: 22px;
            height: 22px;
            margin-right: 10px;
            flex-shrink: 0;
            display: block;
          }

          svg.nav-icon {
            width: 28px;
            height: 28px;
          }

          .nav-text {
            white-space: nowrap;
          }

          .nav-arrow {
            margin-left: 6px;
            transition: transform 0.3s;
          }

          &.dropdown-wrapper:hover .nav-arrow {
            transform: rotate(180deg);
          }

          .king-badge {
            width: 12px;
            height: 11px;
            margin-left: 6px;
          }

          .cart-badge {
            position: absolute;
            top: -4px;
            left: 12px;
            background: #ff4d4f;
            color: #fff;
            font-size: 10px;
            width: 16px;
            height: 16px;
            border-radius: 50%;
            font-weight: bold;
            display: flex;
            align-items: center;
            justify-content: center;
            line-height: 1;
          }
        }

        .auth-btns {
          display: flex;
          align-items: center;
          gap: 8px;

          .login-btn,
          .register-btn {
            cursor: pointer;
            transition: all 0.3s;

            &:hover {
              color: #fc780e;
              transform: translateY(-1px);
            }
          }

          .divider {
            color: rgba(51, 51, 51, 0.3);
          }
        }

        @keyframes pulse {

          0%,
          100% {
            transform: scale(1);
          }

          50% {
            transform: scale(1.1);
          }
        }
      }
    }
  }

  .nav {
    width: 100%;
    // height: 140px;
    // background: #FFFFFF;

    .cartNum {
      // width: 118px;
      height: 40px;
      padding: 0 10px;
      border: 1px solid #fc780e;
      text-align: center;
      line-height: 40px;
      color: #fc780e;
      cursor: pointer;

      &.on {
        color: #fc780e;

        &:hover {
          opacity: 1;
        }
      }

    }

    .navCon {
      // height: 140px;
      // padding-bottom: 30px;

      .textPic {
        height: 100%;

        .icon {
          cursor: pointer;
          width: 112px;
          height: 40px;

          img {
            width: 100%;
            height: 100%;
          }
        }
      }

      .search {
        width: 400px;
        height: 38px;
        border: 1px solid #e0e0e0;
        border-radius: 19px;
        cursor: pointer;
        margin-left: 35px;
        position: relative;
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
        transition: all 0.3s;
        background: #fff;

        &:focus-within {
          border-color: #fc780e;
          box-shadow: 0 2px 8px rgba(252, 120, 14, 0.12);
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          font-size: 18px;
          color: #999;
          pointer-events: none;
          z-index: 1;
        }

        .text {
          width: calc(100% - 55px);
          padding-left: 40px;
          color: #C1C1C1;
          position: relative;

          input {
            width: 100%;
            height: 36px;
            border: none;
            outline: none;
            padding: 0;
            font-size: 13px;
            background: transparent;

            &::placeholder {
              color: #999;
            }
          }
        }

        .bnt {
          width: 45px;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          position: absolute;
          right: 0;
          top: 0;
          border-radius: 0 19px 19px 0;
          transition: all 0.3s;

          &:hover {
            opacity: 0.9;
          }

          svg {
            display: block;
            width: 18px;
            height: 18px;
          }
        }

        .search-hot {
          width: 560px;
          height: 23px;
          overflow: hidden;
          position: absolute;
          bottom: -35px;
          left: 0;

          span {
            display: inline-block;
            padding: 0 10px;
            color: #999999;

            &:hover {
              color: #fc780e;
            }
          }
        }
      }
    }
  }

  /* ========== 4组布局样式 ========== */
  .header-container {
    display: flex;
    align-items: center;
    height: 100%;
    max-width: 1400px;
    margin: 0 auto;
    padding: 0 20px;
    gap: 16px;
  }

  /* 第1组：Logo */
  .nav-group-logo {
    flex: 0 0 auto;

    .logo-wrapper {
      cursor: pointer;
      width: 112px;
      height: 40px;

      img {
        width: 100%;
        height: 100%;
        object-fit: contain;
      }
    }
  }

  /* 第2组：菜单区域 */
  .nav-group-menu {
    display: flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;

    .menu-item-wrapper {
      position: relative;

      .menu-item {
        display: flex;
        align-items: center;
        color: #333;
        font-size: 15px;
        cursor: pointer;
        padding: 8px 12px;
        border-radius: 50px;
        white-space: nowrap;
        position: relative;
        transition: all 0.25s;

        > span,
        .menu-arrow {
          position: relative;
          z-index: 1;
        }

        .menu-arrow {
          margin-left: 6px;
          transition: transform 0.3s;
        }

        &::before {
          content: '';
          position: absolute;
          inset: 0;
          background: #fff3e8;
          border-radius: 50px;
          transform: scale(0);
          transition: transform 0.25s;
          z-index: 0;
        }

        &:hover::before,
        &.active::before {
          transform: scale(1);
        }

        &:hover .menu-arrow {
          transform: rotate(180deg);
        }
      }
    }

    /* 分类下拉菜单 */
    .category-wrapper {
      .category-dropdown {
        position: absolute;
        top: 100%;
        left: 0;
        margin-top: 0;
        padding-top: 8px;
        background: #fff;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        display: flex;
        min-width: 760px;

        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 8px;
          background: transparent;
        }

        .category-dropdown-inner {
          width: 200px;
          padding: 12px 0;
          border-right: 1px solid #f0f0f0;

          .category-item {
            padding: 10px 20px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: space-between;
            transition: background 0.2s;

            .category-name {
              flex: 1;
              color: #333;
              font-size: 14px;
            }

            .category-arrow {
              color: #999;
              font-size: 18px;
              margin-left: 8px;
              transition: transform 0.2s;
            }

            &:hover,
            &.active {
              background: #f7f8fa;

              .category-name {
                color: #fc780e;
              }

              .category-arrow {
                color: #fc780e;
                transform: translateX(3px);
              }
            }
          }
        }

        .category-sub {
          flex: 1;
          padding: 12px 20px;
          max-height: 500px;
          overflow-y: auto;

          .sub-category-group {
            margin-bottom: 20px;

            &:last-child {
              margin-bottom: 0;
            }

            .sub-category-title {
              font-size: 14px;
              font-weight: 500;
              color: #333;
              margin-bottom: 8px;
              cursor: pointer;

              &:hover {
                color: #fc780e;
              }
            }

            .sub-category-items {
              display: flex;
              flex-wrap: wrap;
              gap: 8px;

              .sub-category-item {
                font-size: 13px;
                color: #666;
                cursor: pointer;
                padding: 6px 14px;
                border-radius: 12px;
                transition: all 0.2s;

                &:hover {
                  background: #fff3e8;
                  color: #fc780e;
                }
              }
            }
          }
        }
      }
    }
  }

  /* 第3组：搜索框 - 自适应（关键修复） */
  .nav-group-search {
    flex: 1;
    min-width: 0; /* 关键：允许搜索框缩小 */

    .search-box {
      display: flex;
      align-items: center;
      width: 100%;
      height: 40px;
      border: 2px solid #e0e0e0;
      border-radius: 20px;
      overflow: hidden;
      transition: all 0.3s;

      &:focus-within {
        border-color: #fc780e;
        box-shadow: 0 0 0 3px rgba(252, 120, 14, 0.1);
      }

      .search-input {
        flex: 1;
        min-width: 0; /* 关键：允许input缩小 */
        height: 100%;
        border: none;
        outline: none;
        padding: 0 16px;
        font-size: 14px;

        &::placeholder {
          color: #999;
        }
      }

      .search-btn {
        width: 40px;
        height: 100%;
        border: none;
        color: #fff;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: all 0.3s;

        &:hover {
          opacity: 0.9;
        }
      }
    }
  }

  /* 第4组：用户操作区 */
  .nav-group-user {
    flex: 0 0 auto;

    .user-actions {
      display: flex;
      align-items: center;
      gap: 0;

      .nav-item {
        display: flex;
        align-items: center;
        color: #333;
        font-size: 15px;
        position: relative;
        padding: 8px 12px;
        border-radius: 50px;

        &::before {
          content: '';
          position: absolute;
          inset: 0;
          background: #fff3e8;
          border-radius: 50px;
          transform: scale(0);
          transition: transform 0.25s;
          z-index: 0;
        }

        > a,
        > span,
        .nav-icon,
        .nav-text,
        .nav-arrow,
        .king-badge {
          position: relative;
          z-index: 1;
        }

        a {
          display: flex;
          align-items: center;
          color: inherit;
        }

        &:hover::before {
          transform: scale(1);
        }

        .nav-icon {
          width: 28px;
          height: 28px;
          flex-shrink: 0;
        }

        img.nav-icon {
          width: 28px;
          height: 28px;
          border-radius: 50%;
          object-fit: cover;
        }

        svg.nav-icon {
          width: 28px;
          height: 28px;
        }

        .nav-icon + .nav-text {
          margin-left: 10px;
        }

        .nav-text {
          white-space: nowrap;
        }

        .nav-arrow {
          margin-left: 6px;
          transition: transform 0.3s;
        }

        &.dropdown-wrapper:hover .nav-arrow {
          transform: rotate(180deg);
        }

        .king-badge {
          width: 12px;
          height: 11px;
          margin-left: 6px;
        }

        .cart-badge {
          position: absolute;
          top: 2px;
          right: 2px;
          background: #ff4d4f;
          color: #fff;
          font-size: 10px;
          min-width: 16px;
          height: 16px;
          padding: 0 4px;
          border-radius: 8px;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          box-shadow: 0 0 0 2px #fff;
        }
      }

      .auth-btns {
        display: flex;
        align-items: center;
        gap: 8px;

        .login-btn,
        .register-btn {
          cursor: pointer;
          transition: all 0.3s;

          &:hover {
            color: #fc780e;
            transform: translateY(-1px);
          }
        }

        .divider {
          color: rgba(51, 51, 51, 0.3);
        }
      }
    }
  }

  /* 下拉动画 */
  .dropdown-fade-enter-active,
  .dropdown-fade-leave-active {
    transition: all 0.2s ease;
  }

  .dropdown-fade-enter,
  .dropdown-fade-leave-to {
    opacity: 0;
    transform: translateY(-10px);
  }

  /* 移动端菜单面板 */
  .mobile-menu-panel {
    position: fixed;
    top: 77px;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 999;

    .mobile-menu-content {
      background: #fff;
      padding: 8px 0;
      max-height: 400px;
      overflow-y: auto;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);

      .mobile-menu-item {
        padding: 14px 20px;
        font-size: 15px;
        color: #333;
        cursor: pointer;
        transition: background 0.2s;
        border-bottom: 1px solid #f0f0f0;

        &:last-child {
          border-bottom: none;
        }

        &:hover {
          background: #f7f8fa;
        }

        &:active {
          background: #e8e8e8;
        }
      }
    }
  }

  .mobile-menu-fade-enter-active {
    transition: all 0.3s ease;

    .mobile-menu-content {
      transition: transform 0.3s ease;
    }
  }

  .mobile-menu-fade-leave-active {
    transition: all 0.2s ease;

    .mobile-menu-content {
      transition: transform 0.2s ease;
    }
  }

  .mobile-menu-fade-enter,
  .mobile-menu-fade-leave-to {
    opacity: 0;

    .mobile-menu-content {
      transform: translateY(-20px);
    }
  }

  /* 汉堡菜单默认隐藏 */
  .mobile-menu-toggle {
    display: none !important;
  }

  /* ========== 响应式设计 ========== */
  /* 平板端 (768-1024px) */
  @media (max-width: 1024px) {
    .header-container {
      gap: 12px;
      padding: 0 16px;
    }

    /* 显示汉堡菜单 */
    .mobile-menu-toggle.show-tablet-mobile {
      display: flex !important;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      padding: 8px;
      border-radius: 8px;
      transition: background 0.3s;

      &:hover {
        background: #f7f8fa;
      }
    }

    /* 隐藏动态菜单项 */
    .hide-tablet-mobile {
      display: none !important;
    }

    /* 隐藏语言文字和箭头 */
    .hide-tablet {
      display: none !important;
    }

    .nav-group-logo {
      .logo-wrapper {
        width: 100px;
        height: 36px;
      }
    }

    .nav-group-menu {
      .menu-item {
        font-size: 14px;
        padding: 8px 10px;
      }
    }
  }

  /* 手机端 (<768px) */
  @media (max-width: 767px) {
    .header {
      height: 60px;
    }

    .header-container {
      gap: 8px;
      padding: 0 12px;
    }

    /* 隐藏：分类、头像、语言 */
    .hide-mobile {
      display: none !important;
    }

    /* 显示汉堡菜单 */
    .mobile-menu-toggle.show-tablet-mobile {
      display: flex !important;
      padding: 6px;
      flex-shrink: 0; /* 防止汉堡菜单被压缩 */
    }

    .nav-group-logo {
      flex: 0 0 70px; /* 固定宽度 */

      .logo-wrapper {
        width: 70px;
        height: 28px;
      }
    }

    .nav-group-menu {
      flex: 0 0 auto;
      flex-shrink: 0; /* 防止菜单被压缩 */
    }

    .nav-group-search {
      flex: 1 1 0; /* 关键修改：flex-basis 设为 0，让搜索框按比例分配空间 */
      min-width: 0; /* 允许缩小到内容宽度以下 */
      max-width: calc(100vw - 70px - 36px - 36px - 60px); /* 限制最大宽度 = 屏幕宽度 - Logo - 菜单 - 购物车 - padding/gap */

      .search-box {
        width: 100%;
        max-width: 100%; /* 确保不超出父容器 */
        height: 36px;
        border-width: 1px;

        .search-input {
          font-size: 13px;
          padding: 0 8px;
          min-width: 60px; /* 输入框最小宽度 */
        }

        .search-btn {
          width: 36px;
          flex-shrink: 0;
        }
      }
    }

    .nav-group-user {
      flex: 0 0 auto;
      flex-shrink: 0; /* 防止用户操作区被压缩 */

      .user-actions {
        gap: 0;

        .nav-item {
          padding: 4px 6px;

          .nav-icon,
          img.nav-icon,
          svg.nav-icon {
            width: 24px;
            height: 24px;
          }

          .cart-badge {
            min-width: 14px;
            height: 14px;
            font-size: 9px;
            top: 0;
            right: 0;
          }
        }
      }
    }

    .mobile-menu-panel {
      top: 60px;
    }
  }

  /* 超小屏幕 (<480px) */
  @media (max-width: 479px) {
    .header-container {
      gap: 6px;
      padding: 0 8px;
    }

    .nav-group-logo {
      flex: 0 0 60px; /* 固定宽度 */

      .logo-wrapper {
        width: 60px;
        height: 24px;
      }
    }

    .nav-group-menu {
      flex-shrink: 0; /* 防止菜单被压缩 */
    }

    .nav-group-search {
      flex: 1 1 0; /* flex-basis 设为 0 */
      min-width: 0;
      max-width: calc(100vw - 60px - 32px - 32px - 50px); /* 更精确的计算 */

      .search-box {
        width: 100%;
        max-width: 100%;
        height: 32px;
        border-width: 1px;

        .search-input {
          font-size: 12px;
          padding: 0 6px;
          min-width: 50px; /* 最小宽度 */
        }

        .search-btn {
          width: 32px;
          flex-shrink: 0;

          svg {
            width: 16px;
            height: 16px;
          }
        }
      }
    }

    .nav-group-user {
      flex: 0 0 auto;
      flex-shrink: 0; /* 防止用户操作区被压缩 */

      .user-actions {
        gap: 0;

        .nav-item {
          padding: 3px 4px;

          .nav-icon,
          img.nav-icon,
          svg.nav-icon {
            width: 22px;
            height: 22px;
          }

          .cart-badge {
            min-width: 12px;
            height: 12px;
            font-size: 8px;
            top: -2px;
            right: -2px;
          }
        }
      }
    }

    .mobile-menu-toggle {
      padding: 4px;
      flex-shrink: 0;

      svg {
        width: 20px !important;
        height: 20px !important;
      }
    }
  }
</style>
