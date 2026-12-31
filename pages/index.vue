<template>
  <div class="index">
    <h1 class="sr-only">{{ $t('index.seo_h1') }}</h1>
    <!--商品分类-->
    <!-- 已移动到 headers.vue 导航栏中 -->
    <!-- <div class="categoryMain">
      <div class="wrapper_1200">
        <div class="list wrapper_1200 acea-row row-middle">
          <div class="categoryBtn" @mouseover="showCategory = true" @mouseleave="showCategory = false">
            {{$t('home.classify')}}
          </div>
          <a @click="goUrl(item.link)" class="item" :class="{ 'font-color': item.link === $route.path }"
                     v-for="(item, index) in headerList" :key="index">{{$i18n.locale=='en-US'?item.english_label:($i18n.locale=='zh-CN'?item.label:item.spanish_label) }}
          </a>
        </div>
      </div>
    </div> -->
    <!--促销横幅-->
    <!-- <div class="w-full">
      <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto relative overflow-hidden md:py-4">
        <div class="absolute left-0 top-0 bottom-0 w-[60px] bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
        <div class="absolute right-0 top-0 bottom-0 w-[60px] bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>
        <div class="promo-scroll">
          <span class="promo-item">🛡️ {{$t('index.promo_secure')}}</span>
          <span class="promo-item">🏆 {{$t('index.promo_certified')}}</span>
          <span class="promo-item">📦 {{$t('index.promo_free_ship')}}</span>
          <span class="promo-item">🚚 {{$t('index.promo_local')}}</span>
          <span class="promo-item">🔁 {{$t('index.promo_returns')}}</span>
          <span class="promo-item">🛡️ {{$t('index.promo_secure')}}</span>
          <span class="promo-item">🏆 {{$t('index.promo_certified')}}</span>
          <span class="promo-item">📦 {{$t('index.promo_free_ship')}}</span>
          <span class="promo-item">🚚 {{$t('index.promo_local')}}</span>
          <span class="promo-item">🔁 {{$t('index.promo_returns')}}</span>
        </div>
      </div>
    </div> -->
    <!--轮播图-->
    <div class="w-full bg-white relative">
      <div class="w-full">
        <div class="overflow-hidden relative">
          <div v-swiper:mySwiper="swiperOption" class="relative">
            <div class="swiper-wrapper">
              <div
                @click="goUrl(item.link)"
                class="swiper-slide"
                v-for="(item, index) in swiperData"
                :key="index"
                v-if="index<10 && swiperData.length"
              >
                <img
                  :src="imageUrl(item.image, 800, 400)"
                  :loading="index === 0 ? 'eager' : 'lazy'"
                  :fetchpriority="index === 0 ? 'high' : 'auto'"
                  width="800"
                  height="400"
                  decoding="async"
                  class="w-full h-auto block"
                />
              </div>
              <div v-if="!swiperData.length" class="swiper-slide">
                <div class="w-full h-[200px] md:h-[400px] bg-gray-100"></div>
              </div>
            </div>
            <div class="swiper-pagination paginationBanner relative z-20" v-if="swiperData.length"></div>
          </div>
          <div class="absolute bottom-0 left-0 right-0 h-40 md:h-64 bg-gradient-to-t from-[#f5f5f5] via-[#f5f5f5]/70 to-transparent pointer-events-none z-10 hidden md:block"></div>
        </div>
      </div>
    </div>

    <section v-if="recommendList2.length" class="w-[90%] md:w-full md:max-w-[1200px] mx-auto my-4 md:my-6" aria-labelledby="home-bestsellers-title">
      <div class="bg-white rounded-xl p-4 md:p-6 border border-gray-200">
        <h2 id="home-bestsellers-title" class="mb-4 text-lg md:text-xl font-bold text-[#333]">{{ $t('index.bestsellers') }}</h2>
        <HomeProductCards :products="recommendList2.slice(0, 6)" />
      </div>
    </section>

    <!-- 二级分类 -->
    <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto mt-5 mb-3 md:mb-6 relative z-20">
      <div class="bg-white rounded-2xl p-4 md:p-5 shadow-sm border border-gray-300">
        <div class="grid grid-cols-4 md:grid-cols-8 gap-2 md:gap-4">
          <div
            v-for="(itemn, indexn) in homeTopCategories"
            :key="indexn"
            @click="goCategory(itemn.store_category_id)"
            class="cursor-pointer group flex flex-col items-center"
          >
            <div class="w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-lg md:rounded-xl border border-gray-200 overflow-hidden bg-gray-50 transition-all hover:scale-105 hover:shadow-md hover:border-[#FF6B35]">
              <img :src="imageUrl(itemn.show_img, 192, 192)" :alt="itemn.cate_name" loading="lazy" decoding="async" width="192" height="192" class="w-full h-full object-cover" />
            </div>
            <div class="mt-1 md:mt-2 text-center text-[10px] md:text-xs text-[#666] line-clamp-2 group-hover:text-[#FF6B35] transition-colors font-medium">{{ itemn.cate_name }}</div>
          </div>
        </div>
      </div>
    </div>

    <!--秒杀-->
    <div class="seckill home-deferred-section acea-row row-middle" v-if="seckillList.length" id="page1">
      <div class="header">
        <div class="title">{{$t('index.limited_time')}}</div>
        <div class="timeCurrent">
          <span>{{ currentTime }} </span
          >{{$t('index.point_field')}}
        </div>
        <div class="lines"></div>
        <div class="tip">{{$t('index.end_time')}}</div>
        <countDown
          :is-day="false"
          :tip-text="' '"
          :day-text="' '"
          :hour-text="' : '"
          :minute-text="' : '"
          :second-text="' '"
          :datatime="datatime"
        ></countDown>
      </div>
      <div class="seckillList">
        <div v-swiper:myScroll="swiperScroll">
          <div class="swiper-wrapper">
            <div
              class="swiper-slide item"
              v-for="(item, index) in seckillList"
              :key="index"
            >
              <div class="picTxt" @click="goSeckillDetail(item.id, item.product_id, item.stop)">
                <div class="pictrue relative">
                  <img :src="imageUrl(item.image, 240, 240)" :alt="item.store_name" loading="lazy" decoding="async" width="240" height="240" />
                  <ProductDiscountBadge :product="item" />
                </div>
                <div class="name line1">{{ item.store_name }}</div>
                <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="money font-color" />
              </div>
            </div>
          </div>
          <div class="swiper-button-prev" slot="pagination"></div>
          <div class="swiper-button-next" slot="pagination"></div>
        </div>
      </div>
    </div>
    <!--推广专辑-->
    <section
      v-if="promotionAlbums.length"
      class="home-deferred-section w-[90%] md:w-full md:max-w-[1200px] mx-auto pt-3 md:pt-8"
      aria-label="Promotion albums"
    >
      <div v-for="album in promotionAlbums" :key="album.album_id" class="mb-6 md:mb-8">
        <div class="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-300">
          <div class="mb-4 md:mb-6 text-lg md:text-2xl font-bold text-[#333]">
            {{ getPromotionAlbumTitle(album) }}
          </div>
          <div class="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4">
            <div
              v-for="(item, index) in album.products"
              :key="item.product_id"
              v-if="index < 5"
              :class="{ 'hidden md:block': index >= 4 }"
              role="link"
              tabindex="0"
              @click="goDetail(item)"
              @keydown.enter="goDetail(item)"
              class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-200 hover:border-gray-300 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg block"
            >
              <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
                <img
                  :src="imageUrl(item.image, 240, 240)"
                  :alt="getPromotionProductName(item)"
                  loading="lazy"
                  decoding="async"
                  width="240"
                  height="240"
                  class="w-full h-full object-cover"
                />
                <ProductDiscountBadge :product="item" />
                <ProductQuickAdd :item="item" />
              </div>
              <div class="mt-1.5 md:mt-2">
                <div class="text-xs md:text-sm text-[#666] line-clamp-2 leading-relaxed mb-1 md:mb-2 min-h-[2rem] md:min-h-[2.5rem]">
                  {{ getPromotionProductName(item) }}
                </div>
                <ProductReviewBadge :product="item" />
                <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="text-xs md:text-base lg:text-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!--分类-->
    <div class="home-deferred-section w-[90%] md:w-full md:max-w-[1200px] mx-auto py-3 md:py-16" id="page4">
      <!-- 骨架屏 -->
      <div v-if="isLoadingSecondary">
        <div v-for="i in 3" :key="'skeleton-' + i" class="mb-12">
          <div class="h-8 w-32 bg-gray-200 rounded mb-10 animate-pulse"></div>
          <div class="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-5">
            <SkeletonCard v-for="j in 4" :key="'card-' + j" class="block md:hidden" />
            <SkeletonCard v-for="j in 5" :key="'card-desktop-' + j" class="hidden md:block" />
          </div>
        </div>
      </div>

      <!-- 实际内容 -->
      <div v-else-if="featuredCategorySections.length">
        <div v-for="(item, index) in featuredCategorySections" :key="index" class="mb-6 md:mb-8">
          <div class="bg-white rounded-2xl p-4 md:p-6 shadow-sm border border-gray-300">
            <div class="flex items-center justify-between mb-4 md:mb-6">
              <div class="text-lg md:text-2xl font-bold text-[#333]">
                {{$i18n.locale=='en-US'?item.title_en:($i18n.locale=='zh-CN'?item.title:item.title_es)}}
              </div>
              <nuxt-link
                :to="{path:'/goods_cate',query:{sid:item.cid, name: item.path_name[0] ? item.path_name[0].title : '' + '_' + item.path_name[0].cate_id + ',' + item.path_name[1] ? item.path_name[1].title : '' }}"
                class="px-3 md:px-4 py-1 md:py-1.5 text-xs md:text-sm bg-[#FF6B35] text-white hover:bg-[#E85A2B] rounded-full transition-colors flex items-center whitespace-nowrap font-medium">
                {{$t('index.more')}}<span class="iconfont icon-you text-[10px] ml-1"></span>
              </nuxt-link>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4">
              <div
                v-for="(itemn, indexn) in item.list"
                :key="indexn"
                v-if="indexn < 4 || indexn < 5"
                :class="{'hidden md:block': indexn >= 4}"
                role="link"
                tabindex="0"
                @click="goDetail(itemn)"
                @keydown.enter="goDetail(itemn)"
                class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-200 hover:border-gray-300 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg block">
                <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
                  <img :src="imageUrl(itemn.image, 240, 240)" :alt="itemn.store_name" loading="lazy" decoding="async" width="240" height="240" class="w-full h-full object-cover" />
                  <ProductDiscountBadge :product="itemn" />
                  <ProductQuickAdd :item="itemn" />
                </div>
                <div class="mt-1.5 md:mt-2">
                  <div class="text-xs md:text-sm text-[#666] line-clamp-2 leading-relaxed mb-1 md:mb-2 min-h-[2rem] md:min-h-[2.5rem]">
                    {{itemn.store_name}}
                  </div>
                  <ProductReviewBadge :product="itemn" />
                  <ProductCardPrice :product="itemn" :currency="$t('other.currency_symbol')" class="text-xs md:text-base lg:text-lg" />
                  <div v-if="itemn.issetCoupon" class="mt-0.5 md:mt-1 text-[9px] md:text-[10px] text-[#00a650]">
                    {{$t('index.coupons')}}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- <div
      class="loadingicon acea-row row-center-wrapper"
      v-if="classifyList.length && classifyList.length >= limit"
    >
      <span class="loading iconfont icon-jiazai" v-if="!pullRefreshss"></span
      >{{ title }}
    </div> -->

    <div class="floatWindow">
      <div class="list">

          <!-- <div class="item" v-for="(item, index) in articleList" :key="index">
            <nuxt-link :to="{path:`/news_detail/${item.article_id}`}" class="list line1">
            <div>
              <img style="width: 51px;height: 43px;margin: auto;" :src="item.image_input" >
            </div>
            </nuxt-link>
          </div> -->

        <!-- <div class="item" v-if="seckillList.length" @click="goSpecify(1)">
          <div>{{$t('index.time_limit')}}<br/>{{$t('index.seckill')}}</div>
        </div>
        <div class="item" v-if="boutiqueTwo.length" @click="goSpecify(2)">
          <div v-if="$cookies.get('lange')!='es-ES'">{{$t('index.boutique')}}<br/>{{$t('index.recommend')}}</div>
          <div v-else>Recomend<br/>aciones</div>
        </div>
        <div class="item" v-if="newGoods.length" @click="goSpecify(3)">
          <div v-if="$cookies.get('lange')!='es-ES'">{{$t('index.hot')}}<br/>{{$t('index.new')}}</div>
          <div v-else>Lo Más<br/>Nuevo</div>
        </div>
        <div class="item" v-if="classifyList.length" @click="goSpecify(4)">
          <div v-if="$cookies.get('lange')!='es-ES'">{{$t('index.class')}}<br/>{{$t('index.square')}}</div>
          <div v-else>Categorías<br/>Recomendadas</div>
        </div> -->
        <!-- 隐藏联系客服
        <div class="item" @mouseleave="wxCodeHide">
          <div @mouseenter="wxCode">
            <div class="iconfont icon-lianxikefu"></div>
            <div>{{$t('index.service')}}</div>
          </div>
          <div class="itemCon" v-if="isService">
            <div class="ewm acea-row row-center-wrapper">
              <div class="pictrue">
                <div class="arrow"></div>
                <div class="iconfont icon-dadianhua01"></div>
              </div>
              <div class="tip">{{$t('index.service_phone')}}<br>{{$store.state.hotline}}</div>
            </div>
          </div>
        </div>
        <div class="item" @click="goTop">
          <div class="iconfont icon-huidaodingbu1"></div>
          <div>{{$t('index.back_top')}}</div>
        </div>
        -->
      </div>
    </div>
  </div>
</template>
<script>
import { topHomeCategories, featuredHomeSections } from '@/utils/home-collections'
import { imageUrl } from '@/utils/image-url'
import { buildOrganizationSchema, getOpenGraphLocale, serializeJsonLd, toAbsoluteSeoUrl } from '@/utils/seo-metadata'

export default {
  name: "index",
  auth: false,
  components: {
    countDown: () => import('~/components/countDown.vue'),
    ProductQuickAdd: () => import('~/components/ProductQuickAdd.vue'),
    ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
    ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
    ProductReviewBadge: () => import('~/components/ProductReviewBadge.vue'),
    SkeletonCard: () => import('~/components/SkeletonCard.vue'),
    HomeProductCards: () => import('~/components/HomeProductCards.vue'),
  },
  data() {
    return {
      seen: false,
      current: -1,
      swiperData: [],
      threeList: {},
      headerList: [],
      categoryList: [],
      categoryCurrent: null,
      datatime: 0,
      currentTime: "00:00",
      seckillTime: {},
      seckillList: [],
      recommendList: [],
      recommendList2: [],
      recommendList3: [],
      promotionAlbums: [],
      levelList: [],
      boutiqueOne: {},
      boutiqueTwo: [],
      newGoods: [],
      classifyList: [], //初始数据代码
      brandStoreList: [], //品牌好店
      popularList: [],
      pullRefreshss: true,
      page: 1, //代表页面的初始页数
      limit: 6,
      scollY: null, // 离底部距离有多少
      pageTotal: 0, //总页数
      title: this.$t('index.pull_more'),
      swiperOption: {
        pagination: {
          el: ".paginationBanner",
          clickable: true
        },
        autoplay: {
          disableOnInteraction: false,
          delay: 5000
        },
        loop: true,
        speed: 1000,
        observer: true,
        observeParents: true
      },
      swiperScroll: {
        navigation: {
          nextEl: ".swiper-button-next",
          prevEl: ".swiper-button-prev"
        },
        freeMode: true,
        freeModeMomentum: false,
        slidesPerView: "auto",
        observer: true,
        observeParents: true
      },
      swiperOption2: {
        autoplay: {
          disableOnInteraction: false,
          delay: 3000
        },
        loop: true,
        speed: 2000,
        observer: true,
        slidesPerView: 'auto',
        observeParents: true,
        centeredSlides: true
      },
      isService: false,
      showCategory: false,
      isLoadingSecondary: true
    };
  },
  computed: {
    homeTopCategories() {
      return topHomeCategories(this.levelList)
    },
    featuredCategorySections() {
      return featuredHomeSections(this.classifyList)
    }
  },
  async asyncData({app, error, store}) {
    // 先返回缓存数据（如果有），让页面立即显示
    const cached = store.state.homeCache;
    if (cached && process.client) {
      // 客户端导航时，先用缓存，后台刷新
      setTimeout(async () => {
        try {
          let [categoryMsg, seckillMsg, homeList] = await Promise.all([
            app.$axios.get("/api/store/product/category/lst"),
            app.$axios.get("/api/store/product/seckill/select"),
            app.$axios.get("/api/pc/home"),
          ]);
          store.commit('setHomeCache', {
            categoryList: categoryMsg.data,
            seckillTime: seckillMsg.data,
            swiperData: homeList.data.pc_home_banner,
            headerList: homeList.data.pc_home_tab,
            levelList: homeList.data.level,
          });
        } catch (e) {
          console.error('Background refresh failed:', e);
        }
      }, 1800);
      return cached;
    }

    // 首次访问或SSR，正常加载
    try {
      let [categoryMsg, seckillMsg, homeList] = await Promise.all([
        app.$axios.get("/api/store/product/category/lst"),
        app.$axios.get("/api/store/product/seckill/select"),
        app.$axios.get("/api/pc/home"),
      ]);

      const data = {
        categoryList: categoryMsg.data,
        seckillTime: seckillMsg.data,
        swiperData: homeList.data.pc_home_banner,
        headerList: homeList.data.pc_home_tab,
        levelList: homeList.data.level,
      };

      // 保存到缓存
      store.commit('setHomeCache', data);
      return data;
    } catch (e) {
      error({statusCode: 500, msg: typeof e === 'string' ? e : 'System Busy'});
    }
  },
  fetch({store}) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    const title = this.$t('index.seo_title')
    const description = this.$t('index.seo_description')
    const canonical = 'https://m.leiej.com/'
    const image = this.swiperData && this.swiperData.length
      ? toAbsoluteSeoUrl(this.swiperData[0].image)
      : ''

    return {
      title,
      meta: [
        { hid: 'description', name: 'description', content: description },
        { hid: 'keywords', name: 'keywords', content: this.$t('index.seo_keywords') },
        { hid: 'og:type', property: 'og:type', content: 'website' },
        { hid: 'og:site_name', property: 'og:site_name', content: 'LEIEJ' },
        { hid: 'og:title', property: 'og:title', content: title },
        { hid: 'og:description', property: 'og:description', content: description },
        { hid: 'og:url', property: 'og:url', content: canonical },
        { hid: 'og:locale', property: 'og:locale', content: getOpenGraphLocale(this.$i18n.locale) },
        ...(image ? [{ hid: 'og:image', property: 'og:image', content: image }] : [])
      ],
      link: [
        { hid: 'canonical', rel: 'canonical', href: canonical }
      ],
      script: [{
        hid: 'organization-jsonld',
        type: 'application/ld+json',
        innerHTML: serializeJsonLd(buildOrganizationSchema())
      }]
    }
  },
  mounted() {
    // ✅ SSR 兼容：将 beforeMount 逻辑移到 mounted
    // beforeMount 在客户端修改 store 会导致水合不匹配

    // 保存 influencer 推广参数到 cookie（7天有效期）
    if (process.client) {
      const { saveInfluencerFromUrl } = require('@/utils/influencer');
      saveInfluencerFromUrl(this.$route, this.$cookies);
    }

    // 移动端重定向检测
    var ua = window.navigator.userAgent,
    agents = ['Android', 'iPhone', 'SymbianOS', 'Windows Phone', 'iPod'],
    isPC = true
    if (/\sVR\s/g.test(ua)) return
    for (var i = 0, len = agents.length; i < len; i++) {
      if (ua.indexOf(agents[i]) > 0) {
        isPC = false
        break
      }
    }
    // 通知弹窗逻辑
    if(!this.$cookies.get('notice_yes')){
      this.$cookies.set('notice_yes',1,'12h');
      this.$store.commit("isNotice", true);
    }

    // 自动登录逻辑
    var that = this
    if(!that.$auth.loggedIn){
      this.$axios.post('/api/auth/registerlogin', {
          phone: ''
        }).then(res => {
          if (res.status === 200) {
            that.$auth.setUserToken(res.data.token);
            that.$auth.setUser(res.data.user);
          }
        }).catch(err => {
          // 静默处理错误
        })
    }

    // 用户访问统计
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);

    // Facebook登录处理已移至全局插件 fb-auto-login.js

    this.scheduleSecondaryData()
  },
  beforeDestroy() {
    window.onscroll = null;
    clearTimeout(this._secondaryDataTimer)
    if (this._secondaryDataIdleHandle && window.cancelIdleCallback) {
      window.cancelIdleCallback(this._secondaryDataIdleHandle)
    }
  },
  methods: {
    imageUrl,
    scheduleSecondaryData() {
      const load = () => {
        if (!this._isDestroyed) this.loadSecondaryData()
      }
      if (typeof window !== 'undefined' && window.requestIdleCallback) {
        this._secondaryDataIdleHandle = window.requestIdleCallback(load, { timeout: 2500 })
        return
      }
      this._secondaryDataTimer = setTimeout(load, 1200)
    },
    getProductLink(item) {
      if(item.product_type == 1){
        return {
          path: '/goods_seckill_detail/' + item.product_id,
          query: { time: item.stop_time }
        };
      }else{
        return '/goods_detail/' + item.product_id + '/' + item.store_name.replace(/\s+/g, '-');
      }
    },
    getPromotionAlbumTitle(album) {
      if (this.$i18n.locale === 'en-US') return album.title_english || album.title;
      if (this.$i18n.locale === 'zh-CN') return album.title;
      return album.title_spanish || album.title;
    },
    getPromotionProductName(item) {
      if (this.$i18n.locale === 'en-US') return item.store_name_english || item.store_name;
      if (this.$i18n.locale === 'zh-CN') return item.store_name;
      return item.store_name_spanish || item.store_name;
    },
    /**
     * ✅ 性能优化：异步加载非关键数据
     * 在首屏关键数据渲染后，后台加载次要数据
     * 减少首屏 asyncData 请求从 9 个到 3 个，提升首屏渲染速度 1-2秒
     */
    async loadSecondaryData() {
      try {
        // 并行加载所有非关键数据
        const [threeClass, brandStoreList, seckillList, articleList, classifyList, recommendList2, promotionAlbumResponse] = await Promise.all([
          this.$axios.get("/api/home/titlekey"),
          this.$axios.get("/api/store/merchant/lst", {
            params: { page: 1, limit: 2, is_best: 1 }
          }),
          this.$axios.get("/api/store/product/seckill/lst", {
            params: { page: 1, limit: 10 }
          }),
          this.$axios.get("/api/article/lst/4", {
            params: { page: 1, limit: 10 }
          }),
          this.$axios.get("/api/pc/rec_list"),
          this.$axios.get("/api/product/spu/hot/recommend", {
            params: { page: 1, limit: 6, common: 1 }
          }),
          this.$axios.get("/api/promotion/albums").catch(error => {
            console.error('Failed to load promotion albums:', error);
            return null;
          })
        ]);

        // 处理 classifyList 数据
        const parsedClassifyList = classifyList.data.list.map(item => {
          if (item.left_image) {
            item.list = item.list.slice(0, 10);
          }
          return item;
        });

        // 更新数据
        this.threeList = threeClass.data;
        this.brandStoreList = brandStoreList.data.list;
        this.seckillList = seckillList.data.list;
        this.articleList = articleList.data.list;
        this.classifyList = parsedClassifyList;
        this.pageTotal = classifyList.data.count;
        this.recommendList2 = recommendList2.data.list;
        const albums = promotionAlbumResponse && promotionAlbumResponse.data &&
          promotionAlbumResponse.data.list;
        this.promotionAlbums = Array.isArray(albums)
          ? albums.filter(album => album && Array.isArray(album.products) && album.products.length)
          : [];
        this.isLoadingSecondary = false;
      } catch (error) {
        console.error('Failed to load secondary data:', error);
        this.isLoadingSecondary = false;
      }
    },

    parseLst(lst) {
      return lst.map(item => {
        // ✅ 使用 slice 而不是 splice，避免修改原数组
        if (item.left_image) {
          item.list = item.list.slice(0, 10);
        }
        return item;
      });
    },
    goSpecify(key) {
      var PageId = document.querySelector('#page' + key)
      window.scrollTo({
        'top': PageId.offsetTop,
        'behavior': 'smooth'
      })
    },
    goCate(categoryCurrent,item,itemn) {
      let name = '';
      if(categoryCurrent && item){
          name = categoryCurrent.cate_name+'_'+categoryCurrent.store_category_id+','+item.cate_name+'_'+item.store_category_id+','+itemn.cate_name+'_'+itemn.store_category_id
      }else{
        if(item){
          name = item.cate_name+'_'+item.store_category_id+','+itemn.cate_name+'_'+itemn.store_category_id
        }else{
          name = itemn.cate_name+'_'+itemn.store_category_id
        }
      }

      this.$router.push({
        path: '/goods_cate',
        query: {
          sid: itemn.store_category_id,
          name: encodeURI(name)
        }
      });
    },
    /*点击轮播图跳转*/
    goUrl(url){
      if(!url)return;
      let isHttp = url.substring(0,4) == 'http' ? true : false;
      if(isHttp){
        location.href = url;
      }else{
        this.$router.push({ path: url });
      }
    },
    getSeckillIndexTime() {
      let seckillTime = this.seckillTime;
      if (!seckillTime || !seckillTime.seckillTime || !seckillTime.seckillTime.length) return;
      this.datatime = seckillTime.seckillEndTime;
      this.currentTime =
        seckillTime.seckillTime[seckillTime.seckillTimeIndex].start_time;
      let id = seckillTime.seckillTime[seckillTime.seckillTimeIndex].seckill_time_id;
    },
    enter(index) {
      this.seen = true;
      this.current = index;
      this.categoryCurrent = this.categoryList[index];
    },
    leave() {
      this.seen = false;
      this.current = -1;
    },
    goTop() {
      (function n() {
        var t = document.documentElement.scrollTop || document.body.scrollTop;
        if (t > 0) {
          window.requestAnimationFrame(n);
          window.scrollTo(0, t - t / 5)
        }
      })()
    },
    wxCode() {
      this.isService = true
    },
    wxCodeHide() {
      this.isService = false
    },
    getClassifyList() {
      let _this = this,
        currentPage = {page: this.page, limit: this.limit};
      _this.$axios
        .get("/api/pc/rec_list", {
          // params: currentPage
        })
        .then(function (res) {
          _this.pageTotal = res.data.count;
          // 请求完成后，把得到的数据拼接到当前dom里面
          _this.classifyList = _this.classifyList.concat(_this.parseLst(res.data.list));
        })
        .catch(function (err) {
          _this.$message.error(err);
        });
    },
    // 下拉加载ajax
    pullRefresh: function () {
      let _this = this;
      window.onscroll = function () {
        _this.scrollChange();
      };
    },
    scrollChange: function () {
      var _this = this;
      this.scollY =
        this.comsys.getScrollTop() +
        this.comsys.getWindowHeight() -
        this.comsys.getScrollHeight();
      // 把下拉刷新置为false，防止多次请求
      if (this.scollY >= -50) {
        // if (this.page > Math.ceil(this.pageTotal / this.limit)) {
        //   this.title = "No More";
        //   this.pullRefreshss = true;
        //   return false;
        // }
        if (!this.pullRefreshss) {
          return false;
        }
        _this.pullRefreshss = false;
        this.title = "Loading....";
        // 加页码数
        this.page++;
        _this.getClassifyList();
      } else {
        // 其他时候把下拉刷新置为true
        _this.pullRefreshss = true;
        this.title = this.$t('index.pull_more');
      }
    },
    goDetail: function (item) {
      if(item.product_type == 1){
        this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time } });
      }else{
        this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
       }
    },
    goCategory: function (id) {
        this.$router.push({ path: '/goods_cate?sid='+id });
    },
    goSeckillDetail: function (id, productId, time) {
      this.$router.push({path: '/goods_seckill_detail/'+productId, query: { time: time }});
    },

  }
};
</script>

<style scoped lang="scss">
.home-deferred-section {
  content-visibility: auto;
  contain-intrinsic-size: 520px;
}

/* ✅ 轮播图切换效果 */
.banner-fade-enter-active, .banner-fade-leave-active {
  transition: opacity 0.5s ease;
}
.banner-fade-enter, .banner-fade-leave-to {
  opacity: 0;
}

/* ✅ 骨架屏样式 */
.skeleton-container {
  .skeleton-text {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 200% 100%;
    animation: skeleton-loading 1.5s ease-in-out infinite;
    border-radius: 4px;
  }
}

@keyframes skeleton-loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.sort-scroll::-webkit-scrollbar{
  width: 0;
}
.sort-scroll::-webkit-scrollbar-track{
  background: transparent;
}
.sort-scroll::-webkit-scrollbar-thumb{
  background: transparent;
}
.sort-scroll::-webkit-scrollbar-corner{
  background: transparent;
}
.floatWindow {
  position: fixed;
  right: 0;
  bottom: 25%;
  width: 100px;
  z-index: 99;
  cursor: pointer;
  background-color: #fff;
  box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
  .list {
    .item {
      position: relative;
      width: 100%;
      height: 50px;
      text-align: center;
      font-size: 12px;
      color: #5C5C5C;
      padding: 10px 0;
      line-height: 18px;
      &:hover {
        color: #E93323;
      }
      .iconfont {
        margin-bottom: 5px;
        font-size: 25px;
      }
      & ~ .item {
        &:before {
          position: absolute;
          content: ' ';
          width: 48px;
          height: 1px;
          background-color: #F0F0F0;
          top: 0;
          left: 50%;
          margin-left: -24px;
        }
      }
      .itemCon {
        right: 100%;
        position: absolute;
        top: 0;
        padding-right: 20px;
        .ewm {
          width: 195px;
          height: 60px;
          border: 1px solid #eeeeee;
          background-color: #fff;
          padding: 10px 15px;
          -webkit-justify-content: space-between;
          justify-content: space-between;
          align-items: center;
          color: #282828;
          .tip {
            font-size: 14px;
            width: 120px;
            text-align: left;
            line-height: 20px;
          }
          .pictrue {
            vertical-align: middle;

            .iconfont {
              margin-bottom: 0;
              color: #282828;
            }
            .arrow {
              position: absolute;
              right: 5px;
              top: 23px;
              width: 0px;
              height: 0px;
              border: 8px solid transparent;
              border-left-color: #eee;
              &:before {
                position: absolute;
                left: -8px;
                top: -7px;
                content: "";
                width: 0px;
                height: 0px;
                border: 7px solid transparent;
                border-left-color: #fff;
              }
            }
          }
        }
      }
    }
  }
}
.line2 {
  word-break: break-all;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  white-space: pre-wrap;
}
.currency {
  font-size: 12px;
  margin-left: -3%;
}
.promo-scroll {
  display: flex;
  gap: 60px;
  animation: scroll 15s linear infinite;
}
@media (min-width: 768px) {
  .promo-scroll {
    animation: scroll 30s linear infinite;
  }
}
.promo-item {
  white-space: nowrap;
  font-size: 14px;
  color: #666;
  flex-shrink: 0;
}
@keyframes scroll {
  0% {
    transform: translateX(0);
  }
  100% {
    transform: translateX(-50%);
  }
}
.categoryMain {
  background: #fff;
  position: relative;
  .categoryBtn {
    width: 208px;
    height: 44px;
    line-height: 44px;
    color: #fff;
    background-color: #FC780E;
    text-align: center;
    cursor: pointer;
  }
  .item {
    padding: 11.5px 10px;
    margin-right: 13px;
    color: #282828;
    font-size: 16px;
    font-weight: 400;
    cursor: pointer;
    min-width: 90px;
    display: inline-block;
    text-align: center;
    &:hover {
      color: #E93323;
    }
  }
}
.index {
  margin-top: 0;
  background: #F9F9F9;

  .publicTitle {
    margin-top: 30px;
    .title {
      color: #8b8b8b;
      .pictrue {
        // width: 110px;
        height: 30px;
        margin-right: 13px;
        font-size: 24px;
        font-weight: bold;
        color: #333;
        // font-family:electronicFont;
        img {
          width: 100%;
          height: 100%;
        }
      }
    }
  }
  .list-title .more, .publicTitle .more{
    width: 58px;
    height: 24px;
    border: 1px solid #FC780E;
    color: #FC780E;
    background-color: rgba(252, 120, 14, 0.06);
    font-size: 12px;
    cursor: pointer;
    font-weight: normal;
    .iconfont {
      font-size: 10px;
    }
  }

  .list-title .more:hover, .publicTitle .more:hover{
    background-color: #FC780E;
    color: #fff;
    animation: all 3s infinite;
  }

  .paginationBanner {
    bottom: 5px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0, 0, 0, 0.4);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    padding: 5px 8px;
    border-radius: 100px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 4px;
    width: auto;
  }

  .paginationBanner ::v-deep .swiper-pagination-bullet {
    width: 6px;
    height: 6px;
    background: rgba(255, 255, 255, 0.5);
    border-radius: 3px;
    margin: 0;
    opacity: 1;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  }

  .paginationBanner ::v-deep .swiper-pagination-bullet-active {
    width: 18px;
    height: 6px;
    background: #fff;
    border-radius: 3px;
  }

  @media (min-width: 768px) {
    .paginationBanner {
      bottom: 120px;
      padding: 6px 10px;
      gap: 5px;
    }
    .paginationBanner ::v-deep .swiper-pagination-bullet {
      width: 8px;
      height: 8px;
      border-radius: 4px;
    }
    .paginationBanner ::v-deep .swiper-pagination-bullet-active {
      width: 24px;
      height: 8px;
      border-radius: 4px;
    }
  }
  .seckill {
    margin: 60px auto;
    .header {
      background: url("../assets/images/skillBg.jpg") no-repeat;
      background-size: 100% 100%;
      width: 208px;
      height: 266px;
      color: #fff;
      text-align: center;
      padding: 44px 0;
      font-size: 16px;
      .title {
        font-size: 28px;
        font-weight: bold;
      }
      .timeCurrent {
        margin-top: 20px;
        span {
          font-weight: bold;
        }
      }
      .lines {
        width: 17px;
        height: 2px;
        background: #ffffff;
        margin: 10px auto 0 auto;
      }
      .tip {
        margin-top: 10px;
      }
      .time {
        margin-top: 20px;
      }
    }
    .seckillList {
      width: 992px;
      height: 266px;
      background-color: #fff;
      position: relative;
      .item {
        cursor: pointer;
        display: inline-block;
        width: 248px;
        position: relative;
        padding: 21px 0;
        &:hover {
          .name {
            color: #E93323;
          }
        }
        .picTxt {
          width: 164px;
          margin: 0 auto;
        }
        & ~ .item:before {
          content: " ";
          position: absolute;
          width: 1px;
          height: 98px;
          background-color: #f4f4f4;
          top: 50%;
          margin-top: -49px;
        }
        .pictrue {
          width: 164px;
          height: 164px;
          margin: 0 auto;
          img {
            width: 100%;
            height: 100%;
          }
        }
        .name {
          color: #282828;
          text-align: center;
          width: 164px;
          margin: 10px auto 0 auto;
        }
        .money {
          text-align: center;
          width: 164px;
          margin: 12px auto 0 auto;
          .font-color {
            font-weight: bold;
            font-size: 16px;
          }
          .y_money {
            color: #a3a3a3;
            text-decoration: line-through;
            margin-left: 6px;
          }
        }
        .ot_price{
          text-decoration: line-through;
          color: #A3A3A3;
          display: inline-block;
          margin-left: 2px;
        }
      }
    }
  }
  .boutique {
    .list {
      margin-top: 14px;
      .oneItem {
        padding: 28px;
        width: 586px;
        height: 250px;
        background: url("../assets/images/boutique1.jpg") no-repeat;
        background-size: 100% 100%;
        cursor: pointer;
        &:hover {
          box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
        }
        .text {
          width: 310px;
          .name {
            font-size: 18px;
            color: #282828;
          }
          .info {
            font-size: 16px;
            color: #a3a3a3;
            margin-top: 8px;
          }
          .money {
            margin-top: 26px;
            .font-color {
              font-size: 20px;
              font-weight: bold;
            }
            .y_money {
              color: #a3a3a3;
              margin-left: 12px;
              text-decoration: line-through;
            }
          }
        }
        .pictrue {
          // width: 194px;
          height: 194px;
          img {
            width: 100%;
            height: 100%;
          }
        }
      }
      .item {
        width: 287px;
        height: 250px;
        background: url("../assets/images/boutique2.jpg") no-repeat;
        background-size: 100% 100%;
        padding: 28px;
        position: relative;
        margin-left: 20px;
        cursor: pointer;
        &:hover {
          box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
        }
        .name {
          font-size: 18px;
        }
        .font-color {
          font-size: 20px;
          font-weight: bold;
          margin-top: 12px;
        }
        .y_money {
          color: #a3a3a3;
          text-decoration: line-through;
          margin-top: 4px;
        }
        .pictrue {
          width: 130px;
          height: 130px;
          position: absolute;
          right: 28px;
          bottom: 28px;
          img {
            width: 100%;
            height: 100%;
          }
        }
      }
    }
  }
  .newGoods {
    .list {
      margin-top: 14px;
      .item {
        width: 224px;
        // height: 320px;
        background-color: #fff;
        .info{
          padding: 0 16px 16px 16px;
        }
        cursor: pointer;
        &:hover {
          box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
        }
        .pictrue {
          // width: 192px;
          height: 224px;
          img {
            width: 100%;
            height: 100%;
          }
        }
        .name {
          margin-top: 12px;
        }
        .money {
          margin-top: 6px;
          display: flex;
          align-items: center;
          .label {
            background: url("../assets/images/label.jpg") no-repeat;
            background-size: 100% 100%;
            width: 45px;
            height: 20px;
            font-size: 12px;
            color: #fff;
            text-align: center;
            line-height: 20px;
            display: inline-block;
          }
          .font-color {
            font-size: 16px;
            font-weight: bold;
            margin-left: 10px;
          }
          .y_money {
            font-size: 12px;
            color: #a3a3a3;
            margin-left: 10px;
            text-decoration: line-through;
          }
        }
        .stock {
          color: #969696;
          font-size: 12px;
          margin-top: 7px;
        }
        & ~ .item {
          margin-left: 20px;
        }
      }
    }
  }
  .Recommended {
    margin-top: 40px;
    .publicTitle {
      margin-top: 0;
      padding: 0 27px;
      width: 100%;
      .moreBtn {
        float: right;
        width: 19px;
        height: 19px;
        text-align: center;
        border: 1.5px solid #E93323;
        border-radius: 100%;
        line-height: 19px;
        margin-top: 10px;
        span {
          color: #E93323;
          font-size: 10px;
          font-weight: bold;
        }
      }
    }
    .title-text {
      font-weight: bold;
      color: #333333;
      font-size: 24px;
      margin-right: 10px;
      .color-red {
        color: #E93323;
      }
    }
    .title-intr {
      position: relative;
      top: 3px;
    }
    .list {
      width: 390px;
      height: 400px;
      padding: 26px 0;
      background-color: #fff;
      .list_count {
        padding: 0 27px;
        margin-top: 30px;
        cursor: pointer;
        .item {
          width: 100%;
          height: 136px;
          box-sizing: border-box;
          padding: 0 15px 0 20px;
          background: url("../assets/images/storeBg.png") no-repeat;
          align-items: center; /*定义body的元素垂直居中*/
          -webkit-box-pack: justify;
          -webkit-justify-content: space-between;
          justify-content: space-between;
          &:first-child {
            margin-bottom: 14px;
          }
        }
        .hot-list {
          height: 84px;
          margin-bottom: 17px;
          background-image: none;
          &:last-child {
            margin-bottom: 0;
          }
          .top-num {
            width: 36px;
            height: 44px;
            img {
              width: 100%;
              height: 100%;
            }
          }
          .name {
            width: 136px;
          }
          .picture {
            width: 84px;
            height: 84px;
            img {
              width: 100%;
              height: 100%;
            }
          }
        }
      }
      .list-product {
        width: 183px;
        .name {
          color: #282828;
          font-size: 14px;
          line-height: 20px;
        }
        .trader {
          display: block;
          color: #E93323;
          font-size: 12px;
          border: 1px solid #E93323;
          width: 32px;
          margin-top: 7px;
          text-align: center;
          border-radius: 2px;
        }
        .attention-count {
          color: #8B8B8B;
          font-size: 13px;
          margin-top: 20px;
        }
      }
      .picture {
        width: 106px;
        height: 106px;
        img {
          width: 100%;
          height: 100%;
          border-radius: 3px;
        }
      }
      & ~ .list {
        margin-left: 15px;
      }
    }
    .recommended-items {
      margin-top: 32px;
      .swiper-container {
        .recommend-text {
          opacity: 0;
        }
        .swiper-slide {
          display: block;
          width: 180px;
          height: 280px;
          margin-right: 15px;
          position: relative;
          top: 20px;
          transition: all .3s ease;
          img {
            width: 100%;
            height: 160px;
          }
        }
        .swiper-slide-active {
          top: 0;
          left: 0;
          .recommend-text {
            opacity: 1;
            position: absolute;
            width: 100%;
            text-align: center;
            bottom: 0;
            .name {
              color: #282828;
              font-size: 18px;
              line-height: 30px;
              margin-bottom: 10px;
            }
            .price {
              color: #E93323;
              font-size: 14px;
              font-weight: bold;
              span {
                font-size: 20px;
              }
            }
          }
          img {
            height: 180px !important;
          }
        }
      }
    }
  }
  .classify {
    margin: 0 auto;
    padding: 60px 0;
    .list-title {
      font-size: 32px;
      color: #1d1d1f;
      margin-bottom: 40px;
      font-weight: 600;
      letter-spacing: -0.02em;
    }
    .classify-title {
      width: 100%;
      height: 30px;
      background-image: url("../assets/images/classified-title.png");
      background-size: 100%;
      background-position: center;
      background-repeat: no-repeat;
      text-align: center;
      span {
        display: inline-block;
        font-size: 22px;
        color: #333333;
        font-weight: bold;
      }
    }
    .list-count {
      margin-top: 15px;
      -webkit-justify-content: space-between;
      justify-content: space-between;
    }
    .classify-banner {
      width: 224px;
      height: 640px;
      margin-bottom: 20px;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .classify-items {
      .classify-item {
        width: 224px;
        margin-right: 20px;
        margin-bottom: 48px;
        cursor: pointer;
        transition: transform 0.3s ease;
        .picture {
          height: 224px;
          border-radius: 12px;
          overflow: hidden;
          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }
        }
        &:nth-child(5n) {
          margin-right: 0;
        }
        &:hover {
          transform: scale(1.02);
        }
      }
      .item-text {
        margin-top: 12px;
        padding: 0 4px;
        .item-name {
          color: #1d1d1f;
          font-size: 14px;
          line-height: 1.4;
          font-weight: 500;
          .trader {
            color: #fff;
            background-color: #E93323;
            display: inline-block;
            padding: 2px 6px;
            border-radius: 4px;
            margin-right: 4px;
            font-size: 11px;
          }
        }
        .item-price {
          margin-top: 6px;
          -webkit-justify-content: space-between;
          justify-content: space-between;
          .price {
            color: #E93323;
            font-size: 17px;
            font-weight: 600;
            span {
              font-size: 13px;
            }
          }
          .coupon {
            position: relative;
            width: 65px;
            height: 20px;
            color: #E93323;
            text-align: center;
            border-radius: 4px;
            font-size: 11px;
            &:before {
              content: "";
              display: block;
              width: 65px;
              height: 20px;
              background: linear-gradient(330deg, #E75543 0%, #F46753 100%);
              border-radius: 4px;
              opacity: 0.14;
              position: absolute;
              top: 0;
              left: 0;
            }
          }
        }
      }
    }
    .list-banner {
      margin-top: 30px;
      width: 1200px;
      height: 120px;
      img {
        width: 100%;
        height: 100%;
      }
    }
  }

}
</style>
