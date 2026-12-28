import { createRoot } from "react-dom/client";
import { MotionComponentPreview } from "./motion-previews";
import { Catalog } from "./ui-catalog";

const host = document.getElementById("yogurt-ui-library");
if (host) {
  const inlinePreview = window !== window.top && host.hasAttribute("data-initial-component");
  createRoot(host).render(
    <Catalog inlinePreview={inlinePreview} motionPreview={MotionComponentPreview} />,
  );
}
