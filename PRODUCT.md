# Product

<!-- impeccable:product-schema 1 -->

## Platform

adaptive

## Users

The primary users are mechanics and automotive workshops sourcing parts for
customer vehicles. They need to identify a dependable part, confirm that it
fits the vehicle, and arrange delivery without interrupting workshop work.

## Product Purpose

Salah Auto Parts helps workshops browse a focused catalog of automotive parts,
get fitment guidance, place orders, and track order history. Success means a
workshop can find the right part with confidence and receive a clear
confirmation from the shop before delivery and payment are arranged.

## Positioning

The product combines fitment guidance with direct confirmation before delivery.
Orders are not treated as an anonymous marketplace transaction: the shop
confirms availability, payment, and delivery details with the workshop.

## Operating Context

The product is used by workshops and mechanics during parts-sourcing work,
including on mobile devices near or inside a workshop. Users may move between
the web storefront and the Expo mobile app while working with the same shop
account and order information.

## Capabilities and Constraints

- Product catalog browsing, search, product images, pricing, and product
  details.
- Vehicle selection and fitment guidance.
- Email/password authentication and Google authentication.
- Shared Supabase accounts, products, product images, cart items, and orders
  across the web and mobile clients.
- Authenticated cart synchronization and quantity management.
- Checkout with delivery details and direct shop confirmation.
- Order history and account access.
- Admin product image management.
- The web app is a Next.js application and the mobile app is an Expo /
  React Native client.
- Supabase remains the source of truth for authentication and application
  data.
- Existing routes, API endpoints, authentication behavior, cart behavior,
  checkout behavior, order handling, and mobile synchronization must remain
  functional.
- Server-only credentials, SMTP credentials, and Supabase service-role
  credentials must never be shipped in the mobile app.

## Brand Commitments

- The name Salah Auto Parts is part of the product identity.
- The product should communicate practical, trustworthy automotive support
  rather than an exaggerated or novelty-driven marketplace.
- Existing web and mobile work should remain clear, user-friendly, and
  appropriate for workshop use.

## Evidence on Hand

- Web storefront and routes in `app/`.
- Shared web UI components in `components/`.
- Expo mobile client in `mobile/App.tsx`.
- Supabase migrations and data integration in `supabase/` and `lib/`.
- Production setup and deployment guidance in `README.md` and
  `mobile/README.md`.
- Existing product catalog, product images, cart, checkout, authentication,
  and order flows are implemented in the repository.
- No testimonials, customer case studies, press coverage, or independently
  verified performance claims are available; future work must not fabricate
  them.

## Product Principles

1. Help workshops identify the right part before asking them to commit.
2. Make fitment, availability, delivery, and payment expectations explicit.
3. Keep routine sourcing tasks fast and easy to scan on both web and mobile.
4. Preserve continuity between the web and mobile experiences.
5. Prefer dependable, understandable workflows over marketplace complexity.

## Accessibility & Inclusion

The adaptive product must remain usable on small screens and desktop
viewports, preserve keyboard and focus access on the web, provide meaningful
labels and states for mobile controls, and respect reduced-motion preferences
where motion is used.
