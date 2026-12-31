<template>
    <div class="goods_cate bg-[#F9F9F9]">
      <div class="w-full md:max-w-[1200px] mx-auto px-4 py-4 md:py-6">
        <div v-if="storeCategoryList.length > 0" class="bg-white rounded-lg md:rounded-xl p-4 md:p-5 shadow-sm border border-gray-200">
          <div>
                <!-- 移动端：点击展开按钮 -->
                <div class="md:hidden relative">
                  <div @click="showCategoryMenu = !showCategoryMenu" class="flex items-center justify-between px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-full cursor-pointer hover:border-[#e93323] transition-colors">
                    <span class="text-sm font-medium text-gray-800">{{ storeCategoryList[slideOn].category_name }}</span>
                    <svg class="w-5 h-5 text-gray-600 transition-transform duration-200" :class="{ 'rotate-180': showCategoryMenu }" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                  </div>
                  <!-- 展开的标签列表 -->
                  <div v-if="showCategoryMenu" class="absolute left-0 right-0 top-full mt-2 bg-white shadow-lg border border-gray-200 rounded-2xl px-4 py-3 z-10">
                    <div class="flex flex-wrap gap-2">
                      <div
                        v-for="(item, index) in storeCategoryList"
                        :key="index"
                        :class="slideOn === index ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'"
                        @click="activeClick(item, index); showCategoryMenu = false"
                        class="px-3 py-1.5 text-xs rounded-full cursor-pointer transition-colors whitespace-nowrap">{{ item.category_name }}</div>
                    </div>
                  </div>
                </div>
                <!-- 桌面端：标签列表 -->
                <div class="hidden md:flex flex-wrap gap-3">
                  <div
                    v-for="(item, index) in storeCategoryList"
                    :key="index"
                    :class="slideOn === index ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'"
                    @click="activeClick(item, index)"
                    class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm rounded-full cursor-pointer transition-colors whitespace-nowrap">{{ item.category_name }}</div>
                </div>
          </div>
        </div>
      </div>
      <div class="max-w-[1200px] mx-auto px-4 pb-6 md:pb-8">
        <!-- 骨架屏 -->
        <div v-if="isLoading" class="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <div v-for="i in 6" :key="'skeleton-' + i" class="bg-white rounded-2xl p-2 overflow-hidden">
            <div class="skeleton-image h-32 rounded-t-xl"></div>
            <div class="p-4 bg-gray-50 rounded-b-xl">
              <div class="flex items-center justify-between mb-4">
                <div class="skeleton-text h-4 w-20"></div>
                <div class="skeleton-text h-8 w-24 rounded-full"></div>
              </div>
              <div class="grid grid-cols-3 gap-3">
                <div v-for="j in 3" :key="j">
                  <div class="skeleton-image aspect-square rounded-lg mb-2"></div>
                  <div class="skeleton-text h-3 w-full mb-1"></div>
                  <div class="skeleton-text h-4 w-16"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div v-else-if="storelist.length" class="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <div v-for="(item, index) in storelist" :key="index" @click="goStore(item)" class="group cursor-pointer bg-white rounded-2xl p-2 border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:scale-105 hover:shadow-lg">
              <div class="relative border border-gray-200 rounded-xl overflow-hidden">
                <div :class="'street-bg' + index%6" class="h-32 bg-cover bg-center relative">
                  <div class="absolute inset-0 bg-black/20"></div>
                  <div class="relative h-full flex flex-col items-center justify-center text-white">
                    <div class="w-16 h-16 rounded-full overflow-hidden border-4 border-white shadow-lg mb-2">
                      <img :src="item.mer_avatar" alt="" class="w-full h-full object-cover">
                    </div>
                    <div class="font-bold text-lg line1 px-4 max-w-full">{{ item.mer_name }}</div>
                  </div>
                </div>
                <div class="p-4 bg-gray-50 rounded-b-xl">
                  <div class="flex items-center justify-between mb-4">
                    <div class="text-sm text-gray-600">
                      <span v-if="$cookies.get('lange')=='es-ES'">{{$t('index.follow')}}</span>
                      <span class="font-semibold text-gray-800 mx-1">{{item.care_count < 10000 ? item.care_count : (item.care_count/10000).toFixed(1)+'w'}}</span>
                      <span v-if="$cookies.get('lange')!='es-ES'">{{$t('index.follow')}}</span>
                    </div>
                    <span class="px-4 py-1.5 bg-[#e93323] text-white text-sm rounded-full hover:bg-[#d12a1a] transition-colors">{{$t('goods.go_shopping')}}</span>
                  </div>
                  <div v-if="item.recommend.length > 0" class="grid grid-cols-3 gap-3">
                    <div v-for="(itemn, indexn) in item.recommend" :key="indexn" @click.stop="goDetail(itemn)" class="cursor-pointer group/item">
                      <div class="relative aspect-square rounded-lg overflow-hidden mb-2 border border-gray-200 group-hover/item:border-gray-400 transition-colors">
                        <img :src="itemn.image" alt="" class="w-full h-full object-cover group-hover/item:scale-110 transition-transform duration-300">
                        <ProductDiscountBadge :product="itemn" />
                      </div>
                      <div class="text-xs text-gray-700 line1 mb-1">{{ itemn.store_name }}</div>
                      <ProductReviewBadge :product="itemn" />
                      <ProductCardPrice :product="itemn" :currency="$t('other.currency_symbol')" class="text-sm" />
                    </div>
                  </div>
                  <div v-else class="py-8 text-center">
                    <div class="w-20 h-20 mx-auto mb-2 opacity-50">
                      <img src="../assets/images/noGoods.png" class="w-full h-full">
                    </div>
                    <div class="text-sm text-gray-400">{{$t('goods.no_product_all')}}</div>
                  </div>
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
        <div v-if="!storelist.length && !isLoading" class="text-center py-20">
          <div class="w-[274px] h-[174px] mx-auto">
            <img src="../assets/images/noGoods.png" class="w-full h-full">
          </div>
          <div class="text-sm text-[#969696] mt-5">{{$t('goods.no_product_all')}}</div>
        </div>
      </div>
    </div>
</template>

<script>
import categoryList from "@/components/categoryList";
import { buildStorePath, getStoreNameByLocale } from '~/utils/store-url'
import { getOpenGraphLocale } from '@/utils/seo-metadata'
export default {
      name: "goods_cate",
      auth: false,
      components: {
        categoryList,
        ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
        ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
        ProductReviewBadge: () => import('~/components/ProductReviewBadge.vue'),
      },
      data(){
        const cache = this.$store.state.shopStreetCache;
        return {
          swiperOption: {
            observer: true,
            slidesPerView: 'auto',
            observeParents: true,
          },

          categoryList:[],
          categoryCurrent:[],
          current:0,
          moreCurrent:0,
          seen:false,
          titleName:'',
          erCurrent:0,
          iSdefaults:0,
          storelist: cache?.storelist || [],
          pullRefreshss: true, // 代表可以进行下拉加载，false代表不能
          page: 1, //代表页面的初始页数
          limit:10,
          scollY: null,// 离底部距离有多少
          total: cache?.total || 0, //总页数
          title:'',
          cid:0,//一级分类
          sid:0,//二级分类
          priceOrder:'',
          news:0,
          merchant_category_id: '',
          storeCategoryList: cache?.storeCategoryList || [],
          slideOn: 0,
          isLoading: !cache,
          showCategoryMenu: false
        }
      },
      fetch({ store}) {
        store.commit('isHeader', true);
        store.commit('isFooter', true);
      },
      head() {
        const title = this.$t('index.shop_street_seo_title')
        const description = this.$t('index.shop_street_seo_description')
        const canonical = 'https://m.leiej.com/shop_street'

        return {
          title,
          meta: [
            { hid: 'description', name: 'description', content: description },
            { hid: 'keywords', name: 'keywords', content: this.$t('index.shop_street_seo_keywords') },
            { hid: 'og:type', property: 'og:type', content: 'website' },
            { hid: 'og:site_name', property: 'og:site_name', content: 'LEIEJ' },
            { hid: 'og:title', property: 'og:title', content: title },
            { hid: 'og:description', property: 'og:description', content: description },
            { hid: 'og:url', property: 'og:url', content: canonical },
            { hid: 'og:locale', property: 'og:locale', content: getOpenGraphLocale(this.$i18n.locale) }
          ],
          link: [
            { hid: 'canonical', rel: 'canonical', href: canonical }
          ]
        }
      },
      mounted(){
        this.title = this.$t('index.pull_more');
        if(!this.storeCategoryList.length){
          this.storeCategoryList = [{ category_name: this.$t('goods.all'), merchant_category_id: '' }];
        }
        this.getStoreCategroy();
        this.getStorelist('');
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
        this.$nextTick(() => {
          this.initImageLazyLoad();
        });
      },
      beforeDestroy() {
        window.onscroll = null;
        if (this._imageObserver) {
          this._imageObserver.disconnect();
          this._imageObserver = null;
        }
      },
      methods:{
        goStore(item) {
          this.$router.push({ path: buildStorePath(getStoreNameByLocale(item, this.$i18n.locale), item.mer_id) });
        },
        activeClick(item,index){
          this.merchant_category_id = item.merchant_category_id;
          this.slideOn = index;
          this.getStorelist(1);
        },
        goDetail: function (item) {
          if(item.product_type == 1){
            this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time,status: item.seckill_status } });
          }else{
            this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
          }
        },
        getStoreCategroy(){
          let _this = this;
          _this.$axios.get('api/pc/mer_category').then(function (res) {
            _this.storeCategoryList = _this.storeCategoryList.concat(res.data);
            // 缓存分类数据
            _this.cacheData();
          }).catch(function (err) {
            _this.$message.error(err);
          })
        },
        getStorelist(num){
          let _this = this;_this.page = num ? num : _this.page;
          _this.isLoading = true;
          let currentPage = {page: _this.page,limit:_this.limit,category_id:_this.merchant_category_id};
          _this.$axios.get('/api/store/merchant/lst', {
            params: currentPage
          }).then(function (res) {
            _this.total = res.data.count;
            _this.storelist = res.data.list;
            _this.isLoading = false;
            // 缓存数据
            _this.cacheData();
            _this.$nextTick(() => {
              _this.initImageLazyLoad();
            });
          }).catch(function (err) {
            _this.$message.error(err);
            _this.isLoading = false;
          })
        },
        cacheData(){
          this.$store.commit('setShopStreetCache', {
            storelist: this.storelist,
            storeCategoryList: this.storeCategoryList,
            total: this.total
          });
        },
        // 分页点击
        bindPageCur(data){
          this.page = data
          this.getStorelist('');
        },
        initImageLazyLoad() {
          if (process.client && 'IntersectionObserver' in window) {
            if (this._imageObserver) {
              this._imageObserver.disconnect();
            }
            this.$nextTick(() => {
              const lazyImages = document.querySelectorAll('.store img');
              if (lazyImages.length === 0) return;

              const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                  if (entry.isIntersecting) {
                    const img = entry.target;
                    const src = img.src || img.getAttribute('data-src');
                    if (src && !img.dataset.loaded) {
                      img.dataset.loaded = 'true';
                      img.classList.add('lazy-loading');
                      const tempImage = new Image();
                      tempImage.onload = () => {
                        img.src = src;
                        img.classList.remove('lazy-loading');
                        img.classList.add('lazy-loaded');
                      };
                      tempImage.src = src;
                    }
                    imageObserver.unobserve(img);
                  }
                });
              }, { rootMargin: '100px', threshold: 0.01 });

              lazyImages.forEach(img => imageObserver.observe(img));
              this._imageObserver = imageObserver;
            });
          }
        },
        enter(){
          this.current = -1;
          this.seen = true
        },
        leave(){
          this.seen = false;
          this.current =  this.moreCurrent;
        }
      }
    }
</script>

<style scoped lang="scss">
  .street-bg0{
    background-image:url('../assets/images/street-bg0.jpg');
  }
  .street-bg1{
    background-image:url('../assets/images/street-bg1.jpg');
  }
  .street-bg2{
    background-image:url('../assets/images/street-bg2.jpg');
  }
  .street-bg3{
    background-image:url('../assets/images/street-bg3.jpg');
  }
  .street-bg4{
    background-image:url('../assets/images/street-bg4.jpg');
  }
  .street-bg5{
    background-image:url('../assets/images/street-bg5.jpg');
  }

  .skeleton-image,
  .skeleton-text {
    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
    background-size: 400% 100%;
    animation: skeleton-loading 1.8s ease-in-out infinite;
  }

  @keyframes skeleton-loading {
    0% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0% 50%;
    }
  }
</style>
