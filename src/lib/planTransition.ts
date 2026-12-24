import { AVAILABLE_LANGUAGES, type LiveConfig, type PlanTier } from '../liveConfig';

/**
 * Transitions between Basic (499 EGP) and VIP (899 EGP) plans while strictly preserving
 * every shared user customization (names, dates, venue, photos, focal framing, colors,
 * typography, sections, custom sections, schedule, moments, dress code, and inline styles).
 */
export function applyPlanTransition(prev: LiveConfig, targetPlan: PlanTier): LiveConfig {
  if (targetPlan === 'basic') {
    const primaryLang = prev.languages[0] || AVAILABLE_LANGUAGES[0];
    return {
      ...prev,
      plan: 'basic',
      languages: [primaryLang],
      music: {
        ...prev.music,
        enabled: false,
      },
    };
  }

  // Upgrading to VIP preserves all shared edits verbatim and enables VIP music/envelope/RSVP
  return {
    ...prev,
    plan: 'vip',
    music: {
      ...prev.music,
      enabled: true,
    },
  };
}
