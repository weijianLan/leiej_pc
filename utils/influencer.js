/**
 * Affiliate / Influencer 推广参数捕获助手
 * ---------------------------------------------------------------
 * 背景：
 *   - 旧版：从 URL 捕获数字推广链接 ID，存 cookie `influencer`，7 天。
 *   - 当前接口：商品链接路径携带达人推荐码与渠道，推荐码仍存入 `influencer`。
 *   - 新版（设计书 V1.0）：推广链接是「签名 token」(`?ref=xxx`)，带商品/分类范围，
 *     后端验签后才建立归因；有效期 30 天 Last Click（新点击覆盖旧点击）。
 *
 * 本文件同时支持两者，向后兼容：
 *   - 捕获旧数字 ID 或新推荐码 -> cookie `influencer`
 *   - 新增捕获签名 token -> cookie `affiliate_ref`（设计书新逻辑）
 *   - 有效期统一 30 天，符合设计书 Last Click 窗口
 *
 * 前端铁律：只「捕获」和「原样透传」token，绝不在前端判断归属谁、算佣金。
 */

// ===== 常量 =====
const INFLUENCER_KEY = 'influencer';        // 旧数字链接 ID 或新达人推荐码
const AFFILIATE_REF_KEY = 'affiliate_ref';  // 新：签名推广 token
const AFFILIATE_CHANNEL_KEY = 'affiliate_channel';
const EXPIRES_DAYS = 30;                     // 设计书要求 30 天（旧版是 7 天，已统一升级）

// 裸达人 id 的 query 键（旧）
const INFLUENCER_QUERY_KEYS = ['influencer', 'influencer_id', 'influencerId'];
const CHANNEL_QUERY_KEYS = ['utm', 'utm_source'];
// 签名 token 的 query 键（新）——设计书示例用 ?ref=，另兼容 aff / aff_token
const REF_QUERY_KEYS = ['ref', 'aff', 'aff_token'];

const INFLUENCER_ID_REGEXP = /^\d+$/;
const INFLUENCER_REF_CODE_REGEXP = /^[A-Za-z0-9_-]{6,64}$/;
// 签名 token 只允许 URL 安全字符，防止注入脏值
const REF_TOKEN_REGEXP = /^[A-Za-z0-9_-]{6,256}$/;
const AFFILIATE_CHANNELS = {
  tiktok: 'TikTok',
  facebook: 'Facebook',
  twitter: 'Twitter',
  pinterest: 'Pinterest',
  youtube: 'Youtube',
  instagram: 'Instagram'
};

const cookieOptions = () => ({
  path: '/',
  maxAge: 60 * 60 * 24 * EXPIRES_DAYS,
  sameSite: 'lax'
});

// ===== 通用取值 =====
const normalize = (value, { numericOnly = false, tokenOnly = false } = {}) => {
  if (value === undefined || value === null) return null;
  const raw = Array.isArray(value) ? value[0] : value;
  const str = String(raw).trim();
  if (!str) return null;
  if (numericOnly && !INFLUENCER_ID_REGEXP.test(str)) return null;
  if (tokenOnly && !REF_TOKEN_REGEXP.test(str)) return null;
  return str;
};

const pickFromQuery = (query, keys, opts) => {
  if (!query) return null;
  for (const key of keys) {
    if (!Object.prototype.hasOwnProperty.call(query, key)) continue;
    const v = normalize(query[key], opts);
    if (v) return v;
  }
  return null;
};

const slugSegments = (slug) => {
  if (!slug) return null;
  const segments = Array.isArray(slug) ? slug : String(slug).split('/');
  return segments.map(segment => String(segment).trim()).filter(Boolean);
};

const normalizeChannel = (value) => {
  const channel = normalize(value);
  return channel ? AFFILIATE_CHANNELS[channel.toLowerCase()] || null : null;
};

// 新链接：/goods_detail/:productId/:refCode/:channel
const getProductAffiliateFromSlug = (route) => {
  if (!route || !/^\/goods_detail\//.test(route.path || '')) return null;
  const segments = slugSegments(route.params && route.params.slug);
  if (!segments || segments.length !== 2) return null;

  const influencer = normalize(segments[0], { tokenOnly: true });
  const channel = normalizeChannel(segments[1]);
  if (!influencer || !INFLUENCER_REF_CODE_REGEXP.test(influencer) || !channel) return null;
  return { influencer, channel };
};

// 旧链接：/goods_detail/:productId/:numericLinkId
const getLegacyInfluencerFromSlug = (route) => {
  if (!route || !/^\/goods_detail\//.test(route.path || '')) return null;
  const segments = slugSegments(route.params && route.params.slug);
  if (!segments || segments.length !== 1) return null;
  return normalize(segments[0], { numericOnly: true });
};

const normalizeInfluencer = (value) => {
  const influencer = normalize(value);
  if (!influencer) return null;
  return INFLUENCER_ID_REGEXP.test(influencer) || INFLUENCER_REF_CODE_REGEXP.test(influencer)
    ? influencer
    : null;
};

const getInfluencerFromQuery = (query) => {
  if (!query) return null;
  for (const key of INFLUENCER_QUERY_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(query, key)) continue;
    const influencer = normalizeInfluencer(query[key]);
    if (influencer) return influencer;
  }
  return null;
};

const getChannelFromQuery = (query) => {
  if (!query) return null;
  for (const key of CHANNEL_QUERY_KEYS) {
    if (!Object.prototype.hasOwnProperty.call(query, key)) continue;
    const channel = normalizeChannel(query[key]);
    if (channel) return channel;
  }
  return null;
};

// ===== 旧版：裸达人 id（保持向后兼容，函数签名不变） =====

/**
 * 从 URL 捕获推广标识并写入 cookie（新的有效值总是覆盖旧值 = Last Click）。
 * @returns {string|null} 捕获到的数字链接 ID 或达人推荐码
 */
export const saveInfluencerFromUrl = (route, cookies) => {
  if (!route || !cookies) return null;

  const productAffiliate = getProductAffiliateFromSlug(route);
  const influencer = (productAffiliate && productAffiliate.influencer) ||
    getLegacyInfluencerFromSlug(route) ||
    getInfluencerFromQuery(route.query);

  if (influencer) {
    cookies.set(INFLUENCER_KEY, influencer, cookieOptions());
    const channel = (productAffiliate && productAffiliate.channel) || getChannelFromQuery(route.query);
    if (channel) cookies.set(AFFILIATE_CHANNEL_KEY, channel, cookieOptions());
    else cookies.remove(AFFILIATE_CHANNEL_KEY);
    return influencer;
  }
  return null;
};

/** 读取裸达人 id */
export const getInfluencer = (cookies) => {
  if (!cookies) return null;
  return cookies.get(INFLUENCER_KEY) || null;
};

/** 清除裸达人 id */
export const clearInfluencer = (cookies) => {
  if (cookies) {
    cookies.remove(INFLUENCER_KEY);
    cookies.remove(AFFILIATE_CHANNEL_KEY);
  }
};

// ===== 新版：签名推广 token（设计书 V1.0） =====

/**
 * 从 URL 捕获签名推广 token 并写入 cookie。
 * @returns {string|null} 捕获到的 token
 */
export const saveAffiliateRefFromUrl = (route, cookies) => {
  if (!route || !cookies) return null;

  const ref = pickFromQuery(route.query, REF_QUERY_KEYS, { tokenOnly: true });
  if (ref) {
    cookies.set(AFFILIATE_REF_KEY, ref, cookieOptions());
    return ref;
  }
  return null;
};

/** 读取签名推广 token */
export const getAffiliateRef = (cookies) => {
  if (!cookies) return null;
  return cookies.get(AFFILIATE_REF_KEY) || null;
};

/** 清除签名推广 token */
export const clearAffiliateRef = (cookies) => {
  if (cookies) cookies.remove(AFFILIATE_REF_KEY);
};

// ===== 统一入口（供全站插件 & 下单提交调用） =====

/**
 * 一次性捕获两类推广参数（裸 id + 签名 token）。
 * 全站插件在每次路由变化时调用它，确保任何落地页都能捕获。
 * @returns {{ influencer: string|null, ref: string|null }}
 */
export const saveAffiliateFromUrl = (route, cookies) => {
  return {
    influencer: saveInfluencerFromUrl(route, cookies),
    ref: saveAffiliateRefFromUrl(route, cookies)
  };
};

/**
 * 读取下单时应透传给后端的推广参数。
 * 前端只透传，后端负责验签与归因。
 * @returns {{ influencer?: string, ref?: string }} 只包含存在的字段
 */
export const getAffiliatePayload = (cookies) => {
  const payload = {};
  const influencer = getInfluencer(cookies);
  const ref = getAffiliateRef(cookies);
  if (influencer) payload.influencer = influencer;
  if (ref) payload.ref = ref;
  return payload;
};
