<template>
    <div>
      <div v-if="list.length > 0" class="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div v-for="item in list" :key="item.id" class="flex flex-col md:flex-row bg-white rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100 overflow-hidden" :class="item.issue ? 'opacity-50' : ''">
          <!-- 金额区域 -->
          <div class="flex md:w-36 items-center md:flex-col md:justify-center bg-gradient-to-br from-red-500 to-red-600 text-white relative p-4 md:p-0">
            <div class="flex-1 md:flex-none md:text-center">
              <div class="text-xs opacity-90 mb-1">{{item.type===0?$t('goods.store_coupon'):$t('goods.goods_coupon')}}</div>
              <div class="flex items-start leading-none">
                <span class="text-lg md:text-xl font-bold mr-0.5">$</span>
                <span class="text-3xl md:text-5xl font-bold">{{ parseFloat(item.coupon_price) }}</span>
              </div>
            </div>
            <div class="hidden md:block absolute right-0 top-0 bottom-0 w-4 overflow-hidden">
              <div class="absolute -right-1.5 top-0 bottom-0 w-4 bg-white" style="background: radial-gradient(circle at left, transparent 8px, white 8px); background-size: 100% 16px;"></div>
            </div>
          </div>

          <!-- 信息区域 -->
          <div class="flex-1 p-3 md:p-5">
            <div class="text-sm md:text-lg font-semibold text-[#333] mb-2 line-clamp-2">{{ item.title }}</div>
            <div class="text-xs md:text-sm text-[#666] mb-1.5">{{$t('goods.full')}} ${{ item.use_min_price }} {{$t('goods.usable')}}</div>
            <div class="text-xs text-[#999] mb-3">
              <span v-if="item.coupon_type == 1">{{ item.use_start_time | dateFormat }} ~ {{ item.use_end_time | dateFormat }}</span>
              <span v-if="item.coupon_type == 0">{{$t('goods.available_within')}} {{ item.coupon_time }} {{$t('goods.days_after_receiving')}}</span>
            </div>
            <button v-if="item.issue" disabled class="w-full md:w-auto px-6 py-2 text-sm rounded-lg bg-gray-100 text-gray-400 cursor-not-allowed">
              {{$t('goods.received')}}
            </button>
            <button v-else @click="receiveCoupon(item)" class="w-full md:w-auto px-6 py-2 text-sm rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors">
              {{$t('goods.now_get')}}
            </button>
          </div>
        </div>
      </div>

      <div v-else class="text-center py-20">
        <img src="~/assets/images/noCoupou.png" alt="" class="w-64 h-auto mx-auto">
        <p class="text-sm text-gray-500 mt-5">{{$t('user.no_coupon')}}~</p>
      </div>
    </div>
</template>

<script>
    export default {
      name: "myCoupon",
      auth: "guest",
      filters: {
        dateFormat(value) {
          if (!value) {
            return;
          }
          return value.split(' ')[0];
        }
      },
      data(){
        return {
          tabCur: 0,
          list:[],
          couponList:[],
          expireList:[]
        }
      },
      async asyncData({ params, query }) {
        const id = params.id || query.id || '';
        return {
            id,
        };
      },
      watch:{
        "$route": function(newVal){
          const id = newVal.params.id || newVal.query.id || '';
          if (id === this.id) {
            return;
          }

          this.id = id;
          this.getCouponList();
        },
        tabCur(nVal,oVal){
          if(nVal == 1){
            this.list = this.expireList
          }else{
            this.list = this.couponList
          }
        }
      },
      fetch({ store }) {
        store.commit("isHeader", true);
        store.commit("isFooter", true);
      },
      head() {
        return {
          title: this.$t('user.store_coupon')+ "-"+this.$store.state.titleCon
        }
      },
      beforeMount() {
        this.getCouponList();
        this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
      },
      methods:{
        getCouponList() {
          this.$axios
            .get("/api/coupon/store/"+this.id, {params: {all: 1}})
            .then(res => {
              this.list = res.data
            })
            .catch(err => {
              this.$message.error(err);
            });
        },
        receiveCoupon(item) {
            this.$axios.post("/api/coupon/receive/"+item.coupon_id)
                .then(res => {
                    item.issue = 1;
                    this.$message.success(res.message);
                })
                .catch(err => {
                    this.$message.error(err);
                });
        }
      }
    }
</script>
