import { cn } from "@/lib/utils";

/**
 * Abstract backdrop, shared by the banner and the marketing sections.
 *
 * Eight variants. The banner picks by slide index so consecutive slides never
 * repeat a shape; sections name the one they want, matching the idea they are
 * about — a lattice behind "one network", contours behind a schedule, rays
 * behind a call to action.
 *
 * Everything is drawn from `--accent` and `--accent-2`, so a backdrop restyles
 * with the palette instead of being pinned to one set of hues. Opacity is kept
 * low and geometry is kept away from the centre: the product is the subject,
 * and a backdrop that competes with it has failed.
 *
 * Pure SVG — no images to load, scales to any size, and costs nothing on a
 * slide that is only on screen for two seconds.
 */

const STROKE = "var(--accent)";
const STROKE_2 = "var(--accent-2)";

/* Concentric rings — a target, offset so it isn't a bullseye behind the product. */
function Rings() {
  return (
    <g fill="none" strokeWidth="1.4">
      {[46, 78, 112, 148, 186].map((r, i) => (
        <circle
          key={r}
          cx="200"
          cy="200"
          r={r}
          stroke={i % 2 ? STROKE_2 : STROKE}
          strokeDasharray={i % 2 ? "2 7" : undefined}
          opacity={0.95 - i * 0.11}
        />
      ))}
    </g>
  );
}

/* Radial rays, fanning out from behind the subject. */
function Rays() {
  return (
    <g stroke={STROKE} strokeWidth="1.3" strokeLinecap="round">
      {Array.from({ length: 28 }, (_, i) => {
        const a = (i / 28) * Math.PI * 2;
        const inner = 92;
        const outer = i % 3 === 0 ? 196 : 150;
        return (
          <line
            key={i}
            x1={200 + Math.cos(a) * inner}
            y1={200 + Math.sin(a) * inner}
            x2={200 + Math.cos(a) * outer}
            y2={200 + Math.sin(a) * outer}
            opacity={i % 3 === 0 ? 0.9 : 0.5}
          />
        );
      })}
    </g>
  );
}

/* Halftone — dots growing toward the edges, so the middle stays quiet. */
function Halftone() {
  const dots = [];
  for (let y = 0; y < 13; y++) {
    for (let x = 0; x < 13; x++) {
      const cx = 20 + x * 30;
      const cy = 20 + y * 30;
      const d = Math.hypot(cx - 200, cy - 200);
      if (d < 96) continue; // clear the subject
      dots.push(
        <circle
          key={`${x}-${y}`}
          cx={cx}
          cy={cy}
          r={Math.min(4.4, d / 52)}
          fill={x % 2 === y % 2 ? STROKE : STROKE_2}
          opacity={Math.min(0.9, d / 240)}
        />,
      );
    }
  }
  return <g>{dots}</g>;
}

/* Topographic contours. */
function Contours() {
  return (
    <g fill="none" strokeWidth="1.4">
      {Array.from({ length: 7 }, (_, i) => {
        const o = i * 26;
        return (
          <path
            key={i}
            d={`M-20 ${150 + o} C 70 ${100 + o}, 130 ${210 + o}, 210 ${
              158 + o
            } S 350 ${104 + o}, 420 ${146 + o}`}
            stroke={i % 2 ? STROKE_2 : STROKE}
            opacity={0.7 - i * 0.06}
          />
        );
      })}
    </g>
  );
}

/* Hex lattice. */
function Lattice() {
  const cells = [];
  const w = 46;
  const h = 40;
  for (let row = -1; row < 12; row++) {
    for (let col = -1; col < 11; col++) {
      const cx = col * w + (row % 2 ? w / 2 : 0);
      const cy = row * h * 0.78;
      if (Math.hypot(cx - 200, cy - 200) < 104) continue;
      const pts = Array.from({ length: 6 }, (_, i) => {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        return `${cx + Math.cos(a) * 20},${cy + Math.sin(a) * 20}`;
      }).join(" ");
      cells.push(
        <polygon
          key={`${row}-${col}`}
          points={pts}
          fill="none"
          stroke={(row + col) % 3 === 0 ? STROKE_2 : STROKE}
          strokeWidth="1.2"
          opacity={0.42}
        />,
      );
    }
  }
  return <g>{cells}</g>;
}

/* Orbit arcs at different radii and sweeps. */
function Orbits() {
  return (
    <g fill="none" strokeWidth="1.4" strokeLinecap="round">
      {[
        { r: 108, from: -30, to: 140, s: STROKE },
        { r: 138, from: 120, to: 300, s: STROKE_2 },
        { r: 168, from: 210, to: 380, s: STROKE },
        { r: 196, from: 20, to: 130, s: STROKE_2 },
      ].map((o, i) => {
        const p = (deg: number) => {
          const a = (deg * Math.PI) / 180;
          return [200 + Math.cos(a) * o.r, 200 + Math.sin(a) * o.r];
        };
        const [x1, y1] = p(o.from);
        const [x2, y2] = p(o.to);
        const large = o.to - o.from > 180 ? 1 : 0;
        return (
          <path
            key={i}
            d={`M${x1} ${y1} A ${o.r} ${o.r} 0 ${large} 1 ${x2} ${y2}`}
            stroke={o.s}
            opacity={0.85 - i * 0.09}
          />
        );
      })}
    </g>
  );
}

/* Soft blobs — the only filled variant, kept very low. */
function Blobs() {
  return (
    <g>
      <ellipse cx="112" cy="128" rx="104" ry="88" fill={STROKE} opacity="0.2" />
      <ellipse cx="292" cy="268" rx="118" ry="96" fill={STROKE_2} opacity="0.17" />
      <ellipse
        cx="248"
        cy="104"
        rx="72"
        ry="64"
        fill="none"
        stroke={STROKE}
        strokeWidth="1"
        opacity="0.4"
      />
    </g>
  );
}

/* Diagonal ribbons. */
function Ribbons() {
  return (
    <g strokeWidth="1.3" fill="none">
      {Array.from({ length: 16 }, (_, i) => (
        <line
          key={i}
          x1={-60 + i * 34}
          y1="-20"
          x2={60 + i * 34}
          y2="420"
          stroke={i % 3 === 0 ? STROKE_2 : STROKE}
          opacity={i % 3 === 0 ? 0.55 : 0.22}
        />
      ))}
      <circle
        cx="200"
        cy="200"
        r="150"
        fill="none"
        stroke={STROKE}
        strokeWidth="1.2"
        strokeDasharray="3 9"
        opacity="0.5"
      />
    </g>
  );
}

const VARIANTS = [
  Rings,
  Halftone,
  Orbits,
  Contours,
  Rays,
  Lattice,
  Ribbons,
  Blobs,
];

export const PATTERNS = {
  rings: 0,
  halftone: 1,
  orbits: 2,
  contours: 3,
  rays: 4,
  lattice: 5,
  ribbons: 6,
  blobs: 7,
} as const;

export type PatternName = keyof typeof PATTERNS;

/** Variants that read well rotating; the rest would look like a spinning grid. */
const SPINS = new Set([0, 2, 4]);

export function SlideBackdrop({
  index,
  variant,
  spin: spinProp,
  className,
}: {
  /** Banner use: picks a variant by slide position. */
  index?: number;
  /** Section use: name the shape directly. */
  variant?: PatternName;
  /** Override the default spin decision for this variant. */
  spin?: boolean;
  className?: string;
}) {
  const slot = variant !== undefined ? PATTERNS[variant] : ((index ?? 0) % VARIANTS.length);
  const Shape = VARIANTS[slot];
  const spin = spinProp ?? SPINS.has(slot);

  return (
    <div
      aria-hidden
      className={cn("pointer-events-none absolute inset-0", className)}
    >
      <svg
        viewBox="0 0 400 400"
        /* Square and centred regardless of the frame's aspect, so the geometry
           never stretches into ovals on a wide viewport. */
        preserveAspectRatio="xMidYMid slice"
        className={cn(
          "size-full opacity-90",
          spin && "animate-spin-slow [--spin-duration:70s]",
        )}
        /* Fades out at the edges so the pattern dissolves into the hero
           instead of ending on the frame's bounding box. */
        style={{
          maskImage:
            "radial-gradient(closest-side, #000 72%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(closest-side, #000 72%, transparent 100%)",
        }}
      >
        <Shape />
      </svg>
    </div>
  );
}
