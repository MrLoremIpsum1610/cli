'use client';

export type QuixChartType =
  | "income-expense"
  | "spend-doughnut"
  | "market-pie"
  | "savings-ring"
  | "portfolio-donut";

export interface QuixChartSlice {
  label: string;
  value: number;
  color?: string;
}

export interface QuixChartSeries {
  label?: string;
  color?: string;
  values: readonly number[];
}

export interface QuixChartData {
  title?: string;
  subtitle?: string;
  total?: string;
  totalLabel?: string;
  labels?: readonly string[];
  series?: readonly QuixChartSeries[];
  slices?: readonly QuixChartSlice[];
  saved?: number;
  target?: number;
  prefix?: string;
  suffix?: string;
  ctaLabel?: string;
  remainingText?: string;
  centerPercent?: number;
  centerLabel?: string;
  sparkline?: readonly number[];
}

interface DrawContext {
  x: CanvasRenderingContext2D;
  t: number;
  c: string;
  d: QuixChartData | null;
  a: (d?: number, len?: number) => number;
  w: (m?: number, ph?: number) => number;
  f: (m?: number) => number;
}

interface ChartDef {
  c: string;
  d: (g: DrawContext) => void;
}

interface QuixChartsWindow extends Window {
  __lpChartReg?: Record<string, ChartDef>;
  ChartPack?: {
    types: string[];
    size: [number, number];
  };
}

let isChartsRegistered = false;

function registerChartsPack(): void {
  const FONT = 'Vazirmatn, Inter, "DM Sans",-apple-system,"SF Pro Text","Segoe UI",Roboto,sans-serif';
  const W = 320, H = 200, PAD = 18;
  const TXT = "#FAFCFB", SUB = "#B4BDBA", MUT = "#7D8A86", DIM = "#4A5250", GRID = "rgba(255,255,255,0.07)", TRACK = "#1C1F1E", CARD = "#0E0F0F";
  const GRN = "#34D47E", RED = "#FF4D5E", LIME = "#EBFFA5", BLUE = "#3D8BFF", PURP = "#7046F0", VIO = "#A66BFF", ORNG = "#FF8A3D", CYAN = "#2BD3E8", PINK = "#FF3D7F", YEL = "#FFC83D", TEAL = "#2DD4BF";

  const hexCache: Record<string, string> = {};
  function hex(c: string): string {
    if (hexCache[c]) return hexCache[c];
    let h = c;
    if (/^#[0-9a-f]{3}$/i.test(c)) h = "#" + [...c.slice(1)].map(k => k + k).join("");
    else if (!/^#[0-9a-f]{6}$/i.test(c)) {
      const k = document.createElement("canvas").getContext("2d");
      if (k) {
        k.fillStyle = "#000";
        k.fillStyle = c;
        h = k.fillStyle;
      }
    }
    return (hexCache[c] = h);
  }
  function rgba(c: string, a: number): string {
    const n = parseInt(hex(c).slice(1), 16);
    return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`;
  }
  function tint(c: string, k: number): string {
    const n = parseInt(hex(c).slice(1), 16), m = (v: number) => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0");
    return "#" + m(n >> 16) + m(n >> 8 & 255) + m(n & 255);
  }
  function shade(c: string, k: number): string {
    const n = parseInt(hex(c).slice(1), 16), m = (v: number) => Math.round(v * (1 - k)).toString(16).padStart(2, "0");
    return "#" + m(n >> 16) + m(n >> 8 & 255) + m(n & 255);
  }

  const TAU = Math.PI * 2;
  const cl = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
  const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
  const eo = (k: number): number => 1 - Math.pow(1 - k, 3);
  const fmt = (v: number, d = 0): string => v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });

  function rng(s: number): () => number {
    let a = s >>> 0;
    return () => {
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function wave(seed: number, K = 7, r = 0.9): (u: number) => number {
    const R = rng(seed), c: [number, number][] = [];
    for (let k = 1; k <= K; k++) c.push([Math.pow(k, -r) * (0.6 + 0.8 * R()), R() * TAU]);
    return u => c.reduce((s, [a, p], i) => s + a * Math.sin(TAU * (i + 1) * u + p), 0);
  }
  function ser(seed: number, n: number, o: { K?: number; r?: number; span?: number; shift?: number; trend?: number } = {}): number[] {
    const f = wave(seed, o.K || 7, o.r == null ? 0.9 : o.r), sp = o.span || 0.6, v: number[] = [];
    for (let i = 0; i < n; i++) v.push(f(i / Math.max(1, n - 1) * sp + (o.shift || 0)) + (o.trend || 0) * i / Math.max(1, n - 1));
    const lo = Math.min(...v), hi = Math.max(...v);
    return v.map(k => (k - lo) / (hi - lo || 1));
  }
  const pts = (v: number[], X0: number, Y0: number, X1: number, Y1: number): [number, number][] =>
    v.map((k, i) => [X0 + (X1 - X0) * i / Math.max(1, v.length - 1), Y1 - (Y1 - Y0) * k]);
  const yAt = (P: [number, number][], X: number): number => {
    for (let i = 1; i < P.length; i++) if (P[i][0] >= X) { const a = P[i - 1], b = P[i], k = (X - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * k; }
    return P[P.length - 1][1];
  };

  interface TextOpts {
    s?: number;
    w?: number;
    c?: string;
    al?: CanvasTextAlign;
    bl?: CanvasTextBaseline;
    ls?: number;
  }
  function T(x: CanvasRenderingContext2D, s: string, X: number, Y: number, o: TextOpts = {}): number {
    const cx = x as CanvasRenderingContext2D & { letterSpacing?: string };
    cx.font = `${o.w || 500} ${o.s || 12}px ${FONT}`;
    cx.fillStyle = o.c || TXT;
    cx.textAlign = o.al || "left";
    cx.textBaseline = o.bl || "alphabetic";
    const ls = "letterSpacing" in cx;
    if (ls) cx.letterSpacing = (o.ls || 0) + "px";
    cx.fillText(s, X, Y);
    const m = cx.measureText(s).width;
    if (ls) cx.letterSpacing = "0px";
    return m;
  }
  const tw = (x: CanvasRenderingContext2D, s: string, sz: number, w = 500): number => {
    x.font = `${w} ${sz}px ${FONT}`;
    return x.measureText(s).width;
  };
  function RR(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number): void {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
  }
  function fRR(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number, f: string | CanvasGradient): void {
    if (w <= 0 || h <= 0) return;
    RR(x, X, Y, w, h, r); x.fillStyle = f; x.fill();
  }
  function sRR(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number, s: string, lw = 1): void {
    RR(x, X, Y, w, h, r); x.strokeStyle = s; x.lineWidth = lw; x.stroke();
  }
  function curve(x: CanvasRenderingContext2D, P: [number, number][], sm = 1, move = true): void {
    if (move) x.moveTo(P[0][0], P[0][1]); else x.lineTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) {
      if (!sm) { x.lineTo(P[i][0], P[i][1]); continue; }
      const p0 = P[i - 2] || P[i - 1], p1 = P[i - 1], p2 = P[i], p3 = P[i + 1] || p2, k = sm / 6;
      x.bezierCurveTo(p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k, p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k, p2[0], p2[1]);
    }
  }
  function line(x: CanvasRenderingContext2D, P: [number, number][], col: string, lw = 2, o: { sm?: number; glow?: number; dash?: number[]; cap?: CanvasLineCap; gc?: string } = {}): void {
    x.save(); x.beginPath(); curve(x, P, o.sm == null ? 1 : o.sm); x.strokeStyle = col; x.lineWidth = lw; x.lineJoin = "round"; x.lineCap = o.cap || "round";
    if (o.dash) x.setLineDash(o.dash);
    if (o.glow) { x.shadowColor = typeof col === "string" ? col : o.gc || "#fff"; x.shadowBlur = o.glow; }
    x.stroke(); x.restore();
  }
  function area(x: CanvasRenderingContext2D, P: [number, number][], yb: number, col: string, a0 = 0.32, a1 = 0, sm = 1, top?: number): void {
    const g = x.createLinearGradient(0, top == null ? Math.min(...P.map(p => p[1])) : top, 0, yb);
    g.addColorStop(0, rgba(col, a0)); g.addColorStop(1, rgba(col, a1));
    x.beginPath(); x.moveTo(P[0][0], yb); curve(x, P, sm, false); x.lineTo(P[P.length - 1][0], yb); x.closePath(); x.fillStyle = g; x.fill();
  }
  function clipX(x: CanvasRenderingContext2D, X: number, fn: () => void, Y0 = 0, Y1 = H): void {
    x.save(); x.beginPath(); x.rect(0, Y0, X, Y1 - Y0); x.clip(); fn(); x.restore();
  }
  function ring(x: CanvasRenderingContext2D, cx: number, cy: number, r: number, lw: number, a0: number, a1: number, col: string, capStyle: CanvasLineCap = "round"): void {
    if (Math.abs(a1 - a0) < 1e-4) return;
    x.beginPath(); x.arc(cx, cy, r, a0, a1, a1 < a0); x.strokeStyle = col; x.lineWidth = lw; x.lineCap = capStyle; x.stroke();
  }
  function dot(x: CanvasRenderingContext2D, X: number, Y: number, r: number, col: string): void {
    x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = col; x.fill();
  }
  function hl(x: CanvasRenderingContext2D, X0: number, X1: number, Y: number, col = GRID, dash?: number[], lw = 1): void {
    x.save(); x.beginPath(); x.moveTo(X0, Y); x.lineTo(X1, Y); x.strokeStyle = col; x.lineWidth = lw; if (dash) x.setLineDash(dash); x.stroke(); x.restore();
  }
  function vl(x: CanvasRenderingContext2D, X: number, Y0: number, Y1: number, col = GRID, dash?: number[], lw = 1): void {
    x.save(); x.beginPath(); x.moveTo(X, Y0); x.lineTo(X, Y1); x.strokeStyle = col; x.lineWidth = lw; if (dash) x.setLineDash(dash); x.stroke(); x.restore();
  }
  function pulse(x: CanvasRenderingContext2D, X: number, Y: number, col: string, k: number, r = 3.5): void {
    dot(x, X, Y, r + 10 * k, rgba(col, 0.35 * (1 - k))); dot(x, X, Y, r + 2, rgba(col, 0.3)); dot(x, X, Y, r, col);
  }
  function chip(x: CanvasRenderingContext2D, s: string, X: number, Y: number, col: string, o: { s?: number; w?: number; px?: number; h?: number; al?: "l" | "r" | "c"; bg?: string; fc?: string } = {}): number {
    const sz = o.s || 10, w = tw(x, s, sz, o.w || 600) + (o.px || 8) * 2, h = o.h || 18, X0 = o.al === "r" ? X - w : o.al === "c" ? X - w / 2 : X;
    fRR(x, X0, Y - h / 2, w, h, h / 2, o.bg || rgba(col, 0.16));
    T(x, s, X0 + w / 2, Y + 0.5, { s: sz, w: o.w || 600, c: o.fc || col, al: "center", bl: "middle" });
    return w;
  }
  function tri(x: CanvasRenderingContext2D, X: number, Y: number, s: number, col: string, up = true): void {
    x.beginPath();
    if (up) { x.moveTo(X, Y - s * 0.6); x.lineTo(X + s * 0.6, Y + s * 0.4); x.lineTo(X - s * 0.6, Y + s * 0.4); }
    else { x.moveTo(X, Y + s * 0.6); x.lineTo(X + s * 0.6, Y - s * 0.4); x.lineTo(X - s * 0.6, Y - s * 0.4); }
    x.closePath(); x.fillStyle = col; x.fill();
  }
  function coin(x: CanvasRenderingContext2D, X: number, Y: number, r: number, sym: string, col: string): void {
    dot(x, X, Y, r, col); T(x, sym, X, Y + 0.5, { s: r * 1.15, w: 700, c: "#fff", al: "center", bl: "middle" });
  }
  function icon(x: CanvasRenderingContext2D, k: string, X: number, Y: number, col = SUB, s = 14): void {
    x.save(); x.translate(X, Y); x.scale(s / 24, s / 24); x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 2.2; x.lineCap = "round"; x.lineJoin = "round"; x.beginPath();
    if (k === "bars") { x.moveTo(6, 20); x.lineTo(6, 12); x.moveTo(12, 20); x.lineTo(12, 5); x.moveTo(18, 20); x.lineTo(18, 9); x.stroke(); }
    else if (k === "filter") { x.moveTo(4, 7); x.lineTo(20, 7); x.moveTo(7, 12); x.lineTo(17, 12); x.moveTo(10, 17); x.lineTo(14, 17); x.stroke(); }
    else if (k === "more") { [6, 12, 18].forEach(v => { x.moveTo(12 + 1.8, v); x.arc(12, v, 1.8, 0, TAU); }); x.fill(); }
    else if (k === "share") { [[18, 5], [6, 12], [18, 19]].forEach(([a, b]) => { x.moveTo(a + 2.6, b); x.arc(a, b, 2.6, 0, TAU); }); x.moveTo(8.3, 10.8); x.lineTo(15.7, 6.2); x.moveTo(8.3, 13.2); x.lineTo(15.7, 17.8); x.stroke(); }
    else if (k === "heart") { x.moveTo(12, 20); x.bezierCurveTo(2, 13, 3, 4, 9, 5); x.bezierCurveTo(10.5, 5.3, 11.5, 6.5, 12, 7.5); x.bezierCurveTo(12.5, 6.5, 13.5, 5.3, 15, 5); x.bezierCurveTo(21, 4, 22, 13, 12, 20); x.stroke(); }
    else if (k === "bolt") { x.moveTo(13.5, 2); x.lineTo(4.5, 13.5); x.lineTo(11, 13.5); x.lineTo(10, 22); x.lineTo(19, 10.5); x.lineTo(12.5, 10.5); x.closePath(); x.fill(); }
    else if (k === "gear") { x.arc(12, 12, 3.2, 0, TAU); x.moveTo(12 + 8, 12); x.arc(12, 12, 8, 0, TAU); x.stroke(); }
    else if (k === "eye") { x.moveTo(2, 12); x.quadraticCurveTo(12, 1, 22, 12); x.quadraticCurveTo(12, 23, 2, 12); x.moveTo(15, 12); x.arc(12, 12, 3, 0, TAU); x.stroke(); }
    else if (k === "chart") { x.moveTo(3, 18); x.lineTo(9, 11); x.lineTo(13, 15); x.lineTo(21, 6); x.stroke(); }
    else if (k === "dollar") { x.moveTo(12, 2.5); x.lineTo(12, 21.5); x.moveTo(17, 6.5); x.bezierCurveTo(15, 4, 7, 4, 7, 8.5); x.bezierCurveTo(7, 13, 17, 11, 17, 15.5); x.bezierCurveTo(17, 20, 9, 20, 6.5, 17.5); x.stroke(); }
    x.restore();
  }
  function hd(x: CanvasRenderingContext2D, title: string, sub?: string): void {
    T(x, title, PAD, 30, { s: 13, w: 600 });
    if (sub) T(x, sub, PAD, 46, { s: 10.5, c: MUT });
  }
  const cap = (x: CanvasRenderingContext2D, s: string, X: number, Y: number, col = MUT, al: CanvasTextAlign = "left", sz = 9.5): number =>
    T(x, s, X, Y, { s: sz, w: 600, c: col, al, ls: 0.6 });
  function big(x: CanvasRenderingContext2D, v: string, X: number, Y: number, unit?: string, o: { s?: number; c?: string; us?: number; uc?: string } = {}): number {
    const w = T(x, v, X, Y, { s: o.s || 26, w: 700, c: o.c || TXT, ls: -0.5 });
    if (unit) T(x, unit, X + w + 3, Y, { s: o.us || 11, w: 600, c: o.uc || MUT });
    return w;
  }
  function stadium(x: CanvasRenderingContext2D, X: number, Y: number, w: number, h: number, r: number): number {
    x.beginPath(); x.moveTo(X + w / 2, Y); x.lineTo(X + w - r, Y); x.arc(X + w - r, Y + r, r, -Math.PI / 2, 0); x.lineTo(X + w, Y + h - r); x.arc(X + w - r, Y + h - r, r, 0, Math.PI / 2);
    x.lineTo(X + r, Y + h); x.arc(X + r, Y + h - r, r, Math.PI / 2, Math.PI); x.lineTo(X, Y + r); x.arc(X + r, Y + r, r, Math.PI, Math.PI * 1.5); x.lineTo(X + w / 2, Y);
    return 2 * (w - 2 * r) + 2 * (h - 2 * r) + TAU * r;
  }
  function mix(a: string, b: string, k: number): string {
    const A = parseInt(hex(a).slice(1), 16), B = parseInt(hex(b).slice(1), 16), m = (s: number) => Math.round(((A >> s) & 255) * (1 - k) + ((B >> s) & 255) * k);
    return `rgb(${m(16)},${m(8)},${m(0)})`;
  }
  void DIM; void GRN; void LIME; void ORNG; void TEAL; void tint; void shade; void lerp; void yAt; void area; void clipX; void hl; void vl; void pulse; void tri; void coin; void icon; void cap; void big; void stadium; void mix;

  function normalizeSeries(values: readonly number[], len: number, scaleMax: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < len; i++) {
      const v = values[i] ?? 0;
      out.push(scaleMax > 1 ? cl(v / scaleMax, 0, 1) : cl(v, 0, 1));
    }
    return out;
  }

  function resolveSlices(d: QuixChartData | null, defaults: [number, string, string][], palette: string[]): [number, string, string][] {
    if (!d?.slices?.length) return defaults;
    const sum = d.slices.reduce((acc, item) => acc + Math.max(0, item.value), 0) || 1;
    return d.slices.map((item, idx) => [
      Math.max(0, item.value) / sum,
      item.color ?? palette[idx % palette.length],
      item.label,
    ]);
  }

  const C: Record<string, ChartDef> = {
    "income-expense": {
      c: PINK,
      d(g) {
        const { x, c, d } = g;
        hd(x, d?.title ?? "Income vs Expense", d?.subtitle);
        let sparkVals: number[];
        if (d?.sparkline?.length) {
          const lo = Math.min(...d.sparkline), hi = Math.max(...d.sparkline);
          sparkVals = d.sparkline.map(v => (v - lo) / (hi - lo || 1));
        } else {
          sparkVals = ser(291, 10, { span: 0.7 });
        }
        const sp = pts(sparkVals, 262, 18, W - PAD, 32);
        line(x, sp, CYAN, 1.5, { sm: 0 });
        const M = d?.labels?.length ? [...d.labels] : ["Nov", "Dec", "Jan", "Feb", "Mar", "Apr"];
        const sel = g.t > 1.4 ? Math.floor(g.f(0.5) * M.length) : Math.min(1, M.length - 1);
        const s0 = d?.series?.[0]?.values, s1 = d?.series?.[1]?.values;
        let A: number[], B: number[];
        if (s0?.length || s1?.length) {
          const combined = [...(s0 ?? []), ...(s1 ?? [])];
          const maxV = Math.max(1, ...combined.map(v => Math.abs(v)));
          A = s0?.length ? normalizeSeries(s0, M.length, maxV) : ser(292, M.length);
          B = s1?.length ? normalizeSeries(s1, M.length, maxV) : ser(293, M.length);
        } else {
          A = ser(292, M.length);
          B = ser(293, M.length);
        }
        const step = M.length === 6 ? 47.5 : (W - PAD * 2 - 38) / Math.max(1, M.length - 1);
        const colA = d?.series?.[0]?.color ?? VIO, colB = d?.series?.[1]?.color ?? c;
        M.forEach((s, i) => {
          const X = PAD + i * step;
          if (i === sel) fRR(x, X, 42, 38, 18, 9, RED);
          else sRR(x, X + 0.5, 42.5, 37, 17, 8.5, "rgba(255,255,255,0.12)");
          T(x, s, X + 19, 51.5, { s: 9.5, w: 600, c: i === sel ? "#fff" : SUB, al: "center", bl: "middle" });
        });
        M.forEach((_, i) => {
          const p = g.a(0.15 + i * 0.06, 0.8), X = PAD + 8 + i * step, h1 = (30 + A[i] * 60) * p, h2 = (20 + B[i] * 50) * p, on = i === sel;
          fRR(x, X, 166 - h1, 10, h1, 3, on ? colA : rgba(colA, 0.55));
          fRR(x, X + 13, 166 - h2, 10, h2, 3, on ? colB : rgba(colB, 0.55));
        });
        const lblA = d?.series?.[0]?.label ?? "Income", lblB = d?.series?.[1]?.label ?? "Expense";
        dot(x, PAD + 4, 182, 3.5, colA);
        const w1 = T(x, lblA, PAD + 12, 186, { s: 10.5, c: SUB });
        const x2 = d?.series?.[0]?.label ? Math.max(PAD + 72, PAD + 12 + w1 + 16) : PAD + 72;
        dot(x, x2, 182, 3.5, colB);
        T(x, lblB, x2 + 8, 186, { s: 10.5, c: SUB });
      },
    },
    "spend-doughnut": {
      c: YEL,
      d(g) {
        const { x, c, d } = g;
        hd(x, d?.title ?? "Spending", d?.subtitle ?? "Share by category");
        const S = resolveSlices(d, [[0.73, c, "Bills"], [0.17, PURP, "Food"], [0.1, RED, "Other"]], [c, PURP, RED, CYAN, VIO]);
        const cx = 226, cy = 112, r = 50, p = g.a(0.1, 1.3);
        let a0 = -Math.PI / 2 + 0.5;
        const act = Math.floor(g.f(1) * S.length);
        S.forEach(([v, col], i) => {
          const a1 = a0 + v * TAU * p;
          ring(x, cx, cy, r, i === act && g.t > 1.4 ? 26 : 22, a0, a1, col, "butt");
          a0 = a1;
        });
        const centerPct = d?.centerPercent != null ? d.centerPercent : Math.round((S[0]?.[0] ?? 0) * 100);
        T(x, Math.round(centerPct * p) + "%", cx, cy + 1, { s: 18, w: 700, al: "center", bl: "middle" });
        S.forEach(([v, col, s], i) => {
          const y = 76 + i * 22;
          dot(x, PAD + 5, y - 2, 4, col);
          T(x, s, PAD + 16, y + 1.5, { s: 11, c: SUB });
          T(x, Math.round(v * 100) + "%", 120, y + 1.5, { s: 11, w: 600, al: "right" });
        });
        T(x, d?.totalLabel ?? "Total", PAD, 166, { s: 10, c: MUT });
        T(x, d?.total ?? "$4,820", PAD, 184, { s: 15, w: 700 });
      },
    },
    "market-pie": {
      c: BLUE,
      d(g) {
        const { x, c, d } = g;
        hd(x, d?.title ?? "Market Cap", d?.subtitle ?? "Top coins share");
        const S = resolveSlices(
          d,
          [[0.38, c, "BTC"], [0.22, PURP, "ETH"], [0.16, "#C02BA6", "SOL"], [0.13, PINK, "BNB"], [0.11, VIO, "Other"]],
          [c, PURP, "#C02BA6", PINK, VIO]
        );
        const cx = 228, cy = 108, r = 66, p = g.a(0.1, 1.3);
        let a0 = -Math.PI / 2;
        const act = Math.floor(g.f(1) * S.length);
        S.forEach(([v, col], i) => {
          const a1 = a0 + v * TAU * p, m = (a0 + a1) / 2, o = 3 + (i === act && g.t > 1.4 ? 4 : 0), X = cx + Math.cos(m) * o, Y = cy + Math.sin(m) * o;
          x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, r, a0, a1); x.closePath(); x.fillStyle = col; x.fill(); a0 = a1;
        });
        const isFa = typeof document !== "undefined" && document.documentElement.lang === "fa";
        S.forEach(([v, col, s], i) => {
          const y = 72 + i * 22;
          const pct = Math.round(v * 100);
          const pctText = isFa ? `${new Intl.NumberFormat("fa-IR").format(pct)}٪` : `${pct}%`;
          fRR(x, PAD, y - 7, 10, 10, 3, col);
          T(x, s, PAD + 17, y + 1.5, { s: 11, c: SUB });
          T(x, pctText, 118, y + 1.5, { s: 11, w: 600, al: "right" });
        });
      },
    },
    "savings-ring": {
      c: YEL,
      d(g) {
        const { x, c, d } = g, cx = 78, cy = 104, p = g.a(0.1, 1.3);
        const savedVal = d?.saved ?? 7000;
        const targetVal = d?.target ?? 10000;
        const ratio = cl(savedVal / (targetVal || 1), 0, 1);
        const prefix = d?.prefix !== undefined ? d.prefix : "$";
        const suffix = d?.suffix ?? "";
        ring(x, cx, cy, 50, 18, 0, TAU, TRACK);
        ring(x, cx, cy, 50, 18, -Math.PI / 2, -Math.PI / 2 + TAU * ratio * p, c);
        T(x, Math.round(ratio * 100 * p) + "%", cx, cy + 1, { s: 20, w: 700, al: "center", bl: "middle" });
        T(x, d?.title ?? "Savings Goal", 150, 52, { s: 16, w: 700 });
        T(x, d?.subtitle ?? "New car fund", 150, 69, { s: 10.5, c: MUT });
        const savedLabel = d?.labels?.[0] ?? "Saved";
        const targetLabel = d?.labels?.[1] ?? "Target";
        fRR(x, 150, 87, 9, 9, 2, c);
        T(x, savedLabel, 166, 95, { s: 10.5, c: SUB });
        T(x, prefix + fmt(savedVal * p) + suffix, W - PAD, 95, { s: 11, w: 700, al: "right" });
        fRR(x, 150, 107, 9, 9, 2, "#3A3F3D");
        T(x, targetLabel, 166, 115, { s: 10.5, c: SUB });
        T(x, prefix + fmt(targetVal) + suffix, W - PAD, 115, { s: 11, w: 700, al: "right" });
        const s = 1 + 0.03 * g.w(1);
        x.save(); x.translate(150 + 76, 154); x.scale(s, s);
        chip(x, d?.ctaLabel ?? "ADD MORE", 0, 0, c, { bg: c, fc: "#1A1400", al: "c", h: 26, px: 18, s: 10.5, w: 700 });
        x.restore();
        const fallbackRemaining =
          d?.saved != null || d?.target != null
            ? `${prefix}${fmt(Math.max(0, targetVal - savedVal))}${suffix}`
            : "$3,000 to go";
        T(x, d?.remainingText ?? d?.total ?? fallbackRemaining, cx, 178, { s: 10.5, c: MUT, al: "center" });
      },
    },
    "portfolio-donut": {
      c: CYAN,
      d(g) {
        const { x, c, d } = g;
        hd(x, d?.title ?? "Portfolio", d?.subtitle);
        const seg = resolveSlices(
          d,
          [[0.42, c, "BTC"], [0.21, PURP, "ETH"], [0.14, YEL, "SOL"], [0.23, PINK, "Cash"]],
          [c, PURP, YEL, PINK, CYAN]
        );
        const cx = 82, cy = 114, r = 50, p = g.a(0.1, 1.3);
        ring(x, cx, cy, r, 14, 0, TAU, TRACK);
        let a0 = -Math.PI / 2;
        const act = Math.floor(g.f(1) * seg.length);
        seg.forEach(([v, col], i) => {
          const a1 = a0 + v * TAU * p;
          ring(x, cx, cy, r, i === act && g.t > 1.4 ? 17 : 14, a0 + 0.06, Math.max(a0 + 0.06, a1 - 0.06), col, "butt");
          a0 = a1;
        });
        const defaultCenterPct = d?.slices?.length
          ? Math.round((seg.length > 1 ? seg.slice(0, -1).reduce((acc, item) => acc + item[0], 0) : seg[0]?.[0] ?? 0) * 100)
          : 77;
        const centerPct = d?.centerPercent != null ? d.centerPercent : defaultCenterPct;
        T(x, Math.round(centerPct * p) + "%", cx, cy + 2, { s: 20, w: 700, al: "center", bl: "middle" });
        T(x, d?.centerLabel ?? "invested", cx, cy + 20, { s: 9.5, c: MUT, al: "center", bl: "middle" });
        seg.forEach(([v, col, s], i) => {
          const y = 66 + i * 22;
          fRR(x, 162, y - 7, 10, 10, 3, col);
          T(x, s, 180, y + 1.5, { s: 11, c: SUB });
          T(x, Math.round(v * 100) + "%", W - PAD, y + 1.5, { s: 11, w: 600, al: "right" });
        });
        T(x, d?.totalLabel ?? "Total", 162, 166, { s: 10, c: MUT });
        T(x, d?.total ?? "$137.4K", 162, 184, { s: 15, w: 700 });
      },
    },
  };

  const win = window as unknown as QuixChartsWindow;
  const REG = win.__lpChartReg = Object.assign(win.__lpChartReg || {}, C);

  class LPChart extends HTMLElement {
    private t = 0;
    private cv: HTMLCanvasElement;
    private cx: CanvasRenderingContext2D;
    private _raf: number | null = null;
    private _io: IntersectionObserver | null = null;
    private _vis = true;
    private _seen = false;
    private _k = 1;
    private _d = 2;
    private _rawData: string | null = null;
    private _parsedData: QuixChartData | null = null;
    private _mql: MediaQueryList | null = null;
    private _reduced = false;
    private _onMotionChange: ((e: MediaQueryListEvent) => void) | null = null;

    static get observedAttributes(): string[] {
      return ["type", "color", "size", "speed", "paused", "data"];
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" }).innerHTML = `<style>:host{display:inline-block;vertical-align:middle;line-height:0;max-width:100%}canvas{display:block;max-width:100%;height:auto;border-radius:${20}px}</style><canvas part="canvas" role="img"></canvas>`;
      this.cv = this.shadowRoot!.querySelector("canvas")!;
      this.cx = this.cv.getContext("2d")!;
    }
    connectedCallback(): void {
      if (typeof window.matchMedia === "function") {
        this._mql = window.matchMedia("(prefers-reduced-motion: reduce)");
        this._reduced = this._mql.matches;
        this._onMotionChange = (e: MediaQueryListEvent) => {
          this._reduced = e.matches;
          if (this._reduced) {
            this.t = 2.5;
            this._draw(this.t);
          }
        };
        this._mql.addEventListener("change", this._onMotionChange);
      }
      if (this.hasAttribute("paused") || this._reduced) {
        this.t = 2.5;
      }
      this._size();
      this._draw(this.t);
      if (!this._raf) {
        let last = performance.now();
        const f = (now: number) => {
          this._raf = requestAnimationFrame(f);
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          if (this._vis !== false) this._tick(dt);
        };
        this._raf = requestAnimationFrame(f);
      }
      if ("IntersectionObserver" in window && !this._io) {
        this._io = new IntersectionObserver(es => es.forEach(e => {
          this._vis = e.isIntersecting;
          if (e.isIntersecting && !this._seen) {
            this._seen = true;
            this.t = this.hasAttribute("paused") || this._reduced ? 2.5 : 0;
          }
        }));
        this._io.observe(this);
      }
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(() => {
          if (this.isConnected) this._draw(this.t);
        });
      }
    }
    disconnectedCallback(): void {
      if (this._raf !== null) {
        cancelAnimationFrame(this._raf);
        this._raf = null;
      }
      if (this._io) {
        this._io.disconnect();
        this._io = null;
      }
      if (this._mql && this._onMotionChange) {
        this._mql.removeEventListener("change", this._onMotionChange);
        this._onMotionChange = null;
      }
    }
    attributeChangedCallback(n: string): void {
      if (n === "size") this._size();
      if (n === "type") this.t = this.hasAttribute("paused") || this._reduced ? 2.5 : 0;
      if (this.cv) this._draw(this.t);
    }
    _getData(): QuixChartData | null {
      const raw = this.getAttribute("data");
      if (raw === this._rawData) return this._parsedData;
      this._rawData = raw;
      if (!raw) {
        this._parsedData = null;
        return null;
      }
      try {
        const parsed = JSON.parse(raw) as unknown;
        this._parsedData = parsed && typeof parsed === "object" ? (parsed as QuixChartData) : null;
      } catch {
        this._parsedData = null;
      }
      return this._parsedData;
    }
    _tick(dt: number): void {
      if (this.hasAttribute("paused") || this._reduced) {
        if (this.t < 2.5 || (this._reduced && this.t !== 2.5)) {
          this.t = 2.5;
          this._draw(this.t);
        }
        return;
      }
      this.t += dt * (parseFloat(this.getAttribute("speed") ?? "") || 1);
      this._draw(this.t);
    }
    _size(): void {
      const s = parseFloat(this.getAttribute("size") ?? "") || W, d = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
      this._k = s / W;
      this.cv.width = Math.round(s * d);
      this.cv.height = Math.round(s * H / W * d);
      this._d = d;
      this.cv.style.width = s + "px";
      this.cv.style.height = "auto";
      this.cv.style.aspectRatio = `${W} / ${H}`;
      this.cv.style.borderRadius = 20 * this._k + "px";
    }
    _draw(t: number, ti = t): void {
      const type = this.getAttribute("type") ?? "", k = REG[type] || REG[Object.keys(REG)[0]], x = this.cx, c = this.getAttribute("color") || k.c;
      const d = this._getData();
      x.setTransform(this._d * this._k, 0, 0, this._d * this._k, 0, 0);
      x.clearRect(0, 0, W, H);
      fRR(x, 0, 0, W, H, 20, CARD);
      sRR(x, 0.5, 0.5, W - 1, H - 1, 19.5, "rgba(255,255,255,0.07)");
      const g: DrawContext = {
        x,
        t,
        c,
        d,
        a: (delay = 0, len = 1) => eo(cl((ti - delay) / len)),
        w: (m = 1, ph = 0) => Math.sin(TAU * m * t / 4 + ph),
        f: (m = 1) => ((t * m / 4) % 1 + 1) % 1,
      };
      x.save();
      try {
        k.d(g);
      } catch (e) {
        console.error(e);
      }
      x.restore();
      this.cv.setAttribute("aria-label", d?.title || type || "Chart");
    }
  }

  if (!customElements.get("lp-chart")) customElements.define("lp-chart", LPChart);
  win.ChartPack = { types: Object.keys(REG), size: [W, H] };
}

export function registerQuixCharts(): void {
  if (typeof window === "undefined") return;
  if (isChartsRegistered) return;
  isChartsRegistered = true;
  registerChartsPack();
}
