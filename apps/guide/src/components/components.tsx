import "@openboa/yogurt/agent-kit.css";
import { Text } from "@openboa/yogurt";
import { lazy, Suspense } from "react";
import "./ui-catalog.css";

import { actionPreviews, isActionPreview } from "../examples/specimens/action-states";
import type { PreviewId } from "./component-previews";
import { Catalog } from "./ui-catalog";
import "./previews/motion-previews.css";

const AdditionalPreview = lazy(() =>
  import("./previews/motion-previews").then((m) => ({ default: m.MotionComponentPreview })),
);

function MotionPreview({ id }: { id: PreviewId }) {
  return (
    <div className="motion-pattern-sample" id={id}>
      {isActionPreview(id) ? (
        actionPreviews[id]
      ) : (
        <Suspense fallback={<Text role="status">Loading preview…</Text>}>
          <AdditionalPreview id={id} />
        </Suspense>
      )}
    </div>
  );
}

export function Components({
  guideAppearance,
  url,
}: {
  guideAppearance: "light" | "dark";
  url: URL;
}) {
  const path = url.pathname.split("/")[2] ?? "button";
  let id = path;
  try {
    id = decodeURIComponent(path);
  } catch {
    /* An invalid path shows the component not found page. */
  }
  return (
    <Catalog
      guideAppearance={guideAppearance}
      motionPreview={MotionPreview}
      route={{ id, preview: url.searchParams.get("preview") }}
    />
  );
}
