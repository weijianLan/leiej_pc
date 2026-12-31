<template>
    <div class="hotGoods">
      <div class="header acea-row row-center-wrapper">
        <div class="lines"></div>
        <div class="name">{{$t('home.recommend_you')}}</div>
        <div class="lines"></div>
      </div>
      <div class="list acea-row row-middle">
        <div
          class="item"
          v-for="(item, index) in hotGoodList"
          :key="index"
          v-if="index<6"
          role="link"
          tabindex="0"
          @click="goDetail(item)"
          @keydown.enter="goDetail(item)"
        >
          <div class="pictrue">
            <img :src="item.image">
            <ProductDiscountBadge :product="item" />
            <ProductQuickAdd :item="item" />
          </div>
          <div class="info line2">{{item.store_name}}</div>
          <ProductReviewBadge :product="item" />
          <ProductCardPrice :product="item" :currency="$t('other.currency_symbol')" class="money font-color" />
        </div>
      </div>
    </div>
</template>
<script>
    import ProductQuickAdd from '@/components/ProductQuickAdd';

    export default {
        name: "hotGoods",
      components: {
        ProductQuickAdd,
        ProductCardPrice: () => import('@/components/ProductCardPrice.vue'),
        ProductDiscountBadge: () => import('@/components/ProductDiscountBadge.vue'),
        ProductReviewBadge: () => import('@/components/ProductReviewBadge.vue'),
      },
      data(){
        return{
          hotGoodList:[]
        }
      },
      beforeMount(){
        this.getHotGoods();
      },
      mounted(){
      },
      methods:{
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
          getHotGoods(){
            let that = this;
            that.$axios.get('/api/product/spu/recommend',{
              params: {
                page:1,
                limit:6
              }
            }).then(res=>{
              this.hotGoodList = res.data.list
            })
          },
          goDetail: function(item) {
            if(item.product_type == 1){
                this.$router.push({ path: '/goods_seckill_detail/'+item.product_id,query: { time: item.stop_time,status: item.seckill_status } });
            }else{
                this.$router.push({ path: '/goods_detail/'+item.product_id + '/' + item.store_name.replace(/\s+/g, '-') });
            }
          }
      }
    }
//    product/hot
</script>

<style scoped lang="scss">
  .hotGoods{
    .header{
      .lines{
        width: 522px;
        height: 1px;
        background-color: #E8E8E8;
      }
      .name{
        font-size: 22px;
        color: #333333;
        margin: 0 28px;
      }
    }
    .list{
      width: 1220px;
      .item{
        width: 224px;
        height: 312px;
        background-color: #fff;
        padding: 16px 16px 20px 16px;
        margin: 20px 20px 0 0;
        cursor: pointer;
        &:hover{
          box-shadow: 0 3px 20px rgba(0, 0, 0, 0.06);
        }
        .pictrue{
          position: relative;
          width: 192px;
          height: 192px;
          overflow: hidden;
          img{
            width: 100%;
            height: 100%;
          }
        }
        .info{
          margin-top: 10px;
          color: #666;
          height: 40px;
          text-align: center;
        }
        .money{
          margin-top: 10px;
          font-weight: bold;
          text-align: center;
          font-size: 18px;
          .old-price{
            color: #A3A3A3;
            font-size: 12px;
            font-weight: normal;
            margin-left: 6px;
          }
        }
      }
    }
  }
</style>
