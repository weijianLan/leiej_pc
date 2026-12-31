<template>
  <div>
    <div v-if="$store.state.top_banner" class="w-full h-32 overflow-hidden">
      <img :src="$store.state.top_banner" alt="" class="w-full h-full object-cover">
    </div>
    <!-- 导航栏 -->
    <div class="w-full bg-white border-b border-gray-200">
      <div class="hidden md:flex flex-wrap items-center gap-x-4 gap-y-2 min-h-[50px] w-full max-w-[1200px] mx-auto px-4 py-2">
        <div class="flex flex-wrap items-center gap-1 relative flex-1 min-w-0" @mouseleave="leave()">
          <a v-for="(menu,index) in userMenu" :key="index" @click="goPage(menu,index)" @mouseenter="showCategory(index)" :class="menuCur == menu.key ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700 hover:bg-gray-100'" class="px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm cursor-pointer whitespace-nowrap rounded-full transition-colors">{{ menu.title }}</a>
          <div v-if="seen" class="absolute top-full left-0 pt-2 z-50" @mouseenter="seen=true">
            <div class="bg-white rounded-lg border border-gray-200 shadow-lg min-w-[600px] p-4">
            <div class="grid grid-cols-1 gap-3">
              <div v-for="(item, index) in category" :key="index" class="border-b border-gray-100 last:border-0 pb-3 last:pb-0">
                <div class="font-medium text-sm text-gray-900 mb-2 cursor-pointer hover:text-red-600" @click="goCategoryGoods(item.store_category_id,'')">{{ item.cate_name }}</div>
                <div class="flex flex-wrap gap-2">
                  <span v-for="(itemn, indexn) in item.children" :key="indexn" @click="goCategoryGoods(itemn.store_category_id,'')" class="text-xs text-gray-600 cursor-pointer hover:text-red-600 transition-colors">{{ itemn.cate_name }}</span>
                </div>
              </div>
            </div>
            <nuxt-link class="block mt-3 pt-3 border-t border-gray-200 text-center text-sm text-red-600 hover:text-red-700" :to="{path: buildStoreChildPath('category')}">{{$t('goods.all_products')}}</nuxt-link>
            </div>
          </div>
        </div>
        <div class="flex-shrink-0 min-w-[200px]">
          <div class="flex items-center border border-gray-300 rounded-full overflow-hidden focus-within:border-red-600 transition-all">
            <input @keydown.enter.stop="submit" type="text" :placeholder="$t('goods.search')" v-model="search" class="w-40 px-3 py-1.5 text-sm outline-none"/>
            <button @click="submit" class="px-2 py-1.5 hover:bg-gray-50 transition-colors">
              <img src="@/assets/images/search.png" class="w-4 h-4"/>
            </button>
          </div>
        </div>
      </div>
      <!-- 手机端 -->
      <div class="md:hidden w-[95%] mx-auto py-2 space-y-2">
        <div class="flex items-center gap-2 text-xs scrollbar-hide" style="overflow-x: auto; overflow-y: hidden; -webkit-overflow-scrolling: touch; scrollbar-width: none; -ms-overflow-style: none;">
          <a v-for="(menu,index) in userMenu" :key="index" @click="goPage(menu,index)" :class="menuCur == menu.key ? 'bg-[#FF6B35] text-white' : 'bg-gray-50 text-gray-700'" class="px-3 py-1.5 text-xs cursor-pointer whitespace-nowrap rounded-full transition-colors">{{ menu.title }}</a>
        </div>
        <div class="flex items-center border border-gray-300 rounded-full overflow-hidden">
          <input @keydown.enter.stop="submit" type="text" :placeholder="$t('goods.search')" v-model="search" class="flex-1 px-3 py-1 text-xs outline-none"/>
          <button @click="submit" class="px-2 py-1">
            <img src="@/assets/images/search.png" class="w-3 h-3"/>
          </button>
        </div>
      </div>
    </div>
    <div v-if="showStore" class="bg-[#F9F9F9] min-h-screen">
      <div class="max-w-[1200px] mx-auto px-4 py-6">
      <!-- 骨架屏 -->
      <div v-if="isLoading" class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-3">
          <div class="bg-white rounded-2xl shadow-sm p-6 space-y-4">
            <div class="flex flex-col items-center pb-4 border-b border-gray-200">
              <div class="w-16 h-16 rounded-full bg-gray-200 animate-pulse mb-3"></div>
              <div class="w-32 h-4 bg-gray-200 animate-pulse"></div>
            </div>
            <div class="grid grid-cols-2 gap-4 pb-4 border-b border-gray-200">
              <div class="col-span-2 flex gap-1 justify-center">
                <div v-for="i in 5" :key="i" class="w-4 h-4 bg-gray-200 animate-pulse"></div>
              </div>
              <div class="text-center space-y-2">
                <div class="w-12 h-6 bg-gray-200 animate-pulse mx-auto"></div>
                <div class="w-16 h-3 bg-gray-200 animate-pulse mx-auto"></div>
              </div>
              <div class="text-center space-y-2">
                <div class="w-12 h-6 bg-gray-200 animate-pulse mx-auto"></div>
                <div class="w-16 h-3 bg-gray-200 animate-pulse mx-auto"></div>
              </div>
            </div>
            <div class="w-full h-10 bg-gray-200 animate-pulse rounded"></div>
          </div>
          <div class="hidden lg:block bg-white rounded-2xl shadow-sm mt-4 p-4 space-y-3">
            <div v-for="i in 6" :key="i" class="w-full h-8 bg-gray-200 animate-pulse rounded"></div>
          </div>
        </div>
        <div class="lg:col-span-9">
          <div class="bg-white rounded-lg shadow-sm p-4 mb-6">
            <div class="flex flex-wrap items-center gap-3">
              <div v-for="i in 5" :key="i" class="w-20 h-8 bg-gray-200 rounded-full animate-pulse"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
            <SkeletonCard v-for="i in 12" :key="i" />
          </div>
        </div>
      </div>
      <!-- 实际内容 -->
      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <!-- 左侧店铺信息 -->
        <div class="lg:col-span-3">
          <div class="bg-white rounded-2xl shadow-sm p-6 space-y-4 border border-gray-200">
            <!-- 店铺基础信息 -->
            <div class="flex flex-col items-center pb-4 border-b border-gray-200">
              <img :src="storeDetail.mer_avatar" alt="" class="w-16 h-16 rounded-full mb-3">
              <div class="text-center text-sm font-medium text-gray-900 line-clamp-2 px-2">{{$i18n.locale=='en-US'?storeDetail.mer_name_english:($i18n.locale=='zh-CN'?storeDetail.mer_name:storeDetail.mer_name_spanish)}}</div>
            </div>
            <!-- 店铺信息 -->
            <div class="grid grid-cols-2 gap-4 pb-4 border-b border-gray-200">
              <div class="col-span-2">
                <div class="flex gap-1 justify-center">
                  <span v-for="(v, i) in 5" :key="i" :class="i + 1 <= score.number.toFixed(1) ? 'text-red-600' : 'text-gray-300'" class="iconfont icon-pingjia text-base"></span>
                </div>
              </div>
              <div class="text-center">
                <div class="text-xl font-bold text-gray-900">{{storeDetail.care_count < 10000 ? storeDetail.care_count : (storeDetail.care_count/10000).toFixed(1)+'w'}}</div>
                <div class="text-xs text-gray-500 mt-1">{{$t('index.follow')}}</div>
              </div>
              <div class="text-center">
                <span class="iconfont icon-kefu text-red-600 text-2xl cursor-pointer hover:scale-110 transition-transform inline-block" @click="goChat"></span>
                <div class="text-xs text-gray-500 mt-1">{{$t('goods.contact_customer_service')}}</div>
              </div>
            </div>
            <!-- 收藏按钮 -->
            <button @click="followToggle" :class="storeDetail.care ? 'bg-red-600 text-white border-red-600' : 'bg-white text-gray-700 border-gray-300'" class="w-full py-2 text-sm border rounded transition-colors hover:opacity-90">
              {{ storeDetail.care ? $t('goods.collected') : $t('goods.store_collect') }}
            </button>
          </div>
          <!-- 分类菜单 -->
          <div class="hidden lg:block bg-white rounded-2xl shadow-sm mt-4 overflow-hidden border border-gray-200">
            <div v-for="(item,index) in category" :key="index" class="border-b border-gray-100 last:border-0">
              <div class="flex items-center px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-50 cursor-pointer">
                <span v-if="item.children" @click="toggle(index)" class="w-4 h-4 flex items-center justify-center bg-gray-300 text-white text-xs rounded mr-2">{{ index === current ? '-' : '+' }}</span>
                <span @click="goCategoryGoods(item.store_category_id,index)" :class="index == current ? 'font-bold' : ''">{{ item.cate_name }}</span>
              </div>
              <div v-if="item.children && index === current" class="bg-gray-50 px-10 py-3 space-y-2">
                <div v-for="(itemn,indexn) in item.children" :key="indexn" @click="goCategoryGoods(itemn.store_category_id,'')" :class="itemn.store_category_id == cateId ? 'text-red-600' : 'text-gray-600'" class="text-xs cursor-pointer hover:text-red-600">{{ itemn.cate_name }}</div>
              </div>
            </div>
          </div>
        </div>
        <!-- 右侧内容 -->
        <div class="lg:col-span-9">
          <NuxtChild keep-alive/>
        </div>
      </div>
      </div>
    </div>
    <div v-else class="max-w-[1200px] mx-auto px-4 py-20 text-center">
      <img src="../assets/images/store_closed.png" class="w-64 h-auto mx-auto">
    </div>
  </div>
</template>
<script>
import SkeletonCard from '~/components/skeleton/SkeletonCard.vue'
import { buildStorePath, getStoreNameByLocale, getStoreRouteId } from '~/utils/store-url'
export default {
  name: "store",
  auth: false,
  components: { SkeletonCard },
  data() {
    return {
      isLoading: true,
      reply_star: 3,
      search: '',
      activeName: '1',
      current: 0,
      userMenu: [
        {
          key: 0,
          link: '/store',
          childPath: '',
          title: this.$t('goods.store_home'),
        },
        {
          key: 4,
          title: this.$t('goods.all_class'),
          link: '/store/category',
          childPath: 'category'
        },
        {
          key: 1,
          title: this.$t('goods.get_coupon'),
          link: '/store/storeCoupon',
          childPath: 'storeCoupon'
        }
      ],
      menuCur: 0,
      userInfo: {},
      storeDetail: {},
      showStore: true,
      indexCur: 0,
      seen: false,
      categoryList: [],
      category: [], //店铺分类
      isCode: false,
    }
  },
  async asyncData({app, params, query}) {
    const id = params.id || query.id || '';
    let [category] = await Promise.all([
      // app.$axios.get(`/api/store/merchant/detail/${query.id}`),
      id ? app.$axios.get(`/api/store/merchant/category/lst/${id}`) : Promise.resolve({ data: [] }),
    ]);
    return {
      indexCur: query.type,
      id,
      // storeDetail: storeDetail.data,
      category: category.data,
      cateId: query.cateId,
      search: query.search
    };
  },
  created () {
    console.log(this.category)
  },
  computed: {
    score: function () {
      let store = this.storeDetail,
        score = {
          star: 0,
          number: 0
        };
      if ('postage_score' in store) {
        score.number = (parseFloat(store.postage_score) + parseFloat(store.product_score) + parseFloat(store.service_score)) / 3;
        score.star = score.number / 5 * 100;
      }
      return score;
    },
    storeName: function () {
      return getStoreNameByLocale(this.storeDetail, this.$i18n.locale);
    },
  },
  watch: {
    $route: {
      handler: function (val, oldVal) {
        this.userMenu.forEach((el, index) => {
          if (this.isStoreMenuActive(el, val)) {
            this.menuCur = el.key;
            this.indexCur = index;
          }
        })
        this.cateId = val.query.cateId ? val.query.cateId : '';
        this.search = val.query.search ? val.query.search : '';
        const nextId = getStoreRouteId(val);
        const oldId = oldVal ? getStoreRouteId(oldVal) : '';
        if (oldVal && nextId !== oldId) {
          this.id = nextId;
          this.isLoading = true;
          this.getMerConfig();
          this.getStoreDetail();
        }
      },
      // 深度观察监听
      deep: true
    }
  },
  fetch({store}) {
    store.commit('isHeader', true);
    store.commit('isFooter', true);
  },
  head() {
    return {
      title: this.$t('store.store')+ "-" + this.$store.state.titleCon
    }
  },
  beforeMount() {
    this.userMenu.forEach(el => {
      if (this.isStoreMenuActive(el, this.$route)) {
        this.menuCur = el.key
      }
    });
    this.getMerConfig();
    this.getStoreDetail();
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  methods: {
    buildStoreChildPath(childPath) {
      return buildStorePath(this.storeName, this.id, childPath);
    },
    isStoreMenuActive(menu, route) {
      const path = route.path || route;
      if (path === menu.link || path === this.buildStoreChildPath(menu.childPath)) {
        return true;
      }

      if (!route.params || !route.params.id) {
        return false;
      }

      if (!menu.childPath) {
        return /^\/store\/[^/]+\/[^/]+\/?$/.test(path);
      }

      return path.replace(/\/$/, '').endsWith(`/${menu.childPath}`);
    },
    normalizeStoreRoute() {
      if (!this.id) {
        return;
      }

      const query = { ...this.$route.query };
      delete query.id;
      delete query.type;
      const childPath = this.$route.path.replace(/^\/store\/?/, '').split('/').slice(this.$route.params.id ? 2 : 0).join('/');
      const canonicalPath = this.buildStoreChildPath(childPath);

      if (this.$route.path === canonicalPath && this.$route.query.id === undefined && this.$route.query.type === undefined) {
        return;
      }

      this.$router.replace({
        path: canonicalPath,
        query
      });
    },
    goChat(){
      var that = this
      this.ws = this.$socketjs.connect()
      this.ws.onopen = function(e){
        setTimeout(function() {
        	if (that.$auth.user&&that.$auth.user.uid) {
            var msn = '09@*!'
        		var data = {
        			data: {
        				msn,
        				msn_type:9,
        				mer_id: that.id
        			},
        			type: "send_chat",
        		}
        	} else {
        		var data = {
        			data: {
        				msn,
        				msn_type:9,
        				uid: that.$auth.user.uid,
        				mer_id: that.id
        			},
        			type: "service_chat",
        		}
        	}
          that.ws.send(JSON.stringify(data))
          that.$router.push({
            path: '/chat',
            query: {
              mer_id: that.id,
              productId:'',
              uid:that.$auth.user&&that.$auth.user.uid?that.$auth.user.uid:0
            }
          });
        }, 500);
      }
    },
    goCategoryGoods(cateId,index) {
      if(index)this.current = index == this.current ? -1 : index;
      this.seen = false;
      this.$router.replace({path: this.buildStoreChildPath('category'), query: {cateId: cateId}});
    },
    //获取商户基础数据
    getMerConfig: function () {
      this.$axios.get('/api/pc/mer_config/' + this.id).then(res => {
        this.$store.commit('merBanner', res.data.banner);
        this.$store.commit('topBanner', res.data.top_banner);
      })
    },
    /*获取店铺详情*/
    getStoreDetail(){
      let that = this;
      that.isLoading = true;
      // debugger
      that.$axios.get("/api/store/merchant/detail/" + that.id).then(res => {
        that.storeDetail = res.data;
        that.showStore = true;
        that.isLoading = false;
        that.normalizeStoreRoute();
        console.log(that.storeDetail)
      }).catch(err => {
        // debugger
        that.$message.error(err);
        that.showStore = false;
        that.isLoading = false;
      });
    },
    goPage(menu, index) {
      this.menuCur = menu.key
      this.$router.push({
        path: this.buildStoreChildPath(menu.childPath)
      });
    },
    followToggle() {
      this.storeDetail.care ? this.unfollow() : this.follow();
    },
    unfollow() {
      let that = this;
      that.$axios.post('/api/user/relation/delete', {
        type: 10,
        type_id: that.id
      }).then(res => {
        if (res.status === 200) {
          that.storeDetail.care = false;
          this.$message.success(res.message);
        }
      })
    },
    follow() {
      let that = this;
      that.$axios.post('/api/user/relation/create', {
        type: 10,
        type_id: that.id
      }).then(res => {
        if (res.status === 200) {
          that.storeDetail.care = true;
          this.$message.success(res.message);
        }
      })
    },
    showCategory(index) {
      if (index == 1) {
        this.seen = true
      } else {
        this.seen = false
      }
    },
    leave() {
      this.seen = false;
    },
    toggle(index) {
      this.current = index == this.current ? -1 : index;
    },
    getList(item) {

    },
    submit() {
        this.$router.push({path: this.buildStoreChildPath('category'), query: {search: this.search ? this.search.trim() : ''}});
        this.search = '';
    }
  }
}
</script>
