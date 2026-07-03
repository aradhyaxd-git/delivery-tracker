# Product

## Register

product

## Users

- **Customers**: individuals and business buyers who place orders, track shipments, and reschedule failed deliveries. Context: web browser on desktop or mobile, often checking status mid-day.
- **Agents**: field delivery personnel who pick up and drop off packages. Context: mobile browser, glanced at quickly while handling packages.
- **Admins**: logistics operations managers who configure pricing zones, assign agents, and oversee all orders. Context: desktop browser, long working sessions with dense data.

## Product Purpose

A delivery management platform for logistics operations. Customers place orders with auto-calculated pricing. Agents pick up, transit, and deliver. Admins control zone configuration, rate cards, agent assignment, and system-wide settings. Every order flows through a strict status FSM with full tracking history and automated notifications.

## Brand Personality

Precise. Reliable. Efficient.

## Anti-references

- Generic SaaS purple-on-dark gradients (Linear/Vercel clones)
- Warm beige + brass "artisan logistics" aesthetics
- Overly playful delivery app aesthetics (too bubbly, rounded, cartoon)
- Data-wall dashboards with zero visual breathing room

## Design Principles

1. **Status is the product** — every screen exists to communicate where something is right now. Status should never be buried.
2. **Role clarity over feature parity** — Customer, Agent, and Admin see completely different interfaces tuned to their actual job.
3. **Confidence through precision** — pricing breakdowns, tracking timelines, and assignment details should be exact, never vague.
4. **Speed for agents** — the agent interface must work at a glance; no hunting for the next action.
5. **Dark and light with equal craft** — both themes must feel intentional, not toggled CSS variables slapped on.

## Accessibility & Inclusion

WCAG AA minimum. Full keyboard navigation. Reduced-motion support on all animations. `prefers-color-scheme` respected as default; user toggle persists to localStorage.
