<template>
  <div class="refund-select acea-row">
    <div class="select-item acea-row row-middle" @click="goPage(1)">
        <div class="left">
            <img src="~/assets/images/select01.png" alt=""/>
        </div>
        <div class="right-wrapper">
            <div class="title">{{$t('user.apply_refund')}}</div>
            <div class="txt">{{$t('user.apply_refund_msg')}}</div>
        </div>
    </div>
    <div class="select-item acea-row row-middle" @click="goPage(2)">
        <div class="left">
            <img src="~/assets/images/select02.png" alt=""/>
        </div>
        <div class="right-wrapper">
            <div class="title">{{$t('user.apply_refund_goods')}}</div>
		    <div class="txt">{{$t('user.apply_refund_goods_msg')}}</div>
	    </div>
	</div>
  </div>
</template>
<script>
export default {
  name: 'refund_select',
  auth: "guest",
  data() {
    return {
      order_id:'',
      type:0,
      ids:''
    };
  },
  async asyncData({ app, query }) {
    return {
      type: query.type,
      ids: query.ids,
      order_id: query.orderId
    };
  },
  fetch({ store }) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('user.apply_service')+"-"+this.$store.state.titleCon
    }
  },
  beforeMount() {
    let local = this.$cookies.get("auth.strategy");
    this.myHeaders = {
      Authorization: this.$cookies.get(`auth._token.${local}`)
    };
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  methods: {
    goPage(type){
		if(this.type == 1 && this.ids){
			this.$router.push({
        path: "/refund_confirm",
        query: {
          orderId: this.order_id,
          type: this.type,
          ids: this.ids,
          refund_type: type
        }
      });
		}else{
			this.$router.push({
        path: "/refund",
        query: {
          orderId: this.order_id,
          type: this.type,
          refund_type: type
        }
      });
		}
	  }
  }
};
</script>

<style lang="scss" scoped>
.refund-select{
	padding: 60px 0;
    .select-item{
        width: 440px;
        height: 140px;
        border: 1px solid #D5D5D5;
        border-radius: 10px;
        padding: 0 44px;
        cursor: pointer;
        &:first-child{
            margin-right: 30px;
        }
        &:hover{
            border-color: #E93323;
        }
        .left{
            width: 50px;
            height: 50px;
            margin-right: 30px;
            img{
                width: 100%;
                height: 100%;
            }
        }
        .right-wrapper{
            width: 256px;
            .title{
                font-size: 18px;
                color: #282828;
                margin-bottom: 10px;
            }
            .txt{
                color: #999999;
                font-size: 14px;
            }
        }
    }
}
</style>
