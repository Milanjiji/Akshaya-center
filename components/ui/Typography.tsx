import React from "react";
import { cn } from "@/lib/cn";

export type HeadingVariant = "display" | "h1" | "h2" | "h3" | "h4" | "h5";
export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";

export type HeadingTone = "default" | "inverted";

export interface HeadingProps {
  as?: HeadingTag;
  variant?: HeadingVariant;
  tone?: HeadingTone;
  children: React.ReactNode;
  className?: string;
}

const HEADING_CLASSES: Record<HeadingVariant, string> = {
  display: "ds-display",
  h1: "ds-h1",
  h2: "ds-h2",
  h3: "ds-h3",
  h4: "ds-h4",
  h5: "ds-h5",
};

export function Heading({
  as: Tag = "h2",
  variant = "h2",
  tone = "default",
  children,
  className,
}: HeadingProps) {
  return (
    <Tag
      className={cn(
        HEADING_CLASSES[variant],
        tone === "inverted" ? "text-surface" : "text-text",
        className
      )}
    >
      {children}
    </Tag>
  );
}

export interface TwoToneHeadingProps {
  as?: HeadingTag;
  variant?: HeadingVariant;
  primary: React.ReactNode;
  muted: React.ReactNode;
  className?: string;
}

/**
 * Two-tone heading: dark primary text followed by muted grey-blue continuation.
 */
export function TwoToneHeading({
  as: Tag = "h2",
  variant = "h2",
  primary,
  muted,
  className,
}: TwoToneHeadingProps) {
  return (
    <Tag className={cn(HEADING_CLASSES[variant], "text-text", className)}>
      <span>{primary} </span>
      <span className="text-text-muted">{muted}</span>
    </Tag>
  );
}

export type TextVariant = "body-l" | "body" | "small" | "caption" | "overline";
export type TextTone = "default" | "muted" | "inverted" | "inverted-muted";

export interface TextProps {
  as?: "p" | "span" | "div";
  variant?: TextVariant;
  muted?: boolean;
  tone?: TextTone;
  malayalam?: boolean;
  children: React.ReactNode;
  className?: string;
}

const TEXT_CLASSES: Record<TextVariant, string> = {
  "body-l": "ds-body-l",
  body: "ds-body",
  small: "ds-small",
  caption: "ds-caption",
  overline: "ds-overline",
};

const TEXT_TONE_CLASSES: Record<TextTone, string> = {
  default: "text-text",
  muted: "text-text-muted",
  inverted: "text-surface",
  "inverted-muted": "text-primary-100",
};

export function Text({
  as: Tag = "p",
  variant = "body",
  muted = false,
  tone,
  malayalam = false,
  children,
  className,
}: TextProps) {
  const resolvedTone: TextTone = tone ?? (muted ? "muted" : "default");
  return (
    <Tag
      lang={malayalam ? "ml" : undefined}
      className={cn(
        TEXT_CLASSES[variant],
        TEXT_TONE_CLASSES[resolvedTone],
        malayalam && "font-malayalam",
        className
      )}
    >
      {children}
    </Tag>
  );
}
