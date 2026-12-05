## Employee
Dashboard

Professionals

Pending Verification

Upload Gallery

Upload Documents

Profile

## Professional
Dashboard

Leads

Gallery

Documents

Settings

## Admin

Dashboard

Employees

Roles

Permissions

Analytics

## Shared floating controls

### Back to top

`src/components/shared/BackToTop/BackToTop.jsx` — a round button, bottom-right, that appears after the visitor scrolls down and smoothly returns them to the top. It is mounted **once** in `src/app/layout.js`, so it works on every page (marketplace, blog, login screens, dashboard). Do not add it to individual pages.

- **Settings and labels** live in `src/data/back-to-top.js`: how far to scroll before it shows (`BACK_TO_TOP_SHOW_AFTER_PX`), the label in English and Hindi (`BACK_TO_TOP_LABELS`; `/hi/...` URLs get Hindi), and the CSS variable name below. Nothing is typed inside the component.
- **Bottom bars:** any fixed bar at the bottom of the screen (today: the Call bar on a mobile profile) calls `useFloatingBottomOffset(ref, active)` from `src/hooks/use-floating-bottom-offset.js`. The hook measures the bar and publishes its height as `--floating-bottom` on `<html>`; the button adds that to its own `bottom`, so it sits above the bar. A new bottom bar only needs that one hook call.
- Respects reduced motion (no smooth scrolling), is hidden from keyboard and screen readers while invisible, and is left out of print.

