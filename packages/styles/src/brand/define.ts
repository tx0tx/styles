import type { ComponentType, SVGProps } from "react";
import type { TokenName } from "../tokens/tokens.generated.ts";

/** Colours a logo is drawn with. CSS values, so tokens and hex both work. */
export interface LogoPalette {
  /** Brand colour: the mark's fill. */
  accent: string;
  /** Drawn on top of `accent`. */
  onAccent: string;
  /** Wordmark and single-colour artwork. */
  ink: string;
}

export interface LogoArtworkProps extends SVGProps<SVGSVGElement> {
  /** Defaults to the live theme tokens, so the logo follows light and dark. */
  palette?: LogoPalette;
}

export type LogoVariant = "primary" | "mark" | "wordmark";

export interface BrandLogo {
  variant: LogoVariant;
  label: string;
  /** When to use this version. */
  usage: string;
  /** Smallest width, in pixels, at which it stays legible. */
  minWidth: number;
  /** The artwork as an SVG React component. Exports are rendered from it. */
  Artwork: ComponentType<LogoArtworkProps>;
}

export interface BrandColor {
  /** The token that carries the colour. */
  token: TokenName;
  name: string;
  /** What the colour means and where it appears. */
  usage: string;
}

export interface BrandTypeface {
  role: "display" | "body" | "mono";
  /** The token holding the font stack. */
  token: TokenName;
  name: string;
  usage: string;
  specimen: string;
}

export interface VoicePrinciple {
  title: string;
  description: string;
  /** A sentence written the right way. */
  do: string;
  /** The same sentence written the wrong way. */
  dont: string;
}

export interface Brand {
  name: string;
  tagline: string;
  /** One paragraph: who the brand is for and what it stands for. */
  story: string;
  values: Array<{ title: string; description: string }>;
  logos: BrandLogo[];
  logoRules: {
    /** How much empty space surrounds the logo. */
    clearSpace: string;
    /** Things never to do to the logo. */
    misuse: string[];
  };
  colors: BrandColor[];
  typography: BrandTypeface[];
  voice: {
    summary: string;
    principles: VoicePrinciple[];
    vocabulary: { prefer: string[]; avoid: string[] };
  };
  iconography: string[];
  imagery: string[];
  motion: string[];
  /** Rules for spacing, grids and page width. */
  layout?: string[];
  /** True while the brand uses stand-in artwork and copy. The brand book shows a notice. */
  placeholder?: boolean;
}

/** A brand as published in `brand.json`: plain data, with each logo rendered to standalone SVG. */
export type BrandData = Omit<Brand, "logos"> & {
  logos: Array<Omit<BrandLogo, "Artwork"> & { svg: { light: string; dark: string } }>;
};

/** Declares a brand. The gallery renders a brand book from it and the MCP server serves it to agents. */
export function defineBrand(brand: Brand): Brand {
  return brand;
}

/** Palette that tracks the active theme. */
export const THEME_PALETTE: LogoPalette = {
  accent: "var(--jp-color-accent)",
  onAccent: "var(--jp-color-accent-fg)",
  ink: "var(--jp-color-fg)",
};
