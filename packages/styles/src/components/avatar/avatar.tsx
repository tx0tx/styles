"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { type ComponentPropsWithoutRef, forwardRef, type ReactNode } from "react";
import { cx } from "../../internal/cx.ts";
import { useDefaults } from "../../theme/styles-provider.tsx";
import { StatusDot, type StatusDotProps } from "../status-dot/status-dot.tsx";

/** Fallback colours cycle through these semantic tones so one name always gets one colour. */
const FALLBACK_TONES = ["accent", "success", "info", "warning", "danger", "neutral"] as const;
const HASH_MULTIPLIER = 31;
const MAX_INITIALS = 2;

function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const picked = words.length > 1 ? [words[0], words[words.length - 1]] : words.slice(0, 1);
  return picked
    .map((word) => Array.from(word ?? "")[0] ?? "")
    .join("")
    .slice(0, MAX_INITIALS)
    .toUpperCase();
}

function toneForName(name: string): (typeof FALLBACK_TONES)[number] {
  let hash = 0;
  for (const char of name) hash = (hash * HASH_MULTIPLIER + (char.codePointAt(0) ?? 0)) >>> 0;
  return FALLBACK_TONES[hash % FALLBACK_TONES.length] ?? "neutral";
}

export interface AvatarProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** Full name of the person or entity. It is the accessible name and the source of the initials and fallback colour. */
  name: string;
  /** Image URL. While it loads, or if it fails, the initials show instead. */
  src?: string;
  /**
   * Avatar diameter.
   * @default "md"
   */
  size?: "sm" | "md" | "lg";
  /**
   * Outline shape.
   * @default "circle"
   */
  shape?: "circle" | "square";
  /** Replaces the initials in the fallback, for example an icon for a bot or a team. */
  fallback?: ReactNode;
  /** Presence badge in the corner. Its `label` is read after the name. */
  status?: Pick<StatusDotProps, "tone" | "label" | "pulse">;
}

/** A user or entity picture that falls back to coloured initials when the image is missing or fails. */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(props, ref) {
  const {
    name,
    src,
    size = "md",
    shape = "circle",
    fallback,
    status,
    className,
    ...rest
  } = useDefaults("Avatar", props);

  return (
    <span
      ref={ref}
      className={cx("jp-avatar", className)}
      data-size={size}
      data-shape={shape}
      data-tone={toneForName(name)}
      {...rest}
    >
      <BaseAvatar.Root className="jp-avatar__frame" role="img" aria-label={name}>
        {src ? <BaseAvatar.Image className="jp-avatar__image" src={src} alt="" /> : null}
        <BaseAvatar.Fallback className="jp-avatar__fallback">
          {fallback ?? getInitials(name)}
        </BaseAvatar.Fallback>
      </BaseAvatar.Root>
      {status ? <StatusDot className="jp-avatar__status" showLabel={false} {...status} /> : null}
    </span>
  );
});
