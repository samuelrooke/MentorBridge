// The first-time walkthrough (components/WelcomeTour.tsx). It opens by itself once per role in this browser,
// and again whenever startTour() is called, for example from the Learn and Guides pages.
export const TOUR_EVENT = 'mentorbridge:start-tour'

export const tourSeenKey = (role: string) => `mentorbridge:tour-seen:${role}`

export function startTour() {
  window.dispatchEvent(new Event(TOUR_EVENT))
}

export function tourSeen(role: string) {
  try { return localStorage.getItem(tourSeenKey(role)) === '1' } catch { return true }
}

export function markTourSeen(role: string) {
  try { localStorage.setItem(tourSeenKey(role), '1') } catch { /* private window: the tour may show again */ }
}
