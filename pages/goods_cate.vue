<template>
  <div class="goods_cate bg-[#F9F9F9]">

    <!-- Breadcrumb -->
    <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-4">
      <div class="flex items-center gap-1 text-sm text-[#666] scrollbar-hide" style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors whitespace-nowrap" to="/">{{ $t('goods.index') }}</nuxt-link>
        <template v-for="(item, index) in titleName">
          <i :key="'icon-' + index" class="el-icon-arrow-right text-xs mx-1.5 text-gray-400 flex-shrink-0"></i>
          <span :key="index" class="cursor-pointer hover:text-[#FF6B35] transition-colors whitespace-nowrap"
            @click="goCate(item, index)">{{ item.split('_')[0] }}</span>
        </template>
        <template v-if="searchVal">
          <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400 flex-shrink-0"></i>
          <span class="whitespace-nowrap">{{ searchVal }}</span>
        </template>
      </div>
    </div>

    <!-- 店铺列表 -->
    <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto mb-5" v-if="storeList.length > 0">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div v-for="(item, index) in storeList" :key="index"
          class="bg-white p-4 rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-all">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3 flex-1" @click="goStore(item)" style="cursor: pointer;">
              <img :src="item.mer_avatar" alt="" class="w-14 h-14 rounded-full">
              <div>
                <div class="text-base font-medium text-gray-800">{{ item.mer_name }}</div>
                <div class="text-sm text-gray-500 mt-1">
                  {{ item.care_count < 10000 ? item.care_count : (item.care_count / 10000).toFixed(1) + 'W' || 0 }} {{ $t('index.follow') }}
                </div>
              </div>
            </div>
            <button @click="goStore(item)"
              class="px-5 py-2 text-sm text-white bg-[#E93323] rounded hover:bg-[#d12a1a] transition-colors whitespace-nowrap">
              {{ $t('goods.go_shopping') }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto mb-4 md:mb-6">
      <div class="bg-white rounded-lg md:rounded-xl p-4 md:p-5 shadow-sm border border-gray-200">
        <div class="flex items-center flex-wrap gap-2 md:gap-3">
          <span class="text-gray-500 text-sm hidden md:inline">{{$t('goods.sort')}}：</span>
          <button @click="defaults" :class="iSdefaults === 0 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors whitespace-nowrap">{{$t('user.default')}}</button>
          <button @click="salesSort('sales')" :class="iSdefaults === 1 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors whitespace-nowrap">{{$t('goods.sales')}}</button>
          <button @click="scoreSort('rate')" :class="iSdefaults === 2 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors whitespace-nowrap">{{$t('goods.score')}}</button>
          <button @click="productNews" :class="iSdefaults === 3 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors whitespace-nowrap">{{$t('index.new')}}</button>
          <button @click="priceSort(priceOrder === '' ? 'price_asc' : (priceOrder === 'price_asc' ? 'price_desc' : 'price_asc'))" :class="iSdefaults === 4 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="flex items-center gap-1 px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors whitespace-nowrap">
            <span>{{$t('goods.price')}}</span>
            <div class="flex flex-col">
              <span :style="{fontSize: '10px', color: priceOrder === 'price_asc' ? '#ffffff' : '#d1d5db', lineHeight: '10px'}">▲</span>
              <span :style="{fontSize: '10px', color: priceOrder === 'price_desc' ? '#ffffff' : '#d1d5db', lineHeight: '10px'}">▼</span>
            </div>
          </button>
        </div>
      </div>
    </div>

    <!-- 商品列表 -->
    <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto mb-6">
      <!-- 骨架屏 -->
      <div v-if="isLoading">
        <div class="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-5">
          <SkeletonCard v-for="i in 20" :key="'skeleton-' + i" />
        </div>
      </div>

      <div v-else-if="productslist.length">
        <div class="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-4">
          <nuxt-link v-for="(item, index) in productslist"
            :key="index"
            :to="getProductLink(item)"
            prefetch
            class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-200 hover:border-gray-300 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg block">
            <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
              <img :src="item.image" class="w-full h-full object-cover">
              <ProductDiscountBadge :product="item" />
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
          </nuxt-link>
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
      <div v-else class="bg-white rounded-lg md:rounded-xl border border-gray-200 px-6 py-8 text-center">
        <div class="text-[#333] text-base font-medium mb-3">{{ $t('goods.search_empty_title') }}</div>
        <ul class="text-sm text-[#999] space-y-1">
          <li>{{ $t('goods.search_empty_tip_1') }}</li>
          <li>{{ $t('goods.search_empty_tip_2') }}</li>
          <li>{{ $t('goods.search_empty_tip_3') }}</li>
        </ul>
      </div>
    </div>
    <!-- <div v-if="!productslist.length">
        <div class="noGoods">
          <div class="pictrue">
            <img src="../assets/images/noGoods.png">
          </div>
          <div class="name">{{$t('goods.no_product')}}</div>
        </div>
      </div> -->
  </div>
</template>
<script>

  import categoryList from "@/components/categoryList";
  import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
  export default {
    name: "goods_cate",
    auth: false,
    components: {
      categoryList,
      ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
      ProductReviewBadge: () => import('~/components/ProductReviewBadge.vue'),
      ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
      SkeletonCard: () => import('~/components/SkeletonCard.vue'),
    },
    data ()
    {
      return {
        isCollect: false,
        storeList: [],
        brandList: [],
        brandCurrent: [],
        current: 0,
        moreCurrent: 0,
        seen: false,
        titleName: '',
        erCurrent: 0,
        iSdefaults: 0,
        productslist: [],
        pullRefreshss: true, // 代表可以进行下拉加载，false代表不能
        page: 1, //代表页面的初始页数
        limit: 20,
        scollY: null,// 离底部距离有多少
        total: 0, //总页数
        title: this.$t( 'index.pull_more' ),
        cid: 0,//一级分类
        sid: '',//二级分类
        order: '',
        priceOrder: '',
        price_on: '',
        price_off: '',
        news: 0,
        is_multiple: false,
        checkedBrands: [],
        is_showMore: true,
        searchVal: '',
        search: '',
        storeLength: false,
        lang: '',  // 避免 SSR hydration mismatch，在 mounted 中读取 cookie
        isMobile: false,  // 是否移动端
        isLoading: true,  // 加载状态
        keyword: '',
        ttLastSearch: ''
      }
    },
    watch: {
      $route: {
        handler: function ( newVal, oldVal )
        {
          this.keyword = newVal.query.title ? newVal.query.title : '';
          this.searchVal = newVal.query.title ? newVal.query.title : '';
          this.sid = newVal.query.sid ? newVal.query.sid : '';
          this.titleName = newVal.query.name ? decodeURI( newVal.query.name ).split( ',' ) : '';
          this.page = this.getPageFromQuery(newVal.query.page);
          this.order = newVal.query.order ? newVal.query.order : '';
          this.priceOrder = this.order === 'price_asc' || this.order === 'price_desc' ? this.order : '';
          this.iSdefaults = this.getSortTabIndex(this.order);
          this.getStoreList();
          this.getProductslist();
          this.getBrandList();
          this.trackSearch();
        },
        // 深度观察监听
        deep: true
      },
      is_multiple ( n )
      {
        this.checkedBrands = [];
        if ( !n )
        {
          this.current = 0;
        }
      },
    },
    fetch ( { store } )
    {
      store.commit( 'isHeader', true );
      store.commit( 'isFooter', true );
    },
    head ()
    {
      return {
        title: this.$t( 'home.classify' ) + "-" + this.$store.state.titleCon
      }
    },
    mounted ()
    {
      // 只在客户端初始化 lang，避免 SSR hydration mismatch
      this.lang = this.$cookies.get( 'lange' ) || 'es-ES';

      // 检测是否移动端
      this.isMobile = window.innerWidth < 768;

      // 初始化路由参数
      this.keyword = this.$route.query.title || '';
      this.searchVal = this.$route.query.title;
      this.sid = this.$route.query.sid || '';
      this.titleName = this.$route.query.name ? decodeURI( this.$route.query.name ).split( ',' ) : '';
      this.page = this.getPageFromQuery(this.$route.query.page);
      this.order = this.$route.query.order || '';
      this.priceOrder = this.order === 'price_asc' || this.order === 'price_desc' ? this.order : '';
      this.iSdefaults = this.getSortTabIndex(this.order);

      // 加载数据
      this.getProductslist( '' );
      if ( this.keyword ) this.getStoreList();
      this.getBrandList();
      this.trackSearch();
      this.$axios.get( '/api/common/userVisit' + '?page=' + this.$route.fullPath );

      // 初始化图片懒加载
      this.initImageLazyLoad()
    },
    beforeDestroy ()
    {
      // 清理懒加载观察器
      if ( this._imageObserver )
      {
        this._imageObserver.disconnect()
        this._imageObserver = null
      }
    },
    methods: {
      getPageFromQuery(page) {
        const currentPage = parseInt(page, 10);
        return Number.isFinite(currentPage) && currentPage > 0 ? currentPage : 1;
      },
      getSortTabIndex(order) {
        if (order === 'sales') return 1;
        if (order === 'rate') return 2;
        if (order === 'is_new') return 3;
        if (order === 'price_asc' || order === 'price_desc') return 4;
        return 0;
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
      trackSearch() {
        const query = (this.searchVal || '').trim();
        if (!query || query === this.ttLastSearch) return;
        this.ttLastSearch = query;
        this.$ttEvent('Search', {
          query,
          content_type: 'product',
          currency: 'MXN',
          value: 0
        });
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
      bindSubmit ()
      {
        this.getSelectedItem();
        this.getProductslist( 1 );
        this.getStoreList();
        this.getBrandList();
      },
      handleClose ()
      {
        this.checkedBrands = [];
        this.searchVal = this.search = "";
        this.toggleMultiple();
        this.getProductslist( 1 );
        this.getStoreList();
        this.getBrandList();
      },
      toggleMultiple ()
      {
        this.is_multiple = !this.is_multiple
        if ( !this.is_multiple ) this.search = ''
      },
      clearPrice ()
      {
        this.price_on = this.price_off = "";
      },
      change ( e )
      {
        this.$forceUpdate()
      },
      /**获取品牌*/
      getBrandList ()
      {
        let _this = this;
        _this.$axios.get( '/api/store/product/brand/lst', {
          params: {
            limit: 999,
            keyword: _this.keyword,
            pid: _this.sid
          }
        } ).then( function ( res )
        {
          _this.brandList = res.data.list
          _this.brandList.unshift( {
            'brand_id': '',
            'brand_name': _this.$t( 'goods.all' )
          } )
        } ).catch( function ( err )
        {
          _this.$message.error( err );
        } )
      },
      goCate ( item, index )
      {
        console.log( item, index );
        if ( ( index + 1 ) === this.titleName.length )
        {
          return;
        }
        const name = this.titleName.reduce( ( initial, val, idx ) =>
        {
          if ( idx > index )
          {
            return initial;
          } else
          {
            initial.push( val );
            return initial;
          }
        }, [] );
        this.$router.push( {
          path: `/goods_cate`,
          query: {
            sid: item.split( '_' )[ 1 ],
            name: encodeURI( name.join( ',' ) ),
            // name: encodeURI(name.substring(0,name.length-1))
          }
        } )
      },
      /**取出多选选中的项 */
      getSelectedItem ()
      {
        if ( this.checkedBrands.length > 0 )
        {
          this.search = '';
          for ( var i = 0; i < this.checkedBrands.length; i++ )
          {
            for ( var j = 0; j < this.brandList.length; j++ )
            {
              if ( this.checkedBrands[ i ] == this.brandList[ j ][ 'brand_id' ] )
              {
                if ( this.$i18n.locale == 'en-US' )
                {
                  this.search += this.brandList[ j ][ 'brand_name_english' ] + ',';
                } else if ( this.$i18n.locale == 'zh-CN' )
                {
                  this.search += this.brandList[ j ][ 'brand_name' ] + ',';
                } else
                {
                  this.search += this.brandList[ j ][ 'brand_name_spanish' ] + ',';
                }

                this.search = this.subStr( this.search, 10 )
              }
            }
          }
          this.search = this.search.substr( 0, this.search.length - 1 );
        }
      },
      /**超出省略号代替 */
      subStr ( str, max )
      {
        if ( str.length > max )
        {
          str = str.substring( 0, max ) + '...';
        }
        return str;
      },
      goDetail: function ( item )
      {
        if ( item.product_type == 1 )
        {
          this.$router.push( { path: '/goods_seckill_detail/' + item.product_id, query: { time: item.stop_time, status: item.seckill_status } } );
        } else
        {
          this.$router.push( { path: '/goods_detail/' + item.product_id + '/' + item.store_name.replace( /\s+/g, '-' ) } );
        }
      },
      /**进店逛逛 */
      goStore: function ( item )
      {
        this.$router.push( { path: buildStorePath( getStoreNameByLocale( item, this.$i18n.locale ), item.mer_id ) } );
      },
      /**店铺列表 */
      getStoreList ()
      {
        let _this = this;

        if ( !_this.keyword )
        {
          _this.storeList = [];
          _this.storeLength = 0;
          return;
        }

        _this.$axios.get( '/api/store/merchant/lst', {
          params: {
            keyword: _this.keyword ? _this.keyword : '',
            limit: 3
          }
        } ).then( function ( res )
        {
          _this.storeList = res.data.list;
          _this.storeLength = res.data.list.length > 2 ? true : false;
          if ( _this.storeLength ) _this.storeList.length = 2;
        } ).catch( function ( err )
        {
          _this.$message.error( err );
        } )
      },
      getProductslist ( num )
      {
        let _this = this;
        _this.isLoading = true;
        _this.page = num ? num : _this.page;
        let currentPage = {
          page: _this.page, limit: _this.limit, keyword: _this.keyword, brand_id: _this.checkedBrands.toString(),
          price_on: _this.price_on, price_off: _this.price_off, order: _this.order, cate_pid: _this.sid, common: 1
        };
        _this.$axios.get( '/api/product/spu/lst', {
          params: currentPage
        } ).then( function ( res )
        {
          _this.total = res.data.count;
          _this.productslist = res.data.list;
          _this.isLoading = false;
        } ).catch( function ( err )
        {
          _this.$message.error( err );
          _this.isLoading = false;
        } )
      },
      // 分页点击
      bindPageCur ( data )
      {
        if (data === this.page) return;
        this.updateListRoute({ page: data, order: this.order || null });
        window.scrollTo( { top: 0, behavior: 'smooth' } );
      },
      category ( index )
      {
        this.checkedBrands = [];
        this.current = index;
        this.moreCurrent = index;
        this.brandCurrent = this.brandList[ index ].children;
        this.productslist = [];
        this.page = 1;
        this.erCurrent = 0;
        this.order = '';
        this.checkedBrands[ 0 ] = this.brandList[ index ][ 'brand_id' ];
        this.getProductslist( '' );
      },
      defaults ()
      {
        this.updateListRoute({ page: 1, order: null });
      },
      priceSort ( sort )
      {
        this.updateListRoute({ page: 1, order: sort });
      },
      salesSort ( sort )
      {
        this.updateListRoute({ page: 1, order: sort });
      },
      scoreSort ( sort )
      {
        this.updateListRoute({ page: 1, order: sort });
      },
      productNews ()
      {
        this.updateListRoute({ page: 1, order: 'is_new' });
      },
      salesRate ( rate )
      {
        this.updateListRoute({ page: 1, order: rate });
      },

      /**
       * 初始化图片懒加载
       * SSR 兼容的懒加载实现
       *
       * 注意：为了避免 hydration mismatch，这里的实现不会修改已经渲染的 DOM
       */
      initImageLazyLoad ()
      {
        // 在 SSR 环境下，图片已经通过 :src 渲染，无需懒加载
        // 懒加载会导致 hydration mismatch，因为它会修改 DOM
        // 如果需要真正的懒加载，应该在模板中使用 data-src 而不是 :src

        // 暂时禁用懒加载，避免 hydration mismatch
        // TODO: 如果需要懒加载，考虑使用专门的懒加载库如 vue-lazyload
        return

        /* 原始懒加载代码已禁用
        if (process.client && 'IntersectionObserver' in window) {
          this.$nextTick(() => {
            const lazyImages = document.querySelectorAll('.goods_cate .goods .item img, .goods_cate .search-store img')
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
  @media (max-width: 768px) {
    ::v-deep .el-pagination.is-background .el-pager li {
      min-width: 26px;
      height: 26px;
      line-height: 26px;
      font-size: 11px;
      padding: 0 3px;
      margin: 0 1px;
    }
    ::v-deep .el-pagination.is-background .btn-prev,
    ::v-deep .el-pagination.is-background .btn-next {
      min-width: 26px;
      height: 26px;
      padding: 0 6px;
      font-size: 11px;
    }
  }

  .price {
    color: #E93323;
    font-size: 15px;
    font-weight: bold;

    span {
      font-size: 11px;
    }
  }

  .trader {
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

  .cate_name {
    cursor: pointer;

    &.on {
      color: #E93323
    }
  }

  .goods_cate {
    margin-top: 2px;

    .noGoods {
      text-align: center;

      .pictrue {
        width: 274px;
        height: 174px;
        margin: 130px auto 0 auto;

        img {
          width: 100%;
          height: 100%;
        }
      }

      .name {
        font-size: 14px;
        color: #969696;
        margin-top: 20px;
        margin-bottom: 290px;
      }
    }

    .nav {
      width: 100%;
      height: 50px;

      &.showMore {
        height: auto;

        .list {
          height: auto;
        }
      }

      cursor: pointer;

      .navCon {
        padding: 0 17px;
        position: relative;

        &:after {
          content: '';
          display: inline-block;
          position: absolute;
          width: 1140px;
          border-bottom: 1px dotted #EFEFEF;
          bottom: 0;
          left: 60px;
        }

        &.wrapper_1200 {
          overflow: unset !important;
          background-color: #fff;
        }

        height: 100%;

        .name {
          color: #969696;
          margin-right: 20px;
          line-height: 50px;
        }

        .moreCon {
          position: relative;
          height: 50px;

          .moreCategory {
            padding: 44px 44px 16px 44px;
            position: absolute;
            top: 50px;
            right: -17px;
            width: 1200px;
            background-color: #fff;
            box-shadow: 0 3px 16px rgba(0, 0, 0, 0.06);

            .item {
              margin: 0 40px 28px 0;

              &:hover {
                color: #E93323;
              }
            }
          }

          .multiBtn {
            display: inline-block;
            width: 120px;
            height: 26px;
            line-height: 26px;
            border: 1px solid #C8C8C8;
            text-align: center;
            border-radius: 2px;
            margin-right: 0px;
          }
        }

        .list {
          height: 100%;
          width: 960px;
          overflow: hidden;
          margin-right: 10px;

          .item {
            line-height: 50px;
            overflow: hidden;
            margin-right: 40px;

            &:hover {
              color: #E93323;
            }
          }
        }

        .more {
          position: relative;
          line-height: 50px;
          text-align: center;

          .iconfont {
            margin-left: 6px;
            font-size: 12px;
            color: #666666;
            display: inline-block;
            transition: all .1s ease;

            &.shouqi {
              -moz-transform: rotateX(180deg);
              -o-transform: rotateX(180deg);
              -ms-transform: rotateX(180deg);
              transform: rotateX(180deg);
            }
          }
        }
      }
    }

    .el-checkbox {
      height: 50px;
      line-height: 50px;
      color: #282828;
    }

    .title {
      color: #999999;
      height: 46px;
      line-height: 46px;

      .home {
        color: #282828;
      }
    }

    .sort-count {
      width: 1200px;
      margin: 0 auto;
    }

    .wrapper {
      .list {
        width: 1100px;
        border-bottom: 1px dotted #EFEFEF;
        padding-bottom: 10px;

        .item {
          margin-right: 30px;
          margin-bottom: 10px;

          &:hover {
            color: #E93323;
          }
        }
      }

      .sort {
        .item {
          margin-right: 30px;

          &:hover {
            color: #E93323;
          }

          .icon {
            font-size: 15px;
            margin-left: 5px;
          }

          .iconfont {
            font-size: 15px;
            color: #E2E2E2;
            margin-left: 5px;
          }
        }

        .name {
          color: #969696;
          margin-right: 20px;
        }
      }
    }

    .goods {
      width: 1220px;

      .item {
        background-color: #fff;
        width: 224px;
        // height: 340px;
        margin: 20px 20px 0 0;
        cursor: pointer;

        &:nth-child(5n) {
          margin-right: 0;
        }

        &:hover {
          box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
        }

        .info {
          padding: 16px;
        }

        .pictrue {
          // width: 192px;
          height: 224px;

          img {
            width: 100%;
            height: 100%;
          }
        }

        .money {

          // margin-top: 12px;
          .font-color {
            font-weight: bold;
            font-size: 22px;
          }

          .y_money {
            font-size: 12px;
            color: #AAAAAA;
            text-decoration: line-through;
            margin-left: 8px;
          }

          .label {
            width: 20px;
            height: 20px;
            background: linear-gradient(330deg, rgba(231, 85, 67, 0.15) 0%, rgba(244, 103, 83, 0.15) 100%);
            font-size: 12px;
            text-align: center;
            line-height: 20px;
          }
        }

        .name {
          color: #5A5A5A;
          // margin-top: 8px;
          height: 40px;
        }

        .bottom {
          font-size: 12px;
          color: #AAAAAA;
          margin-top: 10px;
        }
      }
    }

    .price-range {
      position: relative;
      top: -15px;
      padding: 10px;

      &:hover {
        box-shadow: 0px 3px 20px rgba(0, 0, 0, 0.08);

        .action-box {
          display: block;
        }
      }

      .action-box {
        display: none;
        position: absolute;
        left: 0;
        bottom: -50px;
        text-align: center;
        background: #F9F9F9;
        height: 50px;
        line-height: 50px;
        width: 100%;
        box-shadow: 0px 3px 20px rgba(0, 0, 0, 0.08);
        padding: 0 15px;
        overflow: hidden;

        .clear {
          float: left;
          color: #999999;
        }

        .submit {
          float: right;
          color: #666666;
          width: 100px;
          height: 30px;
          line-height: 30px;
          margin-top: 10px;
          background-color: #F1F1F1;
          border-radius: 2px;
          border: 1px solid #D4D4D4;
        }

      }

      .price-count {
        .input {
          width: 80px;
          height: 32px;
          position: relative;

          &:before {
            /* content: 'MXN$'; */
            display: inline-block;
            color: #D4D4D4;
            position: absolute;
            left: 20px;
            top: 0;
            line-height: 32px;
          }

          ::v-deep .el-input__inner {
            height: 32px;
            line-height: 32px;
            /* padding-left: 18px; */
          }
        }
      }
    }

    .search-count {
      display: inline-block;
      background-color: #fff;
      height: 26px;
      line-height: 26px;
      color: #282828;
      padding: 0 10px;
      margin-bottom: 15px;

      .search-selected {
        display: inline-block;
        min-width: 100px;
        max-width: 200px;

        ::v-deep .el-input__inner {
          border: none;
          height: 26px;
          line-height: 26px;
          color: #969696;
        }
      }

      .el-icon-close {
        cursor: pointer;
        color: #969696;
        font-size: 12px;
      }
    }
  }

  .search-store {
    width: 1200px;
    margin: 0 auto 20px;
    border-radius: 4px;
    overflow: hidden;

    .moreBtn {
      width: 32px;
      height: 76px;
      padding: 10px 0;
      background-color: #fff;
      color: #999999;
      text-align: center;
      font-size: 12px;
      float: left;

      .iconfont {
        display: block;
        font-size: 8px;
        border: 1px solid #8B8B8B;
        border-radius: 100%;
        width: 11px;
        height: 11px;
        line-height: 11px;
        text-align: center;
        margin: 3px auto 0;
      }
    }

    .store-count {
      overflow: hidden;
      width: 100%;

      .item {
        height: 96px;
        width: 100%;
        -webkit-justify-content: space-between;
        justify-content: space-between;
        padding: 0 17px;
        background-color: #fff;
      }

      &.moreStore {
        float: left;
        width: auto;

        .item {
          width: 570px;
          float: left;
          margin-right: 14px;
        }
      }

      .store-name {
        align-items: center;

        .image {
          width: 61px;
          height: 61px;
          border-radius: 100%;

          img {
            width: 100%;
            height: 100%;
          }
        }

        .name {
          margin-left: 15px;
          color: #282828;
          line-height: 26px;

          >span {
            display: block;
            color: #999999;
          }
        }
      }

      .store-go {
        align-items: center;

        .store-btn {
          width: 78px;
          height: 30px;
          line-height: 30px;
          text-align: center;
          border-radius: 4px;
          font-size: 12px;

          &.goIn {
            color: #fff;
            background-color: #E93323;
            margin-right: 12px;
            border: 1px solid #E93323;
          }

          &.collect {
            color: #E93323;
            border: 1px solid #E93323;
            background-color: #fff;
          }

          &.hasCollect {
            color: #999999;
            border-color: #999999;
          }
        }
      }

    }
  }

  .select-footer {
    text-align: center;
    margin: 30px 0;
  }
</style>
