const PROTECTED_AFFILIATE_ROUTES = [
  '/user/affiliate_apply',
  '/user/affiliate_promote',
  '/user/affiliate_orders',
  '/user/affiliate_withdraw'
]

export default function ({ app, route, redirect }) {
  if (!PROTECTED_AFFILIATE_ROUTES.includes(route.path)) return
  if (app.$auth && app.$auth.loggedIn) return

  return redirect({
    path: '/user/affiliate',
    query: { redirect: route.fullPath }
  })
}
