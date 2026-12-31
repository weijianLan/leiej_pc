import { getAccountUid as resolveAccountUid, getLastLoginUid, setLastLoginUid } from '@/utils/account-switch';

export default async ({ app }) => {
  if (!app.$auth) return;
  const isGuest = app.$auth.loggedIn && app.$auth.user && app.$auth.user.login_type == 0;
  if (app.$auth.loggedIn && !isGuest) return;

  const lastUid = getLastLoginUid({ cookies: app.$cookies });
  if (!lastUid) return;
  const currentUid = resolveAccountUid(app.$auth.user);
  if (currentUid && String(currentUid) === String(lastUid)) return;

  try {
    const res = await app.$axios.get('/api/auth/switch', {
      params: { uid: lastUid }
    });

    if (res && res.status === 200 && res.data && res.data.token) {
      app.$auth.setUserToken(res.data.token);
      app.$auth.setUser(res.data.user);
      setLastLoginUid(lastUid, { cookies: app.$cookies });
    }
  } catch (err) {
    // Silent fail to avoid blocking page load.
  }
};
