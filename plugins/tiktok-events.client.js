import { trackTikTokEvent } from '~/utils/tiktok-events';

export default (ctx, inject) => {
  inject('ttEvent', (event, properties = {}, options = {}) =>
    trackTikTokEvent(ctx, event, properties, options)
  );
};
