# Production Readiness Checklist

- [x] Normalized PostgreSQL schema with 37 tables, UUID PKs, FKs, integer paise monetary cols, indexes, soft deletes
- [x] Full RLS policy matrix enforcing cross-college, cross-student, mentor, and admin isolation
- [x] Immutable delete triggers on `audit_logs` and `partnership_ledger`
- [x] Dual Demo / Production mode separation (`NEXT_PUBLIC_APP_MODE`)
- [x] Hidden college/mentor/admin logins from public navigation (not relied on as security)
- [x] Safe Judge0 adapter stub (no untrusted code executed on server)
- [x] manual offline verification payment adapter stub (disabled in Demo Mode)
- [x] Watermarked SAMPLE/DEMO PDF certificates without unauthorized logos
- [x] Honest positioning (no fake testimonials, logos, placement guarantees, or stipends)
- [ ] Replace client demo store reads/writes with Supabase Server Actions & Route Handlers in Production Mode
- [ ] Execute automated cross-college & cross-student RLS integration tests on live Supabase staging DB
- [ ] Configure Supabase Auth email verification, MFA for admins, and password reset templates
- [ ] Complete manual offline verification KYC, signed HMAC-SHA256 webhook endpoint, idempotency tests & refund reconciliation
- [ ] Configure legal counsel review for Privacy Policy, Terms, Refund Policy & Institutional MOU templates
- [ ] Set up Upstash Redis (or Vercel WAF) rate limiting on auth, inquiry, and certificate verification endpoints
- [ ] Connect optional isolated Judge0 instance if live automated code execution is desired
