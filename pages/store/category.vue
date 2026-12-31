<template>
    <div>
        <!-- 骨架屏 -->
        <div v-if="isLoading">
            <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
                <div class="flex flex-wrap items-center gap-3">
                    <div v-for="i in 5" :key="i" class="w-20 h-8 bg-gray-200 rounded-full animate-pulse"></div>
                </div>
            </div>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
                <SkeletonCard v-for="i in 12" :key="i" />
            </div>
        </div>
        <!-- 实际内容 -->
        <div v-else>
            <!-- 筛选栏 -->
            <div class="bg-white rounded-lg shadow-sm p-4 mb-6 border border-gray-200">
                <div class="flex flex-wrap items-center gap-3 text-sm">
                    <span class="text-gray-500">{{$t('goods.sort')}}：</span>
                    <button @click="defaults" :class="iSdefaults === 0 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors">{{$t('user.default')}}</button>
                    <button @click="salesSort('sales')" :class="iSdefaults === 1 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors">{{$t('goods.sales')}}</button>
                    <button @click="scoreSort('rate')" :class="iSdefaults === 2 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors">{{$t('goods.score')}}</button>
                    <button @click="productNews" :class="iSdefaults === 3 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors">{{$t('index.new')}}</button>
                    <button @click="priceSort(priceOrder === '' ? 'price_asc' : (priceOrder === 'price_asc' ? 'price_desc' : 'price_asc'))" :class="iSdefaults === 4 ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="flex items-center gap-1 px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full transition-colors">
                        <span>{{$t('goods.price')}}</span>
                        <div class="flex flex-col">
                            <span :style="{fontSize: '10px', color: priceOrder === 'price_asc' ? '#ffffff' : '#d1d5db', lineHeight: '10px'}">▲</span>
                            <span :style="{fontSize: '10px', color: priceOrder === 'price_desc' ? '#ffffff' : '#d1d5db', lineHeight: '10px'}">▼</span>
                        </div>
                    </button>
                </div>
            </div>
            <!-- 商品列表 -->
            <div v-if="productslist.length" class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
            <div v-for="(item, index) in productslist" :key="index" @click="goDetail(item)"
                class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-200 hover:border-gray-300 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
                    <img :src="item.image" class="w-full h-full object-cover">
                    <ProductDiscountBadge :product="item" />
                    <ProductQuickAdd :item="item" />
                </div>
                <div class="mt-1.5 md:mt-2">
                    <div class="text-xs md:text-sm text-[#666] line-clamp-2 leading-relaxed mb-1 md:mb-2 min-h-[2rem] md:min-h-[2.5rem]">
                        <span v-if="item.product_type == 1" class="inline-block bg-[#E93323] text-white text-[10px] px-1 py-0.5 rounded mr-1">{{$t('index.seckill')}}</span>
                        {{item.store_name}}
                    </div>
                    <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="text-xs md:text-base lg:text-lg" />
                    <div v-if="item.issetCoupon" class="mt-0.5 md:mt-1 text-[9px] md:text-[10px] text-[#00a650]">
                        {{$t('index.coupons')}}
                    </div>
                </div>
            </div>
        </div>
        <div v-if="total > 0" class="mt-6 md:mt-8 py-4 flex justify-center">
            <el-pagination
                background
                layout="prev, pager, next"
                :total="total"
                :page-size="limit"
                :current-page="page"
                :pager-count="5"
                @current-change="bindPageCur">
            </el-pagination>
        </div>
            <div v-if="!productslist.length" class="text-center py-20">
                <img src="~/assets/images/noGoods.png" class="w-64 h-auto mx-auto">
                <div class="text-sm text-gray-500 mt-5">{{$t('goods.no_product')}}~</div>
            </div>
        </div>
    </div>
</template>
<script>
import SkeletonCard from '~/components/skeleton/SkeletonCard.vue'
import ProductQuickAdd from '@/components/ProductQuickAdd';
    export default {
      name: "storeHome",
      auth: "guest",
      components: {
        SkeletonCard,
        ProductQuickAdd,
        ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
        ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
      },
      data(){
        return {
          isLoading: true,
          lang: '',  // 避免 SSR hydration mismatch，在 mounted 中读取 cookie
            swiperData: [],
            swiperOption: {
            pagination: {
            el: ".paginationBanner",
            clickable: true
            },
            navigation: {
            nextEl: ".swiper-button-next",
            prevEl: ".swiper-button-prev"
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
        priceOrder: '',
        productslist:[],
        page: 1, //代表页面的初始页数
        limit:12,
        mer_cate_id: '',
        keyword: '',
        total: 0,
        iSdefaults:0,
        order: '',
        price_on: '',
        price_off: '',
        news:0,
        cid: '',
        sid: ''
        }
      },
      async asyncData({ app, params, query }) {
            const id = params.id || query.id || '';
            return {
                id,
                keyword: query.title ? query.title : query.search ? query.search : '',
                search: query.search ? query.search : '',
                mer_cate_id: query.cateId ? query.cateId : ''
            };
        },
      watch: {
        "$route": function(newVal,oldVal){
            this.mer_cate_id = newVal.query.cateId ? newVal.query.cateId : '';
            this.id = newVal.params.id || newVal.query.id || '';
            this.keyword = newVal.query.title ? newVal.query.title : newVal.query.search ? newVal.query.search : '';
            this.getProductslist(1);
        }
      },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: this.$t('store.store')+"-"+this.$store.state.titleCon
        }
      },
      beforeMount() {
        this.getProductslist('');
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      methods:{
        goDetail: function (item) {
          if(item.product_type == 1){
            this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time,status: item.seckill_status } });
          }else{
            this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
          }
        },
        getProductslist(num){
          let _this = this;
          _this.page = num ? num : _this.page;
          let currentPage = {page: _this.page,limit: _this.limit,mer_cate_id: this.mer_cate_id,order: this.order,
                                          price_on: this.price_on, price_off: this.price_off,keyword : this.keyword, common: 1};
          _this.$axios.get('/api/product/spu/merchant/'+_this.id, {
            params: currentPage
          }).then(function (res) {
            _this.total = res.data.count;
            // 请求完成后，把得到的数据拼接到当前dom里面
            _this.productslist = res.data.list;
            _this.isLoading = false;
          }).catch(function (err) {
            _this.$message.error(err);
            _this.isLoading = false;
          })
        },
         // 分页点击
        bindPageCur(data){
          this.page = data
          this.getProductslist('')
        },
        change(e){
            this.$forceUpdate()
        },
        defaults(){
          this.iSdefaults = 0;
          this.productslist = [];
          this.page = 1;
          this.order = '';
          this.priceOrder = '';
          this.getProductslist('');
        },
        priceSort(sort, index){
          this.iSdefaults = 4;
          this.productslist = [];
          this.page = 1;
          this.order = sort
          this.priceOrder = sort;
          this.getProductslist('');
        },
        salesSort(sort){
          this.iSdefaults = 1;
          this.productslist = [];
          this.page = 1;
          this.order = sort;
          this.priceOrder = '';
          this.getProductslist('');
        },
        scoreSort(sort){
          this.iSdefaults = 2;
          this.productslist = [];
          this.page = 1;
          this.order = sort;
          this.priceOrder = '';
          this.getProductslist('');
        },
        productNews(){
          this.iSdefaults = 3;
          this.productslist = [];
          this.page = 1;
          this.order = 'is_new';
          this.priceOrder = '';
          this.news = !this.news===true?1:0;
          this.getProductslist('');
        },
        clearPrice(){
          this.price_on = this.price_off = "";
          this.getProductslist('');
        },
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
