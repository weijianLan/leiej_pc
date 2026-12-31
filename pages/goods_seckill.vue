<template>
  <div class="seckill">
    <div class="title-section">
      <img src="@/assets/images/seckill-title.png" />
    </div>
    <div v-swiper:navSwiper="swiperOption">
      <div class="swiper-wrapper">
        <div
          v-for="item in seckillTime"
          :key="item.id"
          :class="{
            'row-column': item.pc_status !== 1,
            on: currentTimeId == item.seckill_time_id
          }"
          class="acea-row row-center-wrapper swiper-slide"
        >
          <div>{{ item.start_time + ':00' }}</div>
          <div v-if="item.pc_status === 1">
            {{ $t('index.seckill_end') }}
            <countDown
              v-if="item.stop"
              :is-day="false"
              :tip-text="' '"
              :day-text="' '"
              :hour-text="' : '"
              :minute-text="' : '"
              :second-text="' '"
              :datatime="item.stop"
            ></countDown>
          </div>
          <div v-else>{{ item.state }}</div>
        </div>
      </div>
      <div class="swiper-pagination"></div>
    </div>
    <div class="goods-section">
      <ul v-if="goodsList.length">
        <li v-for="item in goodsList" :key="item.id">
          <nuxt-link
            :to="{
              path: '/goods_seckill_detail/'+item.product_id,
              query: {
                time: currentStopTime
              }
            }"
          >
            <div class="image relative">
              <img :src="item.image" />
              <ProductDiscountBadge :product="item" />
            </div>
            <div class="text">
              <div class="name">{{ item.store_name }}</div>
              <ProductReviewBadge :product="item" />
              <div class="group">
                <div class="info">
                  <div>
                    <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="price" />
                  </div>
                  <div class="progress">
                    <div class="txt">{{ $t('index.seckill_sold') }}{{ item.percent }}</div>
                    <div class="bar">
                      <span :style="{ width: item.percent }"></span>
                    </div>
                  </div>
                </div>
                <button>{{ currentTimeState }}</button>
              </div>
            </div>
          </nuxt-link>
        </li>
      </ul>
      <el-pagination v-if="total > 0" background layout="prev, pager, next" :total="total" :pageSize="limit" @current-change="bindPageCur"></el-pagination>
      <div v-else class="nothing">
        <img src="@/assets/images/noGoods.png" />
        {{ $t('index.seckill_empty') }}
      </div>
    </div>

  </div>
</template>
<script>
// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +----------------------------------------------------------------------
import countDown from "@/components/countDown";
export default {
  auth: false,
  components: {
    countDown,
    ProductCardPrice: () => import('~/components/ProductCardPrice.vue'),
    ProductDiscountBadge: () => import('~/components/ProductDiscountBadge.vue'),
    ProductReviewBadge: () => import('~/components/ProductReviewBadge.vue'),
  },
  data() {
    return {
      swiperOption: {
        slidesPerView: "auto"
      },
      page: 1,
      limit: 16,
      total: '',
      goodsList: [],
      finished: false,
      currentTimeId: "",
      currentStopTime: "",
      currentTimeState: "",
      currentTimeStatus: "",
      seckillTime: [],
      start_time: '',
      stop_time: ''
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('index.seckill_title')+'-'+this.$store.state.titleCon
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.$axios.get("/api/store/product/seckill/select").then(res => {
        if (res.data.seckillTime.length) {
          this.currentTimeId = res.data.seckillTime[res.data.seckillTimeIndex].seckill_time_id;
          this.currentStopTime = res.data.seckillTime[res.data.seckillTimeIndex].stop;
          this.currentTimeState = res.data.seckillTime[res.data.seckillTimeIndex].state;
          this.currentTimeStatus = res.data.seckillTime[res.data.seckillTimeIndex].pc_status;
          this.start_time = res.data.seckillTime[res.data.seckillTimeIndex].start_time;
          this.end_time = res.data.seckillTime[res.data.seckillTimeIndex].end_time;
          this.seckillTime = res.data.seckillTime;
          this.navSwiper.slideTo(res.data.seckillTimeIndex - 1);
          this.getGoodsList();
        }
      });
      let that = this
      if (that.navSwiper) {
        that.navSwiper.on("click", () => {
          if(that.navSwiper.clickedIndex>2){
            that.navSwiper.slideNext();
          }
          that.currentTimeId = that.seckillTime[that.navSwiper.clickedIndex].seckill_time_id;
          that.currentStopTime = that.seckillTime[that.navSwiper.clickedIndex].stop;
          that.currentTimeState = that.seckillTime[that.navSwiper.clickedIndex].state;
          that.currentTimeStatus = that.seckillTime[that.navSwiper.clickedIndex].pc_status;
          that.start_time = that.seckillTime[that.navSwiper.clickedIndex].start_time;
          that.end_time = that.seckillTime[that.navSwiper.clickedIndex].end_time;
          that.goodsList = [];
          that.page = 1;
          that.finished = false;
          that.getGoodsList();
        });
      }
    });
  },
  methods: {
    getGoodsList() {
      this.$axios
        .get(`/api/store/product/seckill/lst`, {
          params: {
            page: this.page,
            limit: this.limit,
            start_time: this.start_time,
            end_time: this.end_time
          }
        })
        .then(res => {
          let data = res.data.list;
          this.total = res.data.count;
          this.goodsList = data;
          this.goodsList.map((item) => {
          item.percent = item.stock === 0 ? '0%' : parseInt((item.sales*100 / item.stock)) + '%';
        })
          this.finished = data.length < this.page.limit;
          this.page++;
        })
        .catch(err => {
          this.$message.error(err);
        });
    },
    // 分页点击
    bindPageCur(data){
      this.page = data
      this.getGoodsList();
    }
  }
};
</script>

<style lang="scss" scoped>
.seckill {
  min-height: 330px;
  background: url("~assets/images/seckill-back.png") center top/100% no-repeat;

  .title-section {
    padding-top: 40px;
    padding-bottom: 40px;
    text-align: center;

    img {
      display: inline-block;
      width: 200px;
      height: 48px;
      vertical-align: middle;
    }
  }

  .goods-section {
    width: 1200px;
    margin: 20px auto;

    ul {
      margin-bottom: -16px;
      margin-left: -16px;

      &::after {
        content: "";
        display: block;
        height: 0;
        clear: both;
        visibility: hidden;
      }

      li {
        float: left;
        width: 288px;
        margin-bottom: 16px;
        margin-left: 16px;
        background: #ffffff;
      }

      a {
        display: block;
        padding: 24px;
      }

      .image {
        width: 240px;
        height: 240px;
        overflow: hidden;

        img {
          display: block;
          width: 100%;
          height: 100%;
          transition: 1s;
        }
      }

      .text {
        margin-top: 18px;

        .name {
          height: 40px;
          overflow: hidden;
          display: -webkit-box;
          -webkit-box-orient: vertical;
          -webkit-line-clamp: 2;
          font-size: 14px;
          line-height: 20px;
          color: #282828;
        }

        .group {
          display: flex;
          align-items: center;
          margin-top: 12px;
        }

        .info {
          flex: 1;
        }

        .price {
          display: inline-block;
          font-weight: bold;
          font-size: 14px;
          color: #e93323;

          span {
            font-size: 22px;
          }
        }

        del {
          font-size: 12px;
          color: #969696;
        }

        .progress {
          margin-top: 4px;

          .txt {
            display: inline-block;
            width: 65px;
            vertical-align: middle;
            font-size: 12px;
            color: #969696;
          }

          .bar {
            display: inline-block;
            width: 80px;
            height: 8px;
            border-radius: 4px;
            background: #e2e2e2;
            overflow: hidden;
            vertical-align: middle;
            font-size: 0;

            span {
              display: inline-block;
              width: 50%;
              height: 100%;
              background: #e93323;
            }
          }
        }

        button {
          width: 70px;
          height: 38px;
          border: none;
          border-radius: 4px;
          background: #e93323;
          font-size: 14px;
          color: #ffffff;
        }
      }
    }
  }

  .swiper-container {
    width: 1200px;
    background: #ffffff;

    .swiper-slide {
      width: 253px;
      height: 80px;
      padding-right: 18px;
      margin-right: -18px;
      background: url("~assets/images/seckill-slide-arrow.png") right top/18px
        80px no-repeat;
      font-size: 14px;
      color: #282828;
      cursor: pointer;

      &:last-child {
        margin-right: 0;
      }

      &.row-column {
        div {
          &:first-child {
            width: auto;
            height: auto;
            margin-right: 0;
            margin-bottom: 4px;
            background: none;
            font-weight: bold;
            font-size: 18px;
            line-height: normal;
            text-align: inherit;
          }
        }
      }

      &.off {
        color: #969696;
      }

      &.on {
        background: url("~assets/images/seckill-slide-back.png") center/100%
          100% no-repeat;
        color: #ffffff;
      }

      > div {
        &:first-child {
          width: 76px;
          height: 60px;
          margin-right: 16px;
          background: url("~assets/images/seckill-slide-clock.png") center/60px
            60px no-repeat;
          font-weight: bold;
          font-size: 24px;
          line-height: 60px;
          text-align: center;
        }
      }

      .time {
        margin-top: 8px;
        margin-right: -3px;
        margin-left: -3px;
        font-weight: bold;
        font-size: 17px;
      }

      ::v-deep .styleAll {
        width: 25px;
        height: 25px;
        margin-right: 3px;
        margin-left: 3px;
        background-color: #222222;
        line-height: 25px;
        text-align: center;
        color: #ffffff;
      }
    }
  }

  .nothing {
    padding-top: 250px;
    padding-bottom: 150px;
    font-size: 16px;
    text-align: center;
    color: #969696;

    img {
      margin: 0 auto;
    }
  }
}
</style>
