"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  Bell,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  FileText,
  Globe,
  HelpCircle,
  Home,
  Info,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  ApplicationStatusBadge,
  CounterBadge,
  SectionBadge,
  StatusBadge,
} from "@/components/ui/Badge";
import { Heading, Text, TwoToneHeading } from "@/components/ui/Typography";
import {
  Checkbox,
  FileUpload,
  Input,
  OtpInput,
  PasswordInput,
  PhoneInput,
  Radio,
  SearchableSelect,
  SearchBar,
  Select,
  Textarea,
  ToggleSwitch,
} from "@/components/ui/Input";
import {
  AnnouncementCard,
  FeeCard,
  FeatureCard,
  ImageCard,
  InfoCard,
  ProjectCard,
  ServiceCard,
  StatBlock,
  TestimonialCard,
  VideoCard,
} from "@/components/ui/Card";
import {
  Breadcrumbs,
  Footer,
  MobileBottomBar,
  Navbar,
  Pagination,
  Tabs,
} from "@/components/ui/Navigation";
import {
  Alert,
  EmptyState,
  Modal,
  ProgressBar,
  Skeleton,
  Spinner,
  Stepper,
  Toast,
  Tooltip,
} from "@/components/ui/Feedback";
import {
  Accordion,
  Avatar,
  AvatarStack,
  DataTable,
  Divider,
  IconList,
} from "@/components/ui/DataDisplay";
import {
  AccordionImageSplit,
  CenteredHeadingBlock,
  CtaBannerPattern,
  FeatureGridPattern,
  HeroPattern,
  SplitSectionPattern,
  TrustStripPattern,
} from "@/components/patterns/SectionPatterns";
import { SectionTitle, ShowcaseBlock } from "./ShowcaseHelpers";

const PRIMARY_SCALE = [
  { step: "50", token: "--color-primary-50", hex: "#EEF5FF", usage: "Section tint / hero background", bg: "bg-primary-50", darkText: true },
  { step: "100", token: "--color-primary-100", hex: "#DCEAFE", usage: "Navbar, active accordion, logo pills", bg: "bg-primary-100", darkText: true },
  { step: "200", token: "--color-primary-200", hex: "#B9D5FD", usage: "Subtle borders, hover tints", bg: "bg-primary-200", darkText: true },
  { step: "300", token: "--color-primary-300", hex: "#8CB8FA", usage: "Interactive borders, highlights", bg: "bg-primary-300", darkText: true },
  { step: "400", token: "--color-primary-400", hex: "#5A95F5", usage: "Secondary accents", bg: "bg-primary-400", darkText: true },
  { step: "500", token: "--color-primary-500", hex: "#2F6FEB", usage: "Main brand blue: links, dots, focus", bg: "bg-primary-500", darkText: false },
  { step: "600", token: "--color-primary-600", hex: "#1F57CC", usage: "Primary blue hover", bg: "bg-primary-600", darkText: false },
  { step: "700", token: "--color-primary-700", hex: "#1A45A3", usage: "Primary blue pressed", bg: "bg-primary-700", darkText: false },
  { step: "800", token: "--color-primary-800", hex: "#163A80", usage: "Deep blue accents", bg: "bg-primary-800", darkText: false },
  { step: "900", token: "--color-primary-900", hex: "#0E2350", usage: "Darkest blue tint", bg: "bg-primary-900", darkText: false },
];

const OTHER_COLORS = [
  { name: "Navy", token: "--color-navy", hex: "#0B1A33", usage: "Dark buttons, headings", bg: "bg-navy", darkText: false },
  { name: "Accent (Teal)", token: "--color-accent", hex: "#12B5CB", usage: "Badge dots, highlights", bg: "bg-accent", darkText: false },
  { name: "Text", token: "--color-text", hex: "#0B1A33", usage: "Primary body & heading text", bg: "bg-text", darkText: false },
  { name: "Text Muted", token: "--color-text-muted", hex: "#6B7A90", usage: "Two-tone heading muted, descriptions", bg: "bg-text-muted", darkText: false },
  { name: "Text Subtle", token: "--color-text-subtle", hex: "#98A3B3", usage: "Placeholders, subtle icons", bg: "bg-text-subtle", darkText: true },
  { name: "Border", token: "--color-border", hex: "#E3E9F2", usage: "Dividers, card & input borders", bg: "bg-border", darkText: true },
  { name: "Surface", token: "--color-surface", hex: "#FFFFFF", usage: "Page & card background", bg: "bg-surface border border-border", darkText: true },
  { name: "Surface Alt", token: "--color-surface-alt", hex: "#F6F8FB", usage: "Subtle table zebra / empty states", bg: "bg-surface-alt border border-border", darkText: true },
];

const SEMANTIC_COLORS = [
  { name: "Success", token: "--color-success", hex: "#16A34A", bgHex: "#EAF7EE", bg: "bg-success", softBg: "bg-success-bg", text: "text-success", usage: "Approved / completed states" },
  { name: "Warning", token: "--color-warning", hex: "#D97706", bgHex: "#FEF5E7", bg: "bg-warning", softBg: "bg-warning-bg", text: "text-warning", usage: "Pending / attention required" },
  { name: "Error", token: "--color-error", hex: "#DC2626", bgHex: "#FDECEC", bg: "bg-error", softBg: "bg-error-bg", text: "text-error", usage: "Validation errors / rejected" },
  { name: "Info", token: "--color-info", hex: "#2F6FEB", bgHex: "#EEF5FF", bg: "bg-info", softBg: "bg-info-bg", text: "text-info", usage: "Informational notices" },
];

const SPACING_TOKENS = [
  { name: "--space-1", px: "4px", widthClass: "w-1" },
  { name: "--space-2", px: "8px", widthClass: "w-2" },
  { name: "--space-3", px: "12px", widthClass: "w-3" },
  { name: "--space-4", px: "16px", widthClass: "w-4" },
  { name: "--space-6", px: "24px", widthClass: "w-6" },
  { name: "--space-8", px: "32px", widthClass: "w-8" },
  { name: "--space-12", px: "48px", widthClass: "w-12" },
  { name: "--space-16", px: "64px", widthClass: "w-16" },
  { name: "--space-24", px: "96px", widthClass: "w-24" },
  { name: "--space-32", px: "128px", widthClass: "w-32" },
];

const RADIUS_TOKENS = [
  { name: "--radius-sm", px: "8px", usage: "Inputs, small chips", cls: "rounded-sm" },
  { name: "--radius-md", px: "16px", usage: "Cards", cls: "rounded-md" },
  { name: "--radius-lg", px: "24px", usage: "Images, large cards", cls: "rounded-lg" },
  { name: "--radius-pill", px: "999px", usage: "Buttons, badges, navbar", cls: "rounded-pill" },
];

const TYPE_STYLES = [
  { name: "Display", spec: "64/40px · 700 · 1.1 · -0.02em", cls: "ds-display", sample: "Section Heading" },
  { name: "H1", spec: "48/34px · 700 · 1.2 · -0.02em", cls: "ds-h1", sample: "Section Heading" },
  { name: "H2", spec: "40/30px · 600 · 1.2 · -0.02em", cls: "ds-h2", sample: "Section Heading" },
  { name: "H3", spec: "28/24px · 600 · 1.2 · -0.02em", cls: "ds-h3", sample: "Section Heading" },
  { name: "H4", spec: "22/20px · 600 · 1.4", cls: "ds-h4", sample: "Card Title Heading" },
  { name: "H5", spec: "18px · 600 · 1.4", cls: "ds-h5", sample: "Subheading Title" },
  { name: "Body L", spec: "18px · 400 · 1.6", cls: "ds-body-l", sample: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
  { name: "Body", spec: "16px · 400 · 1.6", cls: "ds-body", sample: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor." },
  { name: "Small", spec: "14px · 400 · 1.4", cls: "ds-small", sample: "Lorem ipsum dolor sit amet, consectetur adipiscing elit." },
  { name: "Caption", spec: "12px · 500 · 1.4", cls: "ds-caption", sample: "Caption label text" },
  { name: "Overline / Label", spec: "13px · 500 · 1.4", cls: "ds-overline", sample: "SECTION LABEL" },
];

const COMMON_ICONS = [
  { name: "ArrowRight", Icon: ArrowRight },
  { name: "Home", Icon: Home },
  { name: "FileText", Icon: FileText },
  { name: "User", Icon: User },
  { name: "Phone", Icon: Phone },
  { name: "Mail", Icon: Mail },
  { name: "MapPin", Icon: MapPin },
  { name: "Calendar", Icon: Calendar },
  { name: "Clock", Icon: Clock },
  { name: "Search", Icon: Search },
  { name: "CheckCircle2", Icon: CheckCircle2 },
  { name: "ShieldCheck", Icon: ShieldCheck },
  { name: "Upload", Icon: Upload },
  { name: "Download", Icon: Download },
  { name: "Bell", Icon: Bell },
  { name: "Settings", Icon: Settings },
  { name: "HelpCircle", Icon: HelpCircle },
  { name: "Globe", Icon: Globe },
  { name: "Building2", Icon: Building2 },
  { name: "Award", Icon: Award },
  { name: "Plus", Icon: Plus },
  { name: "ChevronRight", Icon: ChevronRight },
];

export function DesignSystemClient() {
  const [modalOpen, setModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [activeTab, setActiveTab] = useState("tab-1");
  const [page, setPage] = useState(2);

  return (
    <div className="space-y-[var(--space-16)]">
      {/* 1. HEADER */}
      <section id="header" className="scroll-mt-20 lg:scroll-mt-8 rounded-lg bg-primary-50 p-[var(--space-8)] sm:p-[var(--space-12)]">
        <div className="flex flex-wrap items-center gap-[var(--space-3)] mb-[var(--space-4)]">
          <SectionBadge>Design System v1.0</SectionBadge>
          <StatusBadge variant="info">Source of Truth</StatusBadge>
        </div>
        <Heading as="h1" variant="h1" className="mb-[var(--space-3)]">
          Akshaya Centre Design System
        </Heading>
        <Text variant="body-l" muted className="max-w-2xl">
          Single source of truth for colour tokens, typography, spacing, components, and section layout patterns. Every future page is built strictly from these tokens and reusable components.
        </Text>
      </section>

      {/* 2. COLOUR PALETTE */}
      <section>
        <SectionTitle id="colours" number="02" title="Colour Palette" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Primary Blue Scale / 50 to 900">
            <div className="grid grid-cols-2 gap-[var(--space-3)] sm:grid-cols-5 lg:grid-cols-10">
              {PRIMARY_SCALE.map((c) => (
                <div key={c.step} className="space-y-1.5">
                  <div
                    className={`h-16 rounded-md ${c.bg} flex items-end p-2`}
                  >
                    <span
                      className={`ds-caption font-semibold ${
                        c.darkText ? "text-navy" : "text-surface"
                      }`}
                    >
                      {c.step}
                    </span>
                  </div>
                  <div className="ds-caption font-semibold text-text">{c.hex}</div>
                  <div className="ds-caption text-text-muted leading-tight">{c.usage}</div>
                </div>
              ))}
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Brand Anchors & Neutrals">
            <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
              {OTHER_COLORS.map((c) => (
                <div
                  key={c.token}
                  className="flex items-center gap-[var(--space-3)] rounded-md border border-border bg-surface p-3"
                >
                  <div className={`h-12 w-12 shrink-0 rounded-sm ${c.bg}`} />
                  <div className="min-w-0">
                    <div className="ds-small font-semibold text-text">{c.name}</div>
                    <div className="ds-caption text-text-muted truncate">{c.hex} · {c.token}</div>
                    <div className="ds-caption text-text-subtle truncate">{c.usage}</div>
                  </div>
                </div>
              ))}
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Semantic Colours">
            <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
              {SEMANTIC_COLORS.map((c) => (
                <div
                  key={c.token}
                  className={`rounded-md ${c.softBg} p-4 space-y-2 border border-border`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`ds-small font-semibold ${c.text}`}>{c.name}</span>
                    <span className={`h-3 w-3 rounded-pill ${c.bg}`} />
                  </div>
                  <div className="ds-caption text-text">{c.hex} / bg {c.bgHex}</div>
                  <div className="ds-caption text-text-muted">{c.usage}</div>
                </div>
              ))}
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Text-on-Background Contrast Examples (WCAG AA)">
            <div className="grid grid-cols-1 gap-[var(--space-3)] sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-md border border-border bg-surface p-4">
                <div className="ds-h5 text-text">Text on Surface</div>
                <div className="ds-caption text-text-muted">#0B1A33 on #FFFFFF</div>
              </div>
              <div className="rounded-md bg-primary-50 p-4">
                <div className="ds-h5 text-text">Text on Primary-50</div>
                <div className="ds-caption text-text-muted">#0B1A33 on #EEF5FF</div>
              </div>
              <div className="rounded-md bg-navy p-4">
                <div className="ds-h5 text-surface">Surface on Navy</div>
                <div className="ds-caption text-primary-200">#FFFFFF on #0B1A33</div>
              </div>
              <div className="rounded-md bg-primary-500 p-4">
                <div className="ds-h5 text-surface">Surface on Primary-500</div>
                <div className="ds-caption text-primary-100">#FFFFFF on #2F6FEB</div>
              </div>
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 3. TYPOGRAPHY */}
      <section>
        <SectionTitle id="typography" number="03" title="Typography" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Type Scale (Desktop / Mobile)">
            <div className="divide-y divide-border rounded-md border border-border bg-surface">
              {TYPE_STYLES.map((t) => (
                <div
                  key={t.name}
                  className="flex flex-col gap-2 p-[var(--space-4)] sm:flex-row sm:items-baseline sm:justify-between"
                >
                  <div className="sm:w-56 shrink-0">
                    <div className="ds-small font-semibold text-navy">{t.name}</div>
                    <div className="ds-caption text-text-muted">{t.spec}</div>
                  </div>
                  <div className={`${t.cls} text-text flex-1`}>{t.sample}</div>
                </div>
              ))}
            </div>
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-2">
            <ShowcaseBlock label="Heading / Two-Tone">
              <div className="rounded-md bg-primary-50 p-[var(--space-6)]">
                <TwoToneHeading
                  as="h2"
                  variant="h2"
                  primary="Section Heading with"
                  muted="muted grey-blue continuation"
                />
              </div>
            </ShowcaseBlock>

            <ShowcaseBlock label="Bilingual / English + Malayalam (Noto Sans Malayalam)">
              <div className="grid grid-cols-1 gap-[var(--space-4)] rounded-md border border-border bg-surface p-[var(--space-6)] sm:grid-cols-2">
                <div>
                  <div className="ds-caption font-semibold text-primary-500 mb-1">English (Plus Jakarta Sans)</div>
                  <Text variant="small" muted>
                    Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.
                  </Text>
                </div>
                <div>
                  <div className="ds-caption font-semibold text-primary-500 mb-1">Malayalam (Noto Sans Malayalam)</div>
                  <Text variant="small" malayalam muted>
                    പൗരന്മാർക്കുള്ള ഡിജിറ്റൽ സേവനങ്ങൾ ലളിതവും വേഗത്തിലും ലഭ്യമാക്കുന്നതിനുള്ള മാതൃകാ വാചകം.
                  </Text>
                </div>
              </div>
            </ShowcaseBlock>
          </div>
        </div>
      </section>

      {/* 4. SPACING & RADIUS */}
      <section>
        <SectionTitle id="spacing-radius" number="04" title="Spacing & Radius" />
        <div className="grid grid-cols-1 gap-[var(--space-8)] lg:grid-cols-2">
          <ShowcaseBlock label="Spacing Scale (4px – 128px)">
            <div className="space-y-2.5 rounded-md border border-border bg-surface p-[var(--space-6)]">
              {SPACING_TOKENS.map((s) => (
                <div key={s.name} className="flex items-center gap-[var(--space-4)]">
                  <span className="w-24 ds-caption font-medium text-text">{s.name}</span>
                  <span className="w-14 ds-caption text-text-muted">{s.px}</span>
                  <div className={`h-4 rounded-sm bg-primary-400 ${s.widthClass}`} />
                </div>
              ))}
              <div className="mt-4 border-t border-border pt-3 ds-caption text-text-muted">
                Container max-width: 1200px · Side padding: 24px · Section padding: 96px desktop / 64px mobile
              </div>
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Border Radius Tokens">
            <div className="grid grid-cols-2 gap-[var(--space-4)]">
              {RADIUS_TOKENS.map((r) => (
                <div
                  key={r.name}
                  className="rounded-md border border-border bg-surface p-[var(--space-4)] space-y-3"
                >
                  <div className={`h-16 w-full bg-primary-100 border border-primary-300 ${r.cls}`} />
                  <div>
                    <div className="ds-small font-semibold text-text">{r.name} ({r.px})</div>
                    <div className="ds-caption text-text-muted">{r.usage}</div>
                  </div>
                </div>
              ))}
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 5. BUTTONS */}
      <section>
        <SectionTitle id="buttons" number="05" title="Buttons" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Button / Variants (Size M)">
            <div className="flex flex-wrap items-center gap-[var(--space-4)]">
              <Button variant="primary">Button Label</Button>
              <Button variant="secondary">Button Label</Button>
              <Button variant="outline">Button Label</Button>
              <Button variant="ghost">Button Label</Button>
              <Button variant="outline-pill">View services</Button>
              <Button variant="icon" aria-label="Icon action" />
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Button / Primary / Sizes S, M, L">
            <div className="flex flex-wrap items-center gap-[var(--space-4)]">
              <Button variant="primary" size="sm">Button Small</Button>
              <Button variant="primary" size="md">Button Medium</Button>
              <Button variant="primary" size="lg">Button Large</Button>
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Button / Primary / States (Default, Hover, Active, Focus, Disabled, Loading)">
            <div className="flex flex-wrap items-center gap-[var(--space-4)]">
              <Button variant="primary" forceState="default">Default</Button>
              <Button variant="primary" forceState="hover">Hover</Button>
              <Button variant="primary" forceState="active">Active</Button>
              <Button variant="primary" forceState="focus">Focus</Button>
              <Button variant="primary" disabled>Disabled</Button>
              <Button variant="primary" loading>Loading</Button>
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Button / Secondary & Outline / States">
            <div className="flex flex-wrap items-center gap-[var(--space-4)]">
              <Button variant="secondary" forceState="default">Default</Button>
              <Button variant="secondary" forceState="hover">Hover</Button>
              <Button variant="secondary" forceState="active">Active</Button>
              <Button variant="secondary" disabled>Disabled</Button>
              <Button variant="outline" forceState="hover">Outline Hover</Button>
              <Button variant="outline-pill" forceState="hover">Outline Pill</Button>
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 6. BADGES & TAGS */}
      <section>
        <SectionTitle id="badges" number="06" title="Badges & Tags" />
        <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
          <ShowcaseBlock label="Badge / Section Label">
            <div className="flex flex-wrap gap-3">
              <SectionBadge>Section Label</SectionBadge>
              <SectionBadge dotColor="accent">Accent Dot</SectionBadge>
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Badge / Status (Semantic & Application)">
            <div className="flex flex-wrap gap-2">
              <StatusBadge variant="success">Approved</StatusBadge>
              <StatusBadge variant="warning">Pending</StatusBadge>
              <StatusBadge variant="error">Rejected</StatusBadge>
              <StatusBadge variant="info">In Review</StatusBadge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <ApplicationStatusBadge status="Submitted" />
              <ApplicationStatusBadge status="Under Review" />
              <ApplicationStatusBadge status="Documents Needed" />
              <ApplicationStatusBadge status="Processing" />
              <ApplicationStatusBadge status="Completed" />
              <ApplicationStatusBadge status="Rejected" />
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Badge / Counter">
            <div className="flex flex-wrap items-center gap-3">
              <CounterBadge count={3} />
              <CounterBadge count={12} variant="solid" />
              <CounterBadge count="99+" />
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 7. NAVIGATION */}
      <section>
        <SectionTitle id="navigation" number="07" title="Navigation" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Navbar / Floating Pill (Desktop + Responsive Mobile Drawer)">
            <Navbar ctaLabel="Button Label" />
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
            <ShowcaseBlock label="Breadcrumbs / Default">
              <Breadcrumbs
                items={[
                  { label: "Home", href: "#" },
                  { label: "Category", href: "#" },
                  { label: "Current Page" },
                ]}
              />
            </ShowcaseBlock>

            <ShowcaseBlock label="Tabs / Pill Style">
              <Tabs
                items={[
                  { id: "tab-1", label: "Tab One" },
                  { id: "tab-2", label: "Tab Two" },
                  { id: "tab-3", label: "Tab Three" },
                ]}
                activeId={activeTab}
                onChange={setActiveTab}
              />
            </ShowcaseBlock>

            <ShowcaseBlock label="Pagination / Interactive">
              <Pagination
                totalPages={5}
                currentPage={page}
                onPageChange={setPage}
              />
            </ShowcaseBlock>
          </div>

          <ShowcaseBlock label="Footer / Default Layout">
            <Footer />
          </ShowcaseBlock>

          <ShowcaseBlock label="MobileBottomBar / Sticky Mobile Action Bar (Visible < 768px)">
            <div className="rounded-md border border-border bg-surface-alt p-4">
              <div className="grid grid-cols-3 gap-2 max-w-sm">
                <span className="flex min-h-12 items-center justify-center rounded-pill bg-navy px-2 ds-small font-semibold text-surface">Call</span>
                <span className="flex min-h-12 items-center justify-center rounded-pill bg-primary-500 px-2 ds-small font-semibold text-surface">WhatsApp</span>
                <span className="flex min-h-12 items-center justify-center rounded-pill border border-border-strong bg-surface px-2 ds-small font-semibold text-navy">Directions</span>
              </div>
              <MobileBottomBar
                callLabel="Call"
                callHref="tel:#"
                whatsappLabel="WhatsApp"
                whatsappHref="#"
                directionsLabel="Directions"
                directionsHref="#"
                className="hidden"
              />
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 8. FORM ELEMENTS */}
      <section>
        <SectionTitle id="forms" number="08" title="Form Elements" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Input / States (Default, Focus, Filled, Error, Success, Disabled)">
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-3">
              <Input
                label="Default Input"
                placeholder="Placeholder text"
                helperText="Helper text goes here"
              />
              <Input
                label="Focus Input"
                placeholder="Focused state"
                status="focus"
                helperText="Visible focus ring"
              />
              <Input
                label="Filled Input"
                defaultValue="Sample filled value"
                status="filled"
              />
              <Input
                label="Error Input"
                defaultValue="Invalid value"
                errorMessage="Please enter a valid value"
              />
              <Input
                label="Success Input"
                defaultValue="Verified value"
                successMessage="Looks good"
              />
              <Input
                label="Disabled Input"
                placeholder="Disabled"
                disabled
              />
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Input / Specialized Types">
            <div className="grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-2 lg:grid-cols-3">
              <Input
                label="Email Input"
                type="email"
                placeholder="name@example.com"
              />
              <PhoneInput
                label="Phone (+91 Prefix)"
                placeholder="98765 43210"
              />
              <PasswordInput
                label="Password (Show / Hide)"
                placeholder="Enter password"
              />
              <Input
                label="Number Input"
                type="number"
                placeholder="0"
              />
              <Input
                label="Date Picker"
                type="date"
              />
              <Select
                label="Select Dropdown"
                placeholder="Choose an option"
                defaultValue=""
                options={[
                  { value: "opt-1", label: "Option 1" },
                  { value: "opt-2", label: "Option 2" },
                  { value: "opt-3", label: "Option 3" },
                ]}
              />
              <SearchableSelect
                label="Searchable Select"
                placeholder="Search and select..."
                options={[
                  { value: "item-1", label: "Option Alpha" },
                  { value: "item-2", label: "Option Beta" },
                  { value: "item-3", label: "Option Gamma" },
                ]}
              />
              <SearchBar
                label="Search Bar (Pill)"
                placeholder="Search..."
              />
              <OtpInput
                label="OTP Input (6 Boxes)"
                helperText="Enter 6-digit verification code"
              />
            </div>
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-2">
            <ShowcaseBlock label="Textarea & File Upload Dropzone">
              <div className="space-y-[var(--space-4)]">
                <Textarea
                  label="Textarea"
                  placeholder="Lorem ipsum dolor sit amet..."
                />
                <FileUpload label="Document Upload" />
                <FileUpload
                  label="Multiple Files Upload"
                  helperText="Any file type up to 10 MB each"
                  accept=""
                  multiple
                  onFilesSelected={() => {}}
                />
              </div>
            </ShowcaseBlock>

            <ShowcaseBlock label="Selection Controls (Checkbox, Radio, Toggle)">
              <div className="space-y-[var(--space-4)] rounded-md border border-border bg-surface p-[var(--space-6)]">
                <Checkbox
                  label="Checkbox Label"
                  description="Optional helper description"
                  defaultChecked
                />
                <div className="space-y-2 pt-2">
                  <Radio name="ds-radio" label="Radio Option 1" defaultChecked />
                  <Radio name="ds-radio" label="Radio Option 2" />
                </div>
                <div className="pt-2">
                  <ToggleSwitch label="Toggle Switch Label" defaultChecked />
                </div>
              </div>
            </ShowcaseBlock>
          </div>

          <ShowcaseBlock label="Sample Form Layout (2 Columns Desktop, 1 Column Mobile)">
            <form
              onSubmit={(e) => e.preventDefault()}
              className="rounded-lg border border-border bg-surface p-[var(--space-6)] sm:p-[var(--space-8)]"
            >
              <div className="grid grid-cols-1 gap-[var(--space-4)] md:grid-cols-2">
                <Input label="Field Label 1" placeholder="Placeholder" required />
                <Input label="Field Label 2" placeholder="Placeholder" required />
                <PhoneInput label="Phone Number" placeholder="98765 43210" />
                <Select
                  label="Category"
                  placeholder="Select category"
                  defaultValue=""
                  options={[
                    { value: "a", label: "Category A" },
                    { value: "b", label: "Category B" },
                  ]}
                />
                <div className="md:col-span-2">
                  <Textarea label="Notes" placeholder="Lorem ipsum..." rows={3} />
                </div>
              </div>
              <div className="mt-[var(--space-6)] flex justify-end">
                <Button type="submit" variant="primary">
                  Button Label
                </Button>
              </div>
            </form>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 9. CARDS */}
      <section>
        <SectionTitle id="cards" number="09" title="Cards" />
        <div className="space-y-[var(--space-8)]">
          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
            <ShowcaseBlock label="Card / Service">
              <ServiceCard
                icon={<FileText size={22} aria-hidden="true" />}
                title="Card Title"
                description="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
              />
            </ShowcaseBlock>
            <ShowcaseBlock label="Card / Feature">
              <FeatureCard
                icon={<ShieldCheck size={22} aria-hidden="true" />}
                title="Card Title"
                description="Sed do eiusmod tempor incididunt ut labore et dolore."
              />
            </ShowcaseBlock>
            <ShowcaseBlock label="Card / Stat Block">
              <div className="rounded-md border border-border bg-surface p-[var(--space-6)]">
                <StatBlock
                  value="15+"
                  title="Stat Title"
                  description="Lorem ipsum dolor sit amet, consectetur."
                />
              </div>
            </ShowcaseBlock>
          </div>

          <ShowcaseBlock label="Card / Image Shapes (Rounded Rect, Circle, Arch)">
            <div className="grid grid-cols-1 gap-[var(--space-6)] sm:grid-cols-3 items-center">
              <ImageCard alt="Rounded Rectangle" shape="rect" />
              <ImageCard alt="Full Circle" shape="circle" />
              <ImageCard alt="Arch / Pill Top" shape="arch" aspectClass="aspect-[4/4]" />
            </div>
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-2">
            <ShowcaseBlock label="Card / Project (Hover for View Button)">
              <ProjectCard
                title="Project Card Title"
                category="Category Label"
                imageAlt="Project Thumbnail"
              />
            </ShowcaseBlock>
            <ShowcaseBlock label="Card / Video (Play Button)">
              <VideoCard
                label="Video Card Label"
                duration="02:45"
                thumbnailAlt="Video Thumbnail"
              />
            </ShowcaseBlock>
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
            <ShowcaseBlock label="Card / Testimonial">
              <TestimonialCard
                quote="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor."
                author="Citizen Name"
                role="Role / Location"
              />
            </ShowcaseBlock>
            <ShowcaseBlock label="Card / Pricing / Fee">
              <FeeCard
                title="Fee Card Title"
                fee="₹50"
                unit="/ application"
                description="Lorem ipsum dolor sit amet."
                items={["Included item 1", "Included item 2", "Included item 3"]}
                highlighted
              />
            </ShowcaseBlock>
            <ShowcaseBlock label="Card / Info with CTA">
              <InfoCard
                icon={<Info size={20} aria-hidden="true" />}
                title="Info Card Title"
                description="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
                ctaLabel="Button Label"
              />
            </ShowcaseBlock>
          </div>

          <ShowcaseBlock label="Card / Announcement">
            <div className="max-w-md">
              <AnnouncementCard
                date="15 Dec 2026"
                categoryLabel="Deadline"
                categoryVariant="warning"
                title="Announcement Title"
                excerpt="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
              />
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 10. SECTION LAYOUT PATTERNS */}
      <section>
        <SectionTitle id="patterns" number="10" title="Section Layout Patterns" />
        <div className="space-y-[var(--space-12)]">
          <ShowcaseBlock label="Pattern / Hero Section">
            <HeroPattern />
          </ShowcaseBlock>
          <ShowcaseBlock label="Pattern / Split Section (Image Left, Text + Stats Right)">
            <SplitSectionPattern />
          </ShowcaseBlock>
          <ShowcaseBlock label="Pattern / Centred Heading Block">
            <CenteredHeadingBlock />
          </ShowcaseBlock>
          <ShowcaseBlock label="Pattern / 3-Column Feature Grid">
            <FeatureGridPattern />
          </ShowcaseBlock>
          <ShowcaseBlock label="Pattern / Accordion + Image Split">
            <AccordionImageSplit />
          </ShowcaseBlock>
          <ShowcaseBlock label="Pattern / Logo & Trust Strip with Avatar Stack">
            <TrustStripPattern />
          </ShowcaseBlock>
          <ShowcaseBlock label="Pattern / Full-Width CTA Banner">
            <CtaBannerPattern />
          </ShowcaseBlock>
        </div>
      </section>

      {/* 11. FEEDBACK & OVERLAYS */}
      <section>
        <SectionTitle id="feedback" number="11" title="Feedback & Overlays" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Alerts / 4 Semantic Types">
            <div className="grid grid-cols-1 gap-[var(--space-3)] md:grid-cols-2">
              <Alert variant="success" title="Success Alert" description="Lorem ipsum dolor sit amet." onClose={() => {}} />
              <Alert variant="warning" title="Warning Alert" description="Lorem ipsum dolor sit amet." onClose={() => {}} />
              <Alert variant="error" title="Error Alert" description="Lorem ipsum dolor sit amet." onClose={() => {}} />
              <Alert variant="info" title="Info Alert" description="Lorem ipsum dolor sit amet." onClose={() => {}} />
            </div>
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
            <ShowcaseBlock label="Toast Notification">
              <div className="space-y-3">
                <Toast variant="success" message="Action completed" />
                <div>
                  <Button variant="outline" size="sm" onClick={() => setShowToast(true)}>
                    Trigger Toast
                  </Button>
                </div>
                {showToast && (
                  <div className="fixed bottom-6 right-6 z-50">
                    <Toast
                      variant="info"
                      message="Interactive toast notification"
                      onClose={() => setShowToast(false)}
                    />
                  </div>
                )}
              </div>
            </ShowcaseBlock>

            <ShowcaseBlock label="Modal Dialog">
              <div>
                <Button variant="primary" size="sm" onClick={() => setModalOpen(true)}>
                  Open Modal
                </Button>
                <Modal
                  open={modalOpen}
                  onClose={() => setModalOpen(false)}
                  title="Modal Title"
                  footer={
                    <>
                      <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
                        Cancel
                      </Button>
                      <Button variant="primary" size="sm" onClick={() => setModalOpen(false)}>
                        Confirm
                      </Button>
                    </>
                  }
                >
                  Lorem ipsum dolor sit amet, consectetur adipiscing elit. Press Escape or click outside to close.
                </Modal>
              </div>
            </ShowcaseBlock>

            <ShowcaseBlock label="Tooltip (Hover or Focus)">
              <Tooltip content="Tooltip helper text">
                <Button variant="outline" size="sm">
                  Hover / Focus Me
                </Button>
              </Tooltip>
            </ShowcaseBlock>
          </div>

          <ShowcaseBlock label="Stepper (Multi-Step Application)">
            <div className="rounded-md border border-border bg-surface p-[var(--space-6)]">
              <Stepper
                steps={[
                  { label: "Step 1", description: "Completed step", status: "completed" },
                  { label: "Step 2", description: "Active step", status: "active" },
                  { label: "Step 3", description: "Upcoming step", status: "upcoming" },
                ]}
              />
            </div>
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
            <ShowcaseBlock label="Progress Bar">
              <ProgressBar value={65} label="Progress Label" />
            </ShowcaseBlock>

            <ShowcaseBlock label="Spinner & Skeleton Loaders">
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <Spinner size={20} />
                  <Spinner size={28} />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            </ShowcaseBlock>

            <ShowcaseBlock label="Empty State">
              <EmptyState
                title="Empty State Title"
                description="Lorem ipsum dolor sit amet, consectetur."
                ctaLabel="Button Label"
              />
            </ShowcaseBlock>
          </div>
        </div>
      </section>

      {/* 12. DATA DISPLAY */}
      <section>
        <SectionTitle id="data-display" number="12" title="Data Display" />
        <div className="space-y-[var(--space-8)]">
          <ShowcaseBlock label="Table (Header, Zebra Rows, Status Column, Actions)">
            <DataTable
              rows={[
                { id: "1", title: "Row Title 1", category: "Category A", date: "07 Dec 2026", status: { label: "Approved", variant: "success" } },
                { id: "2", title: "Row Title 2", category: "Category B", date: "06 Dec 2026", status: { label: "Pending", variant: "warning" } },
                { id: "3", title: "Row Title 3", category: "Category A", date: "05 Dec 2026", status: { label: "Rejected", variant: "error" } },
                { id: "4", title: "Row Title 4", category: "Category C", date: "04 Dec 2026", status: { label: "In Review", variant: "info" } },
              ]}
            />
          </ShowcaseBlock>

          <div className="grid grid-cols-1 gap-[var(--space-6)] lg:grid-cols-2">
            <ShowcaseBlock label="List with Icons">
              <IconList
                items={[
                  { icon: <CheckCircle2 size={16} />, title: "List Item Title 1", description: "Lorem ipsum dolor sit amet." },
                  { icon: <Clock size={16} />, title: "List Item Title 2", description: "Consectetur adipiscing elit." },
                  { icon: <Sparkles size={16} />, title: "List Item Title 3", description: "Sed do eiusmod tempor." },
                ]}
              />
            </ShowcaseBlock>

            <ShowcaseBlock label="Accordion / FAQ">
              <Accordion
                items={[
                  { id: "faq-1", title: "Accordion Item 1", content: "Lorem ipsum dolor sit amet, consectetur adipiscing elit.", ctaLabel: "View services" },
                  { id: "faq-2", title: "Accordion Item 2", content: "Sed do eiusmod tempor incididunt ut labore et dolore.", ctaLabel: "View services" },
                ]}
              />
            </ShowcaseBlock>
          </div>

          <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-2">
            <ShowcaseBlock label="Avatar (Sizes + Overlapping Stack)">
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Avatar size="sm" initials="SM" />
                  <Avatar size="md" initials="MD" />
                  <Avatar size="lg" initials="LG" />
                  <Avatar size="xl" initials="XL" />
                </div>
                <AvatarStack />
              </div>
            </ShowcaseBlock>

            <ShowcaseBlock label="Divider">
              <div className="space-y-6 pt-2">
                <Divider />
                <Divider label="OR" />
              </div>
            </ShowcaseBlock>
          </div>
        </div>
      </section>

      {/* 13. ICONS */}
      <section>
        <SectionTitle id="icons" number="13" title="Icons (Lucide)" />
        <div className="space-y-[var(--space-6)]">
          <ShowcaseBlock label="Icon Sizes (16px, 20px, 24px)">
            <div className="flex items-center gap-[var(--space-6)] rounded-md border border-border bg-surface p-[var(--space-4)]">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-navy" />
                <span className="ds-caption text-text-muted">16px</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText size={20} className="text-navy" />
                <span className="ds-caption text-text-muted">20px</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText size={24} className="text-navy" />
                <span className="ds-caption text-text-muted">24px</span>
              </div>
            </div>
          </ShowcaseBlock>

          <ShowcaseBlock label="Common Icon Set (lucide-react)">
            <div className="grid grid-cols-3 gap-[var(--space-3)] sm:grid-cols-6 lg:grid-cols-8">
              {COMMON_ICONS.map(({ name, Icon }) => (
                <div
                  key={name}
                  className="flex flex-col items-center justify-center gap-2 rounded-md border border-border bg-surface p-3 text-center"
                >
                  <Icon size={20} className="text-navy" aria-hidden="true" />
                  <span className="ds-caption text-text-muted truncate w-full">{name}</span>
                </div>
              ))}
            </div>
          </ShowcaseBlock>
        </div>
      </section>

      {/* 14. DO'S AND DON'TS */}
      <section>
        <SectionTitle id="dos-donts" number="14" title="Do's and Don'ts" />
        <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-2">
          <div className="rounded-lg border border-success/30 bg-success-bg/40 p-[var(--space-6)] space-y-4">
            <div className="flex items-center gap-2 ds-h5 text-success">
              <Check size={18} aria-hidden="true" />
              <span>Do</span>
            </div>
            <ul className="space-y-3 ds-small text-text">
              <li>• Use one navy pill Primary CTA per section, paired with Outline or Ghost for secondary actions.</li>
              <li>• Use `--color-navy` (`#0B1A33`) for dark surfaces and headings instead of pure black.</li>
              <li>• Use soft primary tints (`--color-primary-50` / `100`) and subtle borders for depth.</li>
              <li>• Place standard input labels above inputs with vertically centered placeholders.</li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Button variant="primary" size="sm">Primary CTA</Button>
              <Button variant="outline-pill" size="sm">Secondary</Button>
            </div>
          </div>

          <div className="rounded-lg border border-error/30 bg-error-bg/40 p-[var(--space-6)] space-y-4">
            <div className="flex items-center gap-2 ds-h5 text-error">
              <X size={18} aria-hidden="true" />
              <span>Don&apos;t</span>
            </div>
            <ul className="space-y-3 ds-small text-text">
              <li>• Don&apos;t place multiple Primary CTAs competing side-by-side in the same section.</li>
              <li>• Don&apos;t use pure `#000000` black or hard-coded hex values inside components.</li>
              <li>• Don&apos;t add heavy drop shadows or unnecessary outer card wrappers.</li>
              <li>• Don&apos;t use floating labels inside inputs that create extra top padding gaps.</li>
            </ul>
            <div className="pt-2 flex flex-wrap gap-3">
              <Button variant="primary" size="sm">Primary 1</Button>
              <Button variant="primary" size="sm">Primary 2</Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
