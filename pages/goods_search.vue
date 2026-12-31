<template>
  <div class="goods_search bg-[#F9F9F9]">
    <!-- Breadcrumb -->
    <div class="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-4">
      <div class="flex items-center gap-1 text-sm text-[#666] scrollbar-hide" style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
        <nuxt-link class="cursor-pointer hover:text-[#FF6B35] transition-colors whitespace-nowrap" to="/">{{ $t('goods.index') }}</nuxt-link>
        <i class="el-icon-arrow-right text-xs mx-1.5 text-gray-400 flex-shrink-0"></i>
        <span class="whitespace-nowrap">{{ searchVal }}</span>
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
          <button @click="salesRate('rate')" :class="iSdefaults === 2 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors whitespace-nowrap">{{$t('goods.score')}}</button>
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
    <div class="w-[90%] md:w-full md:max-w-[1200px] mx-auto">
      <!-- 骨架屏 -->
      <div v-if="isLoading">
        <div class="grid grid-cols-2 md:grid-cols-5 gap-3 md:gap-5">
          <SkeletonCard v-for="i in 20" :key="'skeleton-' + i" />
        </div>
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
      <div v-else class="bg-white rounded-lg md:rounded-xl border border-gray-200 px-6 py-8 text-center">
        <div class="text-[#333] text-base font-medium mb-3">{{ $t('goods.search_empty_title') }}</div>
        <ul class="text-sm text-[#999] space-y-1">
          <li>{{ $t('goods.search_empty_tip_1') }}</li>
          <li>{{ $t('goods.search_empty_tip_2') }}</li>
          <li>{{ $t('goods.search_empty_tip_3') }}</li>
        </ul>
      </div>
    </div>
  </div>
</template>
<script>
import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
import ProductQuickAdd from '@/components/ProductQuickAdd';

export default {
      name: "goods_search",
      auth: false,
      components:{
        ProductQuickAdd,
        ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
        ProductReviewBadge: () => import('~/components/ProductReviewBadge.vue'),
        ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
        SkeletonCard: () => import('~/components/SkeletonCard.vue'),
      },
      data(){
        return{
          ttLastSearch: '',
          searchVal:'',
          productslist:[],
          current:0,
          iSdefaults:0,
          storeList: [],
          page: 1,
          limit:20,
          total: 0,
          sid:'',
          order: '',
          priceOrder: '',
          storeLength: false,
          isLoading: true
        }
      },
      watch:{
        $route: {
          handler: function(newVal, oldVal){
            this.keyword = newVal.query.title ? newVal.query.title : '';
            this.searchVal = newVal.query.title ? newVal.query.title : '';
            this.sid = newVal.query.sid ? newVal.query.sid : '';
            this.page = this.getPageFromQuery(newVal.query.page);
            this.order = newVal.query.order ? newVal.query.order : '';
            this.priceOrder = this.order === 'price_asc' || this.order === 'price_desc' ? this.order : '';
            this.iSdefaults = this.getSortTabIndex(this.order);
            this.getStoreList();
            this.getProductslist();
            this.trackSearch();
          },
          deep: true
        },
      },
      fetch({ store}) {
        store.commit('isHeader', true);
        store.commit('isFooter', true);
      },
      head() {
        return {
          title: this.$t('home.store_search')+"-"+this.$store.state.titleCon
        }
      },
      mounted(){
        this.searchVal = this.$route.query.title || '';
        this.keyword = this.$route.query.title || '';
        this.sid = this.$route.query.sid || '';
        this.page = this.getPageFromQuery(this.$route.query.page);
        this.order = this.$route.query.order || '';
        this.priceOrder = this.order === 'price_asc' || this.order === 'price_desc' ? this.order : '';
        this.iSdefaults = this.getSortTabIndex(this.order);
        this.getProductslist('');
        this.getStoreList();
        this.trackSearch();
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      methods:{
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
        goDetail(item) {
          this.$router.push(this.getProductLink(item));
        },
        goStore: function(item){
          this.$router.push({ path: buildStorePath(getStoreNameByLocale(item, this.$i18n.locale), item.mer_id) });
        },
        bindPageCur(data){
          if (data === this.page) return;
          this.updateListRoute({ page: data, order: this.order || null });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        getStoreList(){
          let _this = this;
          if (!_this.keyword) {
            _this.storeList = [];
            _this.storeLength = false;
            return;
          }
          _this.$axios.get('/api/store/merchant/lst',{
            params:{
              keyword: _this.keyword,
              limit: 3
            }
          }).then(function (res) {
            _this.storeList = res.data.list;
            _this.storeLength = res.data.list.length > 2 ? true : false;
            if(_this.storeLength) _this.storeList.length = 2;
          }).catch(function (err) {
            _this.$message.error(err);
          })
        },
        getProductslist(num){
          let _this = this;
          _this.isLoading = true;
          _this.page = num ? num : _this.page;
          let currentPage = {
            page: _this.page,
            limit: _this.limit,
            keyword: _this.keyword,
            order: _this.order,
            cate_pid: _this.sid,
            common: 1
          };
          _this.$axios.get('/api/product/spu/lst', {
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
        defaults(){
          this.updateListRoute({ page: 1, order: null });
        },
        salesSort(sort){
          this.updateListRoute({ page: 1, order: sort });
        },
        salesRate(rate){
          this.updateListRoute({ page: 1, order: rate });
        },
        productNews(){
          this.updateListRoute({ page: 1, order: 'is_new' });
        },
        priceSort(sort){
          this.updateListRoute({ page: 1, order: sort });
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
</style>
