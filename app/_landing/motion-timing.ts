import type { CSSProperties } from "react";

// CSS and Motion share the same curve and feedback time. Dwell timers and
// deliberate click impulses have separate interaction-specific timings.
export const feedback = { duration: 0.65, ease: [0.42, 0, 0.22, 1] as const };
export const feedbackTiming = {
  duration: feedback.duration * 1000,
  easing: `cubic-bezier(${feedback.ease.join(",")})`,
};
export const studioMotion = {
  "--studio-gentle": feedbackTiming.easing,
  "--studio-feedback-duration": `${feedbackTiming.duration}ms`,
} as CSSProperties;
