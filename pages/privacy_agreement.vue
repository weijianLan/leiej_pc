<template>
  <div class="settled-wrapper wrapper_1200">
    <div class="title wrapper_1200">
      <nuxt-link class="home" to="/">{{$t('goods.index')}} ></nuxt-link>
      {{$t('login.user_agreement')}}
    </div>
    <div class="settled-main">
      <div class="user-com-title">
        {{$t('login.user_agreement')}}
      </div>
      <div class="protocolMain">
        <div class="title">{{$t('login.user_agreement')}}</div>
        <div class="content">
          <div class="content-main" v-html="agreement"></div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
export default {
  name: "privacyAgreement",
  auth: "guest",
  data() {
    return {
      agreement: '',
    };
  },
  fetch({store}) {
    store.commit("isHeader", true);
    store.commit("isFooter", true);
  },
  head() {
    return {
      title: this.$t('login.user_agreement')+ "-" + this.$store.state.titleCon
    }
  },
  beforeMount() {
    this.getAgreement();
    this.$axios.get('/api/common/userVisit'+'?page='+this.$route.fullPath);
  },
  mounted() {
    this.$store.commit("isLogin", false);
  },
  methods: {
    //获取入驻协议内容
    getAgreement() {
      let that = this;
      that.$axios.get("/api/cache/sys_user_agree").then(res => {
        that.agreement = res.data.sys_user_agree
      }).catch(err => {
        that.$message.error(err);
      });
    },
  }
}
</script>

<style lang="scss" scoped>
.settled-wrapper {
  .title{
    height: 60px;
    line-height: 60px;
  }
  .settled-main{
    padding: 50px 110px;
    background: #fff;
  }
  .user-com-title {
    font-size: 26px;
    color: #333333;
    text-align: center;
    border: none;
  }
  .content-main{
    color: #333333;
    font-size: 14px;
  }
}
.footer{
  text-align: center;
}
</style>
