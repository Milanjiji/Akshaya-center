import React from "react";
import { cn } from "@/lib/cn";

export type HeadingVariant = "display" | "h1" | "h2" | "h3" | "h4" | "h5";
export type HeadingTag = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p";

export interface HeadingProps {
  as?: HeadingTag;
  variant?: HeadingVariant;
  children: React.ReactNode;
  className?: string;
}

const HEADING_CLASSES: Record<HeadingVariant, string> = {
  display: "ds-display text-text",
  h1: "ds-h1 text-text",
  h2: "ds-h2 text-text",
  h3: "ds-h3 text-text",
  h4: "ds-h4 text-text",
  h5: "ds-h5 text-text",
};

export function Heading({
  as: Tag = "h2",
  variant = "h2",
  children,
  className,
}: HeadingProps) {
  return <Tag className={cn(HEADING_CLASSES[variant], className)}>{children}</Tag>;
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
    <Tag className={cn(HEADING_CLASSES[variant], className)}>
      <span>{primary} </span>
      <span className="text-text-muted">{muted}</span>
    </Tag>
  );
}

export type TextVariant = "body-l" | "body" | "small" | "caption" | "overline";

export interface TextProps {
  as?: "p" | "span" | "div";
  variant?: TextVariant;
  muted?: boolean;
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

export function Text({
  as: Tag = "p",
  variant = "body",
  muted = false,
  malayalam = false,
  children,
  className,
}: TextProps) {
  return (
    <Tag
      lang={malayalam ? "ml" : undefined}
      className={cn(
        TEXT_CLASSES[variant],
        muted ? "text-text-muted" : "text-text",
        malayalam && "font-malayalam",
        className
      )}
    >
      {children}
    </Tag>
  );
}
