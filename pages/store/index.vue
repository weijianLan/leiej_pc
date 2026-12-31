<template>
    <div>
        <div v-if="swiperData.length" class="mb-4 md:mb-6">
            <div class="rounded-2xl overflow-hidden">
                <div v-swiper:mySwiper="swiperOption" class="relative">
                    <div class="swiper-wrapper">
                        <div class="swiper-slide" v-for="(item, index) in swiperData" :key="index">
                            <img :src="item.img" class="w-full h-auto block" />
                        </div>
                    </div>
                    <div class="swiper-pagination paginationBanner"></div>
                </div>
            </div>
        </div>
        <div class="flex items-baseline gap-3 py-4 md:py-6">
            <div class="text-xl md:text-2xl font-bold text-gray-900">{{$t('goods.store_recommend')}}</div>
            <div class="text-xs text-gray-500">{{$t('store.top_20')}}</div>
        </div>
        <div v-if="productslist.length" class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
            <div v-for="(item, index) in productslist" :key="index" @click="goDetail(item)"
                class="group cursor-pointer bg-white rounded-lg md:rounded-xl border border-gray-100 hover:border-gray-200 p-2 md:p-3 transition-all duration-300 hover:scale-105 hover:shadow-lg">
                <div class="relative rounded-md md:rounded-lg aspect-square overflow-hidden bg-gray-50">
                    <img :src="item.image" class="w-full h-full object-cover">
                    <ProductDiscountBadge :product="item" />
                    <ProductQuickAdd :item="item" />
                </div>
                <div class="mt-1.5 md:mt-2">
                    <div class="text-xs md:text-sm text-[#666] line-clamp-2 leading-relaxed mb-1 md:mb-2 min-h-[2rem] md:min-h-[2.5rem]">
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
            <img src="../../assets/images/noGoods.png" class="w-64 h-auto mx-auto">
            <div class="text-sm text-gray-500 mt-5">{{$t('store.no_recomend')}}~</div>
        </div>
    </div>
</template>
<script>
import ProductQuickAdd from '@/components/ProductQuickAdd';

    export default {
      name: "storeHome",
      auth: "guest",
      components: {
        ProductQuickAdd,
        ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
        ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
      },
      data(){
        return {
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
                delay: 1000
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
         productslist:[],
          page: 1, //代表页面的初始页数
          limit:12,
          mer_cate_id: '',
          total: '',
          lang: ''  // 避免 SSR hydration mismatch，在 mounted 中读取 cookie
        }
      },
    async asyncData({ params, query }) {
        const id = params.id || query.id || '';
        return {
            id,
            mer_cate_id: query.cateId
        };
    },
    watch: {
        "$route": function(newVal){
            const id = newVal.params.id || newVal.query.id || '';
            const cateId = newVal.query.cateId || '';

            if (id === this.id && cateId === this.mer_cate_id) {
                return;
            }

            this.id = id;
            this.mer_cate_id = cateId;
            this.page = 1;
            this.getList();
            this.getMerConfig();
        }
      },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: "店铺-"+this.$store.state.titleCon
        }
      },
      beforeMount() {
        this.getList();
        this.getMerConfig();
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      methods:{
        //获取商户基础数据
        getMerConfig: function () {
          this.$axios.get('/api/pc/mer_config/' + this.id).then(res => {
            this.swiperData =  res.data.banner;
          })
        },
        /**获取推荐列表 */
        getList() {
            this.$axios.get('/api/product/spu/merchant/'+this.id,{
                params:{
                    page:this.page,
                    limit:this.limit,
                    common: 1,
                    mer_cate_id: this.mer_cate_id ? this.mer_cate_id : ''
              }
            }).then(res => {
                this.productslist = res.data.list
                this.total = res.data.count
            })
        },
        goDetail: function (item) {
          if(item.product_type == 1){
            this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time,status: item.seckill_status } });
          }else{
            this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
          }
        },
        // 分页点击
        bindPageCur(data){
            this.page = data
            this.getList();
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

.paginationBanner ::v-deep .swiper-pagination-bullet {
  width: 8px;
  height: 8px;
  background: rgba(255, 255, 255, 0.5);
  border-radius: 4px;
  margin: 0 4px;
  opacity: 1;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.paginationBanner ::v-deep .swiper-pagination-bullet-active {
  width: 24px;
  height: 8px;
  background: #fff;
  border-radius: 4px;
}
@media (max-width: 768px) {
  .paginationBanner ::v-deep .swiper-pagination-bullet {
    width: 6px;
    height: 6px;
    border-radius: 3px;
  }
  .paginationBanner ::v-deep .swiper-pagination-bullet-active {
    width: 18px;
    height: 6px;
    border-radius: 3px;
  }
}
</style>
