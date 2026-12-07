import React from "react";
import { Play, Star, ArrowUpRight, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button, ButtonLink } from "./Button";
import { StatusBadge, StatusVariant } from "./Badge";

export interface ServiceCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  metaText?: string;
  actionLabel?: string;
  href?: string;
  className?: string;
}

export function ServiceCard({
  icon,
  title,
  description,
  metaText,
  actionLabel,
  href,
  className,
}: ServiceCardProps) {
  return (
    <div
      className={cn(
        "rounded-md border border-border bg-surface p-[var(--space-6)] flex flex-col justify-between gap-[var(--space-4)] transition-colors duration-[var(--duration-fast)] hover:border-primary-300 hover:bg-primary-50/40",
        className
      )}
    >
      <div>
        <div className="mb-[var(--space-4)] inline-flex h-12 w-12 items-center justify-center rounded-md bg-primary-50 text-primary-500">
          {icon}
        </div>
        <h3 className="ds-h5 text-text mb-[var(--space-2)]">{title}</h3>
        <p className="ds-body text-text-muted">{description}</p>
      </div>
      {(metaText || (actionLabel && href)) && (
        <div className="pt-[var(--space-3)] border-t border-border flex flex-wrap items-center justify-between gap-2">
          {metaText && (
            <span className="ds-small font-medium text-navy">{metaText}</span>
          )}
          {actionLabel && href && (
            <a
              href={href}
              className="inline-flex min-h-12 items-center gap-1.5 ds-small font-semibold text-primary-500 hover:text-primary-600"
            >
              <span>{actionLabel}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </div>
  );
}

export interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  className?: string;
}

export function FeatureCard({
  icon,
  title,
  description,
  className,
}: FeatureCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg bg-primary-50 p-[var(--space-6)]",
        className
      )}
    >
      <div className="mb-[var(--space-4)] inline-flex h-11 w-11 items-center justify-center rounded-pill bg-surface text-primary-500">
        {icon}
      </div>
      <h3 className="ds-h5 text-text mb-[var(--space-2)]">{title}</h3>
      <p className="ds-small text-text-muted">{description}</p>
    </div>
  );
}

export interface StatBlockProps {
  value: string;
  title: string;
  description: string;
  className?: string;
}

export function StatBlock({
  value,
  title,
  description,
  className,
}: StatBlockProps) {
  return (
    <div className={cn("flex flex-col", className)}>
      <div className="ds-h1 text-navy">{value}</div>
      <div className="my-[var(--space-3)] h-px w-full bg-border" />
      <div className="ds-h5 text-text mb-[var(--space-1)]">{title}</div>
      <p className="ds-small text-text-muted">{description}</p>
    </div>
  );
}

export type ImageShape = "rect" | "circle" | "arch";

export interface ImageCardProps {
  src?: string;
  alt: string;
  shape?: ImageShape;
  className?: string;
  aspectClass?: string;
}

const SHAPE_CLASSES: Record<ImageShape, string> = {
  rect: "rounded-lg",
  circle: "rounded-pill aspect-square",
  arch: "rounded-t-pill rounded-b-lg",
};

export function ImageCard({
  src,
  alt,
  shape = "rect",
  className,
  aspectClass = "aspect-[4/3]",
}: ImageCardProps) {
  return (
    <div
      className={cn(
        "overflow-hidden bg-gradient-to-br from-primary-100 via-primary-50 to-primary-200 relative",
        shape !== "circle" && aspectClass,
        SHAPE_CLASSES[shape],
        className
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full items-center justify-center p-[var(--space-4)] text-center"
        >
          <span className="ds-caption text-primary-700/70">{alt}</span>
        </div>
      )}
    </div>
  );
}

export interface ProjectCardProps {
  title: string;
  category?: string;
  imageSrc?: string;
  imageAlt: string;
  onView?: () => void;
  className?: string;
}

export function ProjectCard({
  title,
  category,
  imageSrc,
  imageAlt,
  onView,
  className,
}: ProjectCardProps) {
  return (
    <div className={cn("group", className)}>
      <div className="relative overflow-hidden rounded-lg">
        <ImageCard src={imageSrc} alt={imageAlt} shape="rect" />
        <button
          type="button"
          onClick={onView}
          aria-label={`View ${title}`}
          className="absolute inset-0 m-auto flex h-16 w-16 items-center justify-center rounded-pill bg-navy text-surface ds-small font-medium opacity-0 scale-90 transition-all duration-[var(--duration-fast)] ease-[var(--ease-out)] group-hover:opacity-100 group-hover:scale-100 focus-visible:opacity-100 focus-visible:scale-100 cursor-pointer"
        >
          View
        </button>
      </div>
      <div className="mt-[var(--space-4)] flex items-center justify-between gap-[var(--space-2)]">
        <div>
          <h3 className="ds-h5 text-text">{title}</h3>
          {category && <p className="ds-small text-text-muted">{category}</p>}
        </div>
        <ArrowUpRight
          size={18}
          className="text-text-subtle transition-colors group-hover:text-primary-500 shrink-0"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export interface VideoCardProps {
  label: string;
  duration?: string;
  thumbnailSrc?: string;
  thumbnailAlt: string;
  onPlay?: () => void;
  className?: string;
}

export function VideoCard({
  label,
  duration,
  thumbnailSrc,
  thumbnailAlt,
  onPlay,
  className,
}: VideoCardProps) {
  return (
    <div className={cn("group", className)}>
      <div className="relative overflow-hidden rounded-lg">
        <ImageCard
          src={thumbnailSrc}
          alt={thumbnailAlt}
          shape="rect"
          aspectClass="aspect-video"
        />
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Play ${label}`}
          className="absolute inset-0 m-auto flex h-14 w-14 items-center justify-center rounded-pill bg-surface text-navy shadow-[var(--shadow-md)] transition-transform duration-[var(--duration-fast)] ease-[var(--ease-out)] group-hover:scale-105 cursor-pointer"
        >
          <Play size={20} className="ml-0.5 fill-navy" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-[var(--space-3)] flex items-center justify-between gap-[var(--space-2)]">
        <p className="ds-small font-medium text-text">{label}</p>
        {duration && <span className="ds-caption text-text-muted">{duration}</span>}
      </div>
    </div>
  );
}

export interface TestimonialCardProps {
  quote: string;
  author: string;
  role: string;
  rating?: number;
  className?: string;
}

export function TestimonialCard({
  quote,
  author,
  role,
  rating = 5,
  className,
}: TestimonialCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-[var(--space-6)] flex flex-col justify-between gap-[var(--space-6)]",
        className
      )}
    >
      <div>
        <div className="mb-[var(--space-4)] flex items-center gap-1 text-warning" aria-label={`${rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, idx) => (
            <Star
              key={idx}
              size={16}
              className={idx < rating ? "fill-warning text-warning" : "text-border-strong"}
              aria-hidden="true"
            />
          ))}
        </div>
        <p className="ds-body text-text">&ldquo;{quote}&rdquo;</p>
      </div>
      <div className="flex items-center gap-[var(--space-3)]">
        <div className="flex h-10 w-10 items-center justify-center rounded-pill bg-primary-100 text-primary-700 ds-small font-semibold">
          {author.slice(0, 2).toUpperCase()}
        </div>
        <div>
          <div className="ds-small font-semibold text-text">{author}</div>
          <div className="ds-caption text-text-muted">{role}</div>
        </div>
      </div>
    </div>
  );
}

export interface FeeCardProps {
  title: string;
  fee: string;
  unit?: string;
  description: string;
  items: string[];
  ctaLabel?: string;
  highlighted?: boolean;
  onAction?: () => void;
  className?: string;
}

export function FeeCard({
  title,
  fee,
  unit,
  description,
  items,
  ctaLabel = "Button Label",
  highlighted = false,
  onAction,
  className,
}: FeeCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg p-[var(--space-6)] flex flex-col justify-between gap-[var(--space-6)]",
        highlighted
          ? "bg-primary-50 border border-primary-200"
          : "bg-surface border border-border",
        className
      )}
    >
      <div>
        <h3 className="ds-h5 text-text mb-[var(--space-2)]">{title}</h3>
        <div className="flex items-baseline gap-1.5 mb-[var(--space-2)]">
          <span className="ds-h2 text-navy">{fee}</span>
          {unit && <span className="ds-small text-text-muted">{unit}</span>}
        </div>
        <p className="ds-small text-text-muted mb-[var(--space-4)]">
          {description}
        </p>
        <ul className="space-y-[var(--space-2)] border-t border-border pt-[var(--space-4)]">
          {items.map((item, idx) => (
            <li key={idx} className="ds-small text-text flex items-start gap-2">
              <span
                aria-hidden="true"
                className="mt-2 h-1.5 w-1.5 rounded-pill bg-primary-500 shrink-0"
              />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
      <Button
        variant={highlighted ? "primary" : "outline-pill"}
        onClick={onAction}
        className="w-full justify-between"
      >
        {ctaLabel}
      </Button>
    </div>
  );
}

export interface InfoCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  ctaLabel?: string;
  onAction?: () => void;
  className?: string;
}

export function InfoCard({
  icon,
  title,
  description,
  ctaLabel = "Button Label",
  onAction,
  className,
}: InfoCardProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-border bg-surface p-[var(--space-6)] flex flex-col items-start gap-[var(--space-4)]",
        className
      )}
    >
      <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-primary-50 text-primary-500">
        {icon}
      </div>
      <div>
        <h3 className="ds-h5 text-text mb-[var(--space-1)]">{title}</h3>
        <p className="ds-small text-text-muted">{description}</p>
      </div>
      <Button variant="outline-pill" size="sm" onClick={onAction}>
        {ctaLabel}
      </Button>
    </div>
  );
}

export interface AnnouncementCardProps {
  date: string;
  categoryLabel: string;
  categoryVariant?: StatusVariant;
  title: string;
  excerpt: string;
  readMoreLabel?: string;
  href?: string;
  className?: string;
}

export function AnnouncementCard({
  date,
  categoryLabel,
  categoryVariant = "info",
  title,
  excerpt,
  readMoreLabel = "Read more",
  href = "#",
  className,
}: AnnouncementCardProps) {
  return (
    <article
      className={cn(
        "rounded-lg border border-border bg-surface p-[var(--space-6)] flex flex-col justify-between gap-[var(--space-4)]",
        className
      )}
    >
      <div className="space-y-[var(--space-3)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge variant={categoryVariant}>{categoryLabel}</StatusBadge>
          <time className="ds-caption text-text-muted">{date}</time>
        </div>
        <h3 className="ds-h5 text-text">{title}</h3>
        <p className="ds-body text-text-muted">{excerpt}</p>
      </div>
      <ButtonLink variant="outline-pill" size="sm" href={href} className="self-start">
        {readMoreLabel}
      </ButtonLink>
    </article>
  );
}
