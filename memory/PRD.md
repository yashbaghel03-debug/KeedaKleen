# KeedaKleen — Pest Control Website (Chandigarh) — PRD

## Original problem statement
"i am making a pest control website and give some unique name also for company"

## Product
KeedaKleen ("keeda" = bug, "kleen" = clean) — a pest-control business website for Chandigarh. Public landing page with Book-a-visit form; owner gets an email per enquiry and manages appointments on a private calendar dashboard.

## Users
- Visitors: homeowners and food businesses/restaurants in Chandigarh
- Owner: single admin account (no public sign-up)

## Discovery answers (from owner)
- Goal: bring in enquiries + take visit bookings on the page
- Audience: homeowners + restaurants/food businesses, Chandigarh
- Service area: all Chandigarh sectors
- Differentiator (verbatim meaning): safe for kids and pets, fast same-day service, guaranteed results, affordable premium quality under clear service rules
- Reach-out: Book-a-visit form (name, mobile, address, pest problem, date & time slot) + call + WhatsApp buttons; owner gets an email per enquiry
- Company name approved: KeedaKleen; tagline: "Safe for family. Sure against pests."
- Design direction picked: "Care & Sanctuary" (Refined Editorial, warm linen + gold, Bodoni Moda serif display)

## Architecture
- FastAPI + MongoDB (motor) backend at /api/*: enquiries CRUD-lite, JWT cookie auth (access 15m + refresh 7d), bcrypt, lockout, admin seed, Emergent managed Resend email proxy for owner notifications
- React (CRA + Tailwind + shadcn) frontend: Landing (/), OwnerLogin (/owner/login), OwnerDashboard (/owner with calendar + enquiry statuses)
- SEO: static head (title/description/OG/Twitter), LocalBusiness JSON-LD, robots.txt, llms.txt, noscript fallback, favicon SVG

## What's been implemented
- 2026-11-09: Full MVP — landing page (hero, marquee, services, why-us, testimonials, booking form, contact, footer), enquiry API + owner email notification (verified delivered via Resend proxy), admin login + calendar dashboard with status updates, SEO foundation.
- 2026-11-09: Real contact details wired — OWNER_EMAIL and EMAIL_REPLY_TO = yashds7053@gmail.com; phone/WhatsApp = +91 70535 31872 (env). Three owner-authored 4-star reviews seeded (Simran Kaur / Rajeev Malhotra / Harpreet Singh) and rendered on the landing page. Reschedule flow: POST /api/enquiries/{id}/reschedule (public) updates date+slot, resets status to new, emails owner; "Request Date Change" UI on booking confirmation; reschedule timestamp shown on dashboard.
- 2026-11-09: Added "Pest Control for Hotels & Restaurants" gallery section (3 verified images: restaurant kitchen line, hotel kitchen station, technician spray application) between services and why-us.
- 2026-11-12: Cancel-booking flow — POST /api/enquiries/{id}/cancel (public, idempotent), "Cancel Visit" confirm box on booking confirmation, owner cancellation email, cancelled status on dashboard (hidden from calendar). Prices now "Custom Quote" with note that rates vary by property area and treatment type.

## Backlog
- P0: Deploy + enable "Search Engine Crawling and Optimisation" toggle; attach production domain → canonical/og:url/sitemap; Google Search Console submission
- P1: Real service list + final prices (samples still on page)
- P2: Cancel-booking flow; recurring contracts for restaurants; post-visit review collection link

## Next tasks
1. Deploy and turn on the search-engine crawling toggle, verify on live domain
2. Swap sample service prices for the real rate card
3. Set up recurring service plans for restaurants
