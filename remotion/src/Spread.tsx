// Full cover for the printer: back cover, spine and front cover side by side
// over one photo, then the bleed and a white margin with the crop marks.
//
// Sizes are in mm. The composition has the sheet's physical size at 96 px per
// inch (CSS pixels), which is how Chrome prints a PDF: a .pdf render comes out
// at the right paper size. For a 300 dpi image, render with --scale=3.125.
//
// The pages keep the covers' layout (1015px wide), scaled to the page width.

import type { CalculateMetadataFunction } from "remotion";
import { AbsoluteFill, useVideoConfig } from "remotion";
import { BackPage } from "./BackCover";
import { Backdrop, BASE, FrontPage } from "./Cover";
import { Logo } from "./logo/Logo";
import type { LogoOptions, SpineProps, SpreadProps } from "./schema";

const PX_PER_MM = 96 / 25.4;
// Thickness of the crop marks: 0.25 pt.
const HAIRLINE = (0.25 * 25.4) / 72;

/** The sheet in mm, and the distance from its edge to the trim. */
function sheetOf(p: SpreadProps) {
  const edge = p.bleed + p.marks;
  return { edge, width: 2 * p.pageWidth + p.spineWidth + 2 * edge, height: p.pageHeight + 2 * edge };
}

// Rounded up to whole pixels: the spread is centred in the extra fraction.
export const spreadSize: CalculateMetadataFunction<SpreadProps> = ({ props }) => {
  const sheet = sheetOf(props);
  return { width: Math.ceil(sheet.width * PX_PER_MM), height: Math.ceil(sheet.height * PX_PER_MM) };
};

export function Spread(p: SpreadProps) {
  const { width, height } = useVideoConfig();
  const sheet = sheetOf(p);
  // Layout px per mm: the pages are BASE px wide.
  const unit = BASE / p.pageWidth;
  const mm = (value: number) => value * unit;
  const part = (x: number, w: number) => ({ left: mm(x), top: mm(sheet.edge), width: mm(w), height: mm(p.pageHeight) });
  const spineX = sheet.edge + p.pageWidth;
  // zoom rather than the covers' scale: Chrome splits a PDF into pages by the
  // size before scale, which is taller than the paper here.
  const zoom = PX_PER_MM / unit;

  return (
    <AbsoluteFill style={{ backgroundColor: "#fff" }}>
      <section
        className="cover"
        data-brand=""
        style={{
          ["--oe-brand" as string]: p.brand,
          zoom,
          left: (width - sheet.width * PX_PER_MM) / 2 / zoom,
          top: (height - sheet.height * PX_PER_MM) / 2 / zoom,
          width: mm(sheet.width),
          height: mm(sheet.height),
        }}
      >
        <div className="spread-part spread-bleed" style={{ inset: mm(p.marks) }}>
          <Backdrop image={p.image} imageFocus={p.imageFocus} overlay={p.overlay} blur={p.blur} />
        </div>
        <div className="spread-part" style={part(sheet.edge, p.pageWidth)}>
          <BackPage {...p.back} brand={p.brand} />
        </div>
        {p.spineWidth > 0 && (
          <div className="spread-part" style={part(spineX, p.spineWidth)}>
            <Spine spine={p.spine} logo={p.front.logo} width={mm(p.spineWidth)} />
          </div>
        )}
        <div className="spread-part" style={part(spineX + p.spineWidth, p.pageWidth)}>
          <FrontPage {...p.front} brand={p.brand} />
        </div>
        {p.marks > 0 && <CropMarks {...sheet} xs={[sheet.edge, spineX, spineX + p.spineWidth, sheet.width - sheet.edge]} margin={p.marks} />}
      </section>
    </AbsoluteFill>
  );
}

/** The front cover's logo upright at the top, the title along the spine, a short text at the bottom. */
function Spine({ spine, logo, width }: { spine: SpineProps; logo: LogoOptions; width: number }) {
  return (
    <div className={`spine spine--${spine.direction}`} style={{ ["--spine-width" as string]: `${width}px` }}>
      {spine.logo && <Logo options={{ ...logo, variant: "mark", size: undefined }} />}
      <p className="spine-title">{spine.title}</p>
      {spine.footer && <p className="spine-footer">{spine.footer}</p>}
    </div>
  );
}

/**
 * Crop marks in the margin, from the sheet's edge to the bleed: on the lines
 * of the trim at the four corners, and on the spine's folds (xs, in mm).
 */
function CropMarks({ width, height, edge, xs, margin }: { width: number; height: number; edge: number; xs: number[]; margin: number }) {
  const d = [
    ...xs.flatMap((x) => [`M${x} 0V${margin}`, `M${x} ${height - margin}V${height}`]),
    ...[edge, height - edge].flatMap((y) => [`M0 ${y}H${margin}`, `M${width - margin} ${y}H${width}`]),
  ];
  return (
    <svg className="spread-marks" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <path d={d.join("")} fill="none" stroke="#000" strokeWidth={HAIRLINE} />
    </svg>
  );
}
