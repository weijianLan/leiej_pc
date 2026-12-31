// +----------------------------------------------------------------------
// | CRMEB [ CRMEB赋能开发者，助力企业发展 ]
// +----------------------------------------------------------------------
// | Copyright (c) 2016~2021 https://www.crmeb.com All rights reserved.
// +----------------------------------------------------------------------
// | Licensed CRMEB并不是自由软件，未经许可不能去掉CRMEB相关版权
// +----------------------------------------------------------------------
// | Author: CRMEB Team <admin@crmeb.com>
// +----------------------------------------------------------------------
import Vue from 'vue'
import Vuex from 'vuex'
import { normalizeSiteTitle } from '~/utils/seo-title'

Vue.use(Vuex);
export const state = () => ({
  headers: true,
  footers: true,
  cartnumber: 0,
  logoUrl: '',
  titleCon: 'LEIEJ',
  login: false,
  register: false,
  loginMode: 'switch',
  code: '',
  mer_banner: [],
  top_banner: '',
  domain: '',
  hotline: '',
  locales: ['en-US', 'zh-CN','es-ES'],
  locale: 'es-ES',
  token:'',
  notice: false,
  detail: true,
  homeCache: null,
  categoryCache: null,
  shopStreetCache: null,
  footerSocialLinks: []
})

export const mutations = {
  setToken(state, token){
    state.token = token
  },
  SET_LANG(state, locale) {
    if (state.locales.indexOf(locale) !== -1) {
      state.locale = locale
    }
  },
  isHeader (state, data) {
    state.headers = data;
  },
  isFooter (state, data) {
    state.footers = data;
  },
  cartNum (state, data){
    state.cartnumber = Number(data);
  },
  logo (state, data){
    state.logoUrl = data;
  },
  titles (state, data){
    state.titleCon = normalizeSiteTitle(data);
  },
  isLogin (state, data){
    state.login = data;
  },
  isRegister (state, data){
    state.register = data;
  },
  setLoginMode (state, mode) {
    state.loginMode = mode || 'login';
  },
  qrCode(state, data){
    state.code = data;
  },
  merBanner(state, data){
    state.mer_banner = data;
  },
  topBanner(state, data){
    state.top_banner = data;
  },
  domainName(state, data){
    if (data[data.length - 1] !== '/') {
      data += '/';
    }
    state.domain = data;
  },
  consumerHotline(state, data){
    state.hotline = data;
  },
  isNotice (state, data){
    state.notice = data;
  },
  isDetail (state, data){
    state.detail = data;
  },
  setHomeCache (state, data){
    state.homeCache = data;
  },
  setCategoryCache (state, data){
    state.categoryCache = data;
  },
  setShopStreetCache (state, data){
    state.shopStreetCache = data;
  },
  footerSocialLinks (state, data){
    state.footerSocialLinks = data;
  }
}

export const actions = {
  nuxtServerInit({commit}, {app}) {
    commit('logo', app.$cookies.get('logo'));
    commit('titles', app.$cookies.get('titles'));
  }
}
