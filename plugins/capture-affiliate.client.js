/**
 * 全站推广参数捕获插件（client-only）
 * ---------------------------------------------------------------
 * 作用：无论用户从哪个页面带推广参数进站，都统一捕获并写入 cookie。
 *   - 签名推广 token：?ref=xxx（设计书 V1.0）
 *   - 裸达人 id：?influencer=123（旧链接兼容）
 *   - 达人推荐码：/goods_detail/:productId/:refCode/:channel
 *
 * 为什么用插件而不是各页面自己写：
 *   原先只有首页/商品详情/商品列表 3 个页面在 mounted 里各自捕获，
 *   其它落地页（分类、店铺、搜索…）会漏。插件挂 router.afterEach，
 *   覆盖所有路由，一处生效，杜绝漏页。
 *
 * 与旧代码的关系：向后兼容。各页面里已有的 saveInfluencerFromUrl 调用
 *   可以保留（重复捕获同一 URL 是幂等的，不会出错），后续可择机移除。
 *
 * 前端只捕获与透传，验签/归因/计佣全部由后端负责。
 */
import { saveAffiliateFromUrl } from '@/utils/influencer'

export default function ({ app, route }) {
  if (!process.client) return

  const capture = (r) => {
    try {
      saveAffiliateFromUrl(r, app.$cookies)
    } catch (e) {
      // 捕获失败不影响页面正常渲染
    }
  }

  // 首次进站（落地页）立即捕获
  const first = (app.router && app.router.currentRoute) || route
  capture(first)

  // 后续每次路由变化都尝试捕获（覆盖所有页面）
  if (app.router) {
    app.router.afterEach((to) => {
      capture(to)
    })
  }
}
