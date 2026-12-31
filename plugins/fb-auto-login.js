/**
 * Facebook 自动登录插件
 * 检测 URL 中的 flb 参数，自动完成 Facebook 登录
 */
import { getAccountUid as resolveAccountUid, setLastLoginUid } from '@/utils/account-switch';

export default function ({ app, store }) {
  // 只在客户端执行
  if (process.client) {
    const urlParams = new URLSearchParams(window.location.search);
    const flb = urlParams.get('flb');

    if (flb) {
      app.$axios.post('/api/auth/facebookidlogin', {
        facebookid: flb
      }).then(res => {
        if (res.status === 200) {
          app.$auth.setUserToken(res.data.token);
          app.$auth.setUser(res.data.user);
          const uid = resolveAccountUid(res.data.user);
          if (uid) {
            setLastLoginUid(uid, { cookies: app.$cookies });
          }
          // 清除 URL 中的 flb 参数，避免重复登录
          const url = new URL(window.location.href);
          url.searchParams.delete('flb');
          window.history.replaceState({}, '', url.toString());
        }
      }).catch(err => {
        console.error('Facebook auto login failed:', err);
      });
    }
  }
}
