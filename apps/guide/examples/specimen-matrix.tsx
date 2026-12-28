import * as Y from "@openboa/yogurt";
import type { ReactNode } from "react";

export function SpecimenMatrix({ children }: { children: ReactNode }) {
  return <div className="specimen-matrix">{children}</div>;
}

export function MatrixRow({
  label,
  stack = false,
  children,
}: {
  label: string;
  stack?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="specimen-matrix-row">
      <Y.Text variant="meta" className="specimen-matrix-label">
        {label}
      </Y.Text>
      <div className="specimen-matrix-cells" data-stack={stack || undefined}>
        {children}
      </div>
    </div>
  );
}
