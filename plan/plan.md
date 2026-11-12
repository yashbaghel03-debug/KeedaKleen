# Plan: KeedaKleen — Pest Control Website for Chandigarh

A complete business website for **KeedaKleen**, a pest control company serving all over Chandigarh, designed to win both homeowners and food businesses (restaurants, kitchens). The site brings in enquiries, takes visit bookings directly, builds trust with client feedback, and is set up to be found on Google. Every enquiry instantly emails the owner so they can call the customer back. A private owner dashboard shows all scheduled appointments on a calendar.

## Company name and logo

- **Name: KeedaKleen** — playful Hindi-English blend ("keeda" = bug, "kleen" = clean).
- **Logo: a "KK" monogram mark** — the two K letters styled into a clean, shield-like bug-safety symbol.
- **Tagline under the logo** — a short promise line, e.g. *"Safe for family. Sure against pests."* (final wording shown in the design directions for approval).
- The hero leads with the owner's differentiator in their own words: **safe for kids and pets, fast same-day service, guaranteed results, affordable premium quality under a clear set of service rules**.

## Who it's for

- **Visitors:** homeowners with pest problems (cockroaches, termites, rodents) and food businesses / restaurants with strict hygiene needs, all located in Chandigarh.
- **The owner:** one admin login to see enquiries and the appointment calendar.

## Core features and experience

**Public website (single long landing page):**
- Header with the KK logo and tagline
- Hero section carrying the differentiator claims (safe for kids & pets, same-day service, guaranteed results, affordable premium quality)
- Services section (treatments offered — clearly labelled as sample content until the owner confirms the real list)
- "Why choose us" section with the service rules / promise
- Client feedback / testimonials section (clearly sample until real reviews are supplied)
- Contact and service-area section (all over Chandigarh)
- Footer with business details

**Enquiry / booking flow (the key form):**
- Visitor taps **Book a visit** → the form requires: **name (login name), mobile number, and full address where the pest control has to be done**, plus pest problem and preferred date & time slot.
- On submit: the enquiry is saved, the visitor sees a confirmation, and the booking appears on the owner's calendar.

**Owner email notification (working, managed email integration):**
- The moment an enquiry is submitted, the **owner receives an email**: "New enquiry registered" with the customer's name, mobile number, address, pest problem and preferred slot — so the owner can call them back.
- The notification email address is currently a **placeholder** (the owner skipped providing their real email). Emails are wired and working, but will go to the placeholder inbox until the owner supplies their real email address — one small config change, no rebuild.

**Other reach-out actions (working):**
- **Phone call button** — tap-to-call (placeholder number until the real one is provided)
- **WhatsApp button** — opens a chat to the business number (placeholder until the real one is provided)

**Owner area (behind one admin login):**
- Login page for the owner only (no public sign-up)
- **Calendar view of all scheduled appointments** — future bookings visible by date, with customer name, mobile, address, pest problem and slot
- Enquiries list with status (new / confirmed / done)

**Google visibility (SEO):**
- Search-friendly title, description and structured business data (LocalBusiness schema, areaServed: Chandigarh)
- robots.txt, sitemap readiness, share-preview cards for WhatsApp/social
- No fabricated facts in metadata: phone, address, hours and real reviews are left out until the owner confirms them

## User flow

1. Visitor lands on the page → sees the KK logo, tagline and the promise (safe, fast, guaranteed, affordable), plus services.
2. Visitor reads why-us, feedback and service area → trust builds.
3. Visitor taps **Book a visit** → fills name, mobile number, address, pest problem, date & time → sees a confirmation; or taps **Call** / **WhatsApp**.
4. The enquiry is stored, appears on the owner's calendar, and the **owner instantly gets an email** with all the customer's details → owner calls the customer to confirm.
5. Owner logs in at the admin page → sees upcoming appointments on the calendar → marks them confirmed/done.

## UI/UX feel

- Trust-first, clean local-service feel; strong readable typography, generous spacing, clear big action buttons (Book / Call / WhatsApp) always easy to reach, including on mobile.
- Real photos of pest-control work; light, fresh palette suited to a hygiene/safety business.
- Three visual design directions (each with the KK logo + tagline treatment) will be generated and presented for the owner to pick before building.

## Implementation phases

**Phase 1 — MVP (built now):**
- KK logo + tagline + full landing page (hero, services, why-us, feedback, contact)
- Enquiry form requiring name, mobile number and address, with pest problem + date/time slot; saved to the database
- **Owner email notification on every new enquiry** (placeholder recipient until the real email is provided)
- Tap-to-call and WhatsApp buttons (placeholder numbers, clearly flagged)
- Owner admin login + appointment calendar with enquiry statuses
- SEO setup (meta, structured data, robots) and Google-ready foundation

**Phase 2 (later):**
- Real content swap: actual service list, real phone/WhatsApp number, genuine client reviews, real notification email
- Production-domain SEO activation (canonical URLs, sitemap submission, Google Search Console)

**Phase 3 (later):**
- Reschedule/cancel flow for customers
- Recurring service plans for restaurants (monthly/quarterly contracts)
- Review collection link sent after each completed visit

## Assumptions

- The company has no existing logo or brand colours; the KK monogram and tagline will be proposed in the design directions for approval.
- The service list, testimonials and contact numbers are not yet provided — the page shows clearly-labelled sample content there, and these stay placeholders (never presented as real facts) until the owner supplies them.
- The owner skipped giving their real email — enquiry notification emails work but go to a placeholder address until the real one is supplied.
- Only one owner/admin account is needed; customers enquire without creating accounts (the "login name" is just the customer's name field on the form, not a real account).
- Enquiries are requests (no online payment); the owner confirms by phone.
- Site language is English (matching how the request was written).
- WhatsApp opens a chat link; automated WhatsApp notifications are not included (email covers owner alerts).
- The build happens on Emergent; the owner will connect their GitHub account (yashbaghel03-debug) in Emergent's GitHub integration to push the finished code to a new repository (e.g. "keedakleen-website"). The existing hackathon repos on that account are unrelated and untouched.
