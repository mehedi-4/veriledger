---
name: "VeriLedger"
description: "Swiss federal registry and notary-stamp design system for institutional academic credential issuance and instant cryptographic verification."
colors:
  institutional-cobalt: "#164A8A"
  institutional-cobalt-deep: "#10386B"
  forest-slate: "#142925"
  forest-slate-elevated: "#1B3631"
  forest-slate-control: "#1D3B35"
  forest-slate-active: "#21423B"
  notary-brass: "#9A7B3B"
  notary-gold: "#E3C88B"
  verdict-emerald: "#0F6B43"
  verdict-emerald-tint: "#EAF6F0"
  verdict-emerald-rule: "#B8DFCA"
  caution-amber: "#9A5B0B"
  caution-amber-tint: "#FDF5E7"
  caution-amber-rule: "#EBD1A0"
  revoked-crimson: "#B42318"
  revoked-crimson-tint: "#FEF1F0"
  revoked-crimson-rule: "#F3C1BC"
  architectural-bone: "#F7F6F2"
  pure-vellum: "#FFFFFF"
  parchment-inset: "#FAF9F5"
  parchment-subtle: "#EFEDE6"
  ink-charcoal: "#171C1A"
  ink-graphite: "#4A524F"
  ink-pewter: "#666E6A"
  rail-silver: "#C9D6D2"
  hairline-stone: "#DCD9D0"
  hairline-linen: "#EAE7DF"
  border-taupe: "#C4BFB2"
typography:
  display:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.5
    letterSpacing: "0em"
  body:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: "0em"
  label:
    fontFamily: "Public Sans, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.025em"
  mono:
    fontFamily: "JetBrains Mono, ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: "0em"
    fontFeature: "\"tnum\""
  diploma-serif:
    fontFamily: "Source Serif 4, Georgia, \"Times New Roman\", serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0em"
rounded:
  sm: "0.25rem"
  md: "0.375rem"
  lg: "0.5rem"
  full: "9999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.25rem"
  xl: "1.5rem"
  2xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.institutional-cobalt}"
    textColor: "{colors.pure-vellum}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.institutional-cobalt-deep}"
  button-secondary-dark:
    backgroundColor: "{colors.forest-slate}"
    textColor: "{colors.pure-vellum}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-secondary-dark-hover:
    backgroundColor: "{colors.forest-slate-control}"
  button-outline:
    backgroundColor: "{colors.pure-vellum}"
    textColor: "{colors.ink-charcoal}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-outline-hover:
    backgroundColor: "{colors.parchment-inset}"
  button-danger:
    backgroundColor: "{colors.revoked-crimson}"
    textColor: "{colors.pure-vellum}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "6px 12px"
  card-surface:
    backgroundColor: "{colors.pure-vellum}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.lg}"
    padding: "20px"
  card-inset:
    backgroundColor: "{colors.parchment-inset}"
    textColor: "{colors.ink-charcoal}"
    rounded: "{rounded.md}"
    padding: "14px"
  input-field:
    backgroundColor: "{colors.pure-vellum}"
    textColor: "{colors.ink-charcoal}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  nav-rail:
    backgroundColor: "{colors.forest-slate}"
    textColor: "{colors.architectural-bone}"
    height: "64px"
  nav-link-active:
    backgroundColor: "{colors.forest-slate-active}"
    textColor: "{colors.pure-vellum}"
    typography: "{typography.body}"
    rounded: "{rounded.md}"
    padding: "6px 10px"
  badge-valid:
    backgroundColor: "{colors.verdict-emerald-tint}"
    textColor: "{colors.verdict-emerald}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-warn:
    backgroundColor: "{colors.caution-amber-tint}"
    textColor: "{colors.caution-amber}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  badge-danger:
    backgroundColor: "{colors.revoked-crimson-tint}"
    textColor: "{colors.revoked-crimson}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
---

# Design System: VeriLedger

## Overview

**Creative North Star: "The Swiss Federal Registry & Notary Stamp"**

VeriLedger treats academic credential verification as an official civic and legal bench rather than a speculative Web3 application. Every page pairs an authoritative Forest Slate (`#142925`) institutional top rail with calm Architectural Bone (`#F7F6F2`) grounds and crisp Pure Vellum (`#FFFFFF`) working planes separated exclusively by `1px` stone hairlines. Information density is deliberate and structured: operational ledgers, smart-contract telemetry, and cryptographic proof tables live inside restrained bordered frames where typography, alignment, and semantic stamp color carry all hierarchy.

The system explicitly rejects dark-mode neon crypto aesthetics, decorative KPI card grids, floating box shadows, and uppercase eyebrow kickers above section headlines. While the early direction brief anticipated Work Sans as an option alongside Public Sans, the built codebase standardizes on Public Sans across all UI surfaces, pairs it with JetBrains Mono for cryptographic identifiers and inline contract references, and scopes Source Serif 4 strictly to the formal Student Diploma Specimen preview.

**Key Characteristics:**
- Warm Architectural Bone (`#F7F6F2`) canvas anchored by a sticky `64px` Forest Slate (`#142925`) institutional navigation rail.
- Flat, zero-shadow elevation resolved through tonal surface stepping (`#F7F6F2` -> `#FFFFFF` -> `#FAF9F5`) and single `1px solid #DCD9D0` hairline borders.
- Restraint in primary action focus through Institutional Cobalt (`#164A8A`), paired with a strict three-state cryptographic verdict triad (Emerald, Amber, Crimson).
- Forensic typographic separation: Public Sans for institutional UI, JetBrains Mono with tabular numerals for hashes, Certificate IDs, and wallet/contract addresses, and Source Serif 4 reserved exclusively for certificate preview copy.
- Signature Tri-Check Cryptographic Seal Matrix comparing SHA-256 integrity, authorized signer identity, and on-chain revocation status in a single three-column horizontal strip.

## Colors

A disciplined civic-document palette built on warm archival neutrals, a deep forest-slate institutional anchor, a single cobalt action accent, and three tightly scoped semantic stamp triads.

### Primary
- **Institutional Cobalt** (`#164A8A`): Primary CTA buttons (`Open Verifier Desk`, `Verify on Blockchain`, `Sign in`, `Publish Certificate`), active verification bench tab indicators (`border-b-2`), primary focus-visible keyboard rings (`2px solid`), and interactive link accents.
- **Institutional Cobalt Deep** (`#10386B`): Hover state for primary cobalt buttons (`#164A8A` -> `#10386B`) to communicate crisp press readiness without shifting elevation.

### Secondary
- **Forest Slate** (`#142925`): Sticky institutional header rail, dark telemetry card header band, diploma specimen seal header, secondary dark action buttons (`Student Profile`, `Start Camera`), and text selection highlight background.
- **Forest Slate Elevated** (`#1B3631`): Inactive header chain-status badge background and hover fill for top-rail navigation items.
- **Forest Slate Control** (`#1D3B35`): Brand shield emblem container, header sign-out control background, and hover fill for secondary dark buttons.
- **Forest Slate Active** (`#21423B`): Active route navigation pill in the top rail and compact mobile role indicator pill.
- **Notary Brass** (`#9A7B3B`): `1px` perimeter stroke for the institutional shield emblem in the top rail and the university crest box inside the diploma preview.
- **Notary Gold** (`#E3C88B`): Shield icon highlight inside the top-rail notary emblem.

### Tertiary
- **Verdict Emerald** (`#0F6B43`): Valid credential verification headings, verified Tri-Check cell labels, matching SHA-256 digest highlights, active university authorization badges, and primary `Download Official PDF` actions.
- **Verdict Emerald Tint** (`#EAF6F0`): Status banner background, valid specimen header strip, and valid badge container background.
- **Verdict Emerald Rule** (`#B8DFCA`): `1px` perimeter and banner divider border pairing with Verdict Emerald Tint.
- **Caution Amber** (`#9A5B0B`): `NOT_FOUND` / `UNVERIFIED` verification verdict text, suspended or unverified issuer warnings, and pending authorization notices.
- **Caution Amber Tint** (`#FDF5E7`): Warning banner and unverified notice container background.
- **Caution Amber Rule** (`#EBD1A0`): `1px` perimeter border pairing with Caution Amber Tint.
- **Revoked Crimson** (`#B42318`): `REVOKED` and `TAMPERED` verification verdict headings, mismatched SHA-256 digest highlights, revocation callouts, and destructive confirmation controls (`Revoke`, `Confirm Revoke`, `Stop Camera`).
- **Revoked Crimson Tint** (`#FEF1F0`): Error, tampered, revocation, and offline chain alert backgrounds.
- **Revoked Crimson Rule** (`#F3C1BC`): `1px` perimeter border pairing with Revoked Crimson Tint.

### Neutral
- **Architectural Bone** (`#F7F6F2`): Global viewport body canvas (`--bg-canvas`), scrollbar track, and recessed code/hash inspection boxes inside cards.
- **Pure Vellum** (`#FFFFFF`): Primary working card planes, form inputs and select controls, footer strip, active tab surfaces, and outline button grounds.
- **Parchment Inset** (`#FAF9F5`): Secondary inset regions—Tri-Check matrix backdrop, operational workflow ledger, section header strips, and hover fill for outline buttons and clickable demo rows.
- **Parchment Subtle** (`#EFEDE6`): Inline code chips (`CertificateRegistry`), Certificate ID pills, and demo role tag containers.
- **Ink Charcoal** (`#171C1A`): Primary headings, body values, table cell leaders, and input text.
- **Ink Graphite** (`#4A524F`): Secondary descriptive prose, inactive tab labels, table metadata, and verification guidance copy.
- **Ink Pewter** (`#666E6A`): Field definitions (`<dt>`), timestamp/helper copy, muted table headers, and footer attribution.
- **Rail Silver** (`#C9D6D2`): Default inactive navigation link text over the Forest Slate (`#142925`) rail.
- **Hairline Stone** (`#DCD9D0`): Primary `1px` border delineating cards, inputs, tables, and matrix cell dividers.
- **Hairline Linen** (`#EAE7DF`): Soft `1px` interior horizontal dividers separating ledger rows, table rows, and card header/footer sections.
- **Border Taupe** (`#C4BFB2`): Higher-contrast `1px` stroke on secondary outline buttons (`University Issuer`, `Download QR PNG`) and `2px` dashed file dropzone borders at rest.

### Named Rules
**The Forensic Triad Rule.** Semantic verdict colors—Verdict Emerald (`#0F6B43`), Caution Amber (`#9A5B0B`), and Revoked Crimson (`#B42318`)—are reserved strictly for cryptographic verification outcomes, on-chain authorization status, and destructive revocation controls; never use them as decorative card backgrounds or marketing flourishes.

**The Institutional Signal Rule.** Institutional Cobalt (`#164A8A`) commands at most one primary action focal point per control cluster, keeping the warm Architectural Bone (`#F7F6F2`) and Pure Vellum (`#FFFFFF`) workspace calm and legible.

## Typography

**Display Font:** Public Sans (with `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallback)
**Body Font:** Public Sans (with `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` fallback)
**Label/Mono Font:** JetBrains Mono (with `ui-monospace, SFMono-Regular, Menlo, monospace` fallback)
**Diploma Specimen Font:** Source Serif 4 (with `Georgia, "Times New Roman", serif` fallback — scoped strictly to official certificate previews)

**Character:** Public Sans provides neutral, high-legibility civic clarity at tight weights and small table densities, while JetBrains Mono gives every SHA-256 digest, Ethereum address, and Certificate ID unmistakable character-width precision; Source Serif 4 appears exclusively inside the Student Diploma Specimen to evoke notarized academic paper.

### Hierarchy
- **Display** (`600` weight, `1.875rem` / `30px` scaling to `2.25rem` / `36px` at `640px`, `1.25` line-height, `-0.025em` tracking): Portal hero statement on the home launchpad (`src/app/page.tsx`).
- **Headline** (`600` weight, `1.25rem` / `20px`, `1.4` line-height, `-0.025em` tracking): Workspace identity headers across Verifier Desk, Student Wallet, University Registrar, Governance Admin, and Sign-In panels.
- **Title** (`600` weight, `1rem` / `16px`, `1.5` line-height, `0em` tracking): Brand wordmark, card group headings, and verification verdict banner titles.
- **Body** (`400`–`500` weight, `0.875rem` / `14px` default UI / `1rem` / `16px` hero lead paragraph constrained to `65ch` max width, `1.43`–`1.625` line-height): Narrative instructions, form controls, definition values, and verification table cells.
- **Label** (`600` weight, `0.75rem` / `12px`, `1.33` line-height, `0.025em` tracking on status stamps): Form field labels, `<dt>` definition terms, table headers, and uppercase status stamps (`VALID CREDENTIAL`, `REVOKED`, `TAMPERED DOCUMENT`, `UNVERIFIED`).
- **Monospace Proof** (`500` weight, `0.75rem` / `12px`, `1.33` line-height, `tabular-nums`): Certificate IDs (`CERT-2026-AIT-0001`), 64-character SHA-256 digests, contract/wallet addresses, transaction hashes, block heights (`#14`), and inline contract identifiers (`CertificateRegistry`, `verifyById()`).
- **Diploma Specimen** (`600` weight `1.875rem` / `30px` recipient name and `1.25rem` / `20px` degree title; `400` italic `0.875rem` / `14px` connective phrases): Scoped strictly inside the student certificate preview card.

### Named Rules
**The Cryptographic Monospace Rule.** Certificate IDs, SHA-256 digests, contract and wallet addresses, block heights, and smart-contract symbol names (`CertificateRegistry`, `verifyById()`) are rendered exclusively in JetBrains Mono with tabular numerals (`tnum`), while numeric counters and ISO dates use `tabular-nums` in Public Sans.

**The No-Eyebrow Headline Rule.** Page titles and section headings stand directly on their own merit without decorative uppercase kicker or eyebrow labels above the headline.

## Layout

All application views share a single centered operational column (`max-width: 1280px`) anchored beneath a sticky `64px` (`h-16`) Forest Slate top navigation rail and closed by a `1px` top-bordered `#FFFFFF` footer. Horizontal page gutters scale smoothly from `16px` (`1rem`) on mobile to `24px` (`1.5rem`) at `640px` (`sm`) and `32px` (`2rem`) at `1024px` (`lg`), with `28px` (`1.75rem`) vertical main padding.

Primary workflows arrange into a 12-column CSS grid at `1024px` (`lg`) with a consistent `24px` (`1.5rem`, `gap-6`) column gutter:
- **7 / 5 asymmetric split**: Home operational launchpad vs. live contract telemetry and demo role switcher (`page.tsx`); credential details vs. Ethereum proof anchor box (`VerificationResultCard.tsx`); Student credential list vs. specimen viewer (`5 / 7` in `student/page.tsx`, `university/page.tsx`, `admin/page.tsx`, and `DemoLoginPanel.tsx`).
- **Vertical section cadence**: `24px` (`1.5rem`) between workspace bands (`space-y-6`) and `32px` (`2rem`) between major home portal sections (`space-y-8`), maintaining a `4px` (`0.25rem`) base spacing rhythm across `8px`, `12px`, `16px`, `20px`, `24px`, and `32px` steps.
- **Responsive table collapse**: Multi-column registry tables display on `768px` (`md`) and wider viewports and collapse into stacked single-column item rows below `768px` so Certificate IDs and status stamps never clip horizontally.

## Elevation & Depth

VeriLedger is strictly a zero-shadow architectural system. No `box-shadow` or `drop-shadow` utilities exist anywhere in stylesheets or components; depth is conveyed solely through planar tonal stepping (`#F7F6F2` bone ground -> `#FFFFFF` primary working panels -> `#FAF9F5` inset matrices -> `#142925` dark institutional rail) bounded by crisp `1px solid` structural hairlines (`#DCD9D0`, `#EAE7DF`, `#C4BFB2`).

### Named Rules
**The Zero-Shadow Hairline Rule.** Surfaces carry zero box shadows (`box-shadow: none`) at rest or on hover; spatial hierarchy is established strictly through tonal stepping (`#F7F6F2` canvas, `#FFFFFF` working plane, `#FAF9F5` inset matrix) framed by `1px solid` hairline borders (`#DCD9D0`, `#EAE7DF`).

**The Focus-Outlines-Not-Glow Rule.** Keyboard focus states use a crisp `2px solid #164A8A` outline with a `2px` offset rather than blurred focus shadows.

## Shapes

Form language favors restrained, machined document corners over pill-shaped softness or harsh zero-radius brutalism:
- **Subtle tags & code chips (`4px` / `0.25rem` radius)**: Status stamps (`VALID`, `REVOKED`), inline monospace tokens, table pills, and sample ID quick-select chips.
- **Interactive controls & inset frames (`6px` / `0.375rem` radius)**: Primary/secondary/outline buttons, form inputs and `<select>` fields, navigation link pills, demo switcher buttons, and inset matrix containers.
- **Primary surface panels (`8px` / `0.5rem` radius)**: Top-level working cards, verification verdict panels, and PDF drag-and-drop upload zones (`2px dashed #C4BFB2` border shifting to `#164A8A` on `#EFF4FA` during active drag-over).
- **Beacon indicators (`9999px` full radius)**: Restricted exclusively to `6px` and `8px` circular live chain indicator dots inside `TopNav`.

Interior structure relies on `1px solid #EAE7DF` horizontal rules and `1px solid #DCD9D0` `divide-x` / `divide-y` partitions rather than nested drop shadows or thick borders.

## Components

### Buttons
Decisive, flat rectangular controls (`6px` / `0.375rem` radius, `14px` / `0.875rem` medium weight) with instant `150ms` color transitions and `50%`–`60%` opacity when disabled.
- **Shape:** Gently machined medium corners (`6px` / `0.375rem` radius).
- **Primary:** Institutional Cobalt (`#164A8A`) fill with Pure Vellum (`#FFFFFF`) text and `10px 16px` (`py-2.5 px-4`) padding; paired with `16px` leading SVG icon where contextual.
- **Hover / Focus:** Background shifts to Institutional Cobalt Deep (`#10386B`) on hover; keyboard focus shows a `2px solid #164A8A` outline with `2px` offset.
- **Secondary / Outline / Danger:** Secondary dark buttons (`Student Profile`, `Start Camera`) use Forest Slate (`#142925`) shifting to `#1D3B35` / `#1E3B35`; Outline buttons (`University Issuer`, `Download QR PNG`) use Pure Vellum (`#FFFFFF`) with `1px solid #C4BFB2` shifting to `#FAF9F5`; Destructive confirmation buttons use Revoked Crimson (`#B42318`) with `#FFFFFF` ink or tinted `#FEF1F0` / `#F3C1BC` outline triggers.

### Chips
High-contrast stamp badges and compact quick-action tokens that anchor cryptographic state and identifiers.
- **Style:** `4px` (`0.25rem`) radius, `1px solid` semantic border, `12px` (`0.75rem`) semibold text (`2px 8px` padding; `4px 10px` on verdict banner stamps).
- **State:** Valid (`#EAF6F0` fill, `#0F6B43` ink, `#B8DFCA` border), Unverified/Warn (`#FDF5E7` fill, `#9A5B0B` ink, `#EBD1A0` border), Revoked/Tampered (`#FEF1F0` fill, `#B42318` ink, `#F3C1BC` border), Monospace ID Tag (`#EFEDE6` fill, `#142925` ink, `#DCD9D0` border), and Sample ID quick-query chips (`#FAF9F5` shifting to `#EFEDE6`).

### Cards / Containers
Flat archival frames bounded by crisp hairlines with structured header and inset bands.
- **Corner Style:** `8px` (`0.5rem`) radius for outer surface cards; `6px` (`0.375rem`) radius for inset matrices and nested ledger frames.
- **Background:** Pure Vellum (`#FFFFFF`) outer containers over Architectural Bone (`#F7F6F2`) canvas; Parchment Inset (`#FAF9F5`) for matrix bands, header strips, and workflow ledgers; Forest Slate (`#142925`) header bar for Smart Contract Registry Telemetry.
- **Shadow Strategy:** None (`box-shadow: none`); relies exclusively on tonal plane stepping and border rules per The Zero-Shadow Hairline Rule.
- **Border:** Single `1px solid #DCD9D0` outer border with `1px solid #EAE7DF` horizontal row dividers.
- **Internal Padding:** `20px` (`p-5`) standard panel padding, expanding to `24px`–`32px` (`p-6 sm:p-8`) on the primary launchpad container; `14px`–`16px` (`p-3.5` / `p-4`) inside inset rows and matrix cells.

### Inputs / Fields
Clean white form fields with sharp stone boundaries and unclipped monospace support for Certificate IDs.
- **Style:** Pure Vellum (`#FFFFFF`) background, `1px solid #DCD9D0` border, `6px` (`0.375rem`) radius, `8px 12px` (`px-3 py-2`) padding, `#171C1A` ink, and `#5C6460` placeholder text (`opacity: 1`); search inputs include a `16px` `#666E6A` leading icon at `left: 12px`.
- **Focus:** `2px solid #164A8A` outline with `2px` offset (`:focus-visible`).
- **Error / Disabled:** Validation and submission errors render directly below the inputs in a `#FEF1F0` banner with `1px solid #F3C1BC` border and `#B42318` text; disabled upload/submit fields step down opacity cleanly.

### Navigation
Sticky `64px` (`h-16`) Forest Slate (`#142925`) top rail capped by a `1px solid #0E1E1B` bottom rule (`z-40`), uniting brand seal, primary workspace links, live Hardhat `#31337` block beacon, and signed-in participant profile.
- **Style & States:** Brand lockup pairs a `32px` (`w-8 h-8`) `#1D3B35` shield box bordered by Notary Brass (`#9A7B3B`) and a Notary Gold (`#E3C88B`) icon with `16px` semibold `VeriLedger` text. Primary nav links (`14px`, `500` weight, `6px 10px` padding, `6px` radius) display `#C9D6D2` ink at rest, `#1B3631` hover background, and `#21423B` active pill with `#FFFFFF` ink. Right rail displays a bordered chain status pill (`#1B3631` / `#2C554D` with `#43C78B` circular beacon when online; `#3B211E` / `#6E352F` with `#E25547` beacon when offline) alongside profile metadata or the `#164A8A` `Sign in` button. Below `1024px` (`lg`), primary links collapse into a full-width `#142925` drawer separated by `1px solid #24433D` rules while retaining a compact chain block pill and role tag in the bar.
- **Bench Method Tabs:** Horizontal tab bar (`Verify by Certificate ID`, `Verify by QR Code`, `Upload Certificate PDF`) on `#FAF9F5` background; active tab sits on `#FFFFFF` with `2px solid #164A8A` bottom underline and `#164A8A` text.

### Tri-Check Cryptographic Seal Matrix
VeriLedger's signature verification readout (`VerificationResultCard.tsx` and homepage specimen) presenting multi-factor cryptographic proof in one glanceable forensic frame.
- **Structure:** Outer `#FFFFFF` `8px`-radius card bordered by `1px solid #DCD9D0`, opening with an entrance `verdictReveal` animation (`180ms cubic-bezier(0.16, 1, 0.3, 1)` translating `4px` upward from `0.4` opacity, disabled under `prefers-reduced-motion: reduce`). Top semantic status banner (`VALID` Emerald, `NOT_FOUND` Amber, or `REVOKED`/`TAMPERED` Crimson) pairs an icon, verdict title, and right-aligned status stamp. Directly beneath lies the `#FAF9F5` three-column `divide-x` matrix inspecting `1. Document Integrity (SHA-256)`, `2. Authorized University Registry`, and `3. Ledger Revocation Status`, followed by side-by-side SHA-256 digest comparison (on PDF upload) and a `7 / 5` split between credential metadata and the `#FAF9F5` Ethereum Smart Contract Anchor block.

## Do's and Don'ts

### Do:
- **Do** anchor every workspace view beneath the sticky `64px` Forest Slate (`#142925`) navigation rail with live chain status (`Hardhat #31337`) and active participant role.
- **Do** bound working panels on the Architectural Bone (`#F7F6F2`) canvas with `1px solid #DCD9D0` hairline borders and zero box shadows.
- **Do** render every Certificate ID, SHA-256 file hash, contract or wallet address, and block number in `JetBrains Mono` (`12px` / `0.75rem`, `tabular-nums`).
- **Do** express verification results through the three-column Tri-Check Cryptographic Seal Matrix (`1. Document Integrity (SHA-256)`, `2. Authorized University Registry`, `3. Ledger Revocation Status`) on `#FAF9F5` inset ground beneath a semantic verdict banner.
- **Do** collapse multi-column registry tables into structured mobile cards below `768px` (`md`) so Certificate IDs and status stamps never clip horizontally.
- **Do** reserve `Source Serif 4` strictly for formal diploma preview copy inside the Student Credential Wallet rather than operational controls.

### Don't:
- **Don't** introduce dark-mode neon gradients, glassmorphic blurs, or fuzzy box shadows anywhere in the registry workspace.
- **Don't** place decorative uppercase eyebrow or kicker labels above page `<h1>` headlines or section titles.
- **Don't** add decorative KPI metric-card grids or crypto wallet connection modals; operational telemetry belongs inside the single bordered registry panel.
- **Don't** use `Verdict Emerald` (`#0F6B43`), `Caution Amber` (`#9A5B0B`), or `Revoked Crimson` (`#B42318`) outside genuine cryptographic verdicts, authorization states, or revocation controls.
- **Don't** mix serif display typography into forms, navigation rails, or verification tables.
