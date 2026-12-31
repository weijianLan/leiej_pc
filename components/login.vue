<template>
  <div class="login-count" @click.self="closeLogin">
    <!-- 登录弹窗 -->
    <div class="wrapper-count">
      <!-- 移动端拖动条指示器 -->
      <div class="drag-indicator"></div>
      <span class="closeBtn iconfont icon-guanbi2" @click="closeLogin"></span>
      <!-- 登录 - 邮箱验证码登录 -->
      <div class="wrapper" v-show="current === 2">
        <div class="title">{{ $t('login.login_register') }}</div>
        <div class="item phone acea-row row-middle" style="position: relative;">
          <input type="email" autocomplete="email" @focus="showCountry = false" :placeholder="$t('inquiry.input_email')" v-model="email">
        </div>
        <div class="item verificat acea-row row-between-wrapper">
          <input type="text" autocomplete="one-time-code" :placeholder="$t('login.input_code')" v-model="captcha">
          <button class="code font-color" :disabled="disabled" :class="disabled === true ? 'on' : ''"
            @click="code_email('email')">
            {{ text }}
          </button>
        </div>
        <div v-if="isShowCode" class="item verificat acea-row row-between-wrapper">
          <input type="text" autocomplete="off" :placeholder="$t('login.input_code')" v-model="codeVal">
          <div class="code" @click="again"><img :src="codeUrl" /></div>
        </div>

        <!-- 手机号可选 -->
        <div class="item phone acea-row row-middle" style="position: relative; margin-top: 20px;">
          <el-select
            v-model="areaCode"
            placeholder="+86"
            filterable
            class="area-code-select">
            <el-option
              v-for="(item, index) in country"
              :key="index"
              :label="item.area_code"
              :value="item.area_code">
              <span style="display: flex; justify-content: space-between; width: 100%;">
                <span style="font-weight: 500;">{{ item.area_code }}</span>
                <span style="color: #999; font-size: 13px;">{{ $cookies.get('lange')=='zh-CN' ? item.name_cn : item.name_en }}</span>
              </span>
            </el-option>
          </el-select>
          <input style="flex: 1; min-width: 0; padding-left: 15px;" type="tel" inputmode="numeric" autocomplete="tel" :placeholder="$t('login.phone_optional')" v-model="account">
        </div>

        <div class="signIn bg-color" @click="emailLogin">{{ $t('login.login_register') }}</div>
        <div class="switch-account-entry" @click="openAccountSwitch">
          {{ $t('login.switch_account') }}
        </div>

        <div class="other_login">
          <div v-if="!otherLogin" class="third-login-btn google-btn" :class="{ 'is-loading': googleLoading }" @click="!googleLoading && login()">
            <img src="~assets/images/icon_img/google.png" alt="Google">
            <span>{{ googleLoading ? $t('login.loading') : $t('login.google_login') }}</span>
          </div>
          <div class="third-login-btn facebook-btn" :class="{ 'is-loading': fbLoading }" @click="!fbLoading && goFb()">
            <img id='spinner' src="~assets/images/icon_img/facebook.png" alt="Facebook">
            <span>{{ fbLoading ? $t('login.loading') : $t('login.facebook_login') }}</span>
          </div>
        </div>
        <div class="privacy-notice">
          {{ $t('login.continue_agree') }}<a href="https://www.leiej.com/news_detail/5" target="_blank">{{ $t('login.privacy_policy') }}</a>{{ $t('login.and') }}<a href="https://www.leiej.com/news_detail/4" target="_blank">{{ $t('login.terms_of_service') }}</a>
        </div>
      </div>
      <!-- 旧的邮箱密码登录页面已移除，统一使用邮箱验证码登录/注册 (current === 2) -->
      <!-- Switch account -->
      <div class="wrapper account-switch" v-show="current === 7">
        <div class="title">{{ $t('login.switch_account') }}</div>
        <div class="account-switch-hint">{{ $t('login.account_switch_hint') }}</div>
        <div v-if="accountHistoryLoading" class="account-loading">{{ $t('login.loading') }}</div>
        <div v-else-if="accountHistory.length" class="account-list">
          <div v-for="(account, index) in accountHistory"
               :key="getAccountKey(account, index)"
               class="account-item"
               :class="{ 'is-disabled': accountSwitchingUid || isCurrentAccount(account) }"
               @click="switchAccount(account)">
            <img class="account-avatar"
                 :src="account.avatar || require('~/assets/svg/DefaultAvatar.svg')"
                 alt="avatar">
            <div class="account-info">
              <div class="account-name">
                <span>{{ getAccountLabel(account) }}</span>
                <span v-if="isLastLoginAccount(account)" class="account-tag">
                  {{ $t('login.last_used') }}
                </span>
              </div>
              <div v-if="getAccountEmail(account)" class="account-email">{{ getAccountEmail(account) }}</div>
              <div v-if="getAccountMeta(account)" class="account-meta">{{ getAccountMeta(account) }}</div>
            </div>
            <div v-if="accountSwitchingUid === getAccountUid(account)" class="account-action">
              {{ $t('login.switch_loading') }}
            </div>
          </div>
        </div>
        <div v-else class="account-empty">{{ $t('login.account_empty') }}</div>
        <div class="account-create">
          <div class="account-item account-create-item" @click="goCreateAccount">
            <div class="account-create-icon" aria-hidden="true">+</div>
            <div class="account-info">
              <div class="account-name">{{ $t('login.create_account') }}</div>
            </div>
          </div>
        </div>
        <div class="privacy-notice">
          {{ $t('login.continue_agree') }}<a href="https://www.leiej.com/news_detail/5" target="_blank">{{ $t('login.privacy_policy') }}</a>{{ $t('login.and') }}<a href="https://www.leiej.com/news_detail/4" target="_blank">{{ $t('login.terms_of_service') }}</a>
        </div>
      </div>
      <!--忘记密码-->
      <div class="wrapper" v-show="current === 4">
        <div class="title">{{$t('login.forget_pwd')}}</div>
        <div class="item phone acea-row row-middle" style="position: relative;">
          <input type="email" autocomplete="email" @focus="showCountry=false" :placeholder="$t('inquiry.input_email')" v-model="email">
        </div>
        <div class="item pwd">
          <input type="password" autocomplete="new-password" :placeholder="$t('login.news_pwd')" v-model="password">
        </div>
        <div class="item pwd">
          <input type="password" autocomplete="new-password" :placeholder="$t('login.confirm_pwd')" v-model="confirm_pwd">
        </div>
        <div class="item verificat acea-row row-between-wrapper">
          <input type="text" autocomplete="one-time-code" :placeholder="$t('login.input_code')" v-model="captcha">
          <button class="code font-color" :disabled="disabled" :class="disabled === true ? 'on' : ''"
                  @click="code_email('email')">
            {{ text }}
          </button>
        </div>
        <div v-if="isShowCode" class="item verificat acea-row row-between-wrapper">
          <input type="text" autocomplete="off" :placeholder="$t('login.input_code')" v-model="codeVal">
          <div class="code" @click="again"><img :src="codeUrl"/></div>
        </div>
        <div class="signIn bg-color" @click="registerReset">{{$t('login.confirm')}}</div>
        <div class="fastLogin font-color" @click="current = 2">{{$t('login.hand_login')}}</div>

        <div class="other_login">
          <div v-if="!otherLogin" class="third-login-btn google-btn" :class="{ 'is-loading': googleLoading }" @click="!googleLoading && login()">
            <img src="~assets/images/icon_img/google.png" alt="Google">
            <span>{{ googleLoading ? $t('login.loading') : $t('login.google_login') }}</span>
          </div>
          <div class="third-login-btn facebook-btn" :class="{ 'is-loading': fbLoading }" @click="!fbLoading && goFb()">
            <img id='spinner' src="~assets/images/icon_img/facebook.png" alt="Facebook">
            <span>{{ fbLoading ? $t('login.loading') : $t('login.facebook_login') }}</span>
          </div>
        </div>
        <div class="privacy-notice">
          {{ $t('login.continue_agree') }}<a href="https://www.leiej.com/news_detail/5" target="_blank">{{ $t('login.privacy_policy') }}</a>{{ $t('login.and') }}<a href="https://www.leiej.com/news_detail/4" target="_blank">{{ $t('login.terms_of_service') }}</a>
        </div>

      </div>
      <!--注册-->
      <!-- 旧的注册页面已移除，统一使用邮箱验证码登录/注册 (current === 2) -->
      <!-- 绑定手机号 -->
      <div class="wrapper" v-show="current === 6">
        <div class="title">{{$t('other.bind_phone')}}</div>
        <div class="item phone acea-row row-middle" style="position: relative;">
          <el-select
            v-model="areaCode"
            placeholder="+86"
            filterable
            class="area-code-select">
            <el-option
              v-for="(item, index) in country"
              :key="index"
              :label="item.area_code"
              :value="item.area_code">
              <span style="display: flex; justify-content: space-between; width: 100%;">
                <span style="font-weight: 500;">{{ item.area_code }}</span>
                <span style="color: #999; font-size: 13px;">{{ $cookies.get('lange')=='zh-CN' ? item.name_cn : item.name_en }}</span>
              </span>
            </el-option>
          </el-select>
          <input style="flex: 1; min-width: 0; padding-left: 15px;" type="tel" inputmode="numeric" autocomplete="tel" :placeholder="$t('login.phone')" v-model="account">
        </div>
        <div class="item pwd">
          <input type="password" autocomplete="new-password" :placeholder="$t('login.password')" v-model="password">
        </div>
        <div class="item verificat acea-row row-between-wrapper">
          <input type="text" autocomplete="one-time-code" :placeholder="$t('login.code')" v-model="captcha">
          <button class="code font-color" :disabled="disabled" :class="disabled === true ? 'on' : ''" @click="code('binding')">
            {{ text }}
          </button>
        </div>
        <div class="checkbox-wrapper item_protocol" style="display: flex;justify-content: space-between;">
          <div style="flex: 1;">
            <label class="well-check"></label>
          </div>
        </div>
        <div class="signIn bg-color" @click="bindPhone">{{$t('login.confirm')}}</div>
      </div>
    </div>
  </div>
</template>
<!-- <script async defer crossorigin="anonymous" src="https://apis.google.com/js/api:client.js"></script> -->
<script>
// import GSignInButton from 'vue-google-signin-button'
import sendVerifyCode from "@/mixins/SendVerifyCode";
import { getAccountUid as resolveAccountUid, getLastLoginUid, setLastLoginUid } from "@/utils/account-switch";
// import twLogin from '@/plugins/hellojs/dist/hello.all.js'
import country from '@/plugins/country'
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';
import {Message, MessageBox} from 'element-ui';
export default {
  name: "loginStatus",
  mixins: [sendVerifyCode],
  components: {
    // GSignInButton
  },
  data() {
    return {
      googleSignInParams: {
        client_id: '1094547651811-sfqttnh041kt5knsacqkmj8d0erem5o9.apps.googleusercontent.com',
        // prompt: 'consent',
      },
      fbSignInParams:{
        scope: 'email,user_likes',
        return_scopes: true
      },
      fbappId:"",
      show_google:false,
      show_fb:false,
      show_tw:false,
      country:country,
      areaCity:country[0].name_en,
      areaCode:country[0].area_code,
      showCountry:false,
      current: 7,// 1快捷登录（手机号密码登录），2登录，4忘记密码，5注册账号，6绑定手机号
      account: "",
      password: "",
      confirm_pwd: "",
      captcha: "",
      keyCode: "",
      qrCode: '',
      isShow: true,
      disabled: false,
      codeCheck: null,
      isAgree: false,
      isShowCode: false,
      codeVal: "",
      codeUrl: "",
      codeKey: "",
      email:'',
      otherLogin:false,
      fbLoading: false,
      googleLoading: false,
      accountHistory: [],
      accountHistoryLoading: false,
      accountHistoryLoaded: false,
      accountSwitchingUid: null,
      lastLoginUid: null,
    }
  },
  watch: {
    current(n) {
      this.disabled = false;
			clearInterval(this.runCode);
			this.text = this.$t('other.get_code');
      if (n === 3) {
        this.loginCode();
      } else if (n === 7) {
        this.fetchAccountHistory();
      } else if (n === 4) {
        this.account = '';
        this.password = '';
        this.confirm_pwd = '';
        this.captcha = '';
      } else {
        this.clearCodeCheck();
      }
    }
  },
  head() {
    return {}
  },
  created(){
    this.checkBrowser();
  },
  beforeCreate(){
    const firebaseConfig = {
      apiKey: "AIzaSyBeNXdEFIi4KXI68W9H4K5i77i7lIiy2r4",
      authDomain: "dosyu-666666.firebaseapp.com",
      projectId: "dosyu-666666",
      storageBucket: "dosyu-666666.appspot.com",
      messagingSenderId: "548006911406",
      appId: "1:548006911406:web:f2de51d5a7b0f834ba3c3f",
      measurementId: "G-X6VP9XJCEV"
    };

    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    // google登录api
    const s = document.createElement('script');
    s.type = 'text/javascript';
    s.src = 'https://apis.google.com/js/client.js';
    document.body.appendChild(s);
    //facebook登录api
    // const ss = document.createElement('script');
    // ss.type = 'text/javascript';
    // ss.src = 'https://connect.facebook.net/zh_CN/sdk.js#xfbml=1&version=v3.3&appId=1448716648920748&autoLogAppEvents=1';
    // document.body.appendChild(ss);
    //facebook平台方式
    var that = this
    window.fbAsyncInit = function() {
      FB.init({
          appId      : '1253307989276676', //1197354027768790
          cookie     : true,
          xfbml      : true,
          version    : 'v20.0'
        });
        FB.AppEvents.logPageView();
      };
      (function(d, s, id){
         var js, fjs = d.getElementsByTagName(s)[0];
         if (d.getElementById(id)) {return;}
         js = d.createElement(s); js.id = id;
         js.src = "https://connect.facebook.net/en_US/sdk.js";
         fjs.parentNode.insertBefore(js, fjs);
      }(document, 'script', 'facebook-jssdk'));
  },
  mounted() {
    // 统一使用邮箱验证码登录/注册页面 (current = 2)
    if (this.$store.state.loginMode === 'register' || this.$store.state.register) {
      this.current = 2;
    } else {
      this.current = 7;
      this.fetchAccountHistory().then(() => {
        if (!this.accountHistory.length) {
          this.current = 2;
        }
      });
    }
    var that = this;
    window.addEventListener('keydown', this.keyDown);

    // 处理Firebase重定向登录结果（用于应用内浏览器登录回调）
    firebase.auth().getRedirectResult().then(function(result) {
      if (result.user) {
        // 用户通过重定向成功登录
        console.log('Firebase重定向登录成功:', result);
        var profile = result.additionalUserInfo.profile;
        if (result.additionalUserInfo.providerId === 'google.com') {
          that.onSignInSuccess(profile);
        } else if (result.additionalUserInfo.providerId === 'facebook.com') {
          // Facebook通过Firebase登录（如果配置了）
          that.$axios.post('/api/auth/facebooklogin', {
            facebookid: profile.id,
            nickname: profile.name,
            email: profile.email,
            avatar: profile.picture ? profile.picture.data.url : ''
          }).then(res => {
            if (res.status === 200) {
              that.$auth.setUserToken(res.data.token);
              that.$auth.setUser(res.data.user);
              that.handleAuthSuccess(res.data.user);
              location.reload();
            }
          }).catch(err => {
            console.error('FB登录处理失败:', err);
          });
        }
      }
    }).catch(function(error) {
      console.error('Firebase重定向结果错误:', error);
      that.googleLoading = false;
      that.fbLoading = false;
    });

    setTimeout(()=>{
      this.show_google = true
      this.show_fb = true
      // 注释掉自动检查登录状态，避免 access_token 警告
      // if (typeof FB !== 'undefined') {
      //   FB.getLoginStatus(function(response) {
      //     if (response.status === 'connected') {
      //       that.getFacebookUserInfo(response.authResponse.accessToken);
      //     }
      //   });
      // }
      this.twws()
    },1000)
  },
  destroyed() {
    window.removeEventListener('keydown', this.keyDown, false);
    this.clearCodeCheck();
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
    },
    openAccountSwitch() {
      this.current = 7;
      this.fetchAccountHistory();
    },
    goCreateAccount() {
      this.current = 2; // 统一使用邮箱验证码登录/注册页面
    },
    async fetchAccountHistory(force = false) {
      if (this.accountHistoryLoading) return;
      if (!force && this.accountHistoryLoaded) {
        this.lastLoginUid = getLastLoginUid({ cookies: this.$cookies });
        return this.accountHistory;
      }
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
        this.accountHistoryLoaded = true;
        this.lastLoginUid = getLastLoginUid({ cookies: this.$cookies });
      }
      return this.accountHistory;
    },
    async switchAccount(account) {
      const uid = resolveAccountUid(account);
      if (!uid || this.accountSwitchingUid) return;
      if (this.isCurrentAccount(account)) {
        this.closeLogin();
        return;
      }
      this.accountSwitchingUid = uid;
      try {
        const res = await this.$axios.get('/api/auth/switch', {
          params: { uid }
        });
        if (res && res.status === 200 && res.data && res.data.token) {
          this.$auth.setUserToken(res.data.token);
          this.$auth.setUser(res.data.user);
          this.handleAuthSuccess(res.data.user);
          this.closeLogin();
          location.reload();
        } else {
          this.$message.error(res.message || this.$t('login.switch_failed'));
        }
      } catch (err) {
        this.$message.error(typeof err === 'string' ? err : this.$t('login.switch_failed'));
      } finally {
        this.accountSwitchingUid = null;
      }
    },
    // 使用 Graph API 获取用户信息
    getFacebookUserInfo(accessToken) {
      var that = this;

      FB.api('/me', {
        fields: 'id,name,email,picture.type(large)'
      }, function(response) {
        console.log('Graph API 用户信息:', response);

        // 提取头像URL
        var avatarUrl = '';
        if (response.picture && response.picture.data && response.picture.data.url) {
          avatarUrl = response.picture.data.url;
        }

        that.$axios.post('/api/auth/facebooklogin', {
          facebookid: response.id,
          nickname: response.name,
          email: response.email,
          avatar: avatarUrl
        }).then(res => {
          console.log(res)
          that.email = response.id
          if (res.status === 200) {
            that.$auth.setUserToken(res.data.token);
            that.$auth.setUser(res.data.user);
            that.handleAuthSuccess(res.data.user);
            that.isShow = false;
            that.closeLogin();
            location.reload()
            that.clearCodeCheck();
          } else if (res.data.status === 400) {
            that.clearCodeCheck();
          }
        }).catch(err => {
          that.clearCodeCheck();
        })
      });
    },
    checkBrowser(){
      var ua = window.navigator.userAgent || window.navigator.vendor || window.opera
      // 检测各种应用内浏览器：Facebook, Instagram, TikTok, WeChat, Line, Twitter等
      this.otherLogin = ua.indexOf('FBAN') > -1 ||   // Facebook App Android
                        ua.indexOf('FBAV') > -1 ||   // Facebook App iOS
                        ua.indexOf('Instagram') > -1 ||
                        ua.indexOf('BytedanceWebview') > -1 || // TikTok
                        ua.indexOf('MicroMessenger') > -1 ||   // WeChat
                        ua.indexOf('Line') > -1 ||
                        ua.indexOf('Twitter') > -1 ||
                        ua.indexOf('KAKAOTALK') > -1
    },
    // 检测是否在应用内浏览器中
    isInAppBrowser(){
      var ua = window.navigator.userAgent || window.navigator.vendor || window.opera
      return ua.indexOf('FBAN') > -1 ||
             ua.indexOf('FBAV') > -1 ||
             ua.indexOf('Instagram') > -1 ||
             ua.indexOf('BytedanceWebview') > -1 ||
             ua.indexOf('MicroMessenger') > -1 ||
             ua.indexOf('Line') > -1 ||
             ua.indexOf('Twitter') > -1 ||
             ua.indexOf('KAKAOTALK') > -1
    },
    // firebase google 登录
    login(){
      var that = this
      // 防止重复点击
      if (that.googleLoading) return;
      that.googleLoading = true;

      const provider = new firebase.auth.GoogleAuthProvider();

      // 在应用内浏览器中使用重定向方式，避免弹窗被阻止
      if (that.isInAppBrowser()) {
        firebase.auth().signInWithRedirect(provider);
        // 重定向后页面会刷新，不需要处理结果
        return;
      }

      // 普通浏览器使用弹窗方式
      firebase.auth().signInWithPopup(provider)
      .then(function(result) {
        that.onSignInSuccess(result.additionalUserInfo.profile)
      })
      .catch(function(error){
        const errorCode = error.code;
        const errorMessage = error.message;
        const email = error.email;
        const credential = error.credential;
        that.googleLoading = false;
        // 如果弹窗被阻止，尝试使用重定向
        if (errorCode === 'auth/popup-blocked' || errorCode === 'auth/popup-closed-by-user') {
          firebase.auth().signInWithRedirect(provider);
        }
      })
    },
    // 谷歌登录
    onSignInSuccess (info) {
      var that = this
      this.$axios.post('/api/auth/googlelogin', {
          email: info.email,
          first_name: info.family_name,
          last_name: info.given_name,
          avatar: info.picture,
        }).then(res => {
          that.email = info.email
          if (res.status === 200) {
            that.$auth.setUserToken(res.data.token);
            that.$auth.setUser(res.data.user);
            that.handleAuthSuccess(res.data.user);
            that.isShow = false;
            that.closeLogin();
            that.clearCodeCheck();
          } else if (res.data.status === 400) {
            that.clearCodeCheck();
          }
          that.googleLoading = false;
        }).catch(err => {
          that.$message.error(err);
          that.clearCodeCheck();
          that.googleLoading = false;
        })
    },
    onSignInError (error) {
      // 登录错误处理
      console.error('Google登录错误:', error)
    },
    // FB登录
    onSignInFbSuccess(response){
      // 保留用于第三方登录成功回调
    },
    goFb(){
      var that = this
      // 防止重复点击
      if (that.fbLoading) return;
      that.fbLoading = true;

      // 检测应用内浏览器
      if(that.isInAppBrowser()) {
        // 先尝试用 FB SDK 获取登录状态（SDK可与Facebook应用通信）
        if (typeof FB !== 'undefined') {
          FB.getLoginStatus(function(response) {
            if (response.status === 'connected') {
              // 已授权，直接获取用户信息
              that.getFacebookUserInfo(response.authResponse.accessToken);
            } else {
              // 未授权，使用服务器端重定向登录
              var currentUrl = window.location.href;
              var returnUrl = encodeURIComponent(currentUrl || 'https://www.leiej.com');
              window.location.href = `https://m.leiej.com/api/v2/facebooklogin?return_url=${returnUrl}`;
            }
          });
          return;
        }
        // FB SDK未加载，使用服务器端重定向
        var currentUrl = window.location.href;
        var returnUrl = encodeURIComponent(currentUrl || 'https://www.leiej.com');
        window.location.href = `https://m.leiej.com/api/v2/facebooklogin?return_url=${returnUrl}`;
        return;
      }

      // 检查FB SDK是否加载
      if (typeof FB === 'undefined') {
        that.$message.error('Facebook SDK 加载失败，请刷新页面重试');
        that.fbLoading = false;
        return;
      }

      // 普通浏览器使用 FB.login 弹窗
      FB.login(function(response) {
        console.log("FB登录响应:", response);

        if (response.status === 'connected') {
          FB.api('/me?fields=id,name,email,picture.type(large)', function(userInfo) {
            console.log('FB用户信息:', userInfo);

            // 提取头像URL
            var avatarUrl = '';
            if (userInfo.picture && userInfo.picture.data && userInfo.picture.data.url) {
              avatarUrl = userInfo.picture.data.url;
            }

            that.$axios.post('/api/auth/facebooklogin', {
              facebookid: userInfo.id,
              nickname: userInfo.name,
              email: userInfo.email,
              avatar: avatarUrl
            }).then(res => {
              if (res.status === 200) {
                that.$auth.setUserToken(res.data.token);
                that.$auth.setUser(res.data.user);
                that.handleAuthSuccess(res.data.user);
                that.isShow = false;
                that.closeLogin();
                location.reload();
                that.clearCodeCheck();
              } else if (res.data.status === 400) {
                that.$message.error(res.data.message || '登录失败');
                that.clearCodeCheck();
              }
              that.fbLoading = false;
            }).catch(err => {
              console.error('FB登录API错误:', err);
              that.$message.error(typeof err === 'string' ? err : '登录失败，请重试');
              that.clearCodeCheck();
              that.fbLoading = false;
            });
          });
        } else if (response.status === 'not_authorized') {
          // 用户已登录Facebook但未授权应用
          console.log('用户未授权应用');
          that.$message.warning('请授权应用以继续登录');
          that.fbLoading = false;
        } else {
          // 用户未登录Facebook或取消了登录
          console.log('用户取消登录或未登录Facebook');
          that.fbLoading = false;
        }
      }, {scope: 'public_profile,email', auth_type: 'rerequest'});
    },
    getFbData(id){
      // 已废弃：FQL 查询已不再支持，使用 Graph API 替代
    },
    checkLoginState(){
      if (typeof FB !== 'undefined') {
        FB.getLoginStatus(function(response) {
          // 处理登录状态回调
        });
      }
    },
    onSignInFbError (error) {
      // Facebook登录错误处理
      console.error('Facebook登录错误:', error)
    },
    // other
    handleSdkInit ({ FB, scope }) {
      this.FB = FB
      this.scope = scope
    },
    //调用 this.scope.login()弹出窗口
        scopeLogin () {
      this.scope.login()
    },
    //登录获取信息
    async handleFacebookAuth (info) {
      const that = this
      if (!info) {
        return false
      }
      if (info.authResponse) {
        that.FB.api(
          '/me?fields=id,name,email',
          async function ({ email, name, id }) {
            const fbInfo = {
              email,
              name,
              photo: 'https://graph.facebook.com/' + id + '/picture?type=large',
              token: id
            }
            const res = await store.dispatch('googleGogin', fbInfo)
          }
        )
      }
    },
    // tw登录
    twws(){
      window.twLogin.init({
        twitter : 'REm8KjWsthsmKXZoVIYXNn1qqy'
      },{
        scope : 'email',
        redirect_uri: 'http://localhost:5000/'
      });
    },
    tw_login(){
      window.twLogin('twitter').login();
      window.twLogin.on('auth.login', function(r) {
        window.twLogin( r.network ).api( '/me' ).then( function(p) {
          // 用户信息已获取
        });
      });
    },
    closeEven(){
      if(this.showCountry){
        // this.showCountry = false
      }
    },
    // choseCountry 方法已移除，改用 el-select 的 v-model 自动绑定
    keyDown(e) {
      if (e.keyCode === 13) {
        if (this.current === 2) {
          this.emailLogin(); // 统一的邮箱验证码登录/注册
        } else if (this.current === 1) {
          this.loginMobile();
        } else if (this.current === 3) {
          this.loginCode();
        }
      }
    },
    clearCodeCheck() {
      this.codeCheck && clearInterval(this.codeCheck);
      this.codeCheck = null;
    },
    bindPhone(){
      var that = this
      if (!that.account) return that.$message.error(that.$t('login.phone'));
      if ((!/^1[23456789]\d{9}$/.test(that.account) && that.areaCode == '86') ||
				(!/^\d+$/.test(that.account) && that.areaCode != '86')) return that.$message.error(that.$t('login.phone_verify'));
      if (!that.password) return that.$message.error(that.$t('login.password'));
      if (!that.captcha) return that.$message.error(that.$t('login.code'));
      if (!/^[\w\d]+$/i.test(that.captcha)) return that.$message.error(that.$t('login.code_msg'));
      //if (!that.isAgree) return that.$message.error(that.$t('login.agreement_msg'));
      var that = this
      this.$axios.post('/api/auth/bindphone', {
          phone: that.account,
          sms_code: that.captcha,
          area_code: that.areaCode,
          email: that.email,
          pwd:that.password
        }).then(res => {
          if (res.status === 200) {
            that.$auth.setUserToken(res.data.token);
            that.$auth.setUser(res.data.user);
            that.handleAuthSuccess(res.data.user);
            that.isShow = false;
            that.closeLogin();
            location.reload()
            that.clearCodeCheck();
          } else if (res.status === 400) {
            that.$message.error(res.message);
            that.clearCodeCheck();
          }
        }).catch(err => {
          that.$message.error(err);
          that.clearCodeCheck();
        })
    },
    async loginCode() {
      const res = await this.$axios.get('/api/pc/login/scan');
      this.keyCode = res.data.key;
      this.qrCode = res.data.qrcode;
      this.codeCheck = setInterval(() => {
        this.$axios.post('/api/pc/login/scan/check', {key: this.keyCode}).then(res => {
          if (res.data.status === 200) {
            this.$auth.setUserToken(res.data.result.token);
            this.$auth.setUser(res.data.result.user);
            this.handleAuthSuccess(res.data.result.user);
            this.isShow = false;
            this.closeLogin();
            location.reload()
            this.clearCodeCheck();
          } else if (res.data.status === 400) {
            this.clearCodeCheck();
          }
        })
      }, 2000);
    },
    async loginH5() {
      let that = this;
      if (!that.email) return that.$message.error(that.$t('inquiry.input_email'));
      if (!/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[ A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(that.email)) return that.$message.error(that.$t('inquiry.input_email'));
      if (!that.password) return that.$message.error(that.$t('login.password'));
      let userInfo = {
        account: that.email,
        password: that.password
      };
      await that.$auth.loginWith('local1', {data: userInfo}).then(() => {
        that.isShow = false;
        this.handleAuthSuccess(this.$auth.user);
        this.closeLogin();
        location.reload()
      }).catch(err => {
        that.$message.error(err);
      })
    },
    async emailLogin() {
      let that = this;
      // 邮箱验证
      if (!that.email) return that.$message.error(that.$t('inquiry.input_email'));
      if (!/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[ A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(that.email)) {
        return that.$message.error(that.$t('inquiry.input_email'));
      }

      // 验证码验证
      if (!that.captcha) return that.$message.error(that.$t('login.input_code'));

      // 手机号验证 - 仅当填写了手机号时才验证
      if (that.account && that.account.trim()) {
        if ((!/^1[23456789]\d{9}$/.test(that.account) && that.areaCode == '86') ||
            (!/^\d+$/.test(that.account) && that.areaCode != '86')) {
          return that.$message.error(that.$t('login.phone_verify'));
        }
      }

      // 构建请求数据
      let userInfo = {
        account: that.email,
        captcha: that.captcha
      };

      // 如果填写了手机号，添加到请求数据中
      if (that.account && that.account.trim()) {
        userInfo.phone = that.account;
        userInfo.area_code = that.areaCode;
      }

      await that.$auth.loginWith('local2', {data: userInfo}).then(() => {
        that.isShow = false;
        this.handleAuthSuccess(this.$auth.user);
        this.closeLogin();
        location.reload()
      }).catch(err => {
        that.$message.error(err);
      })
    },
    async loginMobile() {
      let that = this;
      if (!that.account) return that.$message.error(that.$t('login.phone'));
      if (!/^\d+$/.test(that.account)) return that.$message.error(that.$t('login.phone_verify'));
      if (!that.captcha) return that.$message.error(that.$t('login.code'));
      if (!/^[\w\d]+$/i.test(that.captcha)) return that.$message.error(that.$t('login.code_msg'));
      //if (!that.isAgree) return that.$message.error(that.$t('login.agreement_msg'));
      let userInfo = {
        phone: that.account,
        sms_code: that.captcha
      };
      await that.$auth.loginWith('local2', {data: userInfo}).then(() => {
        that.isShow = false;
        this.handleAuthSuccess(this.$auth.user);
        this.closeLogin();
        location.reload()
      })
        .catch(err => {
          that.$message.error(that.$t('login.code_err'));
        })
    },
    async register() {
      let that = this;
      if (!that.account) return that.$message.error(that.$t('login.phone'));
      // if (!/^1[23456789]\d{9}$/.test(that.account)) return that.$message.error(that.$t('login.phone_verify'));
      if (!that.captcha) return that.$message.error(that.$t('login.code'));
      if (!/^[\w\d]+$/i.test(that.captcha)) return that.$message.error(that.$t('login.code_msg'));
      if (!that.password) return that.$message.error(that.$t('login.password'));
      if (!/^(?![0-9]+$)(?![a-zA-Z]+$)[0-9A-Za-z]{6,16}$/i.test(that.password)) return that.$message.error(that.$t('login.pwd_msg'));
      //if (!that.isAgree) return that.$message.error(that.$t('login.agreement_msg'));
      await this.$axios.post("/api/auth/register", {
        phone: that.account,
        sms_code: that.captcha,
        pwd: that.password
      }).then(res => {
        that.$message.success(that.$t('login.login_success'));
        that.$store.commit("isLogin", false);
        that.current = 2;
      }).catch(err => {
        that.$message.error(err);
      });
    },
    async register_email(){
      let that = this;
      if (!that.email) return that.$message.error(that.$t('inquiry.input_email'));
      if (!/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[ A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(that.email)) return that.$message.error(that.$t('inquiry.input_email'));
      // 验证码改为可选
      // if (!that.captcha) return that.$message.error(that.$t('login.input_code'));
      if (!that.password) return that.$message.error(that.$t('login.password'));
      if (!/^(?![0-9]+$)(?![a-zA-Z]+$)[0-9A-Za-z]{6,16}$/i.test(that.password)) return that.$message.error(that.$t('login.pwd_msg'));

      // 手机号验证 - 仅当填写了手机号时才验证
      if (that.account && that.account.trim()) {
        if ((!/^1[23456789]\d{9}$/.test(that.account) && that.areaCode == '86') ||
            (!/^\d+$/.test(that.account) && that.areaCode != '86')) {
          return that.$message.error(that.$t('login.phone_verify'));
        }
      }

      // 构建请求数据 - 验证码为可选参数
      const requestData = {
        email: that.email,
        pwd: that.password,
        phone: that.account || '',
        area_code: that.areaCode,
      };

      // 只有填写了验证码才发送
      if (that.captcha && that.captcha.trim()) {
        requestData.captcha = that.captcha;
      }

      await this.$axios.post("/api/auth/emaillogin", requestData).then(res => {
        that.$auth.setUserToken(res.data.token);
        that.$auth.setUser(res.data.user);
        that.handleAuthSuccess(res.data.user);
        that.isShow = false;
        that.closeLogin();
        location.reload()
        that.clearCodeCheck();
        /* 跳过验证码步骤

        if(!res.data.user.phone){
          // 取消
          that.captcha = ''
          that.disabled = false
          that.text = '获取验证码'
          that.current = 6
        }else{
          that.$alert('当前邮箱已注册是否确定登录？', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'info',
          }).then(() => {
            that.$auth.setUserToken(res.data.token);
            that.$auth.setUser(res.data.user);
            that.isShow = false;
            that.closeLogin();
            location.reload()
            that.clearCodeCheck();
          }).catch(() => {
            that.closeLogin();
            location.reload()
            that.clearCodeCheck();
          });

        }

        */
      }).catch(err => {
        console.error('Register error:', err);
        console.error('Error response:', err.response);
        console.error('Error data:', err.response?.data);
        console.error('Error message:', err.response?.data?.message);

        // 显示具体错误信息
        if (err.response && err.response.data && err.response.data.message) {
          that.$message.error(err.response.data.message);
        } else if (typeof err === 'string') {
          that.$message.error(err);
        } else {
          that.$message.error(that.$t('login.register_failed') || '注册失败,请稍后重试');
        }
      });
    },
    //忘记密码
    async registerReset() {
      let that = this;
      if (!that.email) return that.$message.error(that.$t('inquiry.input_email'));
       if (!/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(that.email)) return that.$message.error(that.$t('inquiry.input_email'));
      // if (!/^1[23456789]\d{9}$/.test(that.account)) return that.$message.error(that.$t('login.phone_verify'));
      if (!that.password) return that.$message.error(that.$t('login.password'));
      if (that.password != that.confirm_pwd) return that.$message.error(that.$t('login.second_pwd'));
      if (!that.captcha) return that.$message.error(that.$t('login.code'));
      if (!/^[\w\d]+$/i.test(that.captcha)) return that.$message.error(that.$t('login.code_msg'));
      await this.$axios.post("/api/auth/change_pwd", {
        email: that.email,
        sms_code: that.captcha,
        pwd: that.password
      }).then(res => {
        that.$message.success(res.message);
        that.sendCode();
        that.current = 2;
      }).catch(err => {
        that.$message.error(err);
      });
    },
    async code_email(){
      var that = this
      if (!that.email) return that.$message.error(that.$t('inquiry.input_email'));
      if (!/^\w+((-\w+)|(\.\w+))*\@[A-Za-z0-9]+((\.|-)[A-Za-z0-9]+)*\.[A-Za-z0-9]+$/.test(that.email)) return that.$message.error(that.$t('inquiry.input_email'));
      that.sendCode();
      await this.$axios.post("/api/auth/emailVerify", {
        email: that.email,
        type: that.current === 4 ? 'change_pwd' : 'register'
      }).then(res => {
        // 验证码发送成功
      }).catch(err => {
        that.$message.error(err);
      });
    },
    again() {
      this.getcaptcha()
    },
    getcaptcha() {
      let that = this
      that.$axios.get("/api/captcha").then(res => {
        that.codeUrl = res.data.captcha;
        that.codeVal = res.data.code; //图片验证码
        that.codeKey = res.data.key //图片验证码key
      })
      that.isShowCode = true;
    },
    async code(type) {
      let that = this;
      if (!that.account) return that.$message.error(that.$t('login.phone'));
      if ((!/^1[23456789]\d{9}$/.test(that.account) && that.areaCode == '86') ||
				(!/^\d+$/.test(that.account) && that.areaCode != '86')) return that.$message.error(that.$t('login.phone_verify'));
      await this.$axios.post("/api/auth/verify", {
        phone: that.account,
        type: type,
        key: that.codeKey,
        code: that.codeVal,
        area_code: that.areaCode,
      }).then(res => {
        that.$message.success(res.message);
        that.sendCode();
      }).catch(err => {
        that.$message.error(err);
        that.getcaptcha();
      });
    },
    closeLogin() {
      this.$store.commit("isLogin", false);
      this.$store.commit("setLoginMode", "switch");
      this.showCountry=false
    }
  }
}
</script>

<style scoped lang="scss">
/* 遮罩层淡入淡出动画 */
@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* 底部滑入动画 */
@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.login-count {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: fadeIn 0.3s ease-out;

  @media (max-width: 768px) {
    padding: 0;
    align-items: flex-end;
  }
}
.other_login{
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  margin-top: 20px;
  gap: 12px;
  width: 100%;

  @media (max-width: 768px) {
    margin-top: 16px;
    gap: 10px;
  }

  .third-login-btn {
    width: 358px;
    max-width: 100%;
    height: 45px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
    border: 1px solid #dcdfe6;
    border-radius: 4px;
    background: #fff;
    cursor: pointer;
    transition: all 0.3s;
    font-size: 14px;
    color: #333;

    @media (max-width: 768px) {
      width: 100%;
      height: 42px;
      font-size: 13px;
    }

    img {
      width: 20px;
      height: 20px;
      flex-shrink: 0;

      @media (max-width: 768px) {
        width: 18px;
        height: 18px;
      }
    }

    span {
      font-weight: 500;
    }

    &:hover {
      border-color: #fc780e;
      color: #fc780e;
      background: #fff7f0;
    }

    &:active {
      transform: scale(0.98);
    }

    &.is-loading {
      opacity: 0.6;
      cursor: not-allowed;
      pointer-events: none;
    }
  }
}

.privacy-notice {
  margin-top: 16px;
  font-size: 12px;
  color: #999;
  text-align: center;
  line-height: 1.6;

  @media (max-width: 768px) {
    margin-top: 12px;
    font-size: 11px;
    padding: 0 10px;
  }

  a {
    color: #fc780e;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}
// 旧的自定义下拉框样式已移除，改用 Element UI 的 el-select
.wrapper-count {
  position: relative;
  width: 90%;
  max-width: 550px;

  @media (max-width: 768px) {
    width: 100%;
    max-width: none;
    animation: slideUp 0.3s ease-out;
  }

  /* 移动端拖动条指示器 */
  .drag-indicator {
    display: none;

    @media (max-width: 768px) {
      display: block;
      position: absolute;
      top: 10px;
      left: 50%;
      transform: translateX(-50%);
      width: 40px;
      height: 4px;
      background: #ddd;
      border-radius: 2px;
      z-index: 11;
    }
  }

  .closeBtn {
    position: absolute;
    top: 40px;
    right: 30px;
    font-size: 24px;
    color: #909399;
    cursor: pointer;
    transition: all 0.3s;
    z-index: 10;
    line-height: 28px;

    &:hover {
      transform: rotate(90deg);
      color: #fc780e;
    }

    @media (max-width: 768px) {
      top: 20px;
      right: 20px;
      font-size: 28px;
      line-height: 28px;
      color: #333;
    }
  }
}

.wrapper {
  background: #fff;
  border-radius: 8px;
  overflow: hidden;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  padding: 40px 30px;
  box-sizing: border-box;

  @media (max-width: 768px) {
    width: 100%;
    max-height: 85vh;
    border-radius: 20px 20px 0 0;
    padding: 50px 20px 30px;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    /* 安全区域适配 */
    padding-bottom: calc(30px + env(safe-area-inset-bottom));
  }

  @media (max-width: 480px) {
    padding: 40px 15px 20px;
    padding-bottom: calc(20px + env(safe-area-inset-bottom));
  }

  .font_red {
    color: #E93323
  }

  .title {
    font-size: 20px;
    font-weight: 600;
    text-align: left;
    margin-bottom: 20px;
    line-height: 28px;

    @media (max-width: 768px) {
      font-size: 22px;
      line-height: 30px;
      text-align: center;
      margin-bottom: 24px;
    }
  }

  .item {
    width: 450px;
    max-width: 100%;
    height: 50px;
    border: 1px solid #DBDBDB;
    border-radius: 4px;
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

      // 区号选择器样式
      .area-code-select {
        width: 90px;
        flex-shrink: 0;

        @media (max-width: 768px) {
          width: 80px;
        }

        ::v-deep .el-input__inner {
          height: 48px;
          line-height: 48px;
          border: none;
          border-right: 1px solid #DBDBDB;
          border-radius: 0;
          padding: 0 28px 0 12px;
          font-size: 14px;
          font-weight: 500;
          color: #333;
          text-align: center;
          background: transparent;

          @media (max-width: 768px) {
            height: 43px;
            line-height: 43px;
            font-size: 13px;
            padding: 0 24px 0 8px;
          }

          &:focus {
            border-right-color: #DBDBDB;
          }
        }

        ::v-deep .el-input__suffix {
          right: 5px;

          @media (max-width: 768px) {
            right: 3px;
          }
        }

        ::v-deep .el-input__icon {
          line-height: 48px;
          font-size: 12px;
          color: #909399;

          @media (max-width: 768px) {
            line-height: 43px;
            font-size: 11px;
          }
        }
      }

      input {
        flex: 1;
        width: 100%;
        min-width: 0;
        padding-left: 15px;
        height: 100%;
        border: none;
        outline: none;
        background: transparent;

        @media (max-width: 768px) {
          font-size: 14px;
          padding-left: 12px;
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
        max-width: calc(100% - 110px);

        @media (max-width: 768px) {
          width: calc(100% - 90px);
          font-size: 14px;
        }

        @media (max-width: 480px) {
          width: calc(100% - 80px);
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

        @media (max-width: 480px) {
          width: 80px;
          font-size: 12px;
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
    border-radius: 4px;
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.9;
    }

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

  .switch-account-entry {
    margin-top: 12px;
    cursor: pointer;
    color: #666666;
    text-align: center;
    font-size: 13px;

    &:hover {
      color: #fc780e;
    }

    @media (max-width: 768px) {
      font-size: 12px;
    }
  }

  .history-account-entry {
    margin-top: 12px;
    cursor: pointer;
    color: #999999;
    text-align: center;
    font-size: 13px;

    &:hover {
      color: #fc780e;
    }

    @media (max-width: 768px) {
      font-size: 12px;
    }
  }

  .title + .iconfont {
    position: absolute;
    top: 0;
    right: 0;
    font-size: 46px;
    color: #282828;
  }

  &.wxLogin {
    position: relative;
    padding-top: 98px;

    .inner {
      position: absolute;
      top: 34px;
      left: 30px;
      font-size: 20px;
      color: #282828;
    }

    .icon-zhanghaodenglu1 {
      position: absolute;
      top: 0;
      right: 0;
      font-size: 46px;
      color: #282828;
    }
  }

  .wxCode {
    position: relative;
    width: 213px;
    height: 213px;
    padding: 10px;
    margin: 0 auto;

    img {
      display: block;
      width: 100%;
    }

    .iconfont {
      font-size: 22px;
      color: #cbcbcb;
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
      padding-right: 0;
    }

    .icon {
      width: 14px;
      height: 14px;
    }

    .show_protocol {
      color: #E93323;
      cursor: pointer;
    }

    .forget_password {
      float: right;
      color: #999999;
      cursor: pointer;

      @media (max-width: 768px) {
        font-size: 12px;
      }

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
      }
    }
  }
}

.account-switch {
  .account-switch-hint {
    margin: -6px auto 12px;
    width: 358px;
    max-width: 100%;
    font-size: 12px;
    color: #999999;
    text-align: left;

    @media (max-width: 768px) {
      width: 100%;
    }
  }

  .account-loading,
  .account-empty {
    width: 358px;
    max-width: 100%;
    margin: 10px auto 0;
    text-align: center;
    color: #999999;
    font-size: 13px;

    @media (max-width: 768px) {
      width: 100%;
    }
  }

  .account-list {
    width: 358px;
    max-width: 100%;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 10px;
    max-height: 260px;
    overflow-y: auto;

    @media (max-width: 768px) {
      width: 100%;
      max-height: 220px;
    }
  }

  .account-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 12px;
    border: 1px solid #e6e6e6;
    border-radius: 6px;
    background: #fafafa;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #fc780e;
      background: #fff7f0;
    }

    &.is-disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  }

  .account-avatar {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    object-fit: cover;
    flex-shrink: 0;
  }

  .account-create-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 1px dashed #d9d9d9;
    background: #fff7f0;
    color: #fc780e;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
    font-weight: 600;
    flex-shrink: 0;
  }

  .account-info {
    flex: 1;
    text-align: left;
  }

  .account-name {
    font-size: 14px;
    font-weight: 600;
    color: #333333;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .account-email {
    margin-top: 2px;
    font-size: 12px;
    color: #666666;
  }

  .account-meta {
    margin-top: 2px;
    font-size: 12px;
    color: #999999;
  }

  .account-tag {
    font-size: 10px;
    color: #fc780e;
    background: #fff3e6;
    border-radius: 999px;
    padding: 2px 6px;
  }

  .account-action {
    font-size: 12px;
    color: #666666;
  }

  .account-create {
    width: 358px;
    max-width: 100%;
    margin: 12px auto 0;

    @media (max-width: 768px) {
      width: 100%;
    }
  }

  .account-create-item {
    border-style: dashed;
    background: #ffffff;
  }
}
</style>
