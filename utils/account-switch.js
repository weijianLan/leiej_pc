const LAST_LOGIN_UID_KEY = 'last_login_uid';

export const getAccountUid = (account) => {
  if (!account) return null;
  return (
    account.uid ||
    account.user_id ||
    account.userId ||
    account.id ||
    account.member_id ||
    null
  );
};

export const getLastLoginUid = ({ cookies } = {}) => {
  if (process.client && typeof window !== 'undefined') {
    const value = window.localStorage.getItem(LAST_LOGIN_UID_KEY);
    if (value) return value;
  }
  if (cookies && typeof cookies.get === 'function') {
    return cookies.get(LAST_LOGIN_UID_KEY);
  }
  return null;
};

export const setLastLoginUid = (uid, { cookies } = {}) => {
  if (!uid) return;
  const value = String(uid);
  if (process.client && typeof window !== 'undefined') {
    window.localStorage.setItem(LAST_LOGIN_UID_KEY, value);
  }
  if (cookies && typeof cookies.set === 'function') {
    cookies.set(LAST_LOGIN_UID_KEY, value, { maxAge: 60 * 60 * 24 * 30 });
  }
};

