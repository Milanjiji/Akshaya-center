import React from "react";
import { ShieldCheck, Clock, FileCheck2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/Button";
import { SectionBadge } from "@/components/ui/Badge";
import { TwoToneHeading } from "@/components/ui/Typography";
import { FeatureCard, ImageCard, StatBlock } from "@/components/ui/Card";
import { Accordion, AccordionItemData, AvatarStack } from "@/components/ui/DataDisplay";

export function CenteredHeadingBlock({
  badge = "Section Label",
  primaryHeading = "Section Heading",
  mutedHeading = "with muted continuation",
  subtext = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  className,
}: {
  badge?: string;
  primaryHeading?: string;
  mutedHeading?: string;
  subtext?: string;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto max-w-2xl text-center space-y-[var(--space-4)]", className)}>
      <SectionBadge dotColor="accent">{badge}</SectionBadge>
      <TwoToneHeading
        as="h2"
        variant="h2"
        primary={primaryHeading}
        muted={mutedHeading}
      />
      <p className="ds-body text-text-muted">{subtext}</p>
    </div>
  );
}

export function HeroPattern({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "rounded-lg bg-primary-50 px-[var(--space-6)] py-[var(--space-12)] sm:px-[var(--space-12)] sm:py-[var(--space-16)]",
        className
      )}
    >
      <div className="mx-auto max-w-3xl text-center space-y-[var(--space-6)]">
        <SectionBadge>Section Label</SectionBadge>
        <TwoToneHeading
          as="h1"
          variant="display"
          primary="Hero Heading"
          muted="muted secondary text"
        />
        <p className="ds-body-l text-text-muted max-w-xl mx-auto">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Ut enim ad minim veniam, quis nostrud exercitation ullamco.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-[var(--space-3)] pt-[var(--space-2)]">
          <Button variant="primary" size="lg">
            Button Label
          </Button>
          <Button variant="outline-pill" size="lg">
            Secondary Action
          </Button>
        </div>
      </div>

      {/* Horizontal row of mixed-shape images */}
      <div className="mt-[var(--space-12)] grid grid-cols-1 gap-[var(--space-4)] sm:grid-cols-3 items-end">
        <ImageCard alt="Placeholder Image 1 (Rounded Rect)" shape="rect" />
        <ImageCard alt="Placeholder Image 2 (Arch)" shape="arch" aspectClass="aspect-[4/4]" />
        <ImageCard alt="Placeholder Image 3 (Circle)" shape="circle" />
      </div>
    </section>
  );
}

export function SplitSectionPattern({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "grid grid-cols-1 items-center gap-[var(--space-8)] lg:grid-cols-2 lg:gap-[var(--space-12)]",
        className
      )}
    >
      <ImageCard
        alt="Split Section Placeholder Image"
        shape="rect"
        aspectClass="aspect-[4/3]"
      />
      <div className="space-y-[var(--space-6)]">
        <SectionBadge>Section Label</SectionBadge>
        <TwoToneHeading
          as="h2"
          variant="h2"
          primary="Section Heading"
          muted="supporting detail"
        />
        <p className="ds-body text-text-muted">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
        </p>
        <div className="grid grid-cols-2 gap-[var(--space-6)] pt-[var(--space-2)]">
          <StatBlock
            value="15+"
            title="Stat Title"
            description="Lorem ipsum dolor sit amet."
          />
          <StatBlock
            value="98%"
            title="Stat Title"
            description="Consectetur adipiscing elit."
          />
        </div>
      </div>
    </section>
  );
}

export function FeatureGridPattern({ className }: { className?: string }) {
  return (
    <section className={cn("space-y-[var(--space-8)]", className)}>
      <CenteredHeadingBlock />
      <div className="grid grid-cols-1 gap-[var(--space-6)] md:grid-cols-3">
        <FeatureCard
          icon={<ShieldCheck size={22} aria-hidden="true" />}
          title="Feature Title"
          description="Lorem ipsum dolor sit amet, consectetur adipiscing elit."
        />
        <FeatureCard
          icon={<Clock size={22} aria-hidden="true" />}
          title="Feature Title"
          description="Sed do eiusmod tempor incididunt ut labore et dolore."
        />
        <FeatureCard
          icon={<FileCheck2 size={22} aria-hidden="true" />}
          title="Feature Title"
          description="Ut enim ad minim veniam, quis nostrud exercitation."
        />
      </div>
    </section>
  );
}

const SAMPLE_ACCORDION: AccordionItemData[] = [
  {
    id: "acc-1",
    title: "Accordion Item 1",
    content:
      "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
    ctaLabel: "View services",
  },
  {
    id: "acc-2",
    title: "Accordion Item 2",
    content:
      "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    ctaLabel: "View services",
  },
  {
    id: "acc-3",
    title: "Accordion Item 3",
    content:
      "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
    ctaLabel: "View services",
  },
];

export function AccordionImageSplit({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "grid grid-cols-1 items-center gap-[var(--space-8)] lg:grid-cols-2 lg:gap-[var(--space-12)]",
        className
      )}
    >
      <div className="space-y-[var(--space-6)]">
        <SectionBadge>Section Label</SectionBadge>
        <TwoToneHeading
          as="h2"
          variant="h2"
          primary="Section Heading"
          muted="muted text"
        />
        <Accordion items={SAMPLE_ACCORDION} defaultOpenId="acc-1" />
      </div>
      <ImageCard
        alt="Accordion Section Placeholder Image"
        shape="arch"
        aspectClass="aspect-[4/4]"
      />
    </section>
  );
}

export function TrustStripPattern({ className }: { className?: string }) {
  const partners = ["Partner 1", "Partner 2", "Partner 3", "Partner 4"];
  return (
    <section
      className={cn(
        "rounded-lg border border-border bg-surface p-[var(--space-6)] sm:p-[var(--space-8)] flex flex-col gap-[var(--space-6)] lg:flex-row lg:items-center lg:justify-between",
        className
      )}
    >
      <div className="flex flex-wrap items-center gap-[var(--space-3)]">
        {partners.map((p) => (
          <div
            key={p}
            className="rounded-pill bg-primary-100 px-5 py-2.5 ds-small font-semibold text-navy"
          >
            {p}
          </div>
        ))}
      </div>
      <AvatarStack caption="Trusted caption placeholder" />
    </section>
  );
}

export function CtaBannerPattern({ className }: { className?: string }) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-lg bg-gradient-to-r from-navy via-primary-900 to-primary-800 px-[var(--space-6)] py-[var(--space-12)] sm:px-[var(--space-12)] sm:py-[var(--space-16)] text-surface",
        className
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[var(--color-overlay)]"
      />
      <div className="relative z-10 mx-auto max-w-2xl text-center space-y-[var(--space-4)]">
        <h2 className="ds-h2 text-surface">Banner Section Heading</h2>
        <p className="ds-body text-primary-100">
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.
        </p>
        <div className="pt-[var(--space-2)]">
          <Button variant="secondary" size="lg">
            Button Label
          </Button>
        </div>
      </div>
    </section>
  );
}
