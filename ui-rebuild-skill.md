# Kemist — UI Rebuild Skill (from reference screens)

> **CLIENT OVERRIDE (latest direction — takes precedence over §4 palette and §1–3
> colour notes):** Kemist stays **strictly black & white / monochrome** — ink
> `#141414`, paper `#FFFFFF`, canvas `#F5F5F5`, neutral grey borders/tints only.
> **Do NOT introduce the green/blue/purple brand layer.** Hierarchy comes from
> typography scale, spacing, radii, filled-black vs outlined-white surfaces, and
> grayscale tints (`#F5F5F5`, `#EDEDED`, `#E8E8E8`). State is shown by icon + label
> + fill/shape (e.g. solid black pill = active/selected, outlined white = inactive,
> greyscale fill = info/pending). The only colour allowed is inside **real
> photographs** (downloaded locally under `apps/kemist/assets/images/` and loaded
> with `require()` — no remote URLs at runtime). Use real photos purposefully:
> hero banners, avatars, pharmacy cards, product thumbnails, upload/review
> previews. Never use emoji as functional icons or illustration substitutes.
> Everything else in this file (§2 patterns, §5 screen map anatomy, §6
> non-negotiables, §7 acceptance) still applies.

> **Purpose.** This file is the builder's instruction set for rebuilding the Kemist
> app UI to a richer, more polished standard, based on close analysis of 8 unique
> reference screens the client supplied (one screen was uploaded twice).
> It **supersedes the visual styling** in `design.md` where they conflict.
> It does **not** supersede `skill.md`'s functional/UX rules (flow order, Rx gating,
> payment order, PIN handoff, consent, accessibility floors). Tokens below are
> proposed Kemist values inspired by the references — hexes marked ≈ are sampled
> approximations, to be verified with a colour picker at build time.
>
> **How to use:** rebuild page by page in flow order (entry → customer → rider →
> seller → shared). For each page: apply §4 components + §5 page map, boot the Expo
> web server, screenshot, compare against the acceptance criteria in §7, fix, move on.

---

## 1. Reference analysis — what each screen teaches

### R1 · Glassmorphism productivity dashboard (purple/blue)
- **Greeting header:** small eyebrow ("Good Morning"), large bold name greeting, one-line supporting copy; avatar photo right; two circular icon buttons (search, bell with notification dot) top-right.
- **Stat mini-cards:** row of 3 frosted cards, each = coloured circular icon chip + big number + small label ("12 Tasks Done", "6h 24m Focus Time", "5 Day Streak").
- **Hero gradient card:** full-width rounded banner, mountain/gradient art, eyebrow + bold headline + subcopy + progress bar with % label, circular arrow button.
- **Task list:** "See All ›" section header; rows = round checkbox (filled blue ✓ when done), title + muted time, kebab menu.
- **Floating tab bar:** pill bar floating above bottom edge (not flush), active tab highlighted, raised circular centre "+" FAB in brand colour overlapping the bar.
- **Transferable to Kemist:** greeting+avatar header, stat chips (rider earnings today / seller orders today), hero banner card (upload-prescription / wallet-balance style), floating pill nav. **Do not transfer:** backdrop-blur glass (perf on 2GB Android), purple palette copied wholesale, 3D avatar illustration.

### R2 · Doctors' social network (deep purple) — uploaded twice
- **Coloured header block:** full-bleed purple top section; avatar + name left, bell/chat icons right; 4 quick-action tiles *inside* the coloured area (icon illustration + label), slightly translucent purple.
- **Overlapping white sheet:** the body sheet starts mid-header with large top corners, overlapping the colour block — strong depth cue without shadows.
- **Search + location row:** pill search field; location line with small purple pin chip and bold area name.
- **Bento action grid:** one large tile (big 3D cross illustration + title + caption) beside two stacked tiles (photo-led), then a row of 4 category tiles (big icon/image + label under).
- **Event card:** white row card with title, muted date/place caption, chevron.
- **Floating pill tab bar** over content, active tab = filled lavender pill with icon+label.
- **Transferable:** coloured header + overlapping sheet (customer home: green header → white sheet), quick-action tiles (Search / Upload Rx / Orders / Help), bento promo tiles, category tiles with imagery. **Not transferable:** Ukrainian copy, 3D/clipart imagery weight, purple as-is.

### R3 · Food delivery (green "MakeOlee") — splash / home / restaurant
- **Splash:** single brand colour full-bleed, centred logo mark + wordmark, oversized ghost logo watermark bottom. Instant brand recall, zero chrome.
- **Home:** location header ("Deliver to • My Home" + chevron), used-coupon promo banner (dark card, green CTA), 8-icon category grid (photo/icon + label), section title + horizontal photo cards with rating/distance meta.
- **Detail:** photo hero with floating circular back/heart/share buttons over the image, restaurant name + rating/delivery/min-order meta row, green coupon strip, segmented tabs (Menu/Reviews/Info) with green active, 2-column product grid (photo, name, price, + button).
- **Transferable:** splash discipline, promo banner slot (first-order/User Rx upload promo), category icon grid (OTC categories), photo-hero detail pattern for pharmacy/product pages (+ floating back button), meta row with icons, 2-col product grid. **Adapt:** ratings become "Licensed · PCN ✓", delivery fee/ETA meta.

### R4 · Minimal cart (cream/beige)
- **Layout:** big "My cart (3)" title, kebab circle top-right, pill search with filter icon, item rows on tinted cards: product thumb (rounded square), name, price, right-aligned stepper (small grey −, count, dark filled + circle).
- **Swipe-to-delete:** swiped row reveals pink/red panel with trash icon.
- **Summary:** discount-code row (input + "Apply" text button), Subtotal / Total rows right-aligned tabular amounts, dashed divider, one full-width black pill "Checkout" CTA pinned at bottom.
- **Transferable directly to Kemist cart:** row anatomy, stepper (with unit label added per health rules), swipe-delete (plus visible trash button for accessibility — swipe alone fails some users), discount/promo row, pinned black CTA. Palette warmth (beige) does **not** transfer — keep Kemist greens/neutrals.

### R5 · Nigerian transport app (keke/bike) — most relevant reference
- **Greeting header:** muted "Good morning," + bold name with wave emoji, small avatar left, bell with red dot right.
- **Wallet card:** deep-green rounded card, "Wallet Balance" caption, large ₦ tabular amount + eye toggle, bright-green "＋ Top Up" pill.
- **Promo banner:** pale-green strip, bold claim + caption, vehicle illustration right, chevron.
- **"What do you need today?" 2×2 service cards:** each a different pale tint (green/cream/lavender/blue), big vehicle visual top, bold service name, muted caption, circular arrow button bottom-right in a saturated colour.
- **Location row:** pin icon in grey circle, "Where to?" bold + "Set your pickup location" caption, chevron.
- **Tab bar:** flush bottom, 5 tabs, active = green icon+label.
- **Transferable almost 1:1:** greeting+avatar+bell, dark-green balance/earnings card (→ rider earnings today / seller payout next), promo strip, 2×2 tinted service/action cards (→ customer home quick actions; rider job types), location row, Nigerian tone/₦ formatting. This screen proves the Kemist audience reads this pattern instantly.

### R6 · Invoices list (sky/photo background, floating dark nav)
- **Search** pill with icon; **filter chips** row (active = solid blue pill, inactive = grey pills).
- **List cards:** small icon tile left, bold name + muted subtitle, amount bold right-aligned tabular; second line: document-chip icon + reference № + status pill (Paid green / Partial blue / Sent amber / Overdue red), date right-muted; dashed divider inside card.
- **Floating nav:** dark pill bar centred floating over a blue circular "+" FAB on the right edge; active tab = white circle icon.
- **Transferable:** filter-chip row (Orders: All / In progress / Delivered / Rx checks), list-card anatomy with status pills (icon+label+colour per health rules), reference-number + status second line (→ order № + Rx/Rider status), floating dark nav option. **Not transferable:** photographic sky background behind app (perf + contrast), FAB "+" with no clear single primary action in Kemist (every role already has one obvious primary action — keep FAB only if that action is unambiguous per role).

### R7 · Dental care app (teal) — full flow reference
- **Onboarding:** huge 3D tooth visual top, bold 2-line headline with one teal-accented word, 2-line body, full-width teal pill CTA, "Already have an account? Sign in" link, dot indicators. Clean hierarchy: visual → headline → copy → one CTA.
- **Home:** greeting ("Good morning, Kilo" + name), bell + avatar icons, search pill, "Your next appointment" card (doctor + specialty, date/time rows with icons, Reschedule link + calendar icon button), "Quick actions" 4-icon tinted tiles, health-score ring card (85% ring + "Great!" + caption + illustration).
- **Treatments list:** search, category chips (active = filled teal pill), rows = product thumb + name + caption + price, circular arrow-right button.
- **Booking:** month calendar with selected day = filled teal circle, time-slot chips (selected = filled), doctor row, pinned teal "Confirm Appointment" CTA; bottom tab bar with active teal icon.
- **Health screen:** big score ring, breakdown chips, line chart of progress, encouragement card.
- **Profile:** photo avatar, name, email with "Edit Profile" link, settings list rows (icon tile + title + caption + chevron).
- **Transferable:** onboarding anatomy (visual→headline→one CTA), quick-actions tinted tiles, score/progress ring (→ seller performance / rider reliability score, pharmacist-verification progress), category chips + arrow-circle rows (→ treatments≈medicines list), slot-chip selection pattern (→ delivery slots at checkout), profile list rows. **Adapt:** teal → Kemist green; calendar booking → delivery time slots.

### R8 · CareConnect (doctor booking, blue)
- **Splash:** solid brand-blue full bleed, white logo+wordmark centred. (Kemist equivalent: deep-green splash.)
- **Onboarding:** flat illustration, headline with blue accent word(s), grey 2-line body, bottom row: dots left + circular blue arrow-next button right; Skip top-right. Alternate cards reverse arrow to outline back button bottom-left.
- **Auth:** minimal form — small bold labels above light bordered inputs, password eye toggle, "Forgot Password?" right-aligned blue link, full-width blue pill submit, "Or sign in with" divider, circular social buttons, swap links. OTP: 4 minimal centred boxes, "Resend code" link. Location: big pin in tinted circle, bold question, body, full-width CTA; then manual location entry with search field.
- **Transferable:** onboarding navigation pattern (dots + circular next, back circle), accent-word headlines, minimal auth form anatomy, OTP box row, location-permission screen anatomy (icon-in-circle + why + CTA + manual alternative). **Not transferable:** email/password + social-buttons auth (Kemist is phone-OTP-first per skill.md), blue-everywhere primary buttons (Kemist primary stays ink/green per updated tokens below; blue = verification/links only).

---

## 2. Cross-cutting patterns (the rebuild vocabulary)

1. **Greeting header everywhere home-like:** eyebrow time-of-day, bold name, one-line reassurance, avatar/initials, bell with dot. (R1, R5, R7)
2. **Coloured top block + overlapping white sheet** with 24–32dp top corners. (R2) — the single strongest "premium app" cue in the set.
3. **Stat/mini cards row:** icon chip + big tabular number + label. (R1, R5 wallet, R7 score)
4. **Hero banner card:** tinted or deep-colour, bold claim, caption, one action (arrow circle or pill). (R1 goal, R3 coupon, R5 promo+wallet)
5. **Quick-action tiles:** 4 across, tinted rounded tiles, icon + tiny label. (R2 header tiles, R7 quick actions)
6. **Bento / 2×2 service cards:** big visual, bold title, caption, circular arrow button. (R5, R2)
7. **Search pill + filter chips:** search always pill with icon; chips = filled-active pill vs grey pills. (R3, R6, R7)
8. **List-card anatomy:** left media/icon tile, title+caption stack, right-aligned tabular amount/price, second meta line with reference + **status pill (icon+label+colour)**, chevron or arrow-circle affordance. (R6, R7)
9. **Photo hero + floating round buttons** for detail pages. (R3)
10. **Cart rows:** thumb, name, price, stepper (− grey, count, filled +), swipe-delete reveal (always mirrored by a visible remove button), promo row, tabular subtotal/total, pinned black pill CTA. (R4)
11. **Floating pill tab bar** (flush or floating) with filled active pill; centre FAB only when one unambiguous primary action exists. (R1, R2, R6)
12. **Onboarding:** one big visual, headline with single accent word, ≤3-line body, dots, circular next button bottom-right, Skip top-right. (R7, R8)
13. **Auth minimalism:** label-above inputs, inline helper/error, one primary pill, text links for swaps. (R8 — adapted to phone-OTP)
14. **Selection patterns:** calendar day = filled circle; time slots = chips, selected = filled; category chips filled-active. (R7 → delivery slots, area chips)
15. **Profile/settings rows:** icon tile + title + caption + chevron. (R7)

## 3. What must NOT be copied (and the Kemist adaptation)

| Reference habit | Why not for Kemist | Adaptation |
|---|---|---|
| Backdrop-blur glassmorphism (R1) | Canvas cost on 2GB Android; contrast risk | Flat tints: white cards at 100% on coloured header, 1dp borders, no blur |
| 3D illustrations/photos everywhere (R1 avatar, R2 clipart, R5 vehicles, R7 tooth) | Download/render weight on 3G; stock-photo licensing | One lightweight vector/SVG hero per screen max; icon glyphs elsewhere; product thumbs ≤120KB WebP |
| Purple (R1/R2) or blue-everywhere (R8) primaries | Conflicts with verified identity (ink primary, blue=verification) and green=health in this market (R5/R7) | **Kemist Green becomes the brand primary for hero/header surfaces; ink black stays primary button; blue stays links/verified only** |
| Social/email/password auth (R8) | Wrong market pattern | Phone-OTP only (skill.md §4) |
| Photo backgrounds behind content (R6 sky) | Contrast + perf | Solid canvas `#F5F5F5` only |
| Swipe-only destructive actions (R4) | Discoverability/accessibility | Swipe **plus** visible trash/Remove button |
| FAB "+" ambiguity (R1/R6) | Reads as "add" with no object | No centre FAB unless role primary is singular (seller: none; rider: none; customer: none) — use floating pill tab bar without FAB |
| Emoji as functional icons (R1 👋, R2 illustrations) | Inconsistent rendering on low-end Android | One line-icon glyph set (lucide-style); emoji only in copy tone sparingly if at all |

## 4. Kemist visual system v2 (rebuild tokens)

Anchors kept from `design.md` (verified): ink `#141414`, blue `#0066FF` (links/verified/focus only), canvas `#F5F5F5`, text tiers, border-control `#595959`, danger `#B3261E`, amber `#7A4A00`/`#FFF3D6`, success `#0B6E2F`/`#E6F4EA`.
**New brand layer from references (≈ sampled, verify at build):**

| Token | Approx hex | Use |
|---|---|---|
| `brand-deep` | `#0B4F3E` | Coloured header blocks, wallet/earnings hero card, splash (R5 wallet, R7 teal deepened) |
| `brand` | `#0E7A5F` | Primary accents on light surfaces, active tab, selected chips (keeps ink-black primary buttons per Mobbin rule — brand colour owns headers/heroes, ink owns buttons) |
| `brand-bright` | `#22B573` | On-dark pills (Top Up style), active dots, small highlights on deep green (white text on it only if ≥4.5:1 verified, else ink text) |
| `tint-green` | `#E6F4EE` | Quick-action tiles, promo strips |
| `tint-blue` | `#EAF2FF` | Info/Rx tiles |
| `tint-amber` | `#FFF3D6` | Pending/Rx-review tiles |
| `tint-lav` | `#ECEAFF` | Neutral secondary tiles (seller/rider alternate actions) |
| `tint-rose` | `#FDECEA` | Destructive/delete reveals |

**Type:** display/headings Instrument Sans 700 with tight tracking; body Inter/system 16/24 (customer body 17/26 per prior health rule if retained — pick one and keep consistent: **17/26 customer app, 16/24 dashboards**); tabular numerals for ₦, OTP, PIN, counts, timers. Min 14px anywhere; accent-word headlines: exactly **one** word/phrase in `brand` colour per headline (R7/R8 pattern).

**Geometry:** cards radius 24 (lists 20), sheets overlap header by radius 28 top corners, pills 999, thumbs 16, chips 999 (height 36–40, tap ≥48 with padding). Spacing 4pt grid; screen padding 20; section gap 24. Flat elevation: 1dp `border-decor` + optional `0 2px 12px rgba(20,20,20,.08)` on floating elements only. Motion 150ms press, 250ms sheet/screen, reduced-motion = instant.

**Header pattern (all role homes):** deep-green block (rounded bottom 0, sheet overlaps): greeting eyebrow + name, avatar/initials circle, bell with dot; quick-action tiles row inside or straddling the overlap. Doctor/Rider/Seller name + role/home context per role.

## 5. Screen-by-screen rebuild map (37 pages)

**Shared entry (6):** Splash→solid `brand-deep` full-bleed, white cross+wordmark, ghost mark (R3/R8). Onboarding→big vector visual, accent-word headline, dots + circular next, Skip (R7/R8). Role→keep radio-cards, add per-role icon tile + tinted selected state (ink border + blue check stays). Login→R8 minimal form anatomy without email/social: +234 locked prefix, helper, one pill CTA (R5/R8). OTP→6 boxes (R8 adapted from 4), paste/autofill, countdown resend. Profile→name/area chips (selected=filled ink), consent row, pinned CTA.

**Customer (12):** Home→green header (greeting, avatar, bell) + overlapping sheet; stat-free quick tiles (Search, Upload Rx, Orders, Help); promo hero card (first-order/Rx upload); pharmacy list cards (thumb tile, name, PCN ✓ line, distance/ETA meta, Open pill). Search→pill + trending chips + result rows (R7 treatments). Pharmacy→photo-less header card or tinted hero, meta row (distance/ETA/licence), catalogue rows. Product→big thumb card with hairline, unbreakable name unit, NAFDAC line, price+per-unit, sticky bottom CTA bar (Add ink pill / Upload Rx amber-tint outline). Cart→R4 anatomy + unit-labelled steppers + visible Remove + promo row + pinned CTA. Upload Rx→3 option tiles (R5 service-card style) + framing placeholder. Rx status→4-step timeline cards + pharmacist card (avatar initials, name, PCN ✓). Checkout→address card, slot chips (filled-selected, R7), itemised totals. Payment→channel cards (selected ink border+check), transfer details card, state banners (pending amber/failed rose/success green, icon+label). Tracking→status timeline, rider card (avatar, plate, masked call), PIN dashed-border card (R8/deliver pattern). Orders→R6 list anatomy: filter chips + order cards (№, status pill, total tabular, Track/Reorder). Order detail→item rows, totals, cancel/report actions.

**Rider (8):** Documents→upload rows with status chips (✓/◷ icon+label). Pending→centred icon-in-circle (R8 location pattern) + steps. Jobs home→R5 pattern: greeting header, deep-green earnings-today card (₦ tabular + "Paid every Monday"), online toggle card, next-job card (area only, fare big tabular, Rx flag), job list rows. Job detail→fare breakdown card, Accept pinned ink pill (56dp), Decline ghost. Pickup→checklist rows with round checkboxes (R1 tasks). Deliver→PIN boxes + 72dp keypad (existing), customer card, can't-reach footer. Earnings→stat cards + payout rows (R6 anatomy). Trips→filter chips + trip rows with status pills/ratings.

**Seller (8):** Onboarding→R8 form anatomy sections. Dashboard→header (pharmacy name, PCN ✓ line), alert banner card (Rx overdue), mini stats (gross today, next payout), urgency queue cards (SLA pill icon+text+colour). Order detail→status stepper, Accept/Decline, Ready-for-pickup CTA. Rx review→photo card left/top, extracted fields, substitution comparison rows, Approve ink / Substitute outline / Reject danger-outline. Catalogue→search?, stale-stock amber banner (R6 chip style), product rows with stock toggle switches. Add product→labelled form (R8), Rx toggle with warning. Earnings→R6 list anatomy: order rows, gross→commission→payout columns or stacked lines, paid/processing pills. Settings→R7 profile rows + toggles (existing rewrite stands, restyle to v2).

**Shared account (3):** Addresses→location cards (pin tile, label, landmark caption, fee/ETA meta, default chip). Account→R7 profile pattern: avatar, name, masked phone, role-switch radio cards with verification chips, notification toggles, consent row, export/delete rows (delete = danger tint + confirm). Help→FAQ accordion rows, contact tiles, emergency banner.

## 6. Non-negotiable carry-overs (from skill.md — unchanged by visuals)

48dp targets · status = icon+label+colour · Rx never Add-to-cart · itemised ₦ before channel · PIN hidden until arriving · pharmacist named (photo/initials+PCN) on reviews · consent unticked & revocable · 112 emergency note · no dosage advice · images ≤120KB, vectors first, **no backdrop blur/video/parallax** · reduced-motion respected · contrast ≥4.5:1 body (verify each new tint pair — white on `brand-bright` likely fails: use ink text there).

## 7. Acceptance criteria (per rebuilt page)

1. Screenshot at 500×900 (web) matches §5 anatomy: header/sheet, cards, chips/pills as specified — no clipped text at 360px width.
2. All colours from §4 tokens only; one accent word max per headline.
3. Primary buttons ink-black pill; brand green only on headers/heroes/active states; blue only links/verified/focus.
4. Every status has icon+label+colour; every ₹/₦/OTP/PIN/timer number tabular.
5. Booted live on Expo web (port 8081) with zero bundle errors; tap targets ≥48dp; TalkBack labels present on labelled controls.
6. No new network deps; image/vector payload per screen minimal (no stock photo dumps).

## 8. Sources

Client-supplied reference images (8 unique): glassmorphism dashboard; doctors' social network (×2 uploads); food-delivery splash/home/detail; minimal beige cart; Nigerian transport home; invoices list; dental care flow (6 screens); CareConnect flow (9 screens). Prior verified anchors: Mobbin tokens + HIG/Material/WCAG via `design.md`/`skill.md` (read together with this file).
