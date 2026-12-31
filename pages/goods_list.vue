<template>
  <div class="goodsSearch bg-[#F9F9F9]">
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
      <div class="w-full bg-white">
        <div class="w-full">
          <div class="overflow-hidden relative">
            <div v-swiper:goodsListSwiper="swiperOption" :key="swiperKey" class="relative">
              <div class="swiper-wrapper">
                <div
                  @click="goUrl(item.link)"
                  class="swiper-slide"
                  v-for="(item, index) in banner"
                  :key="index"
                  v-if="banner.length"
                >
                  <img :src="item.pic" class="w-full h-auto block"/>
                </div>
                <div v-if="!banner.length" class="swiper-slide">
                  <div class="w-full h-[200px] md:h-[400px] bg-gray-100"></div>
                </div>
              </div>
              <div class="swiper-pagination paginationBanner relative z-20" v-if="banner.length"></div>
            </div>
            <!-- 底部渐变遮罩 -->
            <div class="absolute bottom-0 left-0 right-0 h-40 md:h-64 bg-gradient-to-t from-[#f5f5f5] via-[#f5f5f5]/70 to-transparent pointer-events-none z-10 hidden md:block"></div>
          </div>
        </div>
      </div>
      <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto mt-5 md:-mt-24 mb-6 relative z-20">
          <!-- 骨架屏 -->
          <div v-if="isLoading" class="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4">
            <SkeletonCard v-for="i in 20" :key="'skeleton-' + i" />
          </div>
          <div v-else-if="productslist.length">
            <div class="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4">
              <div v-for="(item, index) in productslist"
                :key="index"
                role="link"
                tabindex="0"
                @click="goDetail(item)"
                @keydown.enter="goDetail(item)"
                class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-200 hover:border-gray-300 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg block">
                <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
                  <img :src="item.image" class="w-full h-full object-cover">
                  <ProductDiscountBadge :product="item" />
                  <ProductQuickAdd :item="item" />
                </div>
                <div class="mt-1.5 md:mt-2">
                  <div class="text-xs md:text-sm text-[#666] line-clamp-2 leading-relaxed mb-1 md:mb-2 min-h-[2rem] md:min-h-[2.5rem]">
                    {{ item.store_name }}
                  </div>
                  <ProductReviewBadge :product="item" />
                  <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="text-xs md:text-base lg:text-lg" />
                  <div v-if="item.issetCoupon" class="mt-0.5 md:mt-1 text-[9px] md:text-[10px] text-[#00a650]">
                    {{$t('index.coupons')}}
                  </div>
                </div>
              </div>
            </div>
            <div class="mt-6 md:mt-8 py-4 flex justify-center">
              <el-pagination
                v-if="total > 0"
                background
                layout="prev, pager, next"
                :total="total"
                :page-size="limit"
                :current-page="page"
                :pager-count="5"
                @current-change="bindPageCur">
              </el-pagination>
            </div>
          </div>
      </div>
  </div>
</template>

<script>
import hotGoods from '@/components/hotGoods';
import categoryList from "@/components/categoryList";
import ProductQuickAdd from '@/components/ProductQuickAdd';
export default {
    name: "goods_list",
    auth: false,
    components:{
      hotGoods,
      categoryList,
      ProductQuickAdd,
      ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
      ProductReviewBadge: () => import('~/components/ProductReviewBadge.vue'),
      ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
      SkeletonCard: () => import('~/components/SkeletonCard.vue'),
    },
    data(){
      return{
        threeList: {},
        productslist:[],
        pullRefreshss: true, // 代表可以进行下拉加载，false代表不能
        page: 1, //代表页面的初始页数
        limit: 20,
        banner: [],
        scollY: null,// 离底部距离有多少
        total: 0, //总页数
        title:'',
        headerTitle: 'best',
        swiperKey: 0,
        name: '',
        goodsTitle:'',
        nameUrl: '../assets/images/classifiy-best.png',
        isLoading: true, // 商品列表加载状态
        typeData: {},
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
        lang: ''  // 避免 SSR hydration mismatch，在 mounted 中读取 cookie
      }
    },
    watch:{
      $route: {
        handler: function(newVal, oldVal){
          this.headerTitle = newVal.query.type ? newVal.query.type : 'best';
          this.page = this.getPageFromQuery(newVal.query.page);
          if(newVal){
            this.productslist = [];
            this.isLoading = true;
            this.getProductslist();
            this.getTitle();
            this.getBanner();
          }
        },
        // 深度观察监听
        deep: true
      }
    },
    fetch({ store}) {
      store.commit('isHeader', true);
      store.commit('isFooter', true);
    },
    head() {
      return {
        title:this.$t('chat.goods')+"-"+this.$store.state.titleCon
      }
    },
    mounted(){
      // 保存 influencer 推广参数到 cookie（7天有效期）
      if (process.client) {
        const { saveInfluencerFromUrl } = require('@/utils/influencer');
        saveInfluencerFromUrl(this.$route, this.$cookies);
      }

      // 初始化 i18n 相关数据
      this.title = this.$t('index.pull_more');
      this.name = this.$t('other.home_recommend');
      this.goodsTitle = this.$t('index.quality_goods');
      this.typeData = {
        best:{
          nameUrl:'../assets/images/classifiy-best.png',
          name:this.$t('other.home_recommend'),
          title: this.$t('index.quality_goods')
        },
        hot:{
          nameUrl:'../assets/images/classifiy-hot.png',
          name:'Clasificación de Grandes Ofertas',
          title: this.$t('index.quality_goods')
        },
        new:{
          nameUrl:'../assets/images/classifiy-new.png',
          name:this.$t('goods.index')+this.$t('index.new'),
          title: this.$t('index.quality_goods')
        },
        good:{
          nameUrl:'../assets/images/classifiy-good.png',
          name:this.$t('goods.recommend')+this.$t('index.single_product'),
          title: this.$t('index.quality_goods')
        }
      };

      // 初始化路由参数
      this.headerTitle = this.$route.query.type || 'best';
      this.page = this.getPageFromQuery(this.$route.query.page);

      // 加载数据
      this.getProductslist();
      this.getTitle();
      this.getBanner();
      this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);

      // 只在客户端初始化 lang，避免 SSR hydration mismatch
      this.lang = this.$cookies.get('lange') || 'es-ES';

      // 初始化图片懒加载
      this.initImageLazyLoad()
    },
    beforeDestroy() {
      window.onscroll = null;

      // 清理懒加载观察器
      if (this._imageObserver) {
        this._imageObserver.disconnect()
        this._imageObserver = null
      }
    },
    methods:{
      getPageFromQuery(page) {
        const currentPage = parseInt(page, 10);
        return Number.isFinite(currentPage) && currentPage > 0 ? currentPage : 1;
      },
      updateListRoute(overrides = {}) {
        const query = { ...this.$route.query };
        Object.keys(overrides).forEach((key) => {
          const value = overrides[key];
          if (value === undefined || value === null || value === '') {
            delete query[key];
          } else {
            query[key] = String(value);
          }
        });
        return this.$router.replace({ path: this.$route.path, query }).catch(() => {});
      },
      getProductLink(item) {
        if(item.product_type == 1){
          return {
            path: '/goods_seckill_detail/' + item.product_id,
            query: { time: item.stop_time, status: item.seckill_status }
          };
        }else{
          return '/goods_detail/' + item.product_id + '/' + item.store_name.replace(/\s+/g, '-');
        }
      },
      goUrl(url){
        if(!url)return;
        let isHttp = url.substring(0,4) == 'http' ? true : false;
        if(isHttp){
          location.href = url;
        }else{
          this.$router.push({ path: url });
        }
      },
      getTitle: function(){
        this.nameUrl = this.typeData[this.headerTitle] ? this.typeData[this.headerTitle]['nameUrl'] : '../assets/images/classifiy-best.png';
        this.name = this.typeData[this.headerTitle] ? this.typeData[this.headerTitle]['name'] : this.$t('other.home_recommend');
        this.goodsTitle = this.typeData[this.headerTitle] ? this.typeData[this.headerTitle]['title'] : this.$t('index.quality_goods');
      },
      goDetail: function (item) {
        if(item.product_type == 1){
            this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time,status: item.seckill_status } });
        }else{
            this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
        }
      },
      getProductslist(){
        let _this = this,currentPage = {page: this.page,limit:this.limit, common: 1};
        _this.isLoading = true;
        _this.$axios.get('/api/product/spu/hot/'+ _this.headerTitle, {
          params: currentPage
        }).then(function (res) {
          _this.total = res.data.count;
          _this.productslist = res.data.list;
          _this.isLoading = false;
        }).catch(function (err) {
          _this.$message.error(err);
          _this.isLoading = false;
        })
      },
      getBanner(){
        let _this = this
        _this.$axios.get('/api/pc/hot_banner/'+ _this.headerTitle).then(function(res) {
          _this.banner = res.data.length ? res.data : []
          _this.swiperKey++
        }).catch(function (err) {
          _this.$message.error(err);
        })
      },
       // 分页点击
      bindPageCur(data){
        if (data === this.page) return;
        this.updateListRoute({ page: data });
        window.scrollTo({ top: 0, behavior: 'smooth' })
       },

      /**
       * 初始化图片懒加载
       * SSR 兼容的懒加载实现
       *
       * 注意：为了避免 hydration mismatch，这里的实现不会修改已经渲染的 DOM
       */
      initImageLazyLoad() {
        // 在 SSR 环境下，图片已经通过 :src 渲染，无需懒加载
        // 懒加载会导致 hydration mismatch，因为它会修改 DOM
        // 如果需要真正的懒加载，应该在模板中使用 data-src 而不是 :src

        // 暂时禁用懒加载，避免 hydration mismatch
        // TODO: 如果需要懒加载，考虑使用专门的懒加载库如 vue-lazyload
        return

        /* 原始懒加载代码已禁用
        if (process.client && 'IntersectionObserver' in window) {
          this.$nextTick(() => {
            const lazyImages = document.querySelectorAll('.goodsSearch .list .item img')
            if (lazyImages.length === 0) return

            const imageObserver = new IntersectionObserver((entries, observer) => {
              entries.forEach(entry => {
                if (entry.isIntersecting) {
                  observer.unobserve(entry.target)
                }
              })
            }, {
              root: null,
              rootMargin: '100px',
              threshold: 0.01
            })

            lazyImages.forEach(img => imageObserver.observe(img))
            this._imageObserver = imageObserver
          })
        }
        */
      }
    }
  }
</script>

<style scoped lang="scss">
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

  .trader{
    color: #fff;
    background-color: #e93323;
    display: inline-block;
    width: 32px;
    height: 18px;
    line-height: 18px;
    text-align: center;
    border-radius: 2px;
    margin-right: 5px;
    font-size: 12px;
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

    .goods-title{
        text-align: center;
        padding: 0px 0 20px;
        .goods-name{
            // width: 450px;
            // height: 42px;
            display: inline-block;
            font-size: 28px;
            font-weight: bold;
            img{
                width: 100%;
                height: 100%;
            }
        }
        .goods-desc{
            color: #333333;
            font-size: 16px;
            // margin-top: 10px;
        }
    }
  .nav{
    width: 100%;
    height: 96px;
    background: #FFFFFF;
    .navCon{
      height:100%;
      .textPic{
        height: 100%;
        .icon{
          font-size: 100px;
        }
        .list{
          margin-left: 85px;
          .item{
            padding: 15px 10px;
            margin-right: 13px;
            color: #282828;
            font-size: 16px;
            font-weight: 400;
            cursor: pointer;
            &:hover{
              color: #E93323;
            }
          }

        }
      }
      .search{
        width: 360px;
        height: 40px;
        border: 1px solid #E93323;
        border-radius: 2px;
        cursor: pointer;
        .text{
          width: 290px;
          padding-left: 14px;
          color: #C1C1C1;
          input{
            width: 250px;
            height: 36px;
            border:none;
            outline: none;
            padding-left: 10px;
            margin-top: -2px;
          }
          .iconfont{
            font-size: 15px;
            margin-right: 5px;
          }
        }
        .bnt{
          width: 64px;
          height: 40px;
          text-align: center;
          line-height: 40px;
          color: #fff;
        }
      }
    }
  }
  .goodsSearch{
    .title{
      height: 60px;
      line-height: 60px;
      color: #999999;
      .home{
        color: #282828;
        font-size: 14px;
      }
    }
    .list{
      width: 1250px;
      .item{
        width: 270px;
        // height: 270px;
        background-color: #fff;
        margin: 0 40px 20px 0;
        cursor: pointer;
        &:hover{
          box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
        }
        &:nth-child(4n){
            margin-right: 0;
        }
        .pictrue{
          // width: 231px;
          height: 270px;
          img{
            width: 100%;
            height: 100%;
          }
        }
        .top{
          margin-top: 10px;
          padding: 0 16px 16px;

          .font-color{
            font-size: 22px;
            font-weight: bold;
          }
        }
        .info{
          margin-top: 8px;
          color: #5A5A5A;
        }
        .price{
            margin: 15px auto 0;
            text-align: center;
        }
        // 第一样式
        // &:nth-child(1){
        //     width: 580px;
        //     height: 360px;
        //     overflow: hidden;
        //     padding: 50px 24px;
        //     .top{
        //         float: left;
        //         width: 230px;
        //         position: relative;
        //         top: 75px;
        //     }
        //     .pictrue{
        //         float: right;
        //         width: 260px;
        //         height: 260px;
        //     }
        // }
      }
    }
    .noCart{
      text-align: center;
      margin-bottom: 70px;
      .pictrue{
        width: 216px;
        height: 136px;
        margin: 0 auto;
        img{
          width: 100%;
          height: 100%;
        }
        .tip{
          margin-top: 12px;
          color: #646464;
        }
      }
    }
  }
</style>
