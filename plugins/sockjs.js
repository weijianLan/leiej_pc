import Vue from 'vue'

const VUE_APP_WS_URL = 'wss://m.leiej.com?type=user'

export default ({ app }) => {
  // The live chat uses native WebSocket. Do not ship unused SockJS/STOMP polyfills
  // (including their Node shims) to every storefront visitor.
  Vue.prototype.$socketjs = {
    connect() {
      const strategy = app.$cookies.get('auth.strategy')
      const authorization = strategy && app.$cookies.get(`auth._token.${strategy}`)
      if (!authorization) {
        app.store.commit('isLogin', true)
        return false
      }
      const token = authorization.split('Bearer ')[1]
      return new WebSocket(`${VUE_APP_WS_URL}&token=${token}`)
    }
  }
}
