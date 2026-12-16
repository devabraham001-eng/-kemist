# Kemist — Builder Skill: UX Rules Distilled From Research

Audience: any agent/developer building Kemist screens. This file is the *why*. Exact tokens/components are in `design.md`. Every claim carries its source inline; **[V]** = verified by direct fetch, **[A]** = approximated/inferred, **[U]** = unverified (listed in design.md §12).

## 0. What the Mobbin Hims link actually yielded — read first

The required URL `https://mobbin.com/apps/hims-ios-c234e7b0-5f25-42c5-8ab2-ba6af5c872b5/76d497b8-3cd2-443c-ba1a-d11efc9f1346/screens` **[V]** returns a JS-rendered Next.js shell: `<main>` is empty in server HTML, screens load client-side and are subscription-gated. **No Hims screen pixels, onboarding order, quiz copy, or paywall layout could be extracted.** Do not let anyone claim otherwise.

What *was* reachable and verified: Mobbin's own shipped CSS (public static chunks served with that page):

- Saans variable font, weight range 100–900: `@font-face{font-family:saans; … font-weight:100 900}` — `https://mobbin.com/_next/static/immutable/chunks/33jhw5iriwz8o.css` **[V]**
- Token ramp in HSL: `--neutral-100: 0 0% 8%` (= #141414), `--blue-70: 216 100% 50%` (= #0066FF), `--blue-60: 212 100% 50%`; light theme `--text-link-primary: var(--blue-70)`, `--background-inverse: var(--neutral-100)`, `--border-primary: var(--neutral-100)` — `https://mobbin.com/_next/static/immutable/chunks/0j-h22__gpjt3.css` **[V]**
- Utilities present in the same chunk: `.rounded-24{border-radius:24px}`, `.h-44{height:44px}`, `.rounded-full`, focus ring `focus-visible:ring-[hsl(var(--blue-60)/50%)]`, shadows `--shadow-value:0 12px 80px #00000029`, `--shadow-dropdown-value:0 8px 24px #0000001f`, default transition `.15s cubic-bezier(.4,0,.2,1)`, `prefers-reduced-motion` blocks that kill animation **[V]**

**Cross-check verdict on prior Mobbin-site claims:** ink #141414 ✓ (neutral-100), blue #0066FF ✓ (blue-70 = link/brand token), 44px pill buttons ✓ (h-44 + rounded-full in markup), 24px card radius ✓ (rounded-24 exists), "Saans" ✓ commercial variable grot. All confirmed — but these are **Mobbin's marketing-site tokens, not Hims app screens [V]**. They are a starting palette, not evidence about Hims.

**Hims transferable patterns (from the brief's premise + general telehealth knowledge, [A] — treat as hypotheses to validate with a licensed Mobbin account):** one-question-per-screen intake, progress bar, large touch targets, reassuring clinician copy, single prominent CTA per screen. **Does NOT transfer to Kemist:** subscription/paywall framing (Kemist is pay-per-order + delivery fee), condition/quiz-led diagnosis funnels (Kemist must not diagnose; PCN pharmacists review, §10), US insurance copay language (Capsule/Alto/GoodRx all lead with insurance — irrelevant in Nigeria's mostly out-of-pocket market **[V]** from https://www.capsule.com/ and https://www.alto.com/), before/after imagery, discreet-packaging euphemisms.

## 1. Non-negotiable rules (numbered, testable)

1. **Phone-first auth only.** Login = Nigerian phone number → SMS OTP. No email/password. Test: no email field exists anywhere in entry flow. Rationale §4.
2. **One prominent CTA per screen**, ink-filled pill, verb-first label ("Send code", "Verify code"). Apple HIG: one/two prominent buttons max, style—not size—signals priority (https://developer.apple.com/design/human-interface-guidelines/buttons) **[V via text mirror]**.
3. **Every interactive target ≥48×48dp** (Material 3 / WCAG 2.2 AA target-size direction; Apple floor 44pt, we exceed it for elderly tremor). WCAG 2.2: https://www.w3.org/TR/WCAG22/ §2.5.8 **[V]**.
4. **Body text ≥16sp, nothing essential below 14sp.** Apple HIG default 17pt / minimum 11pt (https://developer.apple.com/design/human-interface-guidelines/accessibility) **[V]**; Kemist raises the floor for unwell/elderly users.
5. **No information by colour alone** — every status chip has icon + text label (WCAG 1.4.1, https://www.w3.org/TR/WCAG22/) **[V]**.
6. **Prescription-only (POM) items can never be bought without pharmacist-validated prescription.** UI must block, explain, and offer "Talk to a pharmacist" — never a greyed-out dead end. Regulatory basis §10.
7. **Prices always in ₦, tabular numerals, total (incl. delivery) visible before payment.** No drip pricing.
8. **Payment order at checkout: Bank transfer → Card → USSD**, preselecting the user's last successful method. Paystack channel set per brief; Paystack docs root verified https://paystack.com/docs/payments/ **[V]**, channel page itself 403'd **[U]**.
9. **Permissions asked in context, never at splash/onboarding.** Location at delivery-address step; camera at prescription-upload step; notifications after first order. §2.
10. **Offline/3G-resilient:** every async screen has skeleton + retry; forms persist drafts locally; no spinner-only dead ends. §10b budgets in design.md §11.
11. **Emergency escape on every screen:** persistent "Emergency? Call 112" reachable in ≤2 taps from customer home and order-tracking. (§10)
12. **Role is chosen before login, switchable later in Account only after identity verification.** No role picker inside OTP/profile steps.
13. **Reduced-motion respected** (system setting disables carousel/animation) — pattern verified in Mobbin CSS `prefers-reduced-motion` blocks **[V]**; WCAG 2.3.3/2.2.2 https://www.w3.org/TR/WCAG22/ **[V]**.
14. **No dark patterns** (§9): no pre-ticked consent, no fake countdowns, no hidden delivery fees, cancel = same tap-count as confirm.

## 2. Onboarding & permission timing

- **Pattern:** ≤3 onboarding cards (value → trust → how it works), each skippable, dots + "Skip" always visible. / **Why:** unwell users won't read a 6-card carousel; Capsule's entire pitch is three beats — sign up → schedule delivery → refills managed (https://www.capsule.com/) **[V]**; Alto/FuzeRx: transfer → schedule → support (https://www.alto.com/) **[V]**. / **Kemist:** Card 1 "Medicine delivered to your door" (Lagos/Abuja coverage stated honestly), Card 2 "Real pharmacists check every prescription", Card 3 "Pay by transfer, card or USSD". Skip goes straight to Role selection.
- **Permission timing:** request notification permission only after first successful order; location only when setting delivery area; camera only on Upload tap. Never bundle. / **Why:** Android will kill conversion if primed cold; also NDPA data-minimisation (§10). Sources: Apple HIG accessibility "familiar and consistent interactions" (https://developer.apple.com/design/human-interface-guidelines/accessibility) **[V]**; M3 foundations https://m3.material.io/ **[A — JS shell, content via mirror]**.
- **Eligibility honesty:** if device location/address is outside Lagos/Abuja zones, say so kindly with a "Notify me" option — do not fake a catalogue. MyDawa (Kenya) foregrounds "Choose location / Delivery to" before shopping (https://mydawa.com/) **[V]** — same sequencing, Nigerian scope. Note MyDawa is Kenyan, not Nigerian **[V]**; borrow pattern only.

## 3. Role selection

- **Pattern:** three large radio-cards (Customer / Sell medicines as a pharmacy / Deliver as a rider), icon + one-line plain-English promise + "what you'll need" (e.g. rider: phone + means of transport; seller: PCN licence). Single-select, Continue disabled until chosen. / **Why:** role drives the entire IA; mis-taps are the costliest error in a 3-role app. Apple HIG: use style not size for priority; keep options a coherent set (https://developer.apple.com/design/human-interface-guidelines/buttons) **[V]**. / **Kemist:** default-highlight Customer visually only (never pre-select sellers/riders into verification flows they didn't intend). Switching later lives in Account → "Switch role", gated on verification documents per role.

## 4. Phone-OTP auth (Nigerian specifics)

- **Pattern:** `+234` prefix locked, local format `0803…` accepted and normalised, big numeric keypad, paste-friendly 6-box OTP with auto-advance, resend countdown 30s, "Wrong number?" escape. / **Why:** phone is identity + delivery contact + payment/transfer name-check in Nigeria; email-first (MedPlus web still leads "Sign In / Register" generically, https://medplusnig.com/) **[V]** would exclude feature-phone-adjacent/shared-device users. Capsule/Alto assume US accounts/insurance — do not copy. / **Kemist:** OTP screen shows masked number being verified ("We sent a code to 0803 ••• 456"), supports SMS + voice fallback note, never locks user out permanently (max attempts → cooling message with pharmacist/support line). WCAG 3.3.8 Accessible Authentication (AA) — no cognitive-function-only tests (https://www.w3.org/TR/WCAG22/) **[V]**.
- **Cost guardrail [A]:** SMS OTP on patchy 3G — show "Sent — check SMS" state instantly on request dispatch, allow re-entry to same screen after app kill (draft persists, rule 10).

## 5. Trust & safety

- **Pattern:** named-pharmacist trust signals at point of need: "Licensed pharmacist" + PCN/Nafdac badges on pharmacy cards, "Checked by Pharmacist [Name]" on order confirmation. / **Why:** MedPlus Nigeria leads its header with "NAFDAC-Approved Products Only" + "Licensed Pharmacists On Call" (https://medplusnig.com/) **[V]** — the local trust vocabulary. Capsule: "Privately chat or text with our expert pharmacists" **[V]** https://www.capsule.com/; Amazon Pharmacy: "Pharmacists on call 24/7" + privacy promise (https://pharmacy.amazon.com/) **[V]**. / **Kemist:** every seller card shows pharmacist-in-charge name + licence status; every POM order shows reviewing pharmacist before dispatch. Never invent ratings volume.
- **Privacy copy in plain English,** one line at upload/payment: "Your prescription is seen only by the pharmacy treating your order." Amazon's "We'll never share your personal health data … without clear permission" (https://pharmacy.amazon.com/) **[V]** is the tone model; NDPA duties §10.

## 6. Prescription upload → pharmacist review

- **Pattern:** Upload (camera/gallery) → crop/retake guidance with legibility tips → "Pharmacist reviewing" status with expected wait → approve / query (chat) / reject-with-reason states. MedPlus exposes "Upload Prescription" as a top-level nav item (https://medplusnig.com/prescription) **[V]**; Capsule coordinates transfer with doctor/pharmacy instead (https://www.capsule.com/how-it-works) **[V]**. / **Kemist:** marketplace twist — customer uploads once; the *chosen/assigned* pharmacy's pharmacist reviews; queries come back as in-app chat, not phone calls. States must be icon+label+colour (rule 5). Blur/unreadable → specific retake hint ("Move closer — edges are cut off"), max 3 retakes then "Talk to pharmacist" phone option. Never auto-approve POM by pattern-matching.

## 7. Search & product listing

- **Pattern:** search-first home, recent/trending chips, category tiles in Nigerian vocabulary (Antimalaria, Pain Relief, Cough/Cold — MedPlus category list, https://medplusnig.com/) **[V]**; product card = photo, generic name + brand, strength/pack, ₦ price, pharmacy name, POM/Rx badge. / **Why:** Nigerians search symptoms/brands in local terms; MyDawa shows "Recent Searches / Trending Searches" in its search sheet (https://mydawa.com/) **[V]**. GoodRx's core lesson (price comparison across pharmacies) **[A — site bot-walled, unverified]** maps to Kemist: show same medicine from nearby pharmacies side-by-side with delivery fee each — marketplaces must not hide seller identity. / **Kemist:** POM items display price only after prescription step? No — display price + "Prescription required" badge; Add-to-basket for POM allowed only paired with prescription upload (rule 6).

## 8. Checkout & Nigerian payments

- **Pattern:** order summary (items, delivery fee, total ₦) → address/area confirm → payment method radio-list ordered transfer/card/USSD → Paystack sheet → verify-on-server → confirmation with order code. Paystack supports accept-payments + verify flow (https://paystack.com/docs/payments/) **[V]**; split payments exist for marketplace payouts (same URL nav) **[V]**. / **Why:** bank transfer is the trust-default for many Nigerian buyers (account name + amount checkable); card fails often on 3G/OTP; USSD needs no data. Order per brief; preselect last-used. **Never** show "Pay" before total is final. Transfer flow must show bank name, account number (copy button), exact amount, reference, and a countdown — and poll verification, with manual "I've sent it" + receipt upload fallback **[A — standard Paystack dedicated-virtual-account pattern; channel page 403 so label approximated]**.

## 9. Tracking, PIN handoff, rider & seller patterns; anti-patterns

- **Tracking/PIN:** status timeline (Confirmed → Pharmacist checked → Packed → Rider picked up → On the way → Delivered) + 4-digit handoff PIN shown only to customer, rider enters it at door. No live-map dependency (patchy data): text-status-first, map optional/low-data tile. / **Why:** PIN prevents diverted POM; timeline beats map on 3G.
- **Rider home:** big "Go online" toggle, today's earnings ₦, new-offer card with pickup→dropoff distance + pay, Accept ≥56dp, navigate/call buttons thumb-zone. **Seller dashboard:** orders queue sorted by urgency, stock toggle, earnings + payout state. Both reuse the same components (design.md) — one app, three skins.
- **Anti-patterns banned:** pre-ticked marketing consent; "Only 2 left!!" fake urgency; subscription pre-selection (Hims/Capsule refill auto-enrol **[A]** — Kemist refills are opt-in per order); making cancel harder than confirm; hiding delivery fee until payment; wildlife-photo stock (Hims-style lifestyle imagery [A]) in place of real product photos. WCAG 3.3.4 error prevention for legal/financial (https://www.w3.org/TR/WCAG22/) **[V]**.

## 10. Regulatory & consent obligations (Nigeria) — confirm with counsel before launch

- **NDPA (Nigeria Data Protection Act 2023):** collect minimum data, explicit consent for health data, purpose-limited (prescription shown only to fulfilling pharmacy), breach/contact route in-app. NDPC site returned 403 on fetch **[U]** — obligations here are from brief + general NDPA knowledge; **verify with Nigerian counsel**, do not treat as legal advice.
- **PCN (Pharmacists Council of Nigeria):** dispensing only via licensed pharmacists/premises; seller onboarding must collect/verify PCN licence + superintendent pharmacist; POM dispensing only on valid prescription reviewed by pharmacist (market norm evidenced by MedPlus "Licensed Pharmacists On Call", https://medplusnig.com/ **[V]**; PCN primary source **[U]**).
- **NAFDAC:** only registered products; seller listings need NAFDAC reg. numbers for POM; "counterfeit/fake, we refund" promise is both trust-copy and legal exposure — only claim with a working returns path. (MedPlus header claim **[V]**.)
- **Emergency:** Nigeria emergency number 112 (per brief). Persistent, plain: "Emergency? Call 112. Kemist cannot help in an emergency." Never buryable under a paywall or OTP wall. Also show nearest-hospital prompt on severe-symptom searches **[A]** — copy approved by a pharmacist, never auto-diagnose.
- **Consent:** unticked-by-default toggles; separate consents for (a) health-data processing, (b) marketing messages; withdrawal path in Account. WCAG 3.3.1–3.3.4 error identification/prevention (https://www.w3.org/TR/WCAG22/) **[V]**.

## 10b. Accessibility (elderly/unwell) & low-end rules — summary

Elderly/unwell = default-large text, 48dp targets, single-column, high contrast (§1 rules 3–5), plain words ("Talk to a pharmacist" not "Consult"), forgiving forms (drafts saved, errors in words not red-only). System font-scale up to 200% must not break layout (Apple HIG: support enlargement to 200%, https://developer.apple.com/design/human-interface-guidelines/accessibility **[V]**; WCAG 1.4.4/1.4.10 **[V]**). Low-end: budgets and rules are normative in design.md §11 (image weight, skeleton-first, no autoplay video, works on 2GB Android). Material 3 type scale (30 styles, variable fonts) https://m3.material.io/styles/typography/overview **[V via mirror]** — Kemist adopts a reduced 8-step scale (design.md §3) instead of all 30.

## 11. Sources actually used

Mobbin Hims URL + CSS chunks (33jhw5iriwz8o.css, 0j-h22__gpjt3.css) **[V]**; https://www.capsule.com/ + /how-it-works **[V]**; https://www.alto.com/ (Alto now FuzeRx) **[V]**; https://pharmacy.amazon.com/ **[V]**; https://medplusnig.com/ **[V]**; https://mydawa.com/ **[V]**; https://paystack.com/docs/payments/ **[V]**; https://www.w3.org/TR/WCAG22/ **[V]**; https://developer.apple.com/design/human-interface-guidelines/accessibility + /buttons **[V via text mirror]**; https://m3.material.io/styles/typography/overview + /components/buttons/overview **[V via mirror]**. Blocked/unverified: GoodRx (403 bot wall), Ro how-it-works (404), Paystack payment-channels (403), NDPC (403), mPharma (domain unresolved) — see design.md §12.
