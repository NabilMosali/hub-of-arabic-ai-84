# Requested updates
- [x] Move trainee and partner testimonials from home to courses.
- [x] Emphasize automation and AI agents on the homepage.
- [x] Redesign admin navigation and overview while preserving manager/editor boundaries.
- [x] Verify public pages and signed-out admin redirect; no browser runtime errors and build OK.
- [ ] Verify the redesigned dashboard as authenticated admin/editor — blocked by external unmanaged authentication; authenticated checks unavailable in this sandbox.- [x] Wakil AI HUB phase 1: separate service page /wakil (catalog, 9 categories, 29 tools, search+filters) + homepage shortcut card. Verified in browser, build OK.
- [x] WhatsApp request form inside the site (Contact section + floating button dialog) opening chat with +967770336665, prefilled with topic, name, phone and current page. Verified in browser: inline validation, no alert, wa.me link correct.
- [x] Direct WhatsApp delivery: WhatsApp Business connector linked; `contact_inquiry` template created (PENDING Meta review, up to 48h); `send-whatsapp` Edge Function deployed and tested; form tries direct delivery first and falls back to opening wa.me until the template is approved.
- [x] Website Builder wired: /website-builder route + WakilHub card link. Verified page renders and card links.
- [ ] Wakil AI HUB next phases: working tools backend, accounts/credits, payments, admin panel — gradual, per uploaded spec.
