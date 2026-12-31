<template>
  <div class="login-count">
    <div class="wrapper-count">
      <span class="closeBtn iconfont icon-guanbi2" @click="closeLogin"></span>

      <div class="wrapper">


      </div>

    </div>
  </div>
</template>
<script>
import {Message, MessageBox} from 'element-ui';
export default {
  data() {
    return {
      isShow: true,
      disabled: false,
      codeCheck: null,
      isAgree: false,
      isShowCode: false,
    }
  },
  watch: {

  },
  head() {
    return {}
  },
  beforeCreate(){

  },
  mounted() {

  },
  destroyed() {

  },
  methods: {

    closeLogin() {
      this.$store.commit("isNotice", false);
      this.showCountry=false
    }
  }
}
</script>

<style scoped lang="scss">
.login-count {
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, .5);
  position: fixed;
  top: 0;
  left: 0;
  z-index: 100;
}
.other_login{
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 15px;
  div{
    padding: 15px 20px;
    img{
      width: 35px;
      height: 35px;
    }
  }
}
.country_box{
  position: absolute;
  top: 60px;
  left: 0;
  width: 300px;
  height: 400px;
  overflow-y: scroll;
  background-color: #FFFFFF;
  border: 1px solid gray;
  z-index: 99;
  .country_item{
    padding: 5px 0;
    padding-left: 15px;
    text-align: left;
    cursor: default;
    line-height: 20px;
  }
  .item_text{
    color:#000;
  }
  .cur_chose{
    color:#008dfd;
  }
}
.wrapper-count {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  padding: 50px;
  width: calc(100% - 40px);
  max-width: 860px;

  .closeBtn {
    color: #fff;
    position: absolute;
    top: 0;
    right: 0;
    text-align: center;
    font-size: 40px;
    cursor: pointer;
  }

  @media (max-width: 768px) {
    padding: 30px 20px;

    .closeBtn {
      font-size: 30px;
      top: -5px;
      right: -5px;
    }
  }
}

.wrapper {
  background-color: rgb(255, 208, 0);
  background-image: url("~assets/images/icon_img/notice.png");
  background-size: 100% 100%;
  background-repeat: no-repeat;
  background-position: center;
  position: relative;
  width: 100%;
  max-width: 860px;
  min-height: 426px;
  background-color: #fff;
  text-align: center;
  padding: 50px 20px;
  margin: 0 auto;
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 30px 15px;
    width: 100%;
    aspect-ratio: 860 / 426;
    min-height: 0;
  }

  .font_red {
    color: #E93323
  }

  .title {
    color: wheat;
    line-height: 48px;
    margin-top: 10%;
    font-size: 24px;
    font-weight: 400;
    position: relative;

    @media (max-width: 768px) {
      font-size: 18px;
      line-height: 36px;
      margin-top: 20px;
    }

    .item_title {
      cursor: pointer;

      &:first-child {
        margin-right: 70px;

        @media (max-width: 768px) {
          margin-right: 30px;
        }
      }
    }

    .iconfont {
      position: absolute;
      top: -71px;
      right: 0;
      font-size: 60px;
      cursor: pointer;

      @media (max-width: 768px) {
        font-size: 40px;
        top: -50px;
      }
    }
  }

  .item {
    width: 450px;
    max-width: 100%;
    height: 50px;
    border: 1px solid #DBDBDB;
    margin: 0 auto;

    @media (max-width: 768px) {
      width: 100%;
      height: 45px;
    }

    &.phone {
      margin-top: 34px;

      @media (max-width: 768px) {
        margin-top: 20px;
      }

      .number {
        width: 65px;
        height: 100%;
        line-height: 50px;
        color: #666666;
        border-right: 1px solid #DBDBDB;

        @media (max-width: 768px) {
          width: 50px;
          line-height: 45px;
          font-size: 14px;
        }
      }

      input {
        width: 450px;
        max-width: calc(100% - 65px);

        @media (max-width: 768px) {
          width: calc(100% - 50px);
          font-size: 14px;
        }
      }
    }

    &.pwd {
      margin-top: 20px;

      @media (max-width: 768px) {
        margin-top: 15px;
      }

      input {
        width: 100%;

        @media (max-width: 768px) {
          font-size: 14px;
        }
      }
    }

    &.verificat {
      margin-top: 20px;

      @media (max-width: 768px) {
        margin-top: 15px;
      }

      input {
        width: 325px;

        @media (max-width: 768px) {
          width: calc(100% - 110px);
          font-size: 14px;
        }
      }

      .code {
        width: 110px;
        height: 100%;
        border: 0;
        background-color: #fff;
        border-left: 1px solid #DBDBDB;

        @media (max-width: 768px) {
          width: 90px;
          font-size: 13px;
        }

        img {
          width: 100%;
          height: 100%;
        }

        &.on {
          color: #CCC !important;
        }
      }
    }

    input {
      padding-left: 15px;
      height: 100%;
      border: 0;
      outline: none;

      @media (max-width: 768px) {
        padding-left: 10px;
      }
    }
  }

  .signIn {
    width: 358px;
    max-width: 100%;
    height: 50px;
    text-align: center;
    line-height: 50px;
    margin: 24px auto 0 auto;
    color: #fff;
    cursor: pointer;

    @media (max-width: 768px) {
      width: 100%;
      height: 45px;
      line-height: 45px;
      margin-top: 20px;
      font-size: 16px;
    }
  }

  .fastLogin {
    margin-top: 14px;
    cursor: pointer;
    color: #CCCCCC;

    @media (max-width: 768px) {
      font-size: 14px;
      margin-top: 12px;
    }
  }

  .title + .iconfont {
    position: absolute;
    top: 0;
    right: 0;
    font-size: 46px;
    color: #282828;

    @media (max-width: 768px) {
      font-size: 32px;
    }
  }

  &.wxLogin {
    position: relative;
    padding-top: 98px;

    @media (max-width: 768px) {
      padding-top: 70px;
    }

    .inner {
      position: absolute;
      top: 34px;
      left: 30px;
      font-size: 20px;
      color: #282828;

      @media (max-width: 768px) {
        top: 20px;
        left: 15px;
        font-size: 16px;
      }
    }

    .icon-zhanghaodenglu1 {
      position: absolute;
      top: 0;
      right: 0;
      font-size: 46px;
      color: #282828;

      @media (max-width: 768px) {
        font-size: 32px;
      }
    }
  }

  .wxCode {
    position: relative;
    width: 213px;
    height: 213px;
    padding: 10px;
    margin: 0 auto;

    @media (max-width: 768px) {
      width: 180px;
      height: 180px;
      padding: 8px;
    }

    img {
      display: block;
      width: 100%;
    }

    .iconfont {
      font-size: 22px;
      color: #cbcbcb;

      @media (max-width: 768px) {
        font-size: 18px;
      }
    }

    .iconfont:nth-child(1) {
      position: absolute;
      top: 0;
      left: 0;
    }

    .iconfont:nth-child(2) {
      position: absolute;
      top: 0;
      right: 0;
      transform: rotate(90deg);
    }

    .iconfont:nth-child(3) {
      position: absolute;
      right: 0;
      bottom: 0;
      transform: rotate(180deg);
    }

    .iconfont:nth-child(4) {
      position: absolute;
      bottom: 0;
      left: 0;
      transform: rotate(270deg);
    }
  }

  .tip {
    margin-top: 20px;
    font-size: 16px;
    color: #666;

    @media (max-width: 768px) {
      font-size: 14px;
      margin-top: 15px;
    }
  }

  .item_protocol {
    margin: 17px auto 0;
    width: 358px;
    max-width: 100%;
    text-align: left;
    padding-left: 22px;
    font-size: 12px;

    @media (max-width: 768px) {
      width: 100%;
      padding-left: 0;
      font-size: 11px;
      margin-top: 15px;
    }

    .icon {
      width: 14px;
      height: 14px;

      @media (max-width: 768px) {
        width: 12px;
        height: 12px;
      }
    }

    .show_protocol {
      color: #E93323;
      cursor: pointer;
    }

    .forget_password {
      float: right;
      color: #999999;
      cursor: pointer;

      .icon-wangjimima {
        display: inline-block;
        width: 12px;
        height: 12px;
        line-height: 12px;
        margin-right: 5px;
        position: relative;
        top: 1px;
        text-align: center;
        border: 1px solid #999999;
        border-radius: 100%;

        @media (max-width: 768px) {
          width: 10px;
          height: 10px;
          line-height: 10px;
        }
      }
    }
  }
}
</style>
