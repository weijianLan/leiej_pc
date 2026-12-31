import { facebookEventToGa4 } from '~/utils/ga4-events'
import { installGa4 } from './gtag.client'

export default function facebookEvents({ app }, inject) {
  installGa4(app, inject)

  inject('fbEvent', (eventName, parameters = {}, options) => {
    const ga4Event = facebookEventToGa4(eventName, parameters)
    if (ga4Event && typeof window !== 'undefined' && typeof window.gtag === 'function') {
      try {
        window.gtag('event', ga4Event.name, ga4Event.parameters)
      } catch (error) {
        // A blocked analytics SDK must never interrupt checkout.
      }
    }
    if (typeof window === 'undefined' || typeof window.fbq !== 'function') return

    try {
      const eventId = options && (options.eventID || options.event_id)
      if (!eventId) {
        window.fbq('track', eventName, parameters)
        return
      }

      window.fbq('track', eventName, parameters, { eventID: eventId })
    } catch (error) {
      // Ad blockers or third-party SDK errors must not interrupt checkout.
    }
  })
}
