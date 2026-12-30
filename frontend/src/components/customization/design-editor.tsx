"use client";

import { useMemo, useRef, useState } from "react";
import { printArea, teeMarkup, type Cut, type Side } from "./tee-art";
import {
  artworkTreatment,
  BACKDROP,
  layerInner,
  layerTransform,
  type Layer,
  type Logo,
} from "./design-model";

/**
 * The garment canvas: the tee, the buyer's artwork between the cloth and its
 * shading, and handles to move, resize and rotate the selected piece.
 *
 * Everything is in the garment's own 1000x1000 space; pointer positions are
 * mapped into it through the SVG's screen matrix, so the maths is the same
 * at any display size and on touch.
 */

type Drag =
  | { mode: "move"; id: string; dx: number; dy: number }
  | { mode: "scale"; id: string; startDist: number; w: number; h: number }
  | { mode: "rotate"; id: string };

const MIN_W = 24;
const MAX_W = 1000;

export function DesignEditor({
  cut,
  side,
  colour,
  methodSlug,
  layers,
  logos,
  selectedId,
  onSelect,
  onChange,
  onRemove,
  showGuide,
  label,
}: {
  cut: Cut;
  side: Side;
  colour: string;
  methodSlug: string;
  layers: Layer[];
  logos: Logo[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onChange: (id: string, patch: Partial<Layer>) => void;
  onRemove: (id: string) => void;
  showGuide: boolean;
  label: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const id = `ed-${side}`;
  const tee = useMemo(() => teeMarkup({ cut, side, colour, id }), [cut, side, colour, id]);
  const treat = useMemo(() => artworkTreatment(methodSlug, colour, id), [methodSlug, colour, id]);
  const area = printArea(cut, side);
  const mine = layers.filter((l) => l.side === side);
  const selected = mine.find((l) => l.id === selectedId) ?? null;

  function point(e: { clientX: number; clientY: number }) {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function begin(e: React.PointerEvent, next: Drag) {
    e.stopPropagation();
    e.preventDefault();
    svgRef.current?.setPointerCapture(e.pointerId);
    svgRef.current?.focus({ preventScroll: true });
    setDrag(next);
  }

  function startMove(e: React.PointerEvent, layer: Layer) {
    onSelect(layer.id);
    const p = point(e);
    begin(e, { mode: "move", id: layer.id, dx: p.x - layer.x, dy: p.y - layer.y });
  }

  function startScale(e: React.PointerEvent, layer: Layer) {
    const p = point(e);
    const startDist = Math.hypot(p.x - layer.x, p.y - layer.y) || 1;
    begin(e, { mode: "scale", id: layer.id, startDist, w: layer.w, h: layer.h });
  }

  function onMove(e: React.PointerEvent) {
    if (!drag) return;
    const layer = mine.find((l) => l.id === drag.id);
    if (!layer) return;
    const p = point(e);
    if (drag.mode === "move") {
      onChange(layer.id, {
        x: clamp(p.x - drag.dx, 80, 920),
        y: clamp(p.y - drag.dy, 100, 960),
      });
    } else if (drag.mode === "scale") {
      const k = Math.hypot(p.x - layer.x, p.y - layer.y) / drag.startDist;
      const w = clamp(drag.w * k, MIN_W, MAX_W);
      onChange(layer.id, { w, h: (drag.h / drag.w) * w });
    } else {
      let deg = (Math.atan2(p.y - layer.y, p.x - layer.x) * 180) / Math.PI + 90;
      if (deg > 180) deg -= 360;
      // Shift snaps to 15°; otherwise snap to square when close.
      const step = e.shiftKey ? 15 : 90;
      const snapped = Math.round(deg / step) * step;
      if (e.shiftKey || Math.abs(deg - snapped) < 4) deg = snapped;
      onChange(layer.id, { rotation: Math.round(deg * 10) / 10 });
    }
  }

  function end(e: React.PointerEvent) {
    if (svgRef.current?.hasPointerCapture(e.pointerId)) {
      svgRef.current.releasePointerCapture(e.pointerId);
    }
    setDrag(null);
  }

  function onKey(e: React.KeyboardEvent) {
    if (!selected) return;
    const step = e.shiftKey ? 10 : 2;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[e.key]) {
      e.preventDefault();
      const [dx, dy] = moves[e.key];
      onChange(selected.id, {
        x: clamp(selected.x + dx, 80, 920),
        y: clamp(selected.y + dy, 100, 960),
      });
    } else if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      onRemove(selected.id);
    } else if (e.key === "Escape") {
      onSelect(null);
    } else if (e.key === "+" || e.key === "=" || e.key === "-") {
      e.preventDefault();
      const k = e.key === "-" ? 1 / 1.05 : 1.05;
      const w = clamp(selected.w * k, MIN_W, MAX_W);
      onChange(selected.id, { w, h: (selected.h / selected.w) * w });
    }
  }

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 1000 1000"
      role="application"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKey}
      onPointerMove={onMove}
      onPointerUp={end}
      onPointerCancel={end}
      onPointerDown={() => onSelect(null)}
      className="block h-full w-full touch-none select-none outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
      style={{ cursor: drag?.mode === "move" ? "grabbing" : undefined }}
    >
      <defs>
        <radialGradient id={`${id}-bd`} cx="0.5" cy="0.1" r="1">
          <stop offset="0" stopColor={BACKDROP.from} />
          <stop offset="1" stopColor={BACKDROP.to} />
        </radialGradient>
      </defs>
      <defs dangerouslySetInnerHTML={{ __html: tee.defs + treat.defs }} />
      <rect width="1000" height="1000" fill={`url(#${id}-bd)`} />
      <g dangerouslySetInnerHTML={{ __html: tee.base }} />

      {showGuide && (
        <rect
          x={area.x1}
          y={area.y1}
          width={area.x2 - area.x1}
          height={area.y2 - area.y1}
          rx="6"
          fill="none"
          stroke="#000"
          strokeOpacity="0.22"
          strokeWidth="2"
          strokeDasharray="10 8"
          pointerEvents="none"
        />
      )}

      <g clipPath={tee.clipRef}>
        {/* `treat.attrs` is a filter or a blend mode; parsed into props here
            so the export (a string) and the editor (React) agree. */}
        <g {...treatProps(treat.attrs)}>
          {mine.map((layer) => (
            <g
              key={layer.id}
              transform={layerTransform(layer)}
              onPointerDown={(e) => startMove(e, layer)}
              style={{ cursor: drag ? undefined : "grab" }}
              dangerouslySetInnerHTML={{ __html: hitBox(layer) + layerInner(layer, logos) }}
            />
          ))}
        </g>
      </g>

      <g pointerEvents="none" dangerouslySetInnerHTML={{ __html: tee.overlay }} />

      {/* Pieces that hang off the cloth stay grabbable: an invisible copy of
          each box sits above the overlay. */}
      {mine.map((layer) => (
        <rect
          key={`hit-${layer.id}`}
          transform={layerTransform(layer)}
          x={-layer.w / 2}
          y={-layer.h / 2}
          width={layer.w}
          height={layer.h}
          fill="transparent"
          onPointerDown={(e) => startMove(e, layer)}
          style={{ cursor: drag ? undefined : "grab" }}
        />
      ))}

      {selected && (
        <g transform={layerTransform(selected)}>
          <rect
            x={-selected.w / 2}
            y={-selected.h / 2}
            width={selected.w}
            height={selected.h}
            fill="none"
            stroke="#2563eb"
            strokeWidth="2.5"
            strokeDasharray="8 6"
            pointerEvents="none"
          />
          <line
            x1="0"
            y1={-selected.h / 2}
            x2="0"
            y2={-selected.h / 2 - 44}
            stroke="#2563eb"
            strokeWidth="2.5"
            pointerEvents="none"
          />
          <Handle
            cx={0}
            cy={-selected.h / 2 - 44}
            cursor="grab"
            round
            label="Rotate"
            onPointerDown={(e) => begin(e, { mode: "rotate", id: selected.id })}
          />
          {[
            [-1, -1, "nwse-resize"],
            [1, -1, "nesw-resize"],
            [1, 1, "nwse-resize"],
            [-1, 1, "nesw-resize"],
          ].map(([sx, sy, cur]) => (
            <Handle
              key={`${sx}${sy}`}
              cx={((sx as number) * selected.w) / 2}
              cy={((sy as number) * selected.h) / 2}
              cursor={cur as string}
              label="Resize"
              onPointerDown={(e) => startScale(e, selected)}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

function Handle({
  cx,
  cy,
  cursor,
  round,
  label,
  onPointerDown,
}: {
  cx: number;
  cy: number;
  cursor: string;
  round?: boolean;
  label: string;
  onPointerDown: (e: React.PointerEvent) => void;
}) {
  return (
    <g style={{ cursor }} onPointerDown={onPointerDown} aria-label={label}>
      {/* generous invisible target for fingers */}
      <circle cx={cx} cy={cy} r="30" fill="transparent" />
      {round ? (
        <circle cx={cx} cy={cy} r="13" fill="#fff" stroke="#2563eb" strokeWidth="3" />
      ) : (
        <rect x={cx - 11} y={cy - 11} width="22" height="22" rx="4" fill="#fff" stroke="#2563eb" strokeWidth="3" />
      )}
    </g>
  );
}

function hitBox(layer: Layer) {
  return `<rect x="${-layer.w / 2}" y="${-layer.h / 2}" width="${layer.w}" height="${layer.h}" fill="transparent"/>`;
}

function treatProps(attrs: string): React.SVGProps<SVGGElement> {
  const filter = attrs.match(/filter="([^"]+)"/)?.[1];
  if (filter) return { filter };
  if (attrs.includes("multiply")) return { style: { mixBlendMode: "multiply" } };
  return {};
}

function clamp(v: number, lo: number, hi: number) {
  return Math.min(hi, Math.max(lo, v));
}

/** A static, non-interactive view of one side, for the side switcher. */
export function TeeThumb({
  cut,
  side,
  colour,
  methodSlug,
  layers,
  logos,
}: {
  cut: Cut;
  side: Side;
  colour: string;
  methodSlug: string;
  layers: Layer[];
  logos: Logo[];
}) {
  const id = `th-${side}`;
  const tee = teeMarkup({ cut, side, colour, id });
  const treat = artworkTreatment(methodSlug, colour, id);
  const art = layers
    .filter((l) => l.side === side)
    .map((l) => `<g transform="${layerTransform(l)}">${layerInner(l, logos)}</g>`)
    .join("");
  return (
    <svg
      viewBox="40 60 920 920"
      aria-hidden
      className="block h-full w-full"
      dangerouslySetInnerHTML={{
        __html: `<defs>${tee.defs}${treat.defs}</defs>${tee.base}<g clip-path="${tee.clipRef}"><g ${treat.attrs}>${art}</g></g>${tee.overlay}`,
      }}
    />
  );
}
