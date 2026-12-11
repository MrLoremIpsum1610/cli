'use client';

interface ProgressOptions {
  color: string | null;
  steps: string[] | null;
  details: string[] | null;
}

interface ProgressDef {
  kind: "steps" | "value";
  width: number;
  accent: string;
  target?: number;
  labels?: string[];
  subs?: string[];
  cs?: (o: ProgressOptions) => string[];
  css: string | ((c: string, o: ProgressOptions) => string);
  html: (o: ProgressOptions, w: number) => string;
  update: (r: ShadowRoot, v: number, o: ProgressOptions) => void;
}

interface ToggleOptions {
  color: string | null;
  labels: string[] | null;
}

interface ToggleDef {
  width: number;
  accent: string;
  states?: number;
  css: (c: string, o: ToggleOptions) => string;
  html: (o: ToggleOptions) => string;
}

interface LoaderOptions {
  color: string | null;
  text: string | null;
  v: number | null;
}

interface LoaderDef {
  box?: "c" | "cb" | "bar";
  percent?: number;
  draw: (t: number, o: LoaderOptions, x0?: number, y0?: number, w?: number) => void;
  setCtx?: (c: CanvasRenderingContext2D) => void;
}

interface QuixWindow extends Window {
  __lpProgress?: Record<string, ProgressDef>;
  ProgressPack?: {
    readonly types: string[];
    readonly info: Record<string, { kind: "steps" | "value"; width: number }>;
  };
  __LPT_REG?: Record<string, ToggleDef>;
  TogglePack?: {
    readonly types: string[];
    readonly info: Record<string, { width: number; states: number }>;
  };
  __lpLoaders?: Record<string, LoaderDef>;
  LoaderPack?: {
    readonly types: string[];
    readonly info: Record<string, { bar: boolean; percent: number | null }>;
  };
}

let isRegistered = false;

function registerProgressPack(): void {
  const FONT = 'var(--font-vazirmatn), var(--font-inter), "DM Sans",-apple-system,"SF Pro Text","Segoe UI",Roboto,sans-serif';
  const MONO = 'ui-monospace,"SF Mono",Menlo,Consolas,monospace';
  const TXT = "#FAFCFB", SUB = "#B4BDBA", MUT = "#8F9E99", LINE = "rgba(255,255,255,0.12)", DIM = "rgba(255,255,255,0.06)", BG = "#101211";

  const cl = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
  const eo3 = (t: number): number => 1 - Math.pow(1 - t, 3);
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
  const esc = (s: unknown): string => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c));

  const I = {
    check: (s = 14) => `<svg width="${s}" height="${s}" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chev: `<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    plane: `<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z" fill="currentColor" transform="rotate(90 12 12)"/></svg>`,
    car: (c: string) => `<svg width="38" height="20" viewBox="0 0 38 20" aria-hidden="true"><rect x="1" y="2" width="36" height="16" rx="7" fill="${c}"/><rect x="21" y="4.5" width="8" height="11" rx="2.5" fill="${BG}" opacity=".55"/><rect x="8" y="4.5" width="6" height="11" rx="2.5" fill="${BG}" opacity=".4"/><rect x="33" y="5" width="2" height="3" rx="1" fill="#fff" opacity=".9"/><rect x="33" y="12" width="2" height="3" rx="1" fill="#fff" opacity=".9"/></svg>`,
    pin: `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5a7 7 0 0 0-7 7c0 5 7 12 7 12s7-7 7-12a7 7 0 0 0-7-7z" fill="currentColor"/><circle cx="12" cy="9.5" r="2.6" fill="#fff"/></svg>`,
    puck: (c: string) => `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="${c}"/><path d="M8.5 8.2 19 13 8.5 17.8l2.2-4.8z" fill="${BG}"/></svg>`,
    bike: `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M15 5h2l2.5 8.5M5.5 17l3.5-7h6l-2.5 7"/></svg>`,
    fork: `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 3v7a2 2 0 0 0 4 0V3M9 12v9M17 3c-2 0-3 2-3 5s1 4 3 4v9"/></svg>`,
    box: `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>`,
    home: `<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/></svg>`,
    star: `<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/></svg>`,
    dots: `<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><circle cx="3" cy="8" r="1.4"/><circle cx="8" cy="8" r="1.4"/><circle cx="13" cy="8" r="1.4"/></svg>`,
  };

  const BASE = `
:host{display:inline-block;vertical-align:middle;line-height:normal;max-width:100%}
.w{font-family:${FONT};color:${TXT};-webkit-font-smoothing:antialiased;position:relative;max-width:100%}
.w *{box-sizing:border-box}
.mono{font-family:${MONO}}
.ease{transition:all .5s cubic-bezier(.2,.8,.2,1)}
@keyframes pop{0%{transform:scale(.55)}60%{transform:scale(1.14)}100%{transform:scale(1)}}
@keyframes pulse{0%{box-shadow:0 0 0 0 var(--ring)}100%{box-shadow:0 0 0 9px transparent}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes stripes{to{background-position:16px 0}}
.pop{animation:pop .45s cubic-bezier(.2,.8,.2,1)}
`;

  const lab = (o: ProgressOptions, d: string[] = []): string[] => (o.steps && o.steps.length ? o.steps : d);
  const det = (o: ProgressOptions, d: string[] = [], i = 0): string => (o.details && o.details[i] != null ? o.details[i] : d[i] || "");
  const A = (o: ProgressOptions, d: string): string => o.color || d;

  const T: Record<string, ProgressDef> = {
    "timeline": {
      kind: "steps", width: 300, accent: "#7C6CFF",
      labels: ["Create account", "Verify email", "Set up profile", "Choose a plan", "Get started"],
      subs: ["Sign up in a few seconds.", "Confirm your email address.", "Add your name and photo.", "Pick what fits you best.", "You are all set."],
      css: (c: string) => `.row{display:flex;gap:14px;padding:10px 12px;border-radius:14px;border:1px solid transparent;transition:all .45s}
.row.on{background:${DIM};border-color:${LINE}}
.rail{position:relative;width:26px;flex:none;display:flex;justify-content:center}
.dot{width:26px;height:26px;border-radius:50%;border:1.5px solid ${LINE};display:grid;place-items:center;transition:all .45s;--ring:${rgba(c, .45)}}
.dot i{width:8px;height:8px;border-radius:50%;background:rgba(255,255,255,.22);transition:all .45s}
.ln{position:absolute;top:30px;height:calc(100% - 10px);width:2px;background:${LINE};border-radius:2px;overflow:hidden}
.ln b{display:block;width:100%;height:0;background:${c};transition:height .5s .1s}
.row.done .dot{background:${c};border-color:${c}}.row.done .dot i{background:#fff}
.row.on .dot{border-color:${c};box-shadow:0 0 0 4px ${rgba(c, .22)};animation:pulse 1.4s infinite}.row.on .dot i{background:${c}}
.row.done .ln b{height:100%}
.ti{font-weight:600;font-size:15px;transition:opacity .45s}.su{font-size:13px;color:${SUB};margin-top:2px;transition:opacity .45s}
.row.off .ti,.row.off .su{opacity:.45}`,
      html(o: ProgressOptions, w: number) { const L = lab(o, this.labels); return `<div class="w" style="width:${w}px">${L.map((l, i) => `<div class="row"><div class="rail"><div class="dot"><i></i></div>${i < L.length - 1 ? '<div class="ln"><b></b></div>' : ""}</div><div><div class="ti">${esc(l)}</div><div class="su">${esc(det(o, this.subs, i))}</div></div></div>`).join("")}</div>`; },
      update(r: ShadowRoot, cur: number) { r.querySelectorAll(".row").forEach((e, i) => { e.className = "row " + (i < cur ? "done" : i === cur ? "on" : "off"); }); },
    },
    "step-segments": {
      kind: "steps", width: 360, accent: "#5CF08A",
      labels: ["Start", "Details", "Review", "Confirm", "Finish"],
      css: (c: string) => `.top{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.8px;text-transform:uppercase;color:${SUB};margin-bottom:10px}
.top b{color:${c};font-weight:600;letter-spacing:0;text-transform:none;font-size:14px}.top span{font-size:14px;letter-spacing:0;text-transform:none;color:${TXT}}
.bar{display:flex;gap:5px}.s{flex:1;height:9px;border-radius:999px;background:${DIM};border:1.5px solid transparent;transition:all .45s}
.s.done{background:${c}}.s.on{border-color:${c};background:${rgba(c, .15)}}
.nm{display:flex;gap:5px;margin-top:8px}.nm div{flex:1;font-size:11px;color:${MUT};transition:color .4s}.nm div.on{color:${TXT}}`,
      html(o: ProgressOptions, w: number) { const L = lab(o, this.labels); return `<div class="w" style="width:${w}px"><div class="top"><div class="st">Step 1 of ${L.length}</div><div><b class="pc">0%</b> <span>Complete</span></div></div><div class="bar">${L.map(() => '<div class="s"></div>').join("")}</div><div class="nm">${L.map(l => `<div>${esc(l)}</div>`).join("")}</div></div>`; },
      update(r: ShadowRoot, cur: number, o: ProgressOptions) { const n = lab(o, this.labels).length; r.querySelector(".st")!.textContent = `Step ${Math.min(cur + 1, n)} of ${n}`; r.querySelector(".pc")!.textContent = Math.round(cur / n * 100) + "%"; r.querySelectorAll(".s").forEach((e, i) => e.className = "s " + (i < cur ? "done" : i === cur ? "on" : "")); r.querySelectorAll(".nm div").forEach((e, i) => e.className = i === cur ? "on" : ""); },
    },
    "ring-list": {
      kind: "value", width: 380, accent: "#2F8CFF", target: 90,
      labels: ["Projects", "Tasks", "Goals"], subs: ["12 of 20 done", "8 of 15 done", "3 of 5 done"],
      css: () => `.it{display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid ${LINE};border-radius:12px;background:${DIM}}.it+.it{margin-top:8px}
.ic{width:38px;height:38px;border-radius:10px;background:${BG};display:grid;place-items:center;flex:none}
.tx{flex:1;min-width:0}.ti{font-size:14px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.su{font-size:12px;color:${MUT};margin-top:2px}
.pg{font-size:12px;color:${MUT};display:flex;gap:6px;align-items:center;font-variant-numeric:tabular-nums}.pg b{color:${TXT};font-weight:500}`,
      html(o: ProgressOptions, w: number) { const L = lab(o, this.labels), cs = o.color ? [o.color, tint(o.color, .3), shade(o.color, .2)] : ["#2F8CFF", "#2ED8A3", "#F2B544"]; return `<div class="w" style="width:${w}px">${L.map((l, i) => `<div class="it"><div class="ic"><svg width="26" height="26" viewBox="0 0 26 26"><circle cx="13" cy="13" r="9" fill="none" stroke="${rgba(cs[i % 3], .2)}" stroke-width="5"/><circle class="rg" cx="13" cy="13" r="9" fill="none" stroke="${cs[i % 3]}" stroke-width="5" stroke-dasharray="56.5" stroke-dashoffset="56.5" transform="rotate(-90 13 13)"/></svg></div><div class="tx"><div class="ti">${esc(l)}</div><div class="su">${esc(det(o, this.subs, i))}</div></div><div class="pg">‹ <span>1-<b>${i + 2}</b></span> ›</div></div>`).join("")}</div>`; },
      update(r: ShadowRoot, v: number) { const f = [1, .72, .45]; r.querySelectorAll(".rg").forEach((e, i) => e.setAttribute("stroke-dashoffset", String(56.5 * (1 - v / 100 * f[i % 3])))); },
    },
    "checklist": {
      kind: "steps", width: 340, accent: "#5CF08A",
      labels: ["Basic info", "Preferences", "Final review"],
      css: (c: string) => `.top{display:flex;justify-content:space-between;font-size:12px;letter-spacing:.8px;text-transform:uppercase;color:${SUB};margin-bottom:12px}.top b{color:${c};font-size:14px;letter-spacing:0;font-weight:600;text-transform:none}
.box{border:1px solid ${LINE};background:${DIM};border-radius:14px;padding:6px 14px}
.it{display:flex;align-items:center;gap:12px;padding:10px 0;position:relative}
.it:not(:last-child):after{content:"";position:absolute;left:13px;top:38px;height:16px;width:1px;background:${LINE}}
.c{width:28px;height:28px;border-radius:50%;flex:none;display:grid;place-items:center;transition:all .45s;border:1.5px dashed rgba(255,255,255,.2);color:${BG}}
.it.done .c{background:${c};border:0}.it.on .c{border:2px dashed ${c};animation:spin 3s linear infinite}
.nm{font-size:15px;color:${MUT};transition:color .4s}.it.on .nm{color:${TXT}}.it.done .nm{color:${SUB}}
.tag{margin-left:auto;font-size:10px;letter-spacing:.8px;padding:3px 6px;border-radius:5px;border:1px solid ${LINE};color:${SUB};opacity:0;transition:opacity .4s}.it.on .tag{opacity:1}`,
      html(o: ProgressOptions, w: number) { const L = lab(o, this.labels); return `<div class="w" style="width:${w}px"><div class="top"><span class="st">Step 1 of ${L.length}</span><b class="pc">0% Complete</b></div><div class="box">${L.map(l => `<div class="it"><div class="c"></div><div class="nm">${esc(l)}</div><div class="tag">CURRENT</div></div>`).join("")}</div></div>`; },
      update(r: ShadowRoot, cur: number, o: ProgressOptions) { const n = lab(o, this.labels).length; r.querySelector(".st")!.textContent = `Step ${Math.min(cur + 1, n)} of ${n}`; r.querySelector(".pc")!.textContent = Math.round(cur / n * 100) + "% Complete"; r.querySelectorAll(".it").forEach((e, i) => { const st = i < cur ? "done" : i === cur ? "on" : ""; e.className = "it " + st; e.querySelector(".c")!.innerHTML = st === "done" ? I.check(14) : ""; }); },
    },
    "storage-bar": {
      kind: "value", width: 420, accent: "#7C6CFF", target: 75,
      css: () => `.card{background:#1B1E1D;border:1px solid ${LINE};border-radius:16px;overflow:hidden}
.in{padding:20px 20px 18px}.tt{text-align:center;font-size:14px;color:${SUB};margin-bottom:14px}.tt b{color:${TXT}}
.tr{height:20px;border-radius:999px;background:#0C0E0D;border:1px solid ${LINE};padding:3px;display:flex}
.sg{height:100%;display:flex;border-radius:999px;overflow:hidden;position:relative}.sg i{height:100%}
.sg:after{content:"";position:absolute;inset:0;background-image:linear-gradient(45deg,rgba(255,255,255,.18) 25%,transparent 25%,transparent 50%,rgba(255,255,255,.18) 50%,rgba(255,255,255,.18) 75%,transparent 75%);background-size:14px 14px;animation:stripes .9s linear infinite}
.lg{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 16px;margin-top:16px;font-size:12px}.lg span{display:flex;align-items:center;gap:6px}.lg i{width:14px;height:8px;border-radius:999px}.lg em{font-style:normal;color:${MUT}}
.ft{display:flex;justify-content:space-between;align-items:center;padding:12px 20px;border-top:1px solid ${LINE};font-size:13px;color:${SUB}}
.bt{background:rgba(255,255,255,.08);border:1px solid ${LINE};border-radius:8px;padding:7px 14px;color:${TXT};font-size:13px}`,
      cs(o: ProgressOptions) { return o.color ? [shade(o.color, .1), tint(o.color, .25), tint(o.color, .5), tint(o.color, .72)] : ["#FF9F1C", "#FF3D68", "#E040FB", "#7C6CFF"]; },
      html(o: ProgressOptions, w: number) { const L = lab(o, ["Photos", "Videos", "Files", "Other"]), cs = this.cs!(o); return `<div class="w" style="width:${w}px"><div class="card"><div class="in"><div class="tt">You are using <b class="p">0%</b> of 25 GB</div><div class="tr"><div class="sg">${L.map((_, i) => `<i style="background:${cs[i % 4]}"></i>`).join("")}</div></div><div class="lg">${L.map((l, i) => `<span><i style="background:${cs[i % 4]}"></i>${esc(l)} <em>0 GB</em></span>`).join("")}</div></div><div class="ft"><span>${esc(det(o, ["Need more space?"], 0))}</span><span class="bt">Upgrade</span></div></div></div>`; },
      update(r: ShadowRoot, v: number) { const sh = [.44, .26, .18, .12]; r.querySelector<HTMLElement>(".sg")!.style.width = v + "%"; r.querySelectorAll<HTMLElement>(".sg i").forEach((e, i) => e.style.width = sh[i] * 100 + "%"); r.querySelectorAll(".lg em").forEach((e, i) => e.textContent = (sh[i] * v / 100 * 25).toFixed(1) + " GB"); r.querySelector(".p")!.textContent = Math.round(v) + "%"; },
    },
    "file-upload": {
      kind: "value", width: 400, accent: "#6C8CFF", target: 100,
      css: (c: string) => `.card{display:flex;gap:14px;align-items:center;background:#1B1E1D;border:1px solid ${LINE};border-radius:16px;padding:14px 16px}
.fi{flex:none;width:42px;height:48px;border-radius:8px;background:${rgba(c, .14)};color:${c};display:grid;place-items:center;font-size:10px;font-weight:700;letter-spacing:.5px;position:relative}
.fi:before{content:"";position:absolute;right:0;top:0;border:7px solid transparent;border-right-color:#1B1E1D;border-top-color:#1B1E1D}
.md{flex:1;min-width:0}.tp{display:flex;justify-content:space-between;gap:8px;font-size:14px;font-weight:500}.tp span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tp b{font-weight:600;font-variant-numeric:tabular-nums}
.sb{font-size:12px;color:${MUT};margin:3px 0 9px;font-variant-numeric:tabular-nums}
.bar{height:5px;border-radius:999px;background:${DIM};overflow:hidden}.bar i{display:block;height:100%;width:0;border-radius:999px;background:${c};transition:background .3s}
.x{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;color:${MUT};background:rgba(255,255,255,.06)}.x.ok{background:${c};color:${BG}}`,
      html(o: ProgressOptions, w: number) { return `<div class="w" style="width:${w}px"><div class="card"><div class="fi">PDF</div><div class="md"><div class="tp"><span>${esc(det(o, ["presentation.pdf"], 0))}</span><b class="n">0%</b></div><div class="sb"></div><div class="bar"><i></i></div></div><div class="x"></div></div></div>`; },
      update(r: ShadowRoot, v: number) { const d = v >= 99.5; r.querySelector<HTMLElement>(".bar i")!.style.width = v + "%"; r.querySelector(".n")!.textContent = Math.round(v) + "%"; r.querySelector(".sb")!.textContent = d ? "4.8 MB · Upload complete" : `${(v / 100 * 4.8).toFixed(1)} MB of 4.8 MB · ${Math.ceil((100 - v) / 8)}s left`; const x = r.querySelector(".x")!; x.className = "x" + (d ? " ok" : ""); x.innerHTML = d ? I.check(13) : `<svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 2l6 6M8 2 2 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`; },
    },
    "install": {
      kind: "value", width: 360, accent: "#EBFFA5", target: 100,
      css: (c: string) => `.t{font-size:15px;font-weight:500}.t i{display:inline-block;width:18px;text-align:left;font-style:normal;animation:dt 1.2s steps(4) infinite;overflow:hidden;vertical-align:bottom;white-space:nowrap}
@keyframes dt{from{width:0}to{width:18px}}
.n{font-size:56px;font-weight:600;letter-spacing:-1.5px;line-height:1;margin:14px 0 16px;font-variant-numeric:tabular-nums}.n span{font-size:24px;color:${MUT};margin-left:2px}
.bar{position:relative;height:4px;border-radius:999px;background:${DIM};overflow:hidden}.bar i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:999px;background:${c};overflow:hidden}
.bar i:after{content:"";position:absolute;top:0;bottom:0;width:60px;background:linear-gradient(90deg,transparent,rgba(255,255,255,.85),transparent);animation:sh 1.4s linear infinite}
@keyframes sh{from{left:-60px}to{left:100%}}
.ft{display:flex;justify-content:space-between;margin-top:12px;font-size:12px;color:${MUT}}`,
      html(_o: ProgressOptions, w: number) { return `<div class="w" style="width:${w}px"><div class="t"><span class="s"></span><i>...</i></div><div class="n"><b class="k" style="font-weight:600">0</b><span>%</span></div><div class="bar"><i></i></div><div class="ft"><span class="ph"></span><span class="tl"></span></div></div>`; },
      update(r: ShadowRoot, v: number) { const d = v >= 99.5; r.querySelector(".k")!.textContent = String(Math.round(v)); r.querySelector<HTMLElement>(".bar i")!.style.width = v + "%"; r.querySelector(".s")!.textContent = d ? "Update complete" : "Installing updates"; r.querySelector<HTMLElement>(".t i")!.style.visibility = d ? "hidden" : ""; r.querySelector(".ph")!.textContent = v < 35 ? "Step 1 of 3 · Downloading" : v < 80 ? "Step 2 of 3 · Installing" : "Step 3 of 3 · Finishing up"; r.querySelector(".tl")!.textContent = d ? "Done" : `About ${Math.max(1, Math.ceil((100 - v) / 25))} min left`; },
    },
    "half-arc": {
      kind: "value", width: 320, accent: "#4F9DFF", target: 68,
      css: (c: string) => `.box{position:relative}svg{display:block;width:100%;height:auto;overflow:visible}
.pg{filter:drop-shadow(0 0 8px ${rgba(c, .7)})}
.v{position:absolute;left:0;right:0;bottom:6px;text-align:center}.v b{font-size:42px;font-weight:600;letter-spacing:-1px;font-variant-numeric:tabular-nums;line-height:1}.w[dir="rtl"] .v b{letter-spacing:0}.v b small{font-size:16px;font-weight:500;color:${SUB};margin-inline-start:3px}
.v .lb{display:block;font-size:12px;color:${MUT};margin-top:4px}
.ax{display:flex;justify-content:space-between;font-size:11px;color:${MUT};padding:6px 6px 0}`,
      html(o: ProgressOptions, w: number) { const c = A(o, this.accent), d = "M20 116 A96 96 0 0 1 212 116"; return `<div class="w" style="width:${w}px"><div class="box"><svg viewBox="0 0 232 124"><path d="${d}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="12" stroke-linecap="round"/><path class="pg" d="${d}" pathLength="100" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-dasharray="100" stroke-dashoffset="100"/></svg><div class="v"><b dir="ltr"><span class="n">0</span><small>${esc(det(o, ["%"], 0))}</small></b><span class="lb">${esc(det(o, ["", "of 100% used"], 1))}</span></div></div><div class="ax" dir="ltr"><span class="ax-min">0%</span><span class="ax-max">100%</span></div></div>`; },
      update(r: ShadowRoot, v: number) {
        const host = r.host as HTMLElement | null;
        const isPaused = Boolean(host?.hasAttribute("paused"));
        const rawVal = host?.getAttribute("value");
        const target = isPaused && rawVal != null && rawVal !== "" ? cl(+rawVal, 0, 100) : v;
        const isRtl = host?.getAttribute("dir") === "rtl" || r.querySelector(".w")?.getAttribute("dir") === "rtl";
        const pct = Math.max(0, Math.min(100, Math.round(target)));
        const g = r.querySelector<SVGElement>(".pg")!;
        g.setAttribute("stroke-dashoffset", String(Math.max(0, 100 - target) + .001));
        g.style.opacity = String(target < .4 ? 0 : 1);
        r.querySelector(".n")!.textContent = isRtl ? pct.toLocaleString("fa-IR") : String(pct);
        const minEl = r.querySelector(".ax-min");
        const maxEl = r.querySelector(".ax-max");
        if (minEl) minEl.textContent = isRtl ? `${(0).toLocaleString("fa-IR")}٪` : "0%";
        if (maxEl) maxEl.textContent = isRtl ? `${(100).toLocaleString("fa-IR")}٪` : "100%";
      },
    },
  };

  const win = window as unknown as QuixWindow;
  const REG = win.__lpProgress = Object.assign(win.__lpProgress || {}, T);
  const live = new Set<LPProgress>();
  let raf = 0, last = 0;
  function loop(now: number): void {
    const dt = Math.min(.1, (now - last) / 1000);
    last = now;
    for (const el of live) el._tick(dt);
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }
  const split = (s: string | null): string[] | null => s == null || s === "" ? null : s.split("|").map(x => x.trim());

  class LPProgress extends HTMLElement {
    private _t = 0;
    private _v = 0;
    private _last: number | null = null;
    private _T!: ProgressDef;
    private _o!: ProgressOptions;

    static get observedAttributes(): string[] {
      return ["type", "color", "steps", "details", "size", "current", "value", "dir"];
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
    }
    connectedCallback(): void {
      if (!this.hasAttribute("role")) this.setAttribute("role", "progressbar");
      this._build();
      live.add(this);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    disconnectedCallback(): void {
      live.delete(this);
    }
    attributeChangedCallback(n: string): void {
      if (!this.isConnected) return;
      if (n === "dir") {
        const wrap = this.shadowRoot?.querySelector(".w");
        const dir = this.getAttribute("dir");
        if (wrap) {
          if (dir === "rtl" || dir === "ltr") wrap.setAttribute("dir", dir);
          else wrap.removeAttribute("dir");
        }
        return;
      }
      if (n !== "current" && n !== "value") this._build();
      else this._last = null;
    }
    _build(): void {
      const t = REG[this.getAttribute("type") ?? ""] || REG.timeline;
      const o: ProgressOptions = {
        color: this.getAttribute("color") || null,
        steps: split(this.getAttribute("steps")),
        details: split(this.getAttribute("details")),
      };
      const c = o.color || t.accent, w = parseFloat(this.getAttribute("size") ?? "") || t.width;
      this._T = t;
      this._o = o;
      this._last = null;
      this.shadowRoot!.innerHTML = `<style>${BASE}${typeof t.css === "function" ? t.css(c, o) : t.css || ""}</style>` + t.html(o, w);
      const dir = this.getAttribute("dir");
      const wrap = this.shadowRoot!.querySelector(".w");
      if (wrap && (dir === "rtl" || dir === "ltr")) {
        wrap.setAttribute("dir", dir);
      }
      this.setAttribute("aria-label", this.getAttribute("aria-label") || "Progress");
      this._tick(0);
    }
    _tick(dt: number): void {
      const want = REG[this.getAttribute("type") ?? ""];
      if (want && want !== this._T) return this._build();
      const sp = parseFloat(this.getAttribute("speed") ?? "") || 1;
      if (!this.hasAttribute("paused")) this._t += dt * sp;
      const t = this._T, o = this._o, r = this.shadowRoot!, w = r.querySelector<HTMLElement>(".w");
      if (t.kind === "steps") {
        const n = (o.steps || t.labels || []).length, ca = this.getAttribute("current");
        let cur: number;
        if (ca != null && ca !== "") cur = Math.round(cl(+ca, 0, n));
        else {
          const per = 1.15, k = Math.floor(this._t / per) % (n + 3);
          cur = Math.min(k, n);
        }
        if (cur !== this._last) {
          this._last = cur;
          t.update(r, cur, o);
          this.setAttribute("aria-valuenow", String(Math.round(cur / n * 100)));
        }
        if (w) w.style.opacity = "1";
      } else {
        const va = this.getAttribute("value");
        let v: number, op = 1;
        if (va != null && va !== "") {
          const tg = cl(+va, 0, 100);
          this._v += (tg - this._v) * (1 - Math.exp(-dt * 6));
          if (dt === 0) this._v = this._v || 0;
          v = this._v;
        } else {
          const D = 5.5, p = (this._t % D) / D;
          v = (t.target ?? 100) * eo3(cl(p / .55));
          op = p < .05 ? p / .05 : p > .92 ? (1 - p) / .08 : 1;
        }
        t.update(r, v, o);
        if (w) w.style.opacity = String(op);
        this.setAttribute("aria-valuenow", String(Math.round(v)));
      }
    }
  }

  if (!customElements.get("lp-progress")) customElements.define("lp-progress", LPProgress);
  win.ProgressPack = Object.assign(win.ProgressPack || {}, {
    get types() { return Object.keys(REG); },
    get info() { return Object.fromEntries(Object.entries(REG).map(([k, v]) => [k, { kind: v.kind, width: v.width }])); },
  });
}

function registerTogglePack(): void {
  const FONT = 'var(--font-vazirmatn), var(--font-inter), "DM Sans",-apple-system,"SF Pro Text","Segoe UI",Roboto,sans-serif';
  const TXT = "#FAFCFB";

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
  const esc = (s: unknown): string => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c] || c));
  const lab = (o: ToggleOptions, d: string[]): string[] => d.map((x, i) => esc(o.labels && o.labels[i] != null && o.labels[i] !== "" ? o.labels[i] : x));

  const sv = (s: number, d: string, fill?: number): string => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'}>${d}</svg>`;
  const I = {
    sun: (s: number) => sv(s, '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M2.5 12h2M19.5 12h2M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'),
    moon: (s: number) => sv(s, '<path d="M20 14.6A8.2 8.2 0 1 1 9.4 4a6.6 6.6 0 0 0 10.6 10.6z"/>', 1),
    power: (s: number) => sv(s, '<path d="M12 3v8M6.4 6.6a8 8 0 1 0 11.2 0"/>'),
    bolt: (s: number) => sv(s, '<path d="M13.5 2 4.5 13.5h6.5L10 22l9-11.5h-6.5z"/>', 1),
    arrow: (s: number) => sv(s, '<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: (s: number) => sv(s, '<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    x: (s: number) => sv(s, '<path d="M7 7l10 10M17 7 7 17"/>'),
    bell: (s: number) => sv(s, '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.6 2H4.4z"/><path d="M10 21a2.2 2.2 0 0 0 4 0"/>'),
    heart: (s: number) => sv(s, '<path d="M12 20.5s-7.4-4.6-9.4-9.4A5.2 5.2 0 0 1 12 6.4a5.2 5.2 0 0 1 9.4 4.7c-2 4.8-9.4 9.4-9.4 9.4z"/>'),
    eye: (s: number) => sv(s, '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    eyeOff: (s: number) => sv(s, '<path d="M3 10.5c2.6 3.3 5.6 4.9 9 4.9s6.4-1.6 9-4.9M6.6 14l-1.5 2.4M12 15.4v2.8M17.4 14l1.5 2.4"/>'),
    wifi: (s: number) => sv(s, '<path d="M2.5 9a14.5 14.5 0 0 1 19 0M5.8 12.6a9.6 9.6 0 0 1 12.4 0M9.1 16.1a4.8 4.8 0 0 1 5.8 0"/><circle cx="12" cy="19.4" r="1.2" fill="currentColor" stroke="none"/>'),
  };

  const BASE = `
:host{display:inline-block;vertical-align:middle;line-height:normal;-webkit-tap-highlight-color:transparent;outline:none}
:host(:focus-visible) .w{outline:2px solid rgba(255,255,255,.55);outline-offset:6px;border-radius:14px}
.w{font-family:${FONT};color:${TXT};-webkit-font-smoothing:antialiased;position:relative;display:inline-block;cursor:pointer;user-select:none;-webkit-user-select:none;
--sp:cubic-bezier(.34,1.42,.64,1);--io:cubic-bezier(.65,0,.35,1);--o:cubic-bezier(.2,.8,.2,1)}
.w *,.w *:before,.w *:after{box-sizing:border-box}
.nt *,.nt *:before,.nt *:after{transition:none!important;animation:none!important}
.fa,.fb{transition:opacity .32s,transform .45s var(--o)}
.w:not(.on) .fa,.on .fb{opacity:0}
.x{position:absolute;inset:0;display:grid;place-items:center}
@keyframes stripes{to{background-position:16.97px 0}}
`;
  // .fa = visible only when ON, .fb = visible only when OFF
  const T: Record<string, ToggleDef> = {
    "gradient-dot": {
      width: 140, accent: "#16A8F2",
      css: (c: string) => `.t{position:relative;width:140px;height:62px;border-radius:31px;background:#262A30;box-shadow:inset 0 2px 5px rgba(0,0,0,.45);overflow:hidden}
.t:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,${tint(c, .3)},${shade(c, .2)});opacity:0;transition:opacity .45s}
.on .t:before{opacity:1}
.k{position:absolute;top:6px;left:6px;width:50px;height:50px;border-radius:50%;background:linear-gradient(145deg,#fff,#ECEFF4);box-shadow:0 4px 10px rgba(0,0,0,.3);transition:transform .5s var(--sp)}
.k:before{content:"";position:absolute;left:17px;top:17px;width:16px;height:16px;border-radius:50%;border:1.6px solid #9AA3B2;transition:opacity .3s}
.k:after{content:"";position:absolute;left:24px;top:16px;width:2px;height:18px;border-radius:1px;background:#9AA3B2;opacity:0;transition:opacity .3s}
.on .k:before{opacity:0}.on .k:after{opacity:1}
.on .k{transform:translateX(78px)}`,
      html: () => `<div class="t"><div class="k"></div></div>`,
    },
    "arrow-swipe": {
      width: 170, accent: "#0A6CFF",
      css: (c: string) => `.t{position:relative;width:170px;height:80px;border-radius:40px;background:#F3F5F9;box-shadow:0 14px 26px rgba(0,0,0,.35);overflow:hidden}
.t:before{content:"";position:absolute;left:0;top:0;bottom:0;width:80px;border-radius:40px;background:${rgba(c, .16)};transition:width .55s var(--io)}
.on .t:before{width:170px}
.k{position:absolute;top:10px;left:10px;width:60px;height:60px;border-radius:50%;background:${c};color:#fff;box-shadow:0 6px 14px ${rgba(c, .45)};transition:transform .55s var(--sp)}
.k .fb{transform:none}.on .k .fb{transform:translateX(12px)}
.k .fa{transform:scale(.5)}.on .k .fa{transform:none}
.on .k{transform:translateX(90px)}`,
      html: () => `<div class="t"><div class="k"><span class="x fb">${I.arrow(26)}</span><span class="x fa">${I.check(26)}</span></div></div>`,
    },
    "label-pill": {
      width: 150, accent: "#2ECC71",
      css: (c: string) => `.t{position:relative;width:150px;height:66px;border-radius:33px;background:#3A3D3C;box-shadow:inset 0 2px 4px rgba(0,0,0,.3);transition:background .4s}
.on .t{background:${c}}
.t span{position:absolute;top:0;bottom:0;width:84px;display:grid;place-items:center;font-weight:500;font-size:24px}
.t .fa{left:2px;color:#fff}.t .fb{right:2px;color:#C5C9C7}
.k{position:absolute;top:4px;left:4px;width:58px;height:58px;border-radius:50%;background:linear-gradient(#fff,#E8EAE9);box-shadow:0 3px 8px rgba(0,0,0,.35);transition:transform .45s var(--sp)}
.on .k{transform:translateX(84px)}`,
      html: (o: ToggleOptions) => { const [a, b] = lab(o, ["ON", "OFF"]); return `<div class="t"><span class="fa">${a}</span><span class="fb">${b}</span><div class="k"></div></div>`; },
    },
    "gold-rocker": {
      width: 180, accent: "#FFC21A",
      css: (c: string) => `.f{position:relative;width:180px;height:66px;border-radius:10px;background:#090909;box-shadow:0 0 0 2px #1C1C1C,0 8px 18px rgba(0,0,0,.6)}
.f:before,.f:after{content:"";position:absolute;left:8%;width:44%;height:2px;border-radius:2px;background:linear-gradient(90deg,transparent,${c},transparent);box-shadow:0 0 10px ${c};transition:transform .45s var(--io)}
.f:before{top:-1px}.f:after{bottom:-1px}
.w:not(.on) .f:before,.w:not(.on) .f:after{transform:translateX(100%)}
.fc{display:flex;height:100%;border-radius:10px;overflow:hidden}
.fc span{flex:1;display:grid;place-items:center;font-weight:800;font-size:22px;letter-spacing:1px;color:#4E5152;background:linear-gradient(#272727,#121212);transition:all .4s}
.fc .b{border-left:1px solid #000}
.on .a,.w:not(.on) .b{color:${c};text-shadow:0 0 12px ${rgba(c, .8)};background:linear-gradient(#121212,#0A0A0A)}`,
      html: (o: ToggleOptions) => { const [a, b] = lab(o, ["ON", "OFF"]); return `<div class="f"><div class="fc"><span class="a">${a}</span><span class="b">${b}</span></div></div>`; },
    },
    "power-gradient": {
      width: 190, accent: "#14C9B0",
      css: (c: string) => `.t{position:relative;width:190px;height:70px;border-radius:35px;background:linear-gradient(90deg,#3A10E0,#B520E0);box-shadow:0 10px 22px rgba(0,0,0,.35);overflow:hidden}
.t:before{content:"";position:absolute;inset:0;background:linear-gradient(90deg,${tint(c, .15)},${shade(c, .3)});opacity:0;transition:opacity .45s}
.on .t:before{opacity:1}
.t>span{position:absolute;top:0;bottom:0;width:116px;display:grid;place-items:center;font-weight:800;font-size:26px;color:#fff}
.t>.fa{right:4px}.t>.fb{left:4px}
.k{position:absolute;top:7px;left:7px;width:56px;height:56px;border-radius:50%;background:#EEF1F7;color:#9A1FE0;box-shadow:0 4px 10px rgba(0,0,0,.25);transform:translateX(120px);transition:transform .5s var(--sp),color .4s}
.on .k{transform:none;color:${shade(c, .1)}}`,
      html: (o: ToggleOptions) => { const [a, b] = lab(o, ["ON", "OFF"]); return `<div class="t"><span class="fa">${a}</span><span class="fb">${b}</span><div class="k"><span class="x">${I.power(26)}</span></div></div>`; },
    },
    "carbon": {
      width: 200, accent: "#FF4A12",
      css: (c: string) => `.t{position:relative;width:200px;height:104px;border-radius:52px;background:#191919;box-shadow:inset 0 6px 14px rgba(0,0,0,.85),0 1px 0 rgba(255,255,255,.06);overflow:hidden}
.t:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,${shade(c, .25)},${c} 40%);box-shadow:inset 0 6px 12px rgba(0,0,0,.45);opacity:0;transition:opacity .45s}
.on .t:before{opacity:1}
.k{position:absolute;top:6px;left:6px;width:92px;height:92px;border-radius:50%;background:repeating-conic-gradient(#2B2B2B 0 25%,#1A1A1A 0 50%) 0 0/6px 6px;box-shadow:0 8px 16px rgba(0,0,0,.6),inset 0 0 0 2px rgba(0,0,0,.6),inset 0 2px 0 rgba(255,255,255,.1);transition:transform .55s var(--sp)}
.on .k{transform:translateX(96px)}`,
      html: () => `<div class="t"><div class="k"></div></div>`,
    },
    "sky": {
      width: 150, accent: "#3FA9F5",
      css: (c: string) => `.t{position:relative;width:150px;height:64px;border-radius:32px;background:linear-gradient(${tint(c, .15)},${shade(c, .1)});box-shadow:inset 0 3px 8px rgba(0,0,0,.3);overflow:hidden;transition:background .5s}
.t:before{content:"";position:absolute;inset:0;background:linear-gradient(#141A33,#222B52);opacity:0;transition:opacity .5s}
.on .t:before{opacity:1}
.cl{position:absolute;right:14px;top:30px;width:58px;height:22px;transition:transform .5s var(--io),opacity .4s}
.cl i{position:absolute;bottom:0;border-radius:50%;background:#fff}
.cl i:nth-child(1){left:0;width:26px;height:16px}.cl i:nth-child(2){left:14px;width:28px;height:22px}.cl i:nth-child(3){left:32px;width:26px;height:16px}
.on .cl{transform:translateY(40px);opacity:0}
.sr{position:absolute;left:18px;top:14px;width:60px;height:36px;opacity:0;transform:translateY(-20px);transition:transform .5s var(--io),opacity .4s}
.sr i{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff}
.sr i:nth-child(1){left:2px;top:4px}.sr i:nth-child(2){left:24px;top:0;width:3px;height:3px}.sr i:nth-child(3){left:14px;top:22px;width:3px;height:3px}.sr i:nth-child(4){left:40px;top:16px}.sr i:nth-child(5){left:52px;top:30px;width:3px;height:3px}
.on .sr{opacity:1;transform:none}
.k{position:absolute;top:6px;left:6px;width:52px;height:52px;border-radius:50%;background:#FFD23F;box-shadow:0 0 0 6px rgba(255,255,255,.18),0 0 0 12px rgba(255,255,255,.08),0 4px 10px rgba(0,0,0,.25);overflow:hidden;transition:transform .55s var(--sp),background .5s,box-shadow .5s}
.k i{position:absolute;border-radius:50%;background:#A9AEBD;opacity:0;transition:opacity .4s}
.k i:nth-child(1){left:12px;top:12px;width:12px;height:12px}.k i:nth-child(2){left:30px;top:28px;width:9px;height:9px}.k i:nth-child(3){left:16px;top:32px;width:6px;height:6px}
.on .k{transform:translateX(86px) rotate(200deg);background:#D9DCE6;box-shadow:0 0 0 6px rgba(255,255,255,.08),0 0 0 12px rgba(255,255,255,.04),0 4px 10px rgba(0,0,0,.35)}
.on .k i{opacity:1}`,
      html: () => `<div class="t"><div class="sr"><i></i><i></i><i></i><i></i><i></i></div><div class="cl"><i></i><i></i><i></i></div><div class="k"><i></i><i></i><i></i></div></div>`,
    },
  };

  const win = window as unknown as QuixWindow;
  const REG = win.__LPT_REG = Object.assign(win.__LPT_REG || {}, T);
  const split = (s: string | null): string[] | null => (s == null || s === "" ? null : s.split("|").map(x => x.trim()));
  const live = new Set<LPToggle>();
  let raf = 0, last = 0;
  function loop(now: number): void {
    const dt = Math.min(.1, (now - last) / 1000);
    last = now;
    live.forEach(el => el._tick(dt));
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }

  class LPToggle extends HTMLElement {
    private _t = 0;
    private _s = 0;
    private _user = false;
    private _T!: ToggleDef;
    private _o!: ToggleOptions;
    private _w: HTMLElement | null = null;

    static get observedAttributes(): string[] {
      return ["type", "color", "labels", "size", "checked", "state", "disabled"];
    }
    constructor() {
      super();
      this.attachShadow({ mode: "open" });
      this.addEventListener("click", () => {
        if (!this.hasAttribute("disabled")) this.toggle();
      });
      this.addEventListener("keydown", e => {
        if (this.hasAttribute("disabled")) return;
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          this.toggle();
        }
      });
    }
    connectedCallback(): void {
      if (!this.hasAttribute("role")) this.setAttribute("role", "switch");
      if (!this.hasAttribute("tabindex")) this.tabIndex = 0;
      this._build();
      live.add(this);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    disconnectedCallback(): void {
      live.delete(this);
    }
    attributeChangedCallback(n: string): void {
      if (!this.isConnected || n === "disabled") return;
      if (n === "checked" || n === "state") {
        this._user = false;
        this._set(this._fixed());
      } else this._build();
    }
    get n(): number { return (this._T && this._T.states) || 2; }
    get checked(): boolean { return this._s > 0; }
    set checked(v: boolean) { this.setAttribute("checked", v ? "true" : "false"); }
    get state(): number { return this._s; }
    _fixed(): number | null {
      const s = this.getAttribute("state"), c = this.getAttribute("checked");
      if (s != null && s !== "") return Math.max(0, Math.min(this.n - 1, Math.round(+s) || 0));
      if (c != null) return c === "false" ? 0 : this.n - 1;
      return null;
    }
    toggle(): void {
      if (this.hasAttribute("disabled")) return;
      this._user = true;
      this._set((this._s + 1) % this.n);
      this.dispatchEvent(new CustomEvent("change", { bubbles: true, composed: true, detail: { checked: this._s > 0, state: this._s } }));
    }
    _build(): void {
      const t = REG[this.getAttribute("type") ?? ""] || Object.values(REG)[0];
      const o: ToggleOptions = { color: this.getAttribute("color") || null, labels: split(this.getAttribute("labels")) };
      const c = o.color || t.accent, sz = parseFloat(this.getAttribute("size") ?? ""), z = sz > 0 ? sz / t.width : 1;
      this._T = t;
      this._o = o;
      const f = this._fixed(), s = f != null ? f : this._user ? Math.min(this._s, this.n - 1) : 0;
      this._s = s;
      this.shadowRoot!.innerHTML = `<style>${BASE}${t.css(c, o)}</style><div class="w nt ${this._cls(s)}" style="${z !== 1 ? `zoom:${z}` : ""}">${t.html(o)}</div>`;
      this._w = this.shadowRoot!.querySelector<HTMLElement>(".w");
      requestAnimationFrame(() => requestAnimationFrame(() => this._w && this._w.classList.remove("nt")));
      this._aria();
    }
    _cls(s: number): string { return "s" + s + (s > 0 ? " on" : ""); }
    _set(s: number | null): void {
      if (s == null || s === this._s) return;
      this._s = s;
      if (this._w) this._w.className = "w " + this._cls(s);
      this._aria();
    }
    _aria(): void {
      this.setAttribute("aria-checked", this.n > 2 ? String(this._s) : String(this._s > 0));
    }
    _tick(dt: number): void {
      const want = REG[this.getAttribute("type") ?? ""];
      if (want && want !== this._T) return this._build();
      if (this._user || this._fixed() != null || this.hasAttribute("paused")) return;
      const sp = parseFloat(this.getAttribute("speed") ?? "") || 1;
      this._t += dt * sp;
      const seq = this.n === 3 ? [0, 1, 2, 1] : [0, 1], per = 1.6;
      this._set(seq[Math.floor(this._t / per + .45) % seq.length]);
    }
  }

  if (!customElements.get("lp-toggle")) customElements.define("lp-toggle", LPToggle);
  win.TogglePack = Object.assign(win.TogglePack || {}, {
    get types() { return Object.keys(REG); },
    get info() { return Object.fromEntries(Object.entries(REG).map(([k, v]) => [k, { width: v.width, states: v.states || 2 }])); },
  });
}

function registerLoaderPack(): void {
  const TAU = Math.PI * 2, TOP = -Math.PI / 2, PI = Math.PI;
  const FONT = '-apple-system,"SF Pro Display","SF Pro Text","Segoe UI",Roboto,sans-serif';
  let x!: CanvasRenderingContext2D;
  const cl = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
  const eio = (t: number): number => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const eo3 = (t: number): number => 1 - Math.pow(1 - t, 3);
  const fr = (v: number): number => v - Math.floor(v);
  const acc = (t: number, p: number, k = .1): number => t / p + k * Math.sin(TAU * t / p);
  const hexCache: Record<string, string> = {};
  function toHex(c: string): string {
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
  function rgba(h: string, a: number): string {
    const n = parseInt(toHex(h).slice(1), 16);
    return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${cl(a)})`;
  }
  function polar(r: number, a: number): [number, number] { return [r * Math.cos(a), r * Math.sin(a)]; }
  function arc(r: number, a0: number, a1: number, w: number, c: string, cap: CanvasLineCap = "butt"): void {
    x.beginPath(); x.arc(0, 0, r, a0, a1); x.lineWidth = w; x.strokeStyle = c; x.lineCap = cap; x.stroke();
  }
  const segArc = (r: number, a0: number, a1: number, w: number, c: string): void => arc(r, a0, a1, w, c);
  function dot(px: number, py: number, r: number, c: string): void {
    x.beginPath(); x.arc(px, py, Math.max(.01, r), 0, TAU); x.fillStyle = c; x.fill();
  }
  function add(f: () => void): void { x.save(); x.globalCompositeOperation = "lighter"; f(); x.restore(); }
  function cometArc(r: number, head: number, len: number, w: number, h: string, steps = 60, a = 1, dir = 1): void {
    for (let k = 0; k < steps; k++) {
      const f = k / steps, p = head - dir * f * len, q = p - dir * (len / steps + .004);
      segArc(r, Math.min(p, q), Math.max(p, q), w, rgba(h, a * Math.pow(1 - f, 1.6)));
    }
  }
  function trail(i: number, n: number, head: number, len: number): number {
    const d = fr((head - i) / n) * n;
    return d < len ? Math.pow(1 - d / len, 1.5) : 0;
  }
  function flare(px: number, py: number, s: number, a = 1, tw = 0): void {
    add(() => {
      dot(px, py, s * .42, rgba("#FFFFFF", a));
      const L = s * (2.4 + .5 * Math.sin(tw));
      const g = x.createLinearGradient(px - L, py, px + L, py); g.addColorStop(0, rgba("#FFFFFF", 0)); g.addColorStop(.5, rgba("#FFFFFF", .85 * a)); g.addColorStop(1, rgba("#FFFFFF", 0));
      x.fillStyle = g; x.fillRect(px - L, py - .7, 2 * L, 1.4);
      const g2 = x.createLinearGradient(px, py - L * .6, px, py + L * .6); g2.addColorStop(0, rgba("#FFFFFF", 0)); g2.addColorStop(.5, rgba("#FFFFFF", .7 * a)); g2.addColorStop(1, rgba("#FFFFFF", 0));
      x.fillStyle = g2; x.fillRect(px - .6, py - L * .6, 1.2, L * 1.2);
    });
  }
  function txt(s: string, px: number, py: number, size: number, c: string, wt = 600): void {
    const cx = x as CanvasRenderingContext2D & { letterSpacing?: string };
    cx.font = `${wt} ${size}px ${FONT}`;
    cx.letterSpacing = "1px";
    cx.textAlign = "center";
    cx.textBaseline = "middle";
    cx.fillStyle = c;
    cx.fillText(s, px + .5, py + .5);
    cx.letterSpacing = "0px";
  }
  function ltxt(s: string, px: number, py: number, size: number, c: string, t: number, wt = 500, sp = 1.6): void {
    if (!s) return;
    const cx = x as CanvasRenderingContext2D & { letterSpacing?: string };
    cx.font = `${wt} ${size}px ${FONT}`;
    cx.letterSpacing = "0px";
    cx.textAlign = "left";
    cx.textBaseline = "middle";
    const ch = [...s], ws = ch.map(k => cx.measureText(k).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (ch.length - 1);
    let curX = px - tot / 2;
    ch.forEach((k, i) => {
      let a: number;
      if (k === ".") { const f = fr(t * 1.4 - i * .18); a = .25 + .75 * (f < .5 ? 1 : 0) * Math.sin(PI * f * 2) ** 2; }
      else { const ph = fr(t * .55 - i / ch.length * .45); a = .55 + .45 * Math.exp(-(((ph - .5) * 7) ** 2)); }
      cx.fillStyle = rgba(c, a); cx.fillText(k, curX, py + .5); curX += ws[i] + sp;
    });
  }
  const C = (o: LoaderOptions, d: string): string => o.color || d;
  const tintCache: Record<string, string> = {};
  function tint(c: string, k: number): string {
    const key = c + k;
    if (tintCache[key]) return tintCache[key];
    const n = parseInt(toHex(c).slice(1), 16), m = (v: number) => Math.round(v + (255 - v) * k).toString(16).padStart(2, "0");
    return (tintCache[key] = "#" + m(n >> 16) + m(n >> 8 & 255) + m(n & 255));
  }
  const LT = (o: LoaderOptions, d: string): string => o.color ? tint(o.color, .65) : d;
  const T = (o: LoaderOptions, d: string): string => o.text != null ? o.text : d;
  const V = (o: LoaderOptions, t: number, target: number, dl = .3, d = 3.2): number => o.v != null ? cl(o.v, 0, 100) : target * eo3(cl((t - dl) / d));
  const pctTxt = (v: number, size: number, c: string): void => txt(Math.round(v) + "%", 0, 1, size, c, 600);
  function rr(px: number, py: number, w: number, h: number, r: number): void { x.beginPath(); x.roundRect(px, py, w, h, r); }
  const BL = "#2FA8FF", CY = "#3CE6F2", TE = "#2ED8C3", LI = "#C8F04A", OR = "#FF9A2E";
  void eio; void cometArc; void ltxt; void T; void rr; void BL; void CY; void TE; void LI; void OR;

  const LOADERS: Record<string, LoaderDef> = {
    "dot-grid-percent": {
      percent: 85,
      draw(t: number, o: LoaderOptions) {
        const v = V(o, t, 85, .5, 3.6), ns = [12, 16, 20, 24], c = C(o, "#4FA6FF");
        [26, 34, 42, 50].forEach((r, k) => { for (let i = 0; i < ns[k]; i++) { const f = (i + .5) / ns[k], w = .5 + .5 * Math.sin(t * 3 - i * .3 - k); dot(...polar(r, TOP + f * TAU), 1.6 + k * .25, f < v / 100 ? rgba(c, .55 + .45 * w) : rgba(c, .14)); } });
        pctTxt(v, 14, C(o, "#9FD0FF"));
      },
    },
    "multi-arc-percent": {
      percent: 23,
      draw(t: number, o: LoaderOptions) {
        const v = V(o, t, 23, .6), base = C(o, "#3FA3FF");
        [[46, 4, 2.2, 1.1], [38, 3, 1.4, -1.7], [30, 2, 3, 2.3]].forEach(([r, w, len, sp], k) => { const s = TOP + sp * t + k; arc(r, s, s + len, w, rgba(o.color || ["#3FA3FF", "#6FC0FF", "#2D7FE0"][k], .95), "round"); arc(r, s + len + .25, s + len + .45, w, rgba(base, .35), "round"); });
        pctTxt(v, 15, LT(o, "#DDEFFF"));
      },
    },
    "dot-sparkle": {
      draw(t: number, o: LoaderOptions) {
        const n = 26, h = acc(t, 2.2, .08) * n, c = C(o, "#7FEFF2");
        for (let i = 0; i < n; i++) { const b = trail(i, n, h, 22); dot(...polar(42, TOP + i / n * TAU), 1 + 3.8 * b * b, rgba(c, .12 + .88 * b)); }
        flare(...polar(42, TOP + TAU * h / n), 7.5, 1, t * 8); for (let i = 0; i < 2; i++) dot(-5 + i * 10, 0, 2.4, rgba(c, .3 + .7 * Math.max(0, Math.sin(TAU * (t - i * .25)))));
      },
    },
  };

  for (const k in LOADERS) LOADERS[k].setCtx = (c: CanvasRenderingContext2D) => { x = c; };
  const win = window as unknown as QuixWindow;
  const REG = win.__lpLoaders = Object.assign(win.__lpLoaders || {}, LOADERS);
  const BOX: Record<string, [number, number, number]> = { c: [120, 120, 60], cb: [120, 144, 62] };
  const live = new Set<LPLoader>();
  let raf = 0, last = 0;
  function loop(now: number): void {
    const dt = Math.min(.1, (now - last) / 1000);
    last = now;
    for (const el of live) el._tick(dt);
    raf = live.size ? requestAnimationFrame(loop) : 0;
  }

  class LPLoader extends HTMLElement {
    private _cv: HTMLCanvasElement;
    private _ctx: CanvasRenderingContext2D;
    private _t = 0;
    private _v: number | null = null;
    private _L!: LoaderDef;
    private _w = 120;
    private _h = 120;
    private _cy = 60;
    private _d = 1;
    private _s = 1;

    static get observedAttributes(): string[] {
      return ["type", "size", "color", "speed", "value", "text", "paused"];
    }
    constructor() {
      super();
      const s = this.attachShadow({ mode: "open" });
      s.innerHTML = '<style>:host{display:inline-block;line-height:0;vertical-align:middle}canvas{display:block}</style><canvas part="canvas"></canvas>';
      this._cv = s.querySelector("canvas")!;
      this._ctx = this._cv.getContext("2d")!;
    }
    connectedCallback(): void {
      if (!this.hasAttribute("role")) this.setAttribute("role", "progressbar");
      this._setup();
      live.add(this);
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    }
    disconnectedCallback(): void {
      live.delete(this);
    }
    attributeChangedCallback(): void {
      if (this.isConnected) this._setup();
    }
    _setup(): void {
      const L = REG[this.getAttribute("type") ?? ""] || REG.comet || Object.values(REG)[0], bar = L.box === "bar";
      const size = parseFloat(this.getAttribute("size") ?? "") || (bar ? 400 : 120);
      const [bw, bh, cy] = (L.box ? BOX[L.box] : undefined) || BOX.c;
      const w = size, h = bar ? 64 : size * bh / bw, d = window.devicePixelRatio || 1;
      Object.assign(this, { _L: L, _w: w, _h: h, _cy: cy, _d: d, _s: size / bw });
      if (this._cv.width !== Math.round(w * d) || this._cv.height !== Math.round(h * d)) {
        this._cv.width = Math.round(w * d);
        this._cv.height = Math.round(h * d);
      }
      this._cv.style.width = w + "px";
      this._cv.style.height = h + "px";
      const val = this.getAttribute("value");
      this.setAttribute("aria-label", this.getAttribute("text") || "Loading");
      if (val != null && val !== "") {
        this.setAttribute("aria-valuenow", String(Math.round(+val)));
        this.setAttribute("aria-valuemin", "0");
        this.setAttribute("aria-valuemax", "100");
      } else {
        this.removeAttribute("aria-valuenow");
      }
      this._draw();
    }
    _tick(dt: number): void {
      const want = REG[this.getAttribute("type") ?? ""];
      if (want && want !== this._L) this._setup();
      if (!this.hasAttribute("paused")) this._t += dt * (parseFloat(this.getAttribute("speed") ?? "") || 1);
      const val = this.getAttribute("value");
      if (val != null && val !== "") {
        const tv = cl(+val, 0, 100);
        if (this._v == null) this._v = 0;
        this._v += (tv - this._v) * (1 - Math.exp(-dt * 6));
      } else this._v = null;
      this._draw();
    }
    _draw(): void {
      const c = this._ctx, d = this._d, o: LoaderOptions = { color: this.getAttribute("color") || null, text: this.getAttribute("text"), v: this._v };
      c.setTransform(d, 0, 0, d, 0, 0);
      c.clearRect(0, 0, this._w, this._h);
      c.globalAlpha = 1;
      this._L.setCtx?.(c);
      if (this._L.box === "bar") this._L.draw(this._t, o, 8, 40, this._w - 16);
      else {
        c.translate(this._w / 2, this._cy * this._s);
        c.scale(this._s, this._s);
        this._L.draw(this._t, o);
      }
    }
  }

  if (!customElements.get("lp-loader")) customElements.define("lp-loader", LPLoader);
  win.LoaderPack = Object.assign(win.LoaderPack || {}, {
    get types() { return Object.keys(REG); },
    get info() { return Object.fromEntries(Object.entries(REG).map(([k, v]) => [k, { bar: v.box === "bar", percent: v.percent || null }])); },
  });
}

export function registerQuixElements(): void {
  if (typeof window === "undefined") return;
  if (isRegistered) return;
  isRegistered = true;
  registerProgressPack();
  registerTogglePack();
  registerLoaderPack();
}
