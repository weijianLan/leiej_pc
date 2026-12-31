import { getAffiliateToken, resolveMallUserId } from '@/utils/affiliate-auth'

// 用于存储待处理的请求
const pendingRequests = new Map()
let axiosInstance = null

function removeHeader(headers, name) {
  if (!headers) return
  Object.keys(headers).forEach((key) => {
    if (key.toLowerCase() === name.toLowerCase()) delete headers[key]
  })
}

function stripAuthorization(data, headers) {
  removeHeader(headers, 'Authorization')
  return data
}

// 生成请求key
function generateReqKey(config) {
  const { method, url, params, data } = config
  return [method, url, JSON.stringify(params), JSON.stringify(data)].join('&')
}

// 添加请求到pending队列
function addPendingRequest(config) {
  if (!axiosInstance) return

  const requestKey = generateReqKey(config)
  config.cancelToken = config.cancelToken || new axiosInstance.CancelToken((cancel) => {
    if (!pendingRequests.has(requestKey)) {
      pendingRequests.set(requestKey, cancel)
    }
  })
}

// 移除pending队列中的请求
function removePendingRequest(config) {
  const requestKey = generateReqKey(config)
  if (pendingRequests.has(requestKey)) {
    const cancel = pendingRequests.get(requestKey)
    cancel(requestKey)
    pendingRequests.delete(requestKey)
  }
}

// 取消所有pending请求
function cancelAllPendingRequests() {
  pendingRequests.forEach((cancel) => {
    cancel('路由跳转，取消请求')
  })
  pendingRequests.clear()
}

export default function ({redirect, $axios, app})  {
    let that = this;
  // 保存axios实例供全局使用
  axiosInstance = $axios

  // 数据访问前缀
  if(process.server){
    // 获取服务端的token
    // var token = getCookie.getcookiesInServer(req).token;
  }
  if(process.client){
    // 获取客户端token
    // var token = getCookie.getcookiesInClient('token');

    // 将取消函数挂载到全局，方便路由切换时调用
    if (typeof window !== 'undefined') {
      window.__cancelAllPendingRequests = cancelAllPendingRequests
    }
  }
  // 请求拦截器
  $axios.interceptors.request.use(
    config => {
      // 在请求开始前，取消重复的pending请求
      removePendingRequest(config)
      // 将当前请求添加到pending队列
      addPendingRequest(config)

      // ✅ 确保 headers 对象存在
      if (!config.headers) {
        config.headers = {}
      }
      if (!config.headers.common) {
        config.headers.common = {}
      }

      const useAffiliateAuth = config.affiliateAuth === true
      const skipAuth = config.skipAuth === true
      delete config.affiliateAuth
      delete config.skipAuth

      const local = app.$cookies.get('auth.strategy')
      const mallToken = app.$cookies.get(`auth._token.${local}`)
      const mallUserId = resolveMallUserId(app.$auth && app.$auth.user)
      const token = useAffiliateAuth
        ? getAffiliateToken(app.$cookies, mallUserId)
        : (skipAuth ? '' : mallToken)
      let language = app.i18n.locale

      removeHeader(config.headers.common, 'X-Token')
      removeHeader(config.headers, 'X-Token')
      removeHeader(config.headers[config.method], 'X-Token')
      if (useAffiliateAuth || skipAuth) {
        removeHeader(config.headers.common, 'Authorization')
        removeHeader(config.headers, 'Authorization')
        removeHeader(config.headers[config.method], 'Authorization')
        config.transformRequest = [stripAuthorization].concat(config.transformRequest || [])
      }
      if (token) {
        config.headers.common['X-Token'] = token;
      }
      config.headers.common['Form-type'] = 'pc';
      if (config.url != undefined) {
        if (config.params == undefined) {
          config.params = {}
        }
        config.params['lang'] = language=='en-US'?'english':(language=='es-ES'?'spanish':'chinese')
      }
      // config.headers.common['Form-language'] = language;
      return config
    },
    error => {
      // do something with request error
      return Promise.reject(error)
    }
  )

  // response拦截器，数据返回后，可以先在这里进行一个简单的判断
  $axios.interceptors.response.use(
    response => {
      // 请求完成后，移除pending队列
      removePendingRequest(response.config)

      let code = response.data ? response.data.status : 0;
      switch (code) {
        case 200:
        //   app.$cookies.set("fromPath",location.pathname+location.search);
          return response.data
        // case 400:
        //   return Promise.reject(response.data.msg)
        case 401:
          return Promise.reject(response.data.message)
        case 402:
          return Promise.reject(response.data.message)
        case 410000:
        case 410001:
        case 410002:
        case 40000:
        case 400:
            if(response.data.message !== '请登录'||response.data.message !== 'Please login'||response.data.message !== 'Por favor, inicie sesión'){
                return Promise.reject(response.data.message)
            }else{
                app.$cookies.set("fromPath",location.pathname+location.search);
                let local = app.$cookies.get('auth.strategy');
                app.$cookies.remove(`auth._token.${local}`);
                localStorage.clear();
                app.store.commit("isLogin", true);
                return Promise.reject(response.data.message)
            }
          break
        default:
          break
      }
    },
    error => {
      // 请求错误时，也要移除pending队列
      if (error.config) {
        removePendingRequest(error.config)
      }

      // 如果是取消请求的错误，静默处理，不传播错误
      if (axiosInstance && axiosInstance.isCancel && axiosInstance.isCancel(error)) {
        // 静默处理，不输出任何日志
        return new Promise(() => {}) // 返回一个永远不会 resolve 的 promise，阻止错误传播
      }

      if(process.client){
      }
      // if(error.response.status == 500){
      //   // http状态500，服务器内部错误，重定向到500页面
      //   redirect("/500.htm")
      // }
      // if(error.response.status == 404){
      //   // http状态500，请求API找不到，重定向到404页面
      //   redirect("/404.html")
      // }
      return Promise.reject(error)   // 返回接口返回的错误信息
    })
}
