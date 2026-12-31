import { cellKey, distToSegment, gradeCells, type MmCell } from "@/lib/raster";

export type TabIconRaster = { gridW: number; gridH: number; cells: MmCell[] };

const GRID_W = 64;
const GRID_H = 46;
const FIT_BOX = { width: 56, height: 42 } as const;
const LUCIDE_REACT_1_7_0 = { viewBoxSize: 24, strokeWidth: 2 } as const;
const LUCIDE_STROKE_HALF_WIDTH = LUCIDE_REACT_1_7_0.strokeWidth / 2;
const STROKE_HALF_WIDTH_SCALE = 0.85;

type Pt = [number, number];

type LucideIconName = "briefcase" | "graduation-cap" | "award" | "rocket";
type TabIconKey = "experience" | "education" | "certs" | "projects";
type LucideElement =
  | { type: "path"; d: string }
  | { type: "rect"; x: number; y: number; width: number; height: number; rx: number }
  | { type: "circle"; cx: number; cy: number; r: number };

const LUCIDE_REACT_1_7_0_ICON_GEOMETRY: Record<LucideIconName, LucideElement[]> = {
  briefcase: [
    { type: "path", d: "M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" },
    { type: "rect", x: 2, y: 6, width: 20, height: 14, rx: 2 },
  ],
  "graduation-cap": [
    {
      type: "path",
      d: "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z",
    },
    { type: "path", d: "M22 10v6" },
    { type: "path", d: "M6 12.5V16a6 3 0 0 0 12 0v-3.5" },
  ],
  award: [
    {
      type: "path",
      d: "m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526",
    },
    { type: "circle", cx: 12, cy: 8, r: 6 },
  ],
  rocket: [
    { type: "path", d: "M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" },
    {
      type: "path",
      d: "M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09",
    },
    {
      type: "path",
      d: "M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z",
    },
    { type: "path", d: "M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05" },
  ],
};

const TAB_TO_LUCIDE_ICON: Record<TabIconKey, LucideIconName> = {
  experience: "briefcase",
  education: "graduation-cap",
  certs: "award",
  projects: "rocket",
};

function tokenizePath(d: string): Array<string | number> {
  const tokens: Array<string | number> = [];
  const re = /([AaCcHhLlMmSsVvZz])|(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(d)) !== null) {
    tokens.push(match[1] !== undefined ? match[1] : Number(match[2]));
  }
  return tokens;
}

function cubicPoints(p0: Pt, p1: Pt, p2: Pt, p3: Pt, steps = 20): Pt[] {
  const points: Pt[] = [];
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const u = 1 - t;
    points.push([
      u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
      u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
    ]);
  }
  return points;
}

const ARC_MIN_SAMPLE_STEPS = 4;
const ARC_MAX_STEP_ANGLE = Math.PI / 12;

function endpointToCentreArcPoints(
  p0: Pt,
  rx: number,
  ry: number,
  rotationDeg: number,
  largeArc: boolean,
  sweep: boolean,
  p1: Pt,
): Pt[] {
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  if (rx === 0 || ry === 0) return [p1];
  const phi = (rotationDeg * Math.PI) / 180;
  const cosPhi = Math.cos(phi);
  const sinPhi = Math.sin(phi);
  const dx = (p0[0] - p1[0]) / 2;
  const dy = (p0[1] - p1[1]) / 2;
  const x1p = cosPhi * dx + sinPhi * dy;
  const y1p = -sinPhi * dx + cosPhi * dy;
  const lambda = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lambda > 1) {
    const s = Math.sqrt(lambda);
    rx *= s;
    ry *= s;
  }
  const numerator = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p;
  const denominator = rx * rx * y1p * y1p + ry * ry * x1p * x1p;
  let co = denominator === 0 ? 0 : Math.sqrt(Math.max(0, numerator / denominator));
  if (largeArc === sweep) co = -co;
  const cxp = (co * rx * y1p) / ry;
  const cyp = (-co * ry * x1p) / rx;
  const cx = cosPhi * cxp - sinPhi * cyp + (p0[0] + p1[0]) / 2;
  const cy = sinPhi * cxp + cosPhi * cyp + (p0[1] + p1[1]) / 2;
  const angleBetween = (ux: number, uy: number, vx: number, vy: number): number => {
    const dot = ux * vx + uy * vy;
    const length = Math.hypot(ux, uy) * Math.hypot(vx, vy);
    let angle = Math.acos(Math.max(-1, Math.min(1, dot / length)));
    if (ux * vy - uy * vx < 0) angle = -angle;
    return angle;
  };
  const startAngle = angleBetween(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
  let deltaAngle = angleBetween(
    (x1p - cxp) / rx,
    (y1p - cyp) / ry,
    (-x1p - cxp) / rx,
    (-y1p - cyp) / ry,
  );
  if (!sweep && deltaAngle > 0) deltaAngle -= 2 * Math.PI;
  if (sweep && deltaAngle < 0) deltaAngle += 2 * Math.PI;
  const steps = Math.max(ARC_MIN_SAMPLE_STEPS, Math.ceil(Math.abs(deltaAngle) / ARC_MAX_STEP_ANGLE));
  const points: Pt[] = [];
  for (let i = 1; i <= steps; i += 1) {
    const angle = startAngle + (deltaAngle * i) / steps;
    points.push([
      cosPhi * (rx * Math.cos(angle)) - sinPhi * (ry * Math.sin(angle)) + cx,
      sinPhi * (rx * Math.cos(angle)) + cosPhi * (ry * Math.sin(angle)) + cy,
    ]);
  }
  return points;
}

function parsePath(d: string): Pt[][] {
  const tokens = tokenizePath(d);
  const polylines: Pt[][] = [];
  let cur: Pt[] | null = null;
  let x = 0;
  let y = 0;
  let startX = 0;
  let startY = 0;
  let prevCubicControl: Pt | null = null;
  let command: string | null = null;
  let index = 0;
  const nextNumber = (): number => {
    const value = tokens[index];
    index += 1;
    if (typeof value !== "number") throw new Error(`Expected a number in path: ${d}`);
    return value;
  };
  const push = (point: Pt) => {
    if (cur === null) cur = [[x, y]];
    cur.push(point);
  };
  const flush = () => {
    if (cur !== null && cur.length > 1) polylines.push(cur);
    cur = null;
  };

  while (index < tokens.length) {
    if (typeof tokens[index] === "string") {
      command = tokens[index] as string;
      index += 1;
      if (command === "Z" || command === "z") {
        if (cur !== null) {
          cur.push([startX, startY]);
          polylines.push(cur);
          cur = null;
        }
        x = startX;
        y = startY;
        prevCubicControl = null;
        command = null;
        continue;
      }
    }
    if (command === null) throw new Error(`Missing command in path: ${d}`);
    const relative: boolean = command >= "a" && command <= "z";
    const upper = command.toUpperCase();
    if (upper === "M") {
      flush();
      let nx = nextNumber();
      let ny = nextNumber();
      if (relative) {
        nx += x;
        ny += y;
      }
      x = nx;
      y = ny;
      startX = x;
      startY = y;
      cur = [[x, y]];
      prevCubicControl = null;
      command = relative ? "l" : "L";
    } else if (upper === "L") {
      let nx = nextNumber();
      let ny = nextNumber();
      if (relative) {
        nx += x;
        ny += y;
      }
      push([nx, ny]);
      x = nx;
      y = ny;
      prevCubicControl = null;
    } else if (upper === "H") {
      let nx = nextNumber();
      if (relative) nx += x;
      push([nx, y]);
      x = nx;
      prevCubicControl = null;
    } else if (upper === "V") {
      let ny = nextNumber();
      if (relative) ny += y;
      push([x, ny]);
      y = ny;
      prevCubicControl = null;
    } else if (upper === "C") {
      const c1: Pt = [nextNumber() + (relative ? x : 0), nextNumber() + (relative ? y : 0)];
      const c2: Pt = [nextNumber() + (relative ? x : 0), nextNumber() + (relative ? y : 0)];
      const end: Pt = [nextNumber() + (relative ? x : 0), nextNumber() + (relative ? y : 0)];
      for (const point of cubicPoints([x, y], c1, c2, end)) push(point);
      prevCubicControl = c2;
      x = end[0];
      y = end[1];
    } else if (upper === "S") {
      const c2: Pt = [nextNumber() + (relative ? x : 0), nextNumber() + (relative ? y : 0)];
      const end: Pt = [nextNumber() + (relative ? x : 0), nextNumber() + (relative ? y : 0)];
      const c1: Pt =
        prevCubicControl === null
          ? [x, y]
          : [2 * x - prevCubicControl[0], 2 * y - prevCubicControl[1]];
      for (const point of cubicPoints([x, y], c1, c2, end)) push(point);
      prevCubicControl = c2;
      x = end[0];
      y = end[1];
    } else if (upper === "A") {
      const rx = nextNumber();
      const ry = nextNumber();
      const rotation = nextNumber();
      const largeArc = nextNumber() !== 0;
      const sweep = nextNumber() !== 0;
      let nx = nextNumber();
      let ny = nextNumber();
      if (relative) {
        nx += x;
        ny += y;
      }
      for (const point of endpointToCentreArcPoints([x, y], rx, ry, rotation, largeArc, sweep, [nx, ny])) {
        push(point);
      }
      x = nx;
      y = ny;
      prevCubicControl = null;
    } else {
      throw new Error(`Unsupported command "${command}" in path: ${d}`);
    }
  }
  flush();
  return polylines;
}

function rectPolyline(x: number, y: number, width: number, height: number, rx: number): Pt[] {
  const radius = Math.min(rx, width / 2, height / 2);
  const points: Pt[] = [[x + radius, y]];
  const corner = (cx: number, cy: number, from: number, to: number) => {
    const steps = 5;
    for (let i = 1; i <= steps; i += 1) {
      const angle = from + ((to - from) * i) / steps;
      points.push([cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)]);
    }
  };
  points.push([x + width - radius, y]);
  if (radius > 0) corner(x + width - radius, y + radius, -Math.PI / 2, 0);
  else points.push([x + width, y]);
  points.push([x + width, y + height - radius]);
  if (radius > 0) corner(x + width - radius, y + height - radius, 0, Math.PI / 2);
  else points.push([x + width, y + height]);
  points.push([x + radius, y + height]);
  if (radius > 0) corner(x + radius, y + height - radius, Math.PI / 2, Math.PI);
  else points.push([x, y + height]);
  points.push([x, y + radius]);
  if (radius > 0) corner(x + radius, y + radius, Math.PI, Math.PI * 1.5);
  else points.push([x, y]);
  points.push([x + radius, y]);
  return points;
}

function circlePolyline(cx: number, cy: number, r: number): Pt[] {
  const points: Pt[] = [];
  const sides = 72;
  for (let i = 0; i <= sides; i += 1) {
    const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
    points.push([cx + Math.cos(angle) * r, cy + Math.sin(angle) * r]);
  }
  return points;
}

function iconPolylines(elements: readonly LucideElement[]): Pt[][] {
  const polylines: Pt[][] = [];
  for (const element of elements) {
    if (element.type === "path") polylines.push(...parsePath(element.d));
    else if (element.type === "rect") {
      polylines.push(rectPolyline(element.x, element.y, element.width, element.height, element.rx));
    } else polylines.push(circlePolyline(element.cx, element.cy, element.r));
  }
  return polylines;
}

function buildIcon(elements: readonly LucideElement[]): TabIconRaster {
  const polylines = iconPolylines(elements);
  const allPoints = polylines.flat();
  const minX = Math.min(...allPoints.map(([px]) => px));
  const maxX = Math.max(...allPoints.map(([px]) => px));
  const minY = Math.min(...allPoints.map(([, py]) => py));
  const maxY = Math.max(...allPoints.map(([, py]) => py));
  const fitScale = Math.min(FIT_BOX.width / (maxX - minX), FIT_BOX.height / (maxY - minY));
  const fitOffsetX = (GRID_W - (maxX - minX) * fitScale) / 2 - minX * fitScale;
  const fitOffsetY = (GRID_H - (maxY - minY) * fitScale) / 2 - minY * fitScale;
  const halfWidth = fitScale * LUCIDE_STROKE_HALF_WIDTH * STROKE_HALF_WIDTH_SCALE;
  const mapped = polylines.map((polyline) =>
    polyline.map(([px, py]): Pt => [px * fitScale + fitOffsetX, py * fitScale + fitOffsetY]),
  );

  const lit = new Set<string>();
  const addCell = (col: number, row: number) => {
    if (col >= 0 && col < GRID_W && row >= 0 && row < GRID_H) lit.add(cellKey(col, row));
  };

  for (let row = 0; row < GRID_H; row += 1) {
    for (let col = 0; col < GRID_W; col += 1) {
      const isLit = mapped.some((polyline) =>
        polyline.slice(0, -1).some((a, i) => distToSegment(col + 0.5, row + 0.5, a, polyline[i + 1]) <= halfWidth),
      );
      if (isLit) addCell(col, row);
    }
  }

  return { gridW: GRID_W, gridH: GRID_H, cells: gradeCells(lit, GRID_W, GRID_H) };
}

export const TAB_ICON_RASTERS: Record<TabIconKey, TabIconRaster> = {
  experience: buildIcon(LUCIDE_REACT_1_7_0_ICON_GEOMETRY[TAB_TO_LUCIDE_ICON.experience]),
  education: buildIcon(LUCIDE_REACT_1_7_0_ICON_GEOMETRY[TAB_TO_LUCIDE_ICON.education]),
  certs: buildIcon(LUCIDE_REACT_1_7_0_ICON_GEOMETRY[TAB_TO_LUCIDE_ICON.certs]),
  projects: buildIcon(LUCIDE_REACT_1_7_0_ICON_GEOMETRY[TAB_TO_LUCIDE_ICON.projects]),
};
