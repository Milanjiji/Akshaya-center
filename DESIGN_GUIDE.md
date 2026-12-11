# Akshaya Centre — Design System Guide (v1.0)

> **Strict Rule:** All new pages must use only components and tokens from the design system. Missing elements are added to the design system (`/design-system`) first, then used.

Live showcase route: `/design-system` (excluded from main navigation and search indexing).

---

## 1. Design Tokens (`styles/tokens.css`)

All colours, fonts, spacing, radii, shadows, and motion timings are defined in `styles/tokens.css` and mapped to Tailwind CSS utilities in `app/globals.css`. **Never use hard-coded hex values or arbitrary pixel values inside components.**

### Colours
- **Primary Scale:** `--color-primary-50` (`#EEF5FF`) through `--color-primary-900` (`#0E2350`), with `--color-primary-500` (`#2F6FEB`) as main brand blue.
- **Brand Anchors:** `--color-navy` (`#0B1A33`) for dark buttons and headings; `--color-accent` (`#12B5CB`) sparingly for badge dots and highlights.
- **Neutrals:** `--color-text` (`#0B1A33`), `--color-text-muted` (`#6B7A90`), `--color-text-subtle` (`#98A3B3`), `--color-border` (`#E3E9F2`), `--color-surface` (`#FFFFFF`), `--color-surface-alt` (`#F6F8FB`).
- **Semantic:** `--color-success` (`#16A34A` / bg `#EAF7EE`), `--color-warning` (`#D97706` / bg `#FEF5E7`), `--color-error` (`#DC2626` / bg `#FDECEC`), `--color-info` (`#2F6FEB` / bg `#EEF5FF`).

### Typography
- **English:** `Plus Jakarta Sans` (`--font-sans`), fallback `Manrope`.
- **Malayalam:** `Noto Sans Malayalam` (`--font-malayalam`, `.font-malayalam`).
- **Scale Classes:** `.ds-display`, `.ds-h1`, `.ds-h2`, `.ds-h3`, `.ds-h4`, `.ds-h5`, `.ds-body-l`, `.ds-body`, `.ds-small`, `.ds-caption`, `.ds-overline`.

### Spacing, Layout & Radii
- **Spacing:** `4, 8, 12, 16, 24, 32, 48, 64, 96, 128px` (`--space-1` to `--space-32`).
- **Layout:** `.ds-container` (`1200px` max-width, `24px` side padding), `.ds-section` (`96px` desktop / `64px` mobile vertical padding).
- **Radii:** `--radius-sm` (`8px`), `--radius-md` (`16px`), `--radius-lg` (`24px`), `--radius-pill` (`999px`).
- **Shadows:** `--shadow-sm`, `--shadow-md` (use sparingly; prefer tints and borders).
- **Motion:** `200ms` (`--duration-fast`) for hovers, `300ms` (`--duration-base`) for accordions/modals.

---

## 2. Reusable Components

### Core UI (`components/ui/`)
- **`Button.tsx`** — `Button`, `ButtonLink`: Variants `primary` (navy pill + white arrow circle), `secondary`, `outline`, `ghost`, `icon`, `outline-pill`. Sizes `sm`, `md`, `lg`. Supports `loading`, `disabled`. Use one `primary` CTA per section.
- **`Badge.tsx`** — `SectionBadge` (dot + label above headings), `StatusBadge` (`success`, `warning`, `error`, `info`, `primary`, `accent`), `ApplicationStatusBadge` (`Submitted`, `Under Review`, `Documents Needed`, `Processing`, `Completed`, `Rejected`), `CounterBadge`.
- **`Typography.tsx`** — `Heading`, `TwoToneHeading` (dark primary + muted continuation), `Text` (supports `malayalam` prop).
- **`Card.tsx`** — `ServiceCard`, `FeatureCard`, `StatBlock`, `ImageCard` (`rect`, `circle`, `arch`), `ProjectCard` (hover `"View"` button), `VideoCard` (centred play button), `TestimonialCard`, `FeeCard`, `InfoCard`, `AnnouncementCard`.

### Forms (`components/ui/Input.tsx`)
- `FormField`, `Input`, `PhoneInput` (`+91` prefix), `PasswordInput` (show/hide), `Textarea`, `Select`, `SearchableSelect`, `Checkbox`, `Radio`, `ToggleSwitch`, `FileUpload` (supports `multiple` + `onFilesSelected` for controlled multi-file selection), `OtpInput` (6-box), `SearchBar` (pill). Always place labels above inputs—never use floating labels.

### Navigation (`components/ui/Navigation.tsx`)
- `Navbar` (floating `--color-primary-100` pill bar, dropdown, language toggle, full-height mobile slide-in drawer), `MobileBottomBar` (sticky 3-button mobile-only action bar), `AdminShell` (prototype banner, desktop sidebar, mobile drawer, top bar), `Breadcrumbs`, `Tabs` (pill style, optional `scrollable`), `Pagination`, `Footer` (collapsible mobile accordions).

### Feedback & Overlays (`components/ui/Feedback.tsx`)
- `Alert` (4 semantic types), `Toast`, `Modal`, `Tooltip`, `ProgressBar`, `Stepper`, `Spinner`, `Skeleton`, `EmptyState`.

### Data Display (`components/ui/DataDisplay.tsx`)
- `DataTable`, `IconList`, `Accordion` (white collapsed cards, `--color-primary-100` active card with outline pill CTA), `Avatar`, `AvatarStack`, `Divider`.

### Section Patterns (`components/patterns/SectionPatterns.tsx`)
- `HeroPattern`, `SplitSectionPattern`, `CenteredHeadingBlock`, `FeatureGridPattern`, `AccordionImageSplit`, `TrustStripPattern`, `CtaBannerPattern`.
