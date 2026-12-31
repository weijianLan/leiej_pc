<template>
    <div class="login">
      <div class="wrapper_1200">
        <div class="header acea-row row-between-wrapper" v-show="isShow">
          <div class="acea-row row-middle">
            <div class="icon" @click="goHome">
              <img :src="info.logoUrl">
            </div>
            <div class="name" @click="goHome">官方商城</div>
          </div>
          <div class="acea-row row-middle">
            <div class="item"><span class="iconfont icon-pinzhongqiquan font-color"></span>品种齐全</div>
            <div class="item"><span class="iconfont icon-dijiachangxuan font-color"></span>低价畅选</div>
            <div class="item"><span class="iconfont icon-zhengpinhanghuo font-color"></span>正品行货</div>  
          </div>
        </div>
      </div>
      <div class="loginBg min_wrapper_1200">
        <div class="wrapper" v-show="current === 1">
          <div class="title">快速登录/注册
            <!--@click="current = 3"-->
            <a :href="`https://open.weixin.qq.com/connect/qrconnect?appid=${appidNum}&redirect_uri=${hosts}&response_type=code&scope=snsapi_login&state=EqMkUDWh8F3euWlt23jHJ8ZJuaTAVPZyiKEoq5U0`" v-if="appidNum" class="iconfont icon-weixindenglu1"></a>
          </div>
          <div class="account-history">
            <div class="account-history-title">{{ $t('login.recent_accounts') }}</div>
            <div v-if="accountHistoryLoading" class="account-history-empty">{{ $t('login.loading') }}</div>
            <div v-else-if="accountHistory.length" class="account-history-list">
              <div v-for="(account, index) in accountHistory"
                   :key="getAccountKey(account, index)"
                   class="account-history-item"
                   :class="{ 'is-disabled': accountSwitchingUid || isCurrentAccount(account) }"
                   @click="switchAccount(account)">
                <img class="account-history-avatar"
                     :src="account.avatar || require('~/assets/svg/DefaultAvatar.svg')"
                     alt="avatar">
                <div class="account-history-info">
                  <div class="account-history-name">
                    <span>{{ getAccountLabel(account) }}</span>
                    <span v-if="isLastLoginAccount(account)" class="account-history-tag">
                      {{ $t('login.last_used') }}
                    </span>
                  </div>
                  <div v-if="getAccountEmail(account)" class="account-history-email">{{ getAccountEmail(account) }}</div>
                  <div v-if="getAccountMeta(account)" class="account-history-meta">{{ getAccountMeta(account) }}</div>
                </div>
                <span v-if="accountSwitchingUid === getAccountUid(account)" class="account-history-action">
                  {{ $t('login.switch_loading') }}
                </span>
              </div>
            </div>
            <div v-else class="account-history-empty">{{ $t('login.account_empty') }}</div>
            <div class="account-history-notice">
              {{ $t('login.continue_agree') }}<a href="https://www.leiej.com/news_detail/5" target="_blank">{{ $t('login.privacy_policy') }}</a>{{ $t('login.and') }}<a href="https://www.leiej.com/news_detail/4" target="_blank">{{ $t('login.terms_of_service') }}</a>
            </div>
          </div>
          <div class="item phone acea-row row-middle">
            <div class="number">+86</div>
            <input type="text" placeholder="请输入手机号" v-model="account">
          </div>
          <div class="item verificat acea-row row-between-wrapper">
            <input type="text" placeholder="请输入验证码" v-model="captcha">
            <button class="code font-color" :disabled="disabled" :class="disabled === true ? 'on' : ''" @click="code">
              {{ text }}
            </button>
          </div>
          <div class="signIn bg-color" @click="loginMobile">登录/注册</div>
          <div class="fastLogin font-color" @click="current = 2">账号登录</div>
        </div>
        <div class="wrapper" v-show="current === 2">
          <div class="title">账号登录
            <!--@click="current = 3"-->
            <a :href="`https://open.weixin.qq.com/connect/qrconnect?appid=${appidNum}&redirect_uri=${hosts}&response_type=code&scope=snsapi_login&state=EqMkUDWh8F3euWlt23jHJ8ZJuaTAVPZyiKEoq5U0`" v-if="appidNum" class="iconfont icon-weixindenglu1"></a>
          </div>
          <div class="account-history">
            <div class="account-history-title">{{ $t('login.recent_accounts') }}</div>
            <div v-if="accountHistoryLoading" class="account-history-empty">{{ $t('login.loading') }}</div>
            <div v-else-if="accountHistory.length" class="account-history-list">
              <div v-for="(account, index) in accountHistory"
                   :key="getAccountKey(account, index)"
                   class="account-history-item"
                   :class="{ 'is-disabled': accountSwitchingUid || isCurrentAccount(account) }"
                   @click="switchAccount(account)">
                <img class="account-history-avatar"
                     :src="account.avatar || require('~/assets/svg/DefaultAvatar.svg')"
                     alt="avatar">
                <div class="account-history-info">
                  <div class="account-history-name">
                    <span>{{ getAccountLabel(account) }}</span>
                    <span v-if="isLastLoginAccount(account)" class="account-history-tag">
                      {{ $t('login.last_used') }}
                    </span>
                  </div>
                  <div v-if="getAccountEmail(account)" class="account-history-email">{{ getAccountEmail(account) }}</div>
                  <div v-if="getAccountMeta(account)" class="account-history-meta">{{ getAccountMeta(account) }}</div>
                </div>
                <span v-if="accountSwitchingUid === getAccountUid(account)" class="account-history-action">
                  {{ $t('login.switch_loading') }}
                </span>
              </div>
            </div>
            <div v-else class="account-history-empty">{{ $t('login.account_empty') }}</div>
            <div class="account-history-notice">
              {{ $t('login.continue_agree') }}<a href="https://www.leiej.com/news_detail/5" target="_blank">{{ $t('login.privacy_policy') }}</a>{{ $t('login.and') }}<a href="https://www.leiej.com/news_detail/4" target="_blank">{{ $t('login.terms_of_service') }}</a>
            </div>
          </div>
          <div class="item phone acea-row row-middle">
            <div class="number">+86</div>
            <input type="text" placeholder="请输入手机号" v-model="account">
          </div>
          <div class="item pwd">
            <input type="password" placeholder="请输入密码" v-model="password">
          </div>
          <div class="signIn bg-color" @click="loginH5">登录</div>
          <div class="fastLogin font-color" @click="current = 1">快速登录/注册</div>
        </div>
      </div>
      <div class="footer wrapper_1200">
        <div>
          <span>联系电话：{{info.contact_number}}</span>
          <span class="adress">地址：{{info.company_address}}</span>
        </div>
        <div class="record">{{info.copyright}}<a href="http://www.miit.gov.cn/" target="_blank" class="num">{{info.record_No}}</a></div>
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
import sendVerifyCode from "@/mixins/SendVerifyCode";
import { getAccountUid as resolveAccountUid, getLastLoginUid, setLastLoginUid } from "@/utils/account-switch";
export default {
      name: "login",
      auth: false,
      mixins: [sendVerifyCode],
      data(){
        return {
          current: 2,
          account: "",
          password: "",
          captcha: "",
          keyCode: "",
          info:'',
          isShow:true,
          appidNum:'',
          hosts:'',
          codes:'',
          fromPath:'',
          accountHistory: [],
          accountHistoryLoading: false,
          accountSwitchingUid: null,
          lastLoginUid: null
        }
      },
      fetch({ store}) {
        store.commit('isHeader', false);
        store.commit('isFooter', false);
      },
      head() {
        return {
          title: this.$store.state.titleCon
        }
      },
      beforeMount(){
        if (this.$auth.loggedIn) { this.$router.push('/') }
      },
      mounted(){
        window.addEventListener('keydown',this.keyDown);
        this.hosts = location.origin + location.pathname;
        this.fromPath = this.$cookies.get("fromPath");
        if(this.codes){
          this.loginCode();
        }
        this.fetchAccountHistory();
      },
      destroyed(){
        window.removeEventListener('keydown',this.keyDown,false);
      },
      methods: {
        getAccountUid(account) {
          return resolveAccountUid(account);
        },
        getAccountKey(account, index) {
          const uid = resolveAccountUid(account);
          if (uid) return `uid-${uid}`;
          return (
            account.email ||
            account.account ||
            account.phone ||
            account.nickname ||
            `index-${index}`
          );
        },
        getAccountLabel(account) {
          const label =
            account.nickname ||
            account.email ||
            account.account ||
            account.phone ||
            account.username ||
            account.uid;
          return label ? String(label) : this.$t('login.account_unknown');
        },
        getAccountEmail(account) {
          const email = account.email || account.mail || account.email_address;
          if (!email) return '';
          const label = this.getAccountLabel(account);
          if (label && String(label) === String(email)) return '';
          return String(email);
        },
        getAccountMeta(account) {
          const meta = [];
          const lastLogin = account.last_login_time || account.last_login || account.last_login_at;
          if (lastLogin) {
            meta.push(lastLogin);
          }
          return meta.join(' | ');
        },
        isCurrentAccount(account) {
          const currentUid = resolveAccountUid(this.$auth.user);
          const uid = resolveAccountUid(account);
          if (!currentUid || !uid) return false;
          return String(currentUid) === String(uid);
        },
        isLastLoginAccount(account) {
          const uid = resolveAccountUid(account);
          if (!uid || !this.lastLoginUid) return false;
          return String(uid) === String(this.lastLoginUid);
        },
        handleAuthSuccess(user) {
          const uid = resolveAccountUid(user || this.$auth.user);
          if (!uid) return;
          setLastLoginUid(uid, { cookies: this.$cookies });
          this.lastLoginUid = String(uid);

          const newUserFlag =
            user && (user.is_new === 1 || user.is_new === true ||
            user.new_user === 1 || user.registered === 1 || user.first_login === 1);
          if (newUserFlag) {
            this.$ttEvent('CompleteRegistration', {
              content_type: 'user',
              content_name: 'account',
              value: 0,
              currency: 'MXN'
            }, {
              event_id: `register_${uid}`
            });
          }
        },
        async fetchAccountHistory() {
          if (this.accountHistoryLoading) return;
          this.accountHistoryLoading = true;
          try {
            const params = {};
            const uid = resolveAccountUid(this.$auth.user);
            if (uid) params.uid = uid;
            const res = await this.$axios.get('/api/auth/accounts', { params });
            const list = Array.isArray(res.data)
              ? res.data
              : (res.data && Array.isArray(res.data.list)
                ? res.data.list
                : (res.data && Array.isArray(res.data.accounts) ? res.data.accounts : []));
            this.accountHistory = list;
          } catch (err) {
            this.accountHistory = [];
          } finally {
            this.accountHistoryLoading = false;
            this.lastLoginUid = getLastLoginUid({ cookies: this.$cookies });
          }
        },
        async switchAccount(account) {
          const uid = resolveAccountUid(account);
          if (!uid || this.accountSwitchingUid) return;
          if (this.isCurrentAccount(account)) return;
          this.accountSwitchingUid = uid;
          try {
            const res = await this.$axios.get('/api/auth/switch', {
              params: { uid }
            });
            if (res && res.status === 200 && res.data && res.data.token) {
              this.$auth.setUserToken(res.data.token);
              this.$auth.setUser(res.data.user);
              this.handleAuthSuccess(res.data.user);
              if (this.fromPath) {
                let path = this.fromPath.split(this.$router.history.base);
                let fromPath = path.join('');
                this.$router.push(fromPath);
              } else {
                this.$router.push('/');
              }
              this.$cookies.remove("fromPath");
            } else {
              this.$message.error(res.message || this.$t('login.switch_failed'));
            }
          } catch (err) {
            this.$message.error(typeof err === 'string' ? err : this.$t('login.switch_failed'));
          } finally {
            this.accountSwitchingUid = null;
          }
        },
        keyDown(e){
          if(e.keyCode === 13){
            if(this.current === 1){
              this.loginMobile();
            }else if(this.current === 2){
              this.loginH5();
            }
          }
        },
        goHome(){
          this.$router.push({path: '/'});
        },
        async loginCode(){
          let that = this;
          await that.$auth.loginWith('local3', {params:{ code: this.codes }}).then(()=>{
            that.isShow = false;
            this.handleAuthSuccess(this.$auth.user);
            if(this.fromPath){
              let path = this.fromPath.split(that.$router.history.base);
              let fromPath = path.join('');
              that.$router.push(fromPath);
            }else {
              that.$router.push('/');
            }
            that.$cookies.remove("fromPath");
          }).catch(err=>{
            // that.$layer.msg('登录失败');
          })
        },
        async loginH5 () {
          let that = this;
          if (!that.account) return that.$message.error('请填写手机号码');
          // if (!/^1[23456789]\d{9}$/.test(that.account)) return that.$message.error("请输入正确的手机号码");
          if (!that.password) return that.$message.error("请填写密码");
          let userInfo = {
            account: that.account,
            password: that.password
          };
          await that.$auth.loginWith('local1', { data: userInfo }).then(()=>{
            that.isShow = false;
            this.handleAuthSuccess(this.$auth.user);
            if(this.fromPath){
              let path = this.fromPath.split(that.$router.history.base);
              let fromPath = path.join('');
              that.$router.push(fromPath);
            }else {
              that.$router.push('/');
            }
            that.$cookies.remove("fromPath");
          }).catch(err=>{
            that.$message.error(err);
          })
        },
        async loginMobile(){
          let that = this;
          if (!that.account) return that.$message.error("请填写手机号码");
          // if (!/^1[23456789]\d{9}$/.test(that.account)) return that.$message.error("请输入正确的手机号码");
          if (!that.captcha) return that.$message.error("请填写验证码");
          if (!/^[\w\d]+$/i.test(that.captcha)) return that.$message.error("请输入正确的验证码");
          let userInfo = {
            phone: that.account,
            captcha: that.captcha
          };
          await that.$auth.loginWith('local2', { data: userInfo }).then(()=>{
            that.isShow = false;
            this.handleAuthSuccess(this.$auth.user);
            if(this.fromPath){
              let path = this.fromPath.split(that.$router.history.base);
              let fromPath = path.join('');
              that.$router.push(fromPath);
            }else {
              that.$router.push('/');
            }
            that.$cookies.remove("fromPath");
          }).catch(err=>{
            that.$message.error('验证码错误');
          })
        },
        async code() {
          let that = this;
          if (!that.account) return that.$message.error('请填写手机号码');
          // if (!/^1[23456789]\d{9}$/.test(that.account)) return that.$message.error('请输入正确的手机号码');
          await this.$axios.post("/register/verify",{
            phone: that.account,
            type: 'mobile',
            key: that.keyCode
          }).then(res=>{
            that.$message.success(res.msg);
            that.sendCode();
          }).catch(err => {
            that.$message.error(err);
          });
        },
      }
    }
</script>

<style scoped lang="scss">
  .login{
    .header{
      height: 110px;
      .icon{
        cursor: pointer;
        width: 112px;
        height: 40px;
        img{
          width: 100%;
          height: 100%;
        }
      }
      .name{
        font-size: 28px;
        margin-left: 15px;
        cursor: pointer;
      }
      .item{
        margin-left: 40px;
        font-size: 16px;
        color: #666666;
        .iconfont{
          margin-right: 6px;
          font-size: 20px;
        }
      }
    }
    .loginBg{
      width: 100%;
      height: 608px;
      background: url(../assets/images/loginBg.jpg) no-repeat;
      background-size: 100% 100%;
      position: relative;
      .wxLogin{
        width: 450px;
        min-height: 427px;
        height: auto;
        max-height: 90vh;
        background: #FFFFFF;
        position: absolute;
        right: 360px;
        top:91px;
        padding-top: 34px;
        .title{
          font-weight: 400;
          font-size: 20px;
          padding-left: 30px;
          position: relative;
          .iconfont{
            font-size: 60px;
            position: absolute;
            right: 0;
            top: -35px;
          }
        }
        .wxCode{
          width: 220px;
          margin: 38px auto 0 auto;
          .iconfont{
            font-size: 30px;
            color: #CBCBCB;
            &.right{
              transform:rotateY(180deg);
            }
            &.bottomL{
              transform:rotateX(180deg);
            }
            &.bottomR{
              transform:rotateX(180deg);
            }
          }
          .pictrue{
            width: 190px;
            height: 190px;
            margin: -15px auto;
            img{
              width: 100%;
              height: 100%;
            }
          }
        }
        .tip{
          color: #666;
          font-size: 16px;
          margin-top: 20px;
          text-align: center;
        }
      }
      .wrapper{
        width: 450px;
        height: 427px;
        background-color: #fff;
        position: absolute;
        top:91px;
        right: 360px;
        text-align: center;
        padding: 70px 0;
        overflow-y: auto;
        .title{
          font-size: 20px;
          font-weight: 400;
          position: relative;
          .iconfont{
            position: absolute;
            top: -71px;
            right: 0;
            font-size: 60px;
            cursor: pointer;
          }
        }
        .account-history{
          width: 358px;
          margin: 12px auto 0;
          text-align: left;
        }
        .account-history-title{
          font-size: 13px;
          font-weight: 600;
          color: #333;
          margin-bottom: 8px;
        }
        .account-history-list{
          display: flex;
          flex-direction: column;
          gap: 8px;
          max-height: 160px;
          overflow-y: auto;
        }
        .account-history-item{
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 8px 10px;
          border: 1px solid #E6E6E6;
          border-radius: 6px;
          background: #FAFAFA;
          cursor: pointer;
          transition: all 0.2s ease;

          &:hover{
            border-color: #FC780E;
            background: #FFF7F0;
          }

          &.is-disabled{
            opacity: 0.6;
            cursor: not-allowed;
          }
        }
        .account-history-avatar{
          width: 32px;
          height: 32px;
          border-radius: 50%;
          object-fit: cover;
          flex-shrink: 0;
        }
        .account-history-info{
          flex: 1;
        }
        .account-history-name{
          font-size: 12px;
          font-weight: 600;
          color: #333;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .account-history-email{
          margin-top: 2px;
          font-size: 11px;
          color: #666;
        }
        .account-history-meta{
          margin-top: 2px;
          font-size: 11px;
          color: #999;
        }
        .account-history-tag{
          font-size: 10px;
          color: #FC780E;
          background: #FFF3E6;
          border-radius: 999px;
          padding: 2px 6px;
        }
        .account-history-action{
          font-size: 11px;
          color: #666;
        }
        .account-history-empty{
          font-size: 12px;
          color: #999;
          text-align: center;
          padding: 8px 0;
        }
        .account-history-notice{
          margin-top: 8px;
          font-size: 11px;
          color: #999;
          line-height: 1.5;

          a{
            color: #FC780E;
            text-decoration: none;

            &:hover{
              text-decoration: underline;
            }
          }
        }
        .item{
          width: 358px;
          height: 50px;
          border: 1px solid #DBDBDB;
          margin: 0 auto;
          &.phone{
            margin-top: 34px;
            .number{
              width: 65px;
              height: 100%;
              line-height: 50px;
              color: #666666;
              border-right: 1px solid #DBDBDB;
            }
            input{
              width: 291px;
            }
          }
          &.pwd{
            margin-top: 20px;
            input{
              width: 100%;
            }
          }
          &.verificat{
            margin-top: 20px;
            input{
              width: 246px;
            }
            .code{
              width: 110px;
              height: 100%;
              border: 0;
              background-color: #fff;
              border-left: 1px solid #DBDBDB;
              &.on{
                color: #CCC !important;
              }
            }
          }
          input{
            padding-left: 15px;
            height: 100%;
            border: 0;
            outline: none;
          }
        }
        .signIn{
          width: 358px;
          height: 50px;
          text-align: center;
          line-height: 50px;
          margin: 24px auto 0 auto;
          color: #fff;
          cursor: pointer;
        }
        .fastLogin{
          margin-top: 14px;
          cursor: pointer;
        }
      }
    }
    .footer{
      text-align: center;
      font-size: 12px;
      color: #555;
      margin-top: 100px;
      .adress{
        margin-left: 40px;
      }
      .record{
        margin-top: 6px;
        .num{
          margin-left: 10px;
          &:hover{
            color: #E93323
          }
        }
      }
    }
  }

</style>
