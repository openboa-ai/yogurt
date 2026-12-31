import { Meter } from "@openboa/yogurt/meter";
import { Text } from "@openboa/yogurt/text";

// The SDK meter carries the exact value. The print groups the scale into hundredths.
export function CapacityFigure({ label, used, capacity, unit = "", balance = false }) {
  const known = Number.isFinite(used) && used >= 0 && Number.isFinite(capacity) && capacity > 0;
  const full = known && used > capacity;
  return (
    <figure className="work-figure work-capacity" data-over={full || undefined}>
      <div className="work-ink" data-missing={!known || undefined}>
        {known && (
          <svg viewBox="0 0 600 332" aria-hidden="true">
            <g transform="rotate(-14 300 166)">
              {ribs.map(({ x, radius, tilt, position }) => (
                <rect
                  key={position}
                  x={x - 31}
                  y={166 - radius}
                  width="62"
                  height={radius * 2}
                  rx="19"
                  transform={`rotate(${tilt} ${x} 166)`}
                  style={{ "--slice": position }}
                  data-used={position <= used / capacity || undefined}
                />
              ))}
            </g>
          </svg>
        )}
      </div>
      <Meter label={label} used={used} capacity={capacity} unit={unit} />
      {balance ? (
        <Balance {...{ known, used, capacity, full, unit }} />
      ) : (
        <figcaption
          className={full ? undefined : "yg-sr-only"}
          aria-live="polite"
          aria-atomic="true"
        >
          {known && (
            <span className="yg-sr-only">
              {used} of {capacity} {unit}.{" "}
            </span>
          )}
          {full && <Text variant="help">Over capacity</Text>}
        </figcaption>
      )}
    </figure>
  );
}

const ribs = Array.from({ length: 100 }, (_, i) => {
  const phase = (i / 99) * Math.PI;
  return {
    x: 92 + (i / 99) * 416,
    radius: 92 + 26 * Math.sin(phase),
    tilt: 32 * Math.cos(phase + 0.5),
    position: (i + 1) / 100,
  };
});

// Subtract the decimal amounts shown by Meter, including fractional units.
function difference(a, b) {
  const parts = [a, b].map((value) => {
    const [digits, exponent = "0"] = String(value).split("e");
    const [whole, fraction = ""] = digits.split(".");
    return { coefficient: BigInt(whole + fraction), scale: fraction.length - Number(exponent) };
  });
  const scale = Math.max(0, ...parts.map((part) => part.scale));
  const [left, right] = parts.map((part) => part.coefficient * 10n ** BigInt(scale - part.scale));
  const amount = String(left > right ? left - right : right - left).padStart(scale + 1, "0");
  if (!scale) return amount;
  const tail = amount.slice(-scale).replace(/0+$/, "");
  const whole = amount.slice(0, -scale);
  return tail ? `${whole}.${tail}` : whole;
}

function Balance({ known, used, capacity, full, unit }) {
  return (
    <figcaption className="work-balance" aria-live="polite" aria-atomic="true">
      {known ? (
        <>
          <strong>{difference(capacity, used)}</strong>
          <span>
            {unit} {full ? "over" : used === capacity ? "· Exact fit" : "left"}
          </span>
        </>
      ) : (
        <Text variant="help">Estimate unavailable</Text>
      )}
    </figcaption>
  );
}
