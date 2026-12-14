"use client";
import {
  playSprings,
  snap,
  springPreset
} from "./chunk-FLBH3ER4.js";

// packages/web/src/controls/atelier-shared.ts
import { useLayoutEffect, useRef } from "react";
function useSpringCssVar(nodeRef, varName, target, disabled = false) {
  const springRef = useRef(null);
  useLayoutEffect(() => {
    const node = nodeRef.current;
    if (!node) return;
    if (!springRef.current) {
      springRef.current = springPreset(target, "snappy");
      node.style.setProperty(varName, String(target));
      return;
    }
    const state = springRef.current;
    if (disabled) {
      snap(state, target);
      node.style.setProperty(varName, String(target));
      return;
    }
    state.target = target;
    return playSprings([state], () => {
      node.style.setProperty(varName, state.position.toFixed(4));
    });
  }, [nodeRef, varName, target, disabled]);
}
function countDecimalPlaces(num) {
  if (!Number.isFinite(num)) return 0;
  const text = num.toString().toLowerCase();
  if (text.includes("e-")) {
    const [mantissa = "", expPart = "0"] = text.split("e-");
    const frac = mantissa.includes(".") ? mantissa.split(".")[1]?.length ?? 0 : 0;
    return frac + Number.parseInt(expPart, 10);
  }
  return text.includes(".") ? text.split(".")[1]?.length ?? 0 : 0;
}

export {
  useSpringCssVar,
  countDecimalPlaces
};
