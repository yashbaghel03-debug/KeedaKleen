# KeedaKleen — Test Credentials

## Owner / Admin (only account; no public sign-up)
- Email: owner@keedakleen.in
- Password: KeedaKleen@2026
- Role: admin
- Login page: /owner/login → dashboard at /owner
- (test credentials — ask to reseed anytime)

## Test customers
- No accounts; visitors book via the landing-page form (name, mobile, address, treatment, date, slot).
- Sample enquiries in DB: "Ananya Sharma" (confirmed, 2026-11-15), "Rohan Mehta" (new, 2026-11-20).

## Real contact details (owner-provided, 2026-11-09)
- OWNER_EMAIL / EMAIL_REPLY_TO in /app/backend/.env — yashds7053@gmail.com
- REACT_APP_PHONE / REACT_APP_WHATSAPP in /app/frontend/.env — 917053531872

## Seeded content
- 3 owner-authored 4-star reviews (Simran Kaur, Rajeev Malhotra, Harpreet Singh) in the `reviews` collection; POST /api/reviews is admin-only.

## Auth endpoints
- POST /api/auth/login — sets httpOnly access (15 min) + refresh (7 d) cookies
- POST /api/auth/logout
- GET /api/auth/me
- POST /api/auth/refresh
- POST /api/auth/forgot-password (reset link logged to backend console)

## Public endpoints
- POST /api/enquiries — creates enquiry + emails OWNER_EMAIL
- POST /api/enquiries/{id}/reschedule — customer date-change request + emails owner
- POST /api/enquiries/{id}/cancel — customer cancellation + emails owner
- GET /api/enquiries — admin only (401 unauth)
- PATCH /api/enquiries/{id} — admin only, status: new|confirmed|done|cancelled
- GET /api/reviews — public; POST /api/reviews — admin only
