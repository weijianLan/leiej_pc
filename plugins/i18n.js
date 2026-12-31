import Vue from 'vue'
import VueI18n from 'vue-i18n'

Vue.use(VueI18n)

export default ({ app, store }) => {
  // 从 cookie 中读取用户选择的语言，如果没有则使用默认语言
  // 这样可以确保服务端渲染和客户端渲染使用相同的语言
  const defaultLocale = 'es-ES';
  const cookieLang = app.$cookies.get('lange');
  const initialLocale = cookieLang || defaultLocale;

  // Set i18n instance on app
  // This way we can use it in middleware and pages asyncData/fetch
  app.i18n = new VueI18n({
    locale: initialLocale,
    fallbackLocale: 'en-US',
    messages: {
      'en-US': require('@/locales/en-US.json'),
      'zh-CN': require('@/locales/zh-CN.json'),
	    'es-ES': require('@/locales/es-ES.json'),
    }
  })

  app.i18n.path = (link) => {
    // 如果是默认语言，就省略
    if (app.i18n.locale === app.i18n.fallbackLocale) {
      return `/${link}`
    }
    return `/${app.i18n.locale}/${link}`
  }
}
