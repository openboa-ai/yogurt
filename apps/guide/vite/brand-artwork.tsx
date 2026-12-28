import { type DualFace, OpenBoaLockup, OpenBoaMark, OpenBoaWordmark } from "@openboa/yogurt";
import { BRAND_ORANGE } from "../brand-colors";

const signature = "/assets/logo/openboa-lockup.svg";

export const artwork = [
  {
    id: "lockup",
    code: "01",
    title: "Horizontal signature",
    href: signature,
    width: 150,
    height: 30,
    detail: "Company covers, headers and presentations (B2 construction).",
  },
  {
    id: "organic",
    code: "02",
    title: "Organic solid mark",
    href: "/assets/logo/openboa-mark-organic.svg",
    width: 48,
    height: 48,
    detail: `Matte Orange (${BRAND_ORANGE}) 84×84 squircle with 6-spoke negative-space asterisk.`,
  },
  {
    id: "geometric",
    code: "03",
    title: "Geometric monotone mark",
    href: "/assets/logo/openboa-mark-geometric.svg",
    width: 48,
    height: 48,
    detail: "1:1 silhouette twin built from a 3-tone optical bead grid in adaptive currentColor.",
  },
  {
    id: "wordmark",
    code: "04",
    title: "Wordmark",
    href: "/assets/logo/openboa-wordmark.svg",
    width: 120,
    height: 27,
    detail: "Outlined OpenBoa name alone for compact company credits.",
  },
] as const;

export function BrandArtworkSpecimen({
  id,
  width,
  height,
  face,
  sweepNonce,
}: {
  id: (typeof artwork)[number]["id"];
  width: number;
  height: number;
  face?: DualFace;
  sweepNonce?: number;
}) {
  switch (id) {
    case "lockup":
      return (
        <OpenBoaLockup
          width={width}
          height={height}
          face={face ?? "geometric"}
          sweepNonce={sweepNonce}
          entryDelayMs={220}
          label=""
        />
      );
    case "organic":
      return <OpenBoaMark face="organic" entrySweep={false} size={width} label="" />;
    case "geometric":
      return <OpenBoaMark face="geometric" entrySweep={false} size={width} label="" />;
    case "wordmark":
      return <OpenBoaWordmark width={width} height={height} label="" />;
  }
}
