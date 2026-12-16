# Kemist — Design Specification (implementable, light theme v1)

Build from this file alone. Tokens, components, and the 6 entry screens are specified exactly; §12 lists everything that could not be verified. Contrast ratios marked ≈ were hand-computed from WCAG relative-luminance formula — re-verify with a contrast tool at build; the *pass/fail intent* (all body text ≥4.5:1, controls ≥3:1 non-text) is normative (WCAG 2.2 AA, https://www.w3.org/TR/WCAG22/).

## 1. Colour tokens

Anchored to Mobbin's verified CSS ramp (neutral-100 = HSL 8%, blue-70 = HSL 216 100% 50% — §0 of skill.md). **[V]** for the anchor hues; Kemist adaptations labelled.

| Token | Hex | Use | Contrast (≈) |
|---|---|---|---|
| `ink` | #141414 | Primary button fill, headings, text-primary | 18.2:1 on white |
| `paper` | #FFFFFF | Cards, sheets, inputs | — |
| `canvas` | #F5F5F5 | Screen background (Mobbin neutral-5 96%) | ink on canvas ≈16.8:1 |
| `text-1` | #141414 | Body/headings | 18.2:1 / white |
| `text-2` | #595959 | Secondary text, helper text | 7.0:1 / white **[V-math approx]** |
| `text-3` | #707070 | Captions, timestamps only (≥14sp bold or large) — never body | 4.9:1 / white |
| `border-decor` | #DBDBDB | Dividers, card edges (non-interactive only) | n/a (decorative) |
| `border-control` | #595959 | Input/search/button outlines needing identification | 7.0:1 / white; ≥3:1 non-text ✓ |
| `blue` | #0066FF | Links, "verified" ticks, focus ring base (Mobbin blue-70) | 4.8:1 / white ✓ AA text |
| `blue-dark` | #0047B3 | Pressed/hover link state (Kemist adaptation) | ≈8.6:1 / white |
| `success` | #0B6E2F | Success text/icon on white; fill with white text | ≈5.9:1 text; white-on-fill 5.9:1 |
| `success-tint` | #E6F4EA | Success chip background | success text on tint ≈5.2:1 |
| `amber` | #7A4A00 | Warning text on tint | on #FFF3D6 ≈7.4:1 |
| `amber-tint` | #FFF3D6 | Warning chip/banner bg | — |
| `danger` | #B3261E | Error text/icon; destructive button fill (white text) | ≈5.9:1 / white **[approx]** |
| `danger-tint` | #FDECEA | Error chip/helper bg | danger text on tint ≈5.2:1 |
| `focus-ring` | #0066FF at 50% + 2px offset | Keyboard/TalkBack focus (Mobbin: `ring-[hsl(var(--blue-60)/50%)]` **[V]**) | — |

Rules: never use `border-decor` on a tappable control; never use `text-3` for anything a tired user must read to proceed; status colour always paired with icon+label (skill.md rule 5).

## 2. Typography

**Families.** Preferred look = Mobbin's "Saans" (variable, w100–900) **[V @font-face in CSS]**. Saans is a commercial/commissioned face — Mobbin's licence does not transfer to Kemist; obtaining it is a procurement decision, not a download. **Ship with free OFL stand-ins:** **Instrument Sans** (OFL, grotesque, closest character) for display/headings, **Inter** (OFL) acceptable as single-family fallback. Both SIL Open Font License 1.1 — include licence file in repo; **[A] verify current licence text at font-vendor page before shipping**. Fallback stack: `Instrument Sans, Inter, Roboto, sans-serif`. On Android, system Roboto is always present — test with it (low-end devices).

| Style | Size/Line | Weight | Tracking | Usage |
|---|---|---|---|---|
| Display | 32/38 | 700 | −0.5 | Splash wordmark headline, onboarding H1 |
| Title-1 | 24/30 | 700 | −0.3 | Screen titles (Login, OTP, Profile) |
| Title-2 | 20/26 | 600 | −0.2 | Card section heads, role names |
| Body-L | 18/26 | 400 | 0 | Onboarding body, key instructions (elderly default) |
| Body | 16/24 | 400 | 0 | Default body, inputs, buttons |
| Body-strong | 16/24 | 600 | 0 | Prices, totals, button labels |
| Caption | 14/20 | 400 | 0 | Helper text, timestamps |
| Micro | 12/16 | 600 | +0.4, uppercase | Badges/chips only — never essential info |

Rules: minimum 14sp everywhere; buttons 16sp/600; **tabular numerals** (`font-variant-numeric: tabular-nums`) for all ₦ prices, OTP, PIN, counts; allow 200% system font scale without truncation (Apple HIG Dynamic Type guidance https://developer.apple.com/design/human-interface-guidelines/accessibility **[V]**; M3 30-style scale reduced here deliberately https://m3.material.io/styles/typography/overview **[V]**). Line length ≤60 chars on tablets; never justify.

## 3. Spacing, radii, elevation, motion

- **Spacing (4pt grid):** 4, 8, 12, 16, 20, 24, 32, 40. Screen horizontal padding **20dp**; card padding 16dp; section gap 24dp; input vertical rhythm 16dp. (Mobbin container padding 20px base **[V from HTML class `--container-x-padding:20px`]**.)
- **Radii:** buttons/inputs/chips **999 (pill)**; product & pharmacy cards **24dp** (Mobbin `rounded-24` **[V]**); sheets top 24dp; small elements 12dp; badges 999.
- **Elevation:** flat by default (border-decor 1dp). Card shadow `0 2px 12px rgba(20,20,20,0.08)`; sheet/dialog `0 12px 80px rgba(20,20,20,0.16)` (Mobbin `--shadow-value:0 12px 80px #00000029` **[V]**, softened alpha for low-end GPUs **[A]**); dropdown `0 8px 24px rgba(20,20,20,0.12)` (Mobbin **[V]** pattern).
- **Motion:** 150ms press/hover, 250ms sheet/screen transitions, easing `cubic-bezier(0.33,1,0.68,1)` (Mobbin header curve **[V]**). **Reduced motion** (system): all transitions become 0ms opacity or instant; carousels stop auto-advancing (Mobbin CSS has explicit `prefers-reduced-motion` blocks **[V]**; WCAG 2.3.3 https://www.w3.org/TR/WCAG22/ **[V]**).

## 4. Component specs

**Buttons.** Height 52dp (primary, full-width in entry flow), pill radius, 16/600. Variants: *Primary* ink fill/white text; *Brand* blue fill/white text (verified states only); *Secondary* paper fill, ink text, 1.5dp `border-control`; *Ghost* no fill, blue text (links-in-button); *Destructive* danger fill/white text. States: default, pressed (fill darkens 8%), disabled (canvas fill, text-3, not tappable, still announced), loading (spinner 16dp + label "Sending…", width fixed). Min tap height 48dp (skill rule 3; Apple 44pt floor https://developer.apple.com/design/human-interface-guidelines/buttons **[V]** — we exceed it). One primary per view.

**Inputs.** Label above (16/600 text-1), field 56dp tall, paper fill, 1.5dp `border-control`, radius 16dp, 16sp text, placeholder text-3 (never the only label). Helper 14sp text-2 below; error = danger icon + 14sp danger text + `border-control`→danger border; success tick blue. Phone field: locked `+234` prefix segment, numeric keyboard. All fields: TalkBack label = label+helper+state.

**Search bar.** 56dp pill, canvas fill, search icon 20dp, placeholder "Search medicine, pharmacy…", clear (×) button 48dp when text present, mic optional (omit v1). Recent searches list with clock icon; trending chips below.

**Cards.** *Product:* 24dp radius, paper, image 72×72 (1:1, radius 16) left or top in grid, name Body-strong 2-line clamp, strength/pack Caption text-2, price Body-strong tabular + pharmacy Caption, Rx badge (amber-tint, "Rx" + "Prescription needed") when POM, Add button (ink pill 44dp) bottom-right — Add disabled for POM without prescription (opens upload flow instead). *Pharmacy:* logo/initial tile, name Title-2, pharmacist-in-charge + "Licensed" blue tick Caption, area + delivery time, distance. *Order:* status chip top-right, items summary, total tabular, CTA per state ("Track", "Buy again", "Upload prescription").

**Badges/status chips.** Pill, 12/600 uppercase or 14/600, always icon(16dp)+label: *Grey* "Pending review" (clock, canvas bg, text-2); *Amber* "Prescription needed" ( Rx/alert icon); *Blue* "Pharmacist checking" (shield-check); *Green* "Approved / Delivered" (check); *Red* "Action needed" (alert-circle). Colour never sole carrier (WCAG 1.4.1 **[V]**).

**Bottom tab bar.** 68dp + safe-area, paper, top border-decor; 4 tabs max per role (Customer: Home, Search, Orders, Account; Rider: Jobs, Deliveries, Earnings, Account; Seller: Orders, Products, Earnings, Account) — icon 24dp + label Micro is too small: use 12sp/600 labels, selected = ink + filled icon + dot indicator, unselected text-2. Badge count on Orders/Jobs.

**Sheets/Toasts/Dialogs.** Bottom sheet: 24dp top radius, drag handle, title Title-1, content, sticky bottom actions. Toast: ink fill, white 14sp, icon+text, max 2 lines, 4s, never sole carrier of critical info. Dialog: centred card 24dp radius, Title-1 + Body + [Cancel ghost][Confirm primary]; destructive confirm in danger.

**Skeletons.** Canvas blocks radius 12–24, pulse 1.5s (Mobbin `.loading-skeleton` 1.5s pulse **[V]**; disable pulse under reduced motion). Show after 300ms delay to avoid flicker.

**OTP input.** Six 52×60dp boxes, radius 16, 1.5dp border-control, 24sp tabular centre text, auto-advance + backspace-to-previous, paste fills all, autofill from SMS where Android supports it, error shake disabled under reduced-motion (use danger border + message instead). Resend link disabled with countdown text "Resend in 0:23".

**PIN pad (handoff).** Customer side: 4 large dots + shown PIN in a dashed-border card (merchant copy-proof), "Show rider this code" — never auto-expiring mid-handoff. Rider side: numeric keypad 72dp keys, 48dp+ targets, big Confirm.

## 5. Entry screens (build-ready)

Shared chrome: status bar default; top area 20dp padding; primary CTA pinned above keyboard/safe-area; back button 48dp when not first screen. Copy tone: plain, warm, Nigerian English, no medical jargon unexplained.

**S1 Splash.** Layout: centred Kemist wordmark (Display 32/700 ink) + tagline Body text-2 "Medicine, delivered by real pharmacies" + small green cross mark. No buttons, no permission asks. Auto-advance ≤1.2s once app ready (returning user → role home; new → S2). Asset: vector only (no photo). A11y: decorative logo hidden from TalkBack; screen title announced.

**S2 Onboarding (3 cards).** Each: large simple illustration/icon (96dp), Title-1, Body-L 2–3 lines, dots indicator, top-right "Skip" ghost (48dp). Content per skill.md §2. CTA bottom: "Continue" ink pill → next card; last card CTA "Get started" → S3. Swipe allowed but buttons always work (unwell users). State: none persistent except "seen" flag. A11y: each card is one heading + text for TalkBack; swipe alternative explained.

**S3 Role selection.** Title-1 "How will you use Kemist?" + Body text-2 "Choose one — you can switch later in Account after verification." Three radio-cards (min 88dp tall): icon 28dp [cart / storefront / bike], Title-2 name, Caption promise + "You'll need: …". Selected = ink 2dp border + blue check. CTA "Continue" disabled until selection → S4. Error state: none (Continue simply disabled with helper "Select an option to continue" Caption text-2 when tapped-disabled-area? Better: keep enabled and show helper on tap — WCAG-friendly). A11y: radiogroup semantics, arrow-key/TalkBack adjustable.

**S4 Login (phone).** Title-1 "Enter your phone number", Body text-2 "We'll send a code by SMS. This is how you sign in." Phone input (above spec, +234 locked). Helper: "Use the number on your delivery phone." CTA primary "Send code" (disabled until 10-digit local valid; invalid → danger helper "Enter a valid Nigerian number"). Secondary ghost: "Use a different role?" → back to S3. Loading: button spinner "Sending…". Error (network): toast + inline danger "Couldn't send. Check your connection and try again." with Retry. A11y: input type phone, autofill tel-national.

**S5 OTP.** Title-1 "Enter the code", Body: "We sent a 6-digit code to **0803 ••• 4567**. It expires in 10 minutes." OTP input (above). Helper row: "Didn't get it?" + Resend (30s countdown) + "Wrong number?" ghost → S4. Auto-submit on 6th digit. Errors: wrong code → danger "That code isn't right. Try again." (clears boxes, focus first); expired → "This code has expired." + resend highlighted; too many attempts → cooling dialog with support phone. A11y: boxes one TalkBack stop with value announcement per box; live-region announces success/failure (WCAG 4.1.3 **[V]**).

**S6 Profile basics.** Title-1 "Almost done", Body text-2 "So pharmacies and riders can reach you." Fields: Full name (text, required), Delivery area (single-select chips: Lagos zones/Abuja zones + "Other" → waitlist path per eligibility), optional "Anything the rider should know?" (later, in address book — do not cram here). Consent checkbox (unticked, 48dp row): "I agree to Kemist using my phone number and health information to fulfil my orders, as described in the Privacy Notice." + link (blue) opens privacy sheet. CTA "Continue" validates: name ≥2 words friendliness, area selected, consent ticked — errors are specific danger helpers, focus moves to first error. Success → role home (S3 choice) + first-run coachmark for rider/seller verification (document upload) only after seeing home. A11y: stack order = visual order; error summary announced.

Role homes (summary): *Customer* — greeting + delivery-area chip, search bar, "Upload prescription" hero card (blue-tint), categories row, product grid, persistent emergency footer link. *Rider* — online toggle, earnings today (₦ tabular), next-job card, job list. *Seller* — orders queue (urgency sorted), new-order alerts, stock toggles, payout card. All reuse §4 components; no role gets a custom button style.

## 6. Accessibility checklist (testable)

☐ All text ≥4.5:1 (7.0:1 for text-2 usage verified), large text ≥3:1, controls ≥3:1 non-text (WCAG 1.4.3/1.4.11 https://www.w3.org/TR/WCAG22/) ☐ Touch targets ≥48dp ☐ 200% font scale: no clipped buttons/labels ☐ TalkBack pass: every screen completable eyes-free, headings navigable ☐ Focus visible: blue ring on all focusables, never obscured (WCAG 2.4.11 **[V]**) ☐ Errors in text+icon, not colour only (1.4.1/3.3.1) ☐ Reduced-motion: no auto-play/carousel movement ☐ Orientation: works portrait; landscape not broken ☐ OTP usable with switch/keyboard, no timed lockout without recovery (3.3.8) ☐ Colour-blind check: status chips distinguishable by icon+label.

## 7. Performance budgets (low-end Android / 3G) — normative targets **[A, set by this spec]**

Cold start to interactive ≤2.5s on 2GB Android over 3G throttling; entry-flow images vector/WebP ≤50KB each, product thumbnails ≤30KB (placeholder colour while loading); APK initial download ≤15MB, fonts subset (latin + ₦ glyph) ≤120KB total, variable font preferred; no autoplay video anywhere; API payloads paginated (≤20 products/page); skeletons shown client-side instantly (no network wait to first paint); forms survive process death (drafts in local storage); test on Android Go-class device/emulator with CPU throttling before release.

## 8. Sources used

Mobbin Hims page https://mobbin.com/apps/hims-ios-c234e7b0-5f25-42c5-8ab2-ba6af5c872b5/76d497b8-3cd2-443c-ba1a-d11efc9f1346/screens + CSS https://mobbin.com/_next/static/immutable/chunks/33jhw5iriwz8o.css and …/0j-h22__gpjt3.css **[V]**; https://www.w3.org/TR/WCAG22/ **[V]**; https://developer.apple.com/design/human-interface-guidelines/accessibility + /buttons **[V via mirror]**; https://m3.material.io/styles/typography/overview + /components/buttons/overview **[V via mirror]**; https://www.capsule.com/, https://www.alto.com/, https://pharmacy.amazon.com/, https://medplusnig.com/, https://mydawa.com/, https://paystack.com/docs/payments/ **[V]** (see skill.md §11).

## 9. Could not verify

1. **Any Hims screen content** — Mobbin renders screens client-side behind subscription **[V-blocked]**; all Hims onboarding/quiz/paywall claims in skill.md are labelled hypotheses **[A]**.
2. **GoodRx** — 403 bot wall on direct and mirrored fetch **[U]**; price-comparison pattern is inference.
3. **Ro** — /how-it-works 404; homepage pattern only **[U/A]**.
4. **Paystack channel specifics** (transfer account provisioning, USSD codes) — channel docs page 403 **[U]**; checkout order comes from the product brief.
5. **NDPA/PCN/NAFDAC primary texts** — NDPC 403; regulatory section needs Nigerian counsel sign-off **[U]**.
6. **mPharma** — domain unresolved via reader; not characterised **[U]**.
7. **Instrument Sans / Inter OFL status** — widely known OFL **[A]**; verify licence files at build.
8. **Exact contrast ratios marked ≈** — hand-computed; re-verify numerically at build **[A]**.
