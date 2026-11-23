// Content of an event poster. Every field is editable in the Studio's props
// panel, or given on the command line with `--props=event.json`.

import { zColor, zTextarea } from "@remotion/zod-types";
import { z } from "zod";
import sample from "../../docs/sample-vector.json";

export const ICONS = ["calendar", "drink", "location", "ticket", "people", "link"] as const;

// The charter's logo (logo/logo.js), shared by every composition.
export const logoSchema = z.object({
  // "mark": frame and initials; "full": with the wordmark under it; "lockup":
  // initials on the left, the label stacked on the right (not square, no matrix).
  variant: z.enum(["mark", "full", "lockup"]),
  // Letters in the frame; empty for the drawn Œ ligature.
  initials: z.string().max(3),
  // Small text after the initials, at the top (e.g. "26").
  exponent: z.string().max(4),
  // Wordmark ("lockup": a new line at each hyphen or space).
  label: z.string(),
  // Width in px of the layout (scaled with the format).
  size: z.number().min(48).max(320).step(4),
  // Semantic matrix drawn behind the initials (sample vector of the docs).
  vector: z.boolean(),
  vignette: z.boolean(),
  tint: z.boolean(),
  // Off for the letters and wordmark alone; `ink` then has to contrast with
  // what is behind the logo.
  background: z.boolean().default(true),
  frame: z.boolean().default(true),
  // Colour of the letters and the wordmark.
  ink: zColor().default("#ffffff"),
  // Thickness of the wordmark: 100 is the thinnest, 900 the heaviest.
  labelWeight: z.number().min(100).max(900).step(100).default(500),
});

export type LogoOptions = z.infer<typeof logoSchema>;

export const posterSchema = z.object({
  // Brand colour of the project (white text on it must reach 4.5:1).
  brand: zColor(),
  edition: z.string(),
  intro: z.string(),
  tagline: zTextarea(),
  eyebrow: z.string(),
  title: zTextarea(),
  infos: z.array(z.object({
    icon: z.enum(ICONS),
    label: z.string(),
    value: z.string(),
  })).max(4),
  topicsLabel: z.string(),
  topics: z.array(z.object({
    title: z.string(),
    speaker: z.string(),
  })).max(5),
  // Background photo: a URL, or a file of docs/ (the public dir) such as "hero-sample.svg".
  image: z.string(),
  logo: logoSchema,
});

export type PosterProps = z.infer<typeof posterSchema>;

// Partner logo of the covers (URL or file of docs/).
export const partnerSchema = z.object({
  src: z.string(),
  // Rounding, in % of the logo's shorter side: 50 gives a circle or a pill.
  // Follows the logo's box: it only shows on a logo with a filled background.
  radius: z.number().min(0).max(50).step(1),
  // To even out the row:
  // - grayscale: black and white, any logo;
  // - white / brand: one colour, for a logo on a transparent background (an
  //   opaque image becomes a plain rectangle);
  // - remove-light / remove-dark: for an opaque image (JPEG), whose light or
  //   dark background disappears and leaves the logo in light grey.
  filter: z.enum(["none", "grayscale", "white", "brand", "remove-light", "remove-dark"]),
});

export type Partner = z.infer<typeof partnerSchema>;

// Book cover: logo and subtitle at the top, title between two rules, partner
// logos in a row at the bottom.
export const coverSchema = z.object({
  brand: zColor(),
  edition: z.string(),
  // Thickness of the edition line: 100 is the thinnest, 900 the heaviest.
  editionWeight: z.number().min(100).max(900).step(100),
  intro: zTextarea(),
  eyebrow: z.string(),
  title: zTextarea(),
  // Background photo (URL or file of docs/), and the part of it that stays in
  // view horizontally: 0 = left edge, 100 = right edge.
  image: z.string(),
  imageFocus: z.number().min(0).max(100).step(1),
  // Darkness of the overlay that keeps the text readable.
  overlay: z.number().min(0).max(1).step(0.05),
  logo: logoSchema,
  // Partner logos, shown at the same height in a row.
  partners: z.array(partnerSchema).max(6),
});

export type CoverProps = z.infer<typeof coverSchema>;

// Back cover: title over a rule, key facts next to a photo, the abstract, and
// the same partner logos as the front.
export const backCoverSchema = z.object({
  brand: zColor(),
  title: zTextarea(),
  infos: z.array(z.object({
    // "none" for a label without icon.
    icon: z.enum([...ICONS, "topics", "none"]),
    label: z.string(),
    value: zTextarea(),
  })).max(4),
  // Photo next to the key facts (URL or file of docs/).
  photo: z.string(),
  // Part of the photo that stays in view vertically: 0 = top, 100 = bottom.
  photoFocus: z.number().min(0).max(100).step(1),
  abstractLabel: z.string(),
  // Paragraphs separated by an empty line.
  abstract: zTextarea(),
  image: z.string(),
  imageFocus: z.number().min(0).max(100).step(1),
  overlay: z.number().min(0).max(1).step(0.05),
  // Blur of the background photo, in px, so it stays behind the text.
  blur: z.number().min(0).max(20).step(1),
  partners: z.array(partnerSchema).max(6),
  // Shown at the bottom left, as typed (e.g. "www.cytopia.fr"). Empty to leave it out.
  websiteLabel: z.string(),
  website: z.string(),
  // ISBN-13 (or ISBN-10), hyphens allowed: drawn as an EAN-13 barcode at the
  // bottom right. Empty to leave it out.
  isbn: z.string(),
  // Bars and text, and the box behind them. Scanners need dark bars on a
  // light, plain background.
  barcodeColor: zColor(),
  barcodeBackground: zColor(),
});

export type BackCoverProps = z.infer<typeof backCoverSchema>;

// A cover's contents without its background, which the spread shares.
export type FrontProps = Omit<CoverProps, "image" | "imageFocus" | "overlay">;
export type BackProps = Omit<BackCoverProps, "image" | "imageFocus" | "overlay" | "blur">;

// Spine of the spread: the front cover's logo at the top, the title along it,
// a short text at the bottom.
export const spineSchema = z.object({
  logo: z.boolean(),
  title: z.string(),
  // e.g. the year; empty to leave it out.
  footer: z.string(),
  // Bottom to top in France, top to bottom in English-speaking countries.
  direction: z.enum(["bottom-to-top", "top-to-bottom"]),
});

export type SpineProps = z.infer<typeof spineSchema>;

// Full cover for the printer: back cover, spine and front cover on one
// background, with the bleed and crop marks around them. Sizes in mm.
export const spreadSchema = z.object({
  brand: zColor(),
  // Trim size of one cover (A5: 148 × 210).
  pageWidth: z.number().min(50).max(500).step(0.5),
  pageHeight: z.number().min(50).max(500).step(0.5),
  spineWidth: z.number().min(0).max(100).step(0.1),
  // The background goes this far beyond the trim, so that the cut leaves no white edge.
  bleed: z.number().min(0).max(20).step(0.5),
  // White space around the bleed for the crop marks (0: no marks).
  marks: z.number().min(0).max(30).step(0.5),
  // One photo behind the three parts; imageFocus as on the covers.
  image: z.string(),
  imageFocus: z.number().min(0).max(100).step(1),
  overlay: z.number().min(0).max(1).step(0.05),
  blur: z.number().min(0).max(20).step(1),
  front: coverSchema.omit({ brand: true, image: true, imageFocus: true, overlay: true }),
  spine: spineSchema,
  back: backCoverSchema.omit({ brand: true, image: true, imageFocus: true, overlay: true, blur: true }),
});

export type SpreadProps = z.infer<typeof spreadSchema>;

export const sampleVector: number[] = sample.vector;
