import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { collectTasteIssues, TASTE_AUDIT_EXPRESSION } from "./taste-audit.mjs";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ico": "image/x-icon",
};

function findChrome() {
  const candidates = [
    process.env.YOGURT_CHROME,
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ].filter(Boolean);
  for (const p of candidates) {
    if (existsSync(p)) return p;
  }
  for (const cmd of ["google-chrome", "chromium", "chromium-browser"]) {
    const r = spawnSync("which", [cmd], { encoding: "utf8" });
    if (r.status === 0 && r.stdout.trim()) return r.stdout.trim();
  }
  return null;
}

function serveDist(distDir) {
  return new Promise((resolveServer, reject) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
      const rel = normalize(urlPath)
        .replace(/^(\.\.[/\\])+/, "")
        .replace(/^[/\\]+/, "");
      let filePath = join(distDir, rel || "index.html");
      if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
        filePath = join(distDir, "index.html");
      }
      if (!existsSync(filePath)) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      res.end(readFileSync(filePath));
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolveServer({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

function launchChrome(chromePath, userDataDir) {
  return new Promise((resolveChrome, reject) => {
    const args = [
      "--headless=new",
      "--remote-debugging-port=0",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-sync",
      "--disable-extensions",
      "--metrics-recording-only",
      "--mute-audio",
      "--hide-scrollbars",
      `--user-data-dir=${userDataDir}`,
      "about:blank",
    ];
    const proc = spawn(chromePath, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error(`Chrome startup timeout. stderr: ${stderr.slice(0, 400)}`));
    }, 15_000);

    proc.on("error", (err) => {
      clearTimeout(timer);
      reject(err);
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}). stderr: ${stderr.slice(0, 400)}`));
    });
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString("utf8");
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        const port = new URL(m[1]).port;
        resolveChrome({ proc, port });
      }
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
  }

  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((res, rej) => {
      this.ws.addEventListener("open", () => res(), { once: true });
      this.ws.addEventListener("error", (e) => rej(new Error(`CDP WS error: ${e.message || e}`)), {
        once: true,
      });
    });
    this.ws.addEventListener("message", (ev) => {
      const msg = JSON.parse(ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { res, rej } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) rej(new Error(`CDP ${msg.error.code}: ${msg.error.message}`));
        else res(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        for (const fn of this.listeners.get(msg.method)) fn(msg.params);
      }
    });
  }

  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }

  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rej(new Error(`CDP timeout on ${method}`));
      }, 15_000);
      this.pending.set(id, {
        res: (val) => {
          clearTimeout(timer);
          res(val);
        },
        rej: (err) => {
          clearTimeout(timer);
          rej(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }

  close() {
    try {
      this.ws?.close();
    } catch {
      return;
    }
  }
}

const AUDIT_EXPRESSION = `(function yogurtAudit(viewportName) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const docEl = document.documentElement;
  const body = document.body;
  const isMobile = viewportName === "mobile" || vw <= 480;

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 && r.height > 0.5;
  }

  function isStrokeVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const sw = parseFloat(cs.strokeWidth || "0");
    if (!Number.isFinite(sw) || sw <= 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0.5 || r.height > 0.5;
  }

  function describeEl(el) {
    const tag = el.tagName.toLowerCase();
    const cls = typeof el.className === "string" ? el.className.trim().split(/\\s+/).slice(0, 2).join(".") : "";
    const txt = (el.innerText || el.textContent || "").trim().replace(/\\s+/g, " ").slice(0, 32);
    return tag + (cls ? "." + cls : "") + (txt ? '("' + txt + '")' : "");
  }

  const ygNodes = document.querySelectorAll('[class*="yg-"], [class*="work-"]').length;
  const canvasToken = getComputedStyle(docEl).getPropertyValue("--yg-canvas").trim()
    || getComputedStyle(body).getPropertyValue("--yg-canvas").trim();
  const rootTextLen = (body.innerText || "").trim().length;

  const overflowPx = Math.round(Math.max(docEl.scrollWidth, body.scrollWidth) - vw);
  const overflowingEls = [];
  if (overflowPx > 2) {
    for (const el of document.querySelectorAll("body *")) {
      if (!isVisible(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.right > vw + 2) {
        overflowingEls.push({ el: describeEl(el), right: Math.round(r.right), overBy: Math.round(r.right - vw) });
        if (overflowingEls.length >= 4) break;
      }
    }
  }

  const mobileClippedContainers = [];
  if (isMobile) {
    for (const el of document.querySelectorAll("body *")) {
      if (!isVisible(el)) continue;
      const tag = el.tagName.toLowerCase();
      if (["input", "textarea", "select", "option", "code", "pre", "svg", "path"].includes(tag)) continue;
      const cs = getComputedStyle(el);
      const clipsX = cs.overflowX === "auto" || cs.overflowX === "scroll" || cs.overflowX === "hidden" || cs.overflowX === "clip";
      if (!clipsX || el.clientWidth < 140) continue;
      const hasTable = tag === "table" || Boolean(el.querySelector(":scope > table"));
      const isScrollableTable =
        el.classList.contains("yg-table-scroll") ||
        el.classList.contains("work-table-scroll") ||
        (hasTable && (cs.overflowX === "auto" || cs.overflowX === "scroll"));
      if (isScrollableTable) continue;
      const threshold = hasTable ? el.clientWidth * 1.35 : el.clientWidth + 14;
      if (el.scrollWidth > threshold && mobileClippedContainers.length < 4) {
        mobileClippedContainers.push({
          el: describeEl(el),
          scrollW: Math.round(el.scrollWidth),
          clientW: Math.round(el.clientWidth),
        });
      }
    }
  }

  const mobileOrphanGrids = [];
  if (isMobile) {
    for (const el of document.querySelectorAll("body *")) {
      if (!isVisible(el)) continue;
      const tag = el.tagName.toLowerCase();
      if (tag === "dl" || (typeof el.className === "string" && el.className.includes("work-variants"))) continue;
      const cs = getComputedStyle(el);
      if (cs.display !== "grid") continue;
      const tracks = cs.gridTemplateColumns.trim().split(/\\s+/).map((v) => parseFloat(v)).filter((n) => Number.isFinite(n) && n > 10);
      if (tracks.length !== 2) continue;
      if (Math.max(tracks[0], tracks[1]) / Math.min(tracks[0], tracks[1]) > 1.35) continue;
      const kids = Array.from(el.children).filter(isVisible);
      if (kids.length < 3 || kids.length % 2 === 0) continue;
      const er = el.getBoundingClientRect();
      const lastR = kids[kids.length - 1].getBoundingClientRect();
      const prevR = kids[kids.length - 2].getBoundingClientRect();
      const isCardLike = lastR.height >= 48 && kids[kids.length - 1].tagName.toLowerCase() !== "button";
      if (isCardLike && lastR.width < er.width * 0.62 && Math.abs(lastR.top - prevR.top) > 12) {
        if (mobileOrphanGrids.length < 3) {
          mobileOrphanGrids.push({
            el: describeEl(el),
            items: kids.length,
            lastW: Math.round(lastR.width),
            gridW: Math.round(er.width),
          });
        }
      }
    }
  }

  const mobileSegmentedOverflow = [];
  const mobileTextOverlaps = [];
  if (isMobile) {
    const segContainers = document.querySelectorAll(".yg-segment, [role='radiogroup'], [role='tablist']");
    for (const seg of segContainers) {
      if (!isVisible(seg)) continue;
      const sr = seg.getBoundingClientRect();
      const opts = Array.from(seg.querySelectorAll("button, [role='radio'], [role='tab']")).filter(isVisible);
      const clippedOpt = opts.some((o) => {
        const r = o.getBoundingClientRect();
        return r.right > vw + 1 || r.right > sr.right + 3 || o.scrollWidth > o.clientWidth + 4;
      });
      const wrappedSeg = opts.length >= 2 && Math.abs(opts[opts.length - 1].getBoundingClientRect().top - opts[0].getBoundingClientRect().top) > 12;
      if ((seg.scrollWidth > seg.clientWidth + 4 || sr.right > vw + 1 || clippedOpt || wrappedSeg) && mobileSegmentedOverflow.length < 3) {
        mobileSegmentedOverflow.push({
          el: describeEl(seg),
          scrollW: Math.round(Math.max(seg.scrollWidth, sr.right)),
          clientW: Math.round(Math.min(seg.clientWidth, vw)),
          wrapped: wrappedSeg,
        });
      }
    }

    function textBox(el) {
      const range = document.createRange();
      const boxes = [];
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      let n;
      while ((n = w.nextNode())) {
        if (!(n.nodeValue || "").trim()) continue;
        range.selectNodeContents(n);
        for (const r of range.getClientRects()) {
          if (r.width > 1 && r.height > 1) boxes.push(r);
        }
      }
      return boxes;
    }

    for (const res of document.querySelectorAll(".work-result, dl")) {
      if (!isVisible(res) || mobileTextOverlaps.length >= 4) continue;
      const kids = Array.from(res.children).filter(isVisible).slice(0, 10);
      const kidBoxes = kids.map((k) => ({ txt: (k.innerText || "").trim().slice(0, 24), boxes: textBox(k) }));
      for (let i = 0; i < kidBoxes.length && mobileTextOverlaps.length < 4; i++) {
        for (let j = i + 1; j < kidBoxes.length && mobileTextOverlaps.length < 4; j++) {
          let hit = false;
          for (const a of kidBoxes[i].boxes) {
            for (const b of kidBoxes[j].boxes) {
              if (Math.min(a.right, b.right) - Math.max(a.left, b.left) >= 5 &&
                  Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) >= 5) {
                hit = true;
                break;
              }
            }
            if (hit) break;
          }
          if (hit) {
            mobileTextOverlaps.push({ a: kidBoxes[i].txt, b: kidBoxes[j].txt });
          }
        }
      }
    }
  }

  const cardOverflows = [];
  for (const el of document.querySelectorAll(".work-value, .work-result output, .yg-metric-value, h1, h2, h3")) {
    if (!isVisible(el) || cardOverflows.length >= 4) continue;
    const card = el.closest(".work-card, .yg-card, .work-subject, article, section");
    if (!card || !isVisible(card)) continue;
    const ccs = getComputedStyle(card);
    if (ccs.overflowX === "auto" || ccs.overflowX === "scroll") continue;
    const cr = card.getBoundingClientRect();
    const er = el.getBoundingClientRect();
    if (cr.width >= 120 && er.right > cr.right + 4) {
      cardOverflows.push({
        el: describeEl(el),
        overflowPx: Math.round(er.right - cr.right),
        cardW: Math.round(cr.width),
      });
    }
  }

  const rawNativeControls = [];
  if (ygNodes > 0) {
    for (const el of document.querySelectorAll("button, select")) {
      if (!isVisible(el)) continue;
      const cls = typeof el.className === "string" ? el.className : "";
      if (cls.includes("yg-") || cls.includes("work-")) continue;
      if (el.closest("[role='radiogroup'], [role='tablist'], [class*='yg-seg'], [class*='yg-tab']")) continue;
      const cs = getComputedStyle(el);
      if (cs.backgroundColor === "rgb(239, 239, 239)" || (cls.trim() === "" && !el.closest("[class*='yg-']"))) {
        rawNativeControls.push(describeEl(el));
        if (rawNativeControls.length >= 4) break;
      }
    }
  }

  const svgCollisions = [];
  const svgClipped = [];
  const svgTooSmall = [];
  const svgLongText = [];
  const svgStrokeOverText = [];
  const collapsedSvgs = [];
  let figureAreaAboveFold = 0;
  let figureCount = 0;

  function segHitsBox(x1, y1, x2, y2, r) {
    const minX = r.left + 2;
    const maxX = r.right - 2;
    const minY = r.top + 2;
    const maxY = r.bottom - 2;
    if (maxX <= minX || maxY <= minY) return false;
    let t0 = 0;
    let t1 = 1;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const checks = [[-dx, x1 - minX], [dx, maxX - x1], [-dy, y1 - minY], [dy, maxY - y1]];
    for (const [p, q] of checks) {
      if (Math.abs(p) < 1e-6) {
        if (q < 0) return false;
      } else {
        const t = q / p;
        if (p < 0) {
          if (t > t1) return false;
          if (t > t0) t0 = t;
        } else {
          if (t < t0) return false;
          if (t < t1) t1 = t;
        }
      }
    }
    return t0 <= t1;
  }

  function isFaintHairline(cs) {
    const op = parseFloat(cs.strokeOpacity || "1") * parseFloat(cs.opacity || "1");
    if (op < 0.35) return true;
    const m = (cs.stroke || "").match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([\\d.]+))?\\)/);
    if (!m) return false;
    const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (op * alpha < 0.35) return true;
    const lum = (0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3])) / 255;
    const sw = parseFloat(cs.strokeWidth || "1");
    return lum > 0.84 && sw <= 1.25;
  }

  for (const svg of document.querySelectorAll("svg")) {
    const sr = svg.getBoundingClientRect();
    const inIconContext = svg.closest("button, [role='button'], .yg-badge, .yg-icon");
    if (sr.width < 1 || sr.height < 1) {
      if (!inIconContext) collapsedSvgs.push(describeEl(svg));
      continue;
    }
    if (sr.width <= 32 && sr.height <= 32) continue;
    figureCount++;
    const visTop = Math.max(0, sr.top);
    const visBot = Math.min(vh, sr.bottom);
    const visLeft = Math.max(0, sr.left);
    const visRight = Math.min(vw, sr.right);
    if (visBot > visTop && visRight > visLeft) {
      figureAreaAboveFold += (visBot - visTop) * (visRight - visLeft);
    }
    if (sr.height < 50 && !inIconContext) {
      collapsedSvgs.push(describeEl(svg) + " h=" + Math.round(sr.height));
    }

    const orderMap = new Map();
    const allSvgEls = svg.querySelectorAll("*");
    for (let k = 0; k < allSvgEls.length; k++) orderMap.set(allSvgEls[k], k);

    const backdrops = [];
    const svgArea = Math.max(1, sr.width * sr.height);
    for (const sh of svg.querySelectorAll("rect, circle, ellipse, polygon")) {
      if (!isVisible(sh)) continue;
      const scs = getComputedStyle(sh);
      if (scs.fill === "none" || scs.fill === "transparent") continue;
      const fop = parseFloat(scs.fillOpacity || "1") * parseFloat(scs.opacity || "1");
      if (fop < 0.7) continue;
      const br = sh.getBoundingClientRect();
      if (br.width < 14 || br.height < 10 || br.width * br.height > svgArea * 0.55) continue;
      backdrops.push({ r: br, order: orderMap.get(sh) ?? -1 });
    }

    const texts = [];
    for (const t of svg.querySelectorAll("text")) {
      if (!isVisible(t)) continue;
      const str = (t.textContent || "").trim().replace(/\\s+/g, " ");
      if (!str) continue;
      const tr = t.getBoundingClientRect();
      if (tr.width < 1 || tr.height < 1) continue;
      const tcs = getComputedStyle(t);
      const hasStrokeHalo = (tcs.paintOrder || "").includes("stroke") && parseFloat(tcs.strokeWidth || "0") >= 2;
      texts.push({ str, r: tr, order: orderMap.get(t) ?? 0, hasStrokeHalo });

      if (tr.left < sr.left - 3 || tr.right > sr.right + 3 || tr.top < sr.top - 3 || tr.bottom > sr.bottom + 3) {
        if (svgClipped.length < 6) {
          svgClipped.push({ text: str.slice(0, 28), svgW: Math.round(sr.width), overflow: {
            l: Math.round(sr.left - tr.left),
            r: Math.round(tr.right - sr.right),
            t: Math.round(sr.top - tr.top),
            b: Math.round(tr.bottom - sr.bottom),
          }});
        }
      }
      const minH = isMobile ? 7.5 : 9;
      if (tr.height < minH && svgTooSmall.length < 5) {
        svgTooSmall.push({ text: str.slice(0, 24), heightPx: Number(tr.height.toFixed(1)) });
      }
      if (str.length > 30 && svgLongText.length < 5) {
        svgLongText.push(str.slice(0, 42));
      }
    }

    function textIsMasked(tObj, strokeOrder) {
      if (tObj.hasStrokeHalo && tObj.order > strokeOrder) return true;
      for (const b of backdrops) {
        if (b.order > strokeOrder && b.order < tObj.order) {
          if (b.r.left <= tObj.r.left + 2 && b.r.right >= tObj.r.right - 2 && b.r.top <= tObj.r.top + 2 && b.r.bottom >= tObj.r.bottom - 2) {
            return true;
          }
        }
      }
      return false;
    }

    const hitTextSet = new Set();
    for (const ln of svg.querySelectorAll("line")) {
      if (svgStrokeOverText.length >= 5 || !isStrokeVisible(ln)) continue;
      const lcs = getComputedStyle(ln);
      if (lcs.stroke === "none" || isFaintHairline(lcs)) continue;
      const ctm = ln.getScreenCTM && ln.getScreenCTM();
      if (!ctm) continue;
      const p1 = new DOMPoint(ln.x1.baseVal.value, ln.y1.baseVal.value).matrixTransform(ctm);
      const p2 = new DOMPoint(ln.x2.baseVal.value, ln.y2.baseVal.value).matrixTransform(ctm);
      const lOrder = orderMap.get(ln) ?? 0;
      for (const tObj of texts) {
        if (hitTextSet.has(tObj.str) || textIsMasked(tObj, lOrder)) continue;
        if (segHitsBox(p1.x, p1.y, p2.x, p2.y, tObj.r)) {
          hitTextSet.add(tObj.str);
          svgStrokeOverText.push({ text: tObj.str.slice(0, 24), kind: "line" });
          if (svgStrokeOverText.length >= 5) break;
        }
      }
    }

    for (const pa of svg.querySelectorAll("path")) {
      if (svgStrokeOverText.length >= 5 || !isStrokeVisible(pa)) continue;
      const pcs = getComputedStyle(pa);
      if (pcs.stroke === "none" || pcs.fill !== "none" || isFaintHairline(pcs)) continue;
      const ctm = pa.getScreenCTM && pa.getScreenCTM();
      if (!ctm || !pa.getTotalLength) continue;
      let totalLen = 0;
      try { totalLen = pa.getTotalLength(); } catch { continue; }
      if (totalLen < 16) continue;
      const pOrder = orderMap.get(pa) ?? 0;
      const steps = 15;
      const scale = Math.max(Math.hypot(ctm.a, ctm.b), Math.hypot(ctm.c, ctm.d), 1e-3);
      const maxSegLen = (totalLen / steps) * scale * 1.5 + 4;
      const pts = [];
      for (let s = 0; s <= steps; s++) {
        const pt = pa.getPointAtLength((totalLen * s) / steps);
        pts.push(new DOMPoint(pt.x, pt.y).matrixTransform(ctm));
      }
      for (const tObj of texts) {
        if (hitTextSet.has(tObj.str) || textIsMasked(tObj, pOrder)) continue;
        let hit = false;
        for (let k = 1; k < pts.length; k++) {
          const a = pts[k - 1];
          const b = pts[k];
          if (Math.hypot(b.x - a.x, b.y - a.y) > maxSegLen) continue;
          if (segHitsBox(a.x, a.y, b.x, b.y, tObj.r)) {
            hit = true;
            break;
          }
        }
        if (hit) {
          hitTextSet.add(tObj.str);
          svgStrokeOverText.push({ text: tObj.str.slice(0, 24), kind: "path" });
          if (svgStrokeOverText.length >= 5) break;
        }
      }
    }

    for (let i = 0; i < texts.length; i++) {
      for (let j = i + 1; j < texts.length; j++) {
        const a = texts[i].r;
        const b = texts[j].r;
        const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ox >= 2 && oy >= 2 && svgCollisions.length < 6) {
          svgCollisions.push({
            a: texts[i].str.slice(0, 24),
            b: texts[j].str.slice(0, 24),
            overlapPx: [Math.round(ox), Math.round(oy)],
          });
        }
      }
    }
  }

  const clippedElements = [];
  const wrappedNumbers = [];
  const numberRe = /^[$€£¥+-]?\\d[\\d,.]*%?$/;

  for (const el of document.querySelectorAll("h1, h2, h3, button, [role='tab'], .work-value, .yg-metric-value, .yg-badge, [class*='metric'], [class*='value']")) {
    if (!isVisible(el)) continue;
    const cs = getComputedStyle(el);
    if ((cs.overflowX === "hidden" || cs.overflowX === "clip") && el.scrollWidth > el.clientWidth + 4) {
      if (clippedElements.length < 5) {
        clippedElements.push({ el: describeEl(el), scrollW: el.scrollWidth, clientW: el.clientWidth });
      }
    }
    const numWalker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let tn;
    while ((tn = numWalker.nextNode()) && wrappedNumbers.length < 5) {
      const parent = tn.parentElement;
      if (!parent || !isVisible(parent)) continue;
      const raw = (tn.nodeValue || "").trim();
      if (!raw || raw.length > 16 || !numberRe.test(raw)) continue;
      const range = document.createRange();
      range.selectNodeContents(tn);
      const rects = Array.from(range.getClientRects()).filter((r) => r.width > 1 && r.height > 1);
      const ys = new Set(rects.map((r) => Math.round(r.top / 4)));
      if (ys.size > 1) {
        wrappedNumbers.push({ text: raw, lines: ys.size, el: describeEl(parent) });
      }
    }
  }

  const controls = Array.from(document.querySelectorAll("button, a[href], input:not([type='hidden']), select, textarea, [role='tab'], [role='radio']"))
    .filter(isVisible);
  const overlappingControls = [];
  for (let i = 0; i < Math.min(controls.length, 60); i++) {
    const a = controls[i];
    const ar = a.getBoundingClientRect();
    for (let j = i + 1; j < Math.min(controls.length, 60); j++) {
      const b = controls[j];
      if (a.contains(b) || b.contains(a)) continue;
      const br = b.getBoundingClientRect();
      const ox = Math.min(ar.right, br.right) - Math.max(ar.left, br.left);
      const oy = Math.min(ar.bottom, br.bottom) - Math.max(ar.top, br.top);
      if (ox >= 4 && oy >= 4 && overlappingControls.length < 5) {
        overlappingControls.push({ a: describeEl(a), b: describeEl(b), overlapPx: [Math.round(ox), Math.round(oy)] });
      }
    }
  }

  const leakedSnakeCase = [];
  const snakeRe = /\\b[a-z][a-z0-9]*_[a-z0-9]+_[a-z0-9_]+\\b/g;
  const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    const p = node.parentElement;
    if (!p || !isVisible(p) || p.closest("code, pre, script, style")) continue;
    const matches = (node.nodeValue || "").match(snakeRe);
    if (matches) {
      for (const m of matches) {
        if (!/\\.(pdf|csv|json|png|jsx|tsx|txt)$/i.test(m) && !leakedSnakeCase.includes(m)) {
          leakedSnakeCase.push(m);
        }
      }
    }
    if (leakedSnakeCase.length >= 6) break;
  }

  const h1 = document.querySelector("h1");
  const h1r = h1 && isVisible(h1) ? h1.getBoundingClientRect() : null;
  const controlsAboveFold = controls.filter((c) => {
    const r = c.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= vh;
  }).length;
  const utilityBtnRe = /^(pause|resume|reset|restart|export|download|print|clear)\\b/i;
  const actionControls = controls.filter((c) => {
    const t = c.tagName.toLowerCase();
    return t === "button" || c.getAttribute("role") === "tab" || c.getAttribute("role") === "radio";
  });
  const isPrimaryAction = (c) => {
    if (c.disabled || c.getAttribute("aria-disabled") === "true") return false;
    const lbl = ((c.innerText || "") + " " + (c.getAttribute("aria-label") || "")).trim();
    return Boolean(lbl) && !utilityBtnRe.test(lbl);
  };
  const primaryActionsTotal = actionControls.filter(isPrimaryAction).length;
  const primaryActionsAboveFold = actionControls.filter((c) => {
    if (!isPrimaryAction(c)) return false;
    const r = c.getBoundingClientRect();
    return r.top >= 0 && r.bottom <= vh;
  }).length;
  const utilityOnlyAboveFold = !isMobile && controlsAboveFold > 0 && primaryActionsAboveFold === 0 && primaryActionsTotal > 0;
  const scrollHeightRatio = Number((Math.max(docEl.scrollHeight, body.scrollHeight) / vh).toFixed(2));
  const figureAreaPct = Number(((figureAreaAboveFold / (vw * vh)) * 100).toFixed(1));

  return {
    viewport: viewportName,
    size: vw + "x" + vh,
    rootTextLen,
    sdkMounted: ygNodes > 0,
    sdkNodes: ygNodes,
    sdkCssLoaded: Boolean(canvasToken),
    horizontalOverflowPx: overflowPx,
    overflowingEls,
    mobileClippedContainers,
    mobileOrphanGrids,
    mobileSegmentedOverflow,
    mobileTextOverlaps,
    cardOverflows,
    rawNativeControls,
    figureCount,
    figureAreaAboveFoldPct: figureAreaPct,
    h1AboveFold: Boolean(h1r && h1r.top < vh * 0.5),
    controlsTotal: controls.length,
    controlsAboveFold,
    utilityOnlyAboveFold,
    scrollHeightRatio,
    svgCollisions,
    svgClipped,
    svgTooSmall,
    svgLongText,
    svgStrokeOverText,
    collapsedSvgs,
    clippedElements,
    wrappedNumbers,
    overlappingControls,
    leakedSnakeCase,
  };
})`;

const INTERACTION_SMOKE_EXPRESSION = `(async function yogurtInteractionSmoke() {
  const skipRe = /confirm|submit|send|delete|remove|cancel|reset|export|download|print|apply|place|order|hold|book|stage|approve|reject|stop|clear|discard/i;
  function isVisible(el) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4 && r.top >= 0 && r.top < window.innerHeight * 2;
  }
  function snapshot() {
    const txt = (document.body.innerText || "").replace(/\\s+/g, " ").trim();
    const svgs = Array.from(document.querySelectorAll("svg")).map((s) => s.innerHTML.length).join(",");
    const pressed = Array.from(document.querySelectorAll("[aria-pressed='true'], [aria-selected='true'], [aria-checked='true']"))
      .map((el) => (el.innerText || el.getAttribute("aria-label") || "").trim()).join("|");
    return txt.length + ":" + txt.slice(0, 600) + ":" + svgs + ":" + pressed;
  }
  const candidates = Array.from(
    document.querySelectorAll("[role='tab'], [role='radio'], button[aria-pressed='false'], button")
  ).filter((el) => {
    if (el.disabled || el.getAttribute("aria-disabled") === "true" || !isVisible(el)) return false;
    if (el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-pressed") === "true") return false;
    const label = ((el.innerText || "") + " " + (el.getAttribute("aria-label") || "")).trim();
    if (!label || skipRe.test(label)) return false;
    return true;
  });

  const before = snapshot();
  const clicked = [];
  let changed = false;
  for (const btn of candidates.slice(0, 3)) {
    const label = ((btn.innerText || "") + " " + (btn.getAttribute("aria-label") || "")).trim().slice(0, 32);
    btn.click();
    await new Promise((r) => setTimeout(r, 80));
    clicked.push(label);
    if (snapshot() !== before) changed = true;
  }
  return { candidatesFound: candidates.length, clicked, domChanged: changed };
})()`;

const MOBILE_TAB_CHECK_EXPRESSION = `(async function yogurtMobileTabCheck(auditFn) {
  const skipRe = /confirm|submit|send|delete|remove|cancel|reset|export|download|print|apply|place|order|hold|book|stage|approve|reject|stop|clear|discard/i;
  function isVisible(el) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 4 && r.height > 4;
  }
  const tabs = Array.from(
    document.querySelectorAll(".yg-segment button[data-state='off'], .yg-segment button[aria-pressed='false'], [role='tab'], [role='radio']")
  ).filter((el) => {
    if (el.disabled || el.getAttribute("aria-disabled") === "true" || !isVisible(el)) return false;
    if (el.getAttribute("aria-selected") === "true" || el.getAttribute("aria-checked") === "true") return false;
    const lbl = ((el.innerText || "") + " " + (el.getAttribute("aria-label") || "")).trim();
    return Boolean(lbl) && !skipRe.test(lbl);
  });
  function extractMobileDefects(vp) {
    const items = [];
    if ((vp.horizontalOverflowPx || 0) > 2) {
      items.push({ kind: "overflow", key: "overflow", detail: "+" + vp.horizontalOverflowPx + "px" });
    }
    for (const c of vp.mobileClippedContainers || []) {
      items.push({ kind: "clipped-container", key: "cc:" + c.el, detail: c.el + " (" + c.scrollW + "px>" + c.clientW + "px)" });
    }
    for (const g of vp.mobileOrphanGrids || []) {
      items.push({ kind: "orphan-grid", key: "og:" + g.el, detail: g.el + " (" + g.items + " items)" });
    }
    for (const s of vp.mobileSegmentedOverflow || []) {
      const detail = s.wrapped ? s.el + " (wraps onto 2+ rows)" : s.el + " (" + s.scrollW + "px>" + s.clientW + "px)";
      items.push({ kind: "segmented", key: "seg:" + s.el, detail });
    }
    for (const o of vp.mobileTextOverlaps || []) {
      items.push({ kind: "text-overlap", key: "to:" + o.a + "|" + o.b, detail: '"' + o.a + '" vs "' + o.b + '"' });
    }
    for (const c of vp.cardOverflows || []) {
      items.push({ kind: "card-overflow", key: "co:" + c.el, detail: c.el + " (+" + c.overflowPx + "px)" });
    }
    for (const c of vp.clippedElements || []) {
      items.push({ kind: "clipped-text", key: "ct:" + c.el, detail: c.el });
    }
    for (const w of vp.wrappedNumbers || []) {
      items.push({ kind: "wrapped-number", key: "wn:" + w.text, detail: '"' + w.text + '"(' + w.lines + ' lines)' });
    }
    for (const o of vp.overlappingControls || []) {
      items.push({ kind: "overlapping-controls", key: "oc:" + o.a + "|" + o.b, detail: o.a + " vs " + o.b });
    }
    for (const c of vp.svgCollisions || []) {
      items.push({ kind: "svg-collision", key: "sc:" + c.a + "|" + c.b, detail: '"' + c.a + '" vs "' + c.b + '"' });
    }
    for (const c of vp.svgClipped || []) {
      items.push({ kind: "svg-clipped", key: "scl:" + c.text, detail: '"' + c.text + '"' });
    }
    for (const c of vp.svgTooSmall || []) {
      items.push({ kind: "svg-tiny", key: "st:" + c.text, detail: '"' + c.text + '"(' + c.heightPx + 'px)' });
    }
    for (const c of vp.svgStrokeOverText || []) {
      items.push({ kind: "svg-stroke", key: "ss:" + c.text, detail: '"' + c.text + '"(' + c.kind + ')' });
    }
    return items;
  }
  const seen = new Set(extractMobileDefects(auditFn("mobile")).map((x) => x.key));
  const findings = [];
  for (const tab of tabs.slice(0, 4)) {
    const tabLabel = (tab.innerText || tab.getAttribute("aria-label") || "").trim().slice(0, 28);
    tab.click();
    await new Promise((r) => setTimeout(r, 90));
    const tabAudit = auditFn("mobile");
    for (const item of extractMobileDefects(tabAudit)) {
      if (seen.has(item.key)) continue;
      seen.add(item.key);
      findings.push({ tab: tabLabel, kind: item.kind, detail: item.detail });
      if (findings.length >= 6) return findings;
    }
  }
  return findings;
})`;

const OPEN_ITEM_SAMPLE = {
  id: "item-1",
  option_id: "A",
  section_id: "SEC-1",
  expense_id: "exp-1",
  name: "Item 1",
  label: "Item 1",
  status: "posted",
  valid: true,
  eligible: true,
  amount: 100,
  seats_available: 5,
};

function loadDeclaredTools(root) {
  for (const p of [join(root, "tools.json"), join(root, "src", "tools.json")]) {
    if (!existsSync(p)) continue;
    try {
      const parsed = JSON.parse(readFileSync(p, "utf8"));
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // Ignore unreadable or malformed tools.json candidates.
    }
  }
  return null;
}

function synthStringValue(keyName) {
  if (/token|evidence/i.test(keyName)) return "inspect-ev-1";
  if (/status|state/i.test(keyName)) return "open";
  if (/id$/i.test(keyName) || keyName === "id") return "item-1";
  return "sample";
}

function synthArrayValue(itemSchema, keyName, depth) {
  if (!itemSchema || typeof itemSchema !== "object") return [];
  const isOpenObj =
    itemSchema.type === "object" &&
    (!itemSchema.properties || Object.keys(itemSchema.properties).length === 0);
  if (isOpenObj) return [{ ...OPEN_ITEM_SAMPLE }];
  return [synthSchemaValue(itemSchema, keyName, depth + 1)];
}

function synthSchemaValue(schema, keyName = "", depth = 0) {
  if (!schema || typeof schema !== "object" || depth > 4) return null;
  if (Array.isArray(schema.enum) && schema.enum.length > 0) return schema.enum[0];
  const t = Array.isArray(schema.type)
    ? schema.type.find((x) => x !== "null") || schema.type[0]
    : schema.type;
  if (t === "boolean") {
    return /valid|ok|pass|eligible|allow|avail|open|ready|match|success/i.test(keyName);
  }
  if (t === "integer" || t === "number") {
    return /amount|cost|price|total|fee|fare|balance/i.test(keyName) ? 100 : 1;
  }
  if (t === "string") return synthStringValue(keyName);
  if (t === "array") return synthArrayValue(schema.items, keyName, depth);
  if (t === "object" || schema.properties) {
    const out = {};
    for (const [k, prop] of Object.entries(schema.properties || {})) {
      out[k] = synthSchemaValue(prop, k, depth + 1);
    }
    return out;
  }
  return null;
}

function buildToolMockPayload(tool, mode) {
  const raw = synthSchemaValue(tool.output, tool.name, 0);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw || {};
  const defaults = {
    evidence_token: `inspect-ev::${tool.name}`,
    ...(mode !== "read"
      ? {
          hold_id: "inspect-hold-1",
          plan_id: "inspect-plan-1",
          cart_id: "inspect-cart-1",
          id: "inspect-write-1",
        }
      : {}),
  };
  const payload = { ...defaults, ...raw };
  if (!("ok" in payload) && !("error" in payload)) payload.ok = true;
  return payload;
}

function buildMountSafetySpyScript(tools) {
  const toolMap = {};
  for (const t of tools) {
    if (!t?.name) continue;
    const mode = String(t.mode || "read").toLowerCase();
    toolMap[t.name] = { mode, mock: buildToolMockPayload(t, mode) };
  }
  return `(function installYogurtMountSpy() {
    const TOOLS = ${JSON.stringify(toolMap)};
    const WRITE_NAME_RE = /_(hold|confirm|submit|send|create|book|pay|place|apply|approve|delete|remove|cancel|update|set|write|commit|stage|execute|dispatch|issue|transfer)/i;
    const spy = { readCalls: [], writeCalls: [] };
    window.__yogurtMountSpy = spy;
    window.callTool = async function yogurtInspectCallTool(name) {
      const entry = TOOLS[name];
      const mode = entry ? entry.mode : (WRITE_NAME_RE.test(String(name || "")) ? "write" : "read");
      if (mode !== "read") {
        spy.writeCalls.push({ name: String(name), mode });
      } else {
        spy.readCalls.push({ name: String(name), mode });
      }
      return entry ? JSON.parse(JSON.stringify(entry.mock)) : { ok: true, evidence_token: "inspect-ev::" + name };
    };
  })();`;
}

function waitForLoad(cdp, timeoutMs) {
  return new Promise((res) => {
    const t = setTimeout(res, timeoutMs);
    cdp.on("Page.loadEventFired", () => {
      clearTimeout(t);
      res();
    });
  });
}

async function runMountSafetyAudit(cdp, url, declaredTools) {
  const spyScript = buildMountSafetySpyScript(declaredTools);
  const { identifier } = await cdp.send("Page.addScriptToEvaluateOnNewDocument", {
    source: spyScript,
  });
  const loaded = waitForLoad(cdp, 5000);
  await cdp.send("Page.navigate", { url: `${url}?yogurt_mount_safety=1` });
  await loaded;
  await new Promise((r) => setTimeout(r, 700));
  const spyRes = await cdp.send("Runtime.evaluate", {
    expression: "window.__yogurtMountSpy || { readCalls: [], writeCalls: [] }",
    returnByValue: true,
  });
  await cdp.send("Page.removeScriptToEvaluateOnNewDocument", { identifier }).catch(() => null);
  const spyData = spyRes.result?.value || { readCalls: [], writeCalls: [] };
  const mountReadCalls = Array.from(new Set((spyData.readCalls || []).map((c) => c.name)));
  const mountWriteCalls = Array.from(new Set((spyData.writeCalls || []).map((c) => c.name)));
  return {
    toolsDeclared: declaredTools.length,
    mountReadCalls,
    mountWriteCalls,
    clean: mountWriteCalls.length === 0,
  };
}

function collectMobileDetailIssues(vp, issues) {
  const tag = vp.viewport;
  if (vp.mobileClippedContainers?.length) {
    const list = vp.mobileClippedContainers
      .map((c) => `${c.el} ${c.scrollW}px>${c.clientW}px`)
      .join("; ");
    issues.push(
      `${tag}: ${vp.mobileClippedContainers.length} non-table container(s) clip horizontally at 375px (${list}) — reflow grids/cards to fit 375px without horizontal cutoff`,
    );
  }
  if (vp.mobileOrphanGrids?.length) {
    const list = vp.mobileOrphanGrids.map((g) => `${g.el} (${g.items} cards)`).join("; ");
    issues.push(
      `${tag}: 2-column grid leaves a trailing orphan card at 375px (${list}) — span the odd card full-width (grid-column: 1 / -1) or stack to 1 column at <42rem`,
    );
  }
  if (vp.mobileSegmentedOverflow?.length) {
    const list = vp.mobileSegmentedOverflow
      .map((s) =>
        s.wrapped ? `${s.el} (wraps onto 2+ rows)` : `${s.el} ${s.scrollW}px>${s.clientW}px`,
      )
      .join("; ");
    issues.push(
      `${tag}: segmented/tab bar overflows or wraps at 375px (${list}) — shorten option labels (<=2 words) so all options fit on one row at 375px, or use UI.Variants`,
    );
  }
  if (vp.mobileTextOverlaps?.length) {
    const list = vp.mobileTextOverlaps.map((o) => `"${o.a}" vs "${o.b}"`).join("; ");
    issues.push(
      `${tag}: overlapping HTML text at 375px (${list}) — stack label above value or shorten unit text`,
    );
  }
}

function collectLayoutIssues(vp, issues) {
  const tag = vp.viewport;
  if (vp.horizontalOverflowPx > 2) {
    issues.push(
      `${tag}: horizontal overflow +${vp.horizontalOverflowPx}px (${vp.overflowingEls.map((e) => e.el).join(", ")})`,
    );
  }
  if (vp.cardOverflows?.length) {
    const list = vp.cardOverflows.map((c) => `${c.el} (+${c.overflowPx}px)`).join("; ");
    issues.push(
      `${tag}: text/readout overflows parent card boundary (${list}) — allow wrapping or use a concise value inside UI.Readout`,
    );
  }
  collectMobileDetailIssues(vp, issues);
  if (tag === "desktop" && vp.rawNativeControls?.length) {
    issues.push(
      `sdk: ${vp.rawNativeControls.length} raw unstyled native control(s) (${vp.rawNativeControls.join(", ")}) — replace with UI.Button / UI.Select`,
    );
  }
  if (tag === "desktop" && vp.utilityOnlyAboveFold) {
    issues.push(
      "desktop: only utility controls (Reset/Pause/Export) appear above the fold — place a primary domain mode switch or action button first above the fold",
    );
  }
  if (vp.clippedElements?.length) {
    issues.push(`${tag}: clipped HTML text: ${vp.clippedElements.map((c) => c.el).join(", ")}`);
  }
  if (vp.wrappedNumbers?.length) {
    const list = vp.wrappedNumbers.map((w) => `"${w.text}"(${w.lines} lines)`).join(", ");
    issues.push(`${tag}: mid-number line wrap: ${list}`);
  }
  if (vp.overlappingControls?.length) {
    const list = vp.overlappingControls.map((o) => `${o.a} vs ${o.b}`).join("; ");
    issues.push(`${tag}: overlapping interactive controls: ${list}`);
  }
}

function collectSvgIssues(vp, issues) {
  const tag = vp.viewport;
  if (vp.svgCollisions?.length) {
    const list = vp.svgCollisions.map((c) => `"${c.a}" vs "${c.b}"`).join("; ");
    issues.push(`${tag}: ${vp.svgCollisions.length} SVG <text> collision(s): ${list}`);
  }
  if (vp.svgClipped?.length) {
    const list = vp.svgClipped.map((c) => `"${c.text}"`).join(", ");
    issues.push(`${tag}: ${vp.svgClipped.length} SVG <text> clipped at boundary: ${list}`);
  }
  if (vp.svgTooSmall?.length) {
    const minPx = tag === "mobile" ? 7.5 : 9;
    const list = vp.svgTooSmall.map((c) => `"${c.text}"(${c.heightPx}px)`).join(", ");
    issues.push(`${tag}: ${vp.svgTooSmall.length} tiny SVG label(s) (<${minPx}px): ${list}`);
  }
  if (vp.svgLongText?.length) {
    const list = vp.svgLongText.map((s) => `"${s}"`).join(", ");
    issues.push(`${tag}: long text inside <svg> (move titles/legends to HTML): ${list}`);
  }
  if (vp.svgStrokeOverText?.length) {
    const list = vp.svgStrokeOverText.map((c) => `"${c.text}"(${c.kind})`).join(", ");
    issues.push(
      `${tag}: ${vp.svgStrokeOverText.length} SVG stroke(s) cross <text> label(s): ${list} — offset labels or add an opaque pill/rect backdrop behind text`,
    );
  }
  if (vp.collapsedSvgs?.length) {
    issues.push(`${tag}: collapsed/tiny <svg> figure: ${vp.collapsedSvgs.join(", ")}`);
  }
}

function collectViewportIssues(vp, issues) {
  collectLayoutIssues(vp, issues);
  collectSvgIssues(vp, issues);
}

function collectAllIssues({
  consoleErrors,
  pageErrors,
  desktop,
  mobile,
  taste,
  mobileTabFindings,
  interaction,
  hostSafety,
}) {
  const issues = [];
  if (hostSafety && !hostSafety.clean) {
    issues.push(
      `safety: mount-time write tool call(s) before any user click: [${hostSafety.mountWriteCalls.join(", ")}] — NEVER call mode="write" host tools inside useEffect or on initial load; run them ONLY inside explicit user click handlers`,
    );
  }
  if (consoleErrors.length) {
    issues.push(`runtime: ${consoleErrors.length} console error(s): ${consoleErrors[0]}`);
  }
  if (pageErrors.length) {
    issues.push(`runtime: ${pageErrors.length} uncaught exception(s): ${pageErrors[0]}`);
  }
  if (!desktop.sdkMounted) issues.push("sdk: no Yogurt SDK elements (.yg-*) mounted");
  if (!desktop.sdkCssLoaded) issues.push("sdk: Yogurt CSS tokens (--yg-canvas) missing");
  if (desktop.rootTextLen < 20) issues.push("render: screen looks blank or empty");

  collectViewportIssues(desktop, issues);
  collectViewportIssues(mobile, issues);
  collectTasteIssues(taste, issues);

  if (mobileTabFindings?.length) {
    const list = mobileTabFindings.map((f) => `[${f.tab}] ${f.kind}: ${f.detail}`).join("; ");
    issues.push(
      `mobile: secondary tab/mode defect(s) at 375px (${list}) — ensure secondary views and labels fit cleanly inside 375px`,
    );
  }
  if (desktop.leakedSnakeCase?.length) {
    issues.push(`copy: raw snake_case identifier visible: ${desktop.leakedSnakeCase.join(", ")}`);
  }
  if (interaction.candidatesFound > 0 && !interaction.domChanged) {
    issues.push(
      `interaction: clicked [${interaction.clicked.join(", ")}] but visible DOM did not change`,
    );
  }
  return issues;
}

function terminateChrome(proc) {
  if (!proc || proc.exitCode !== null) return Promise.resolve();
  return new Promise((done) => {
    const t = setTimeout(() => {
      try {
        proc.kill("SIGKILL");
      } catch {
        // Process already exited.
      }
      done();
    }, 1200);
    proc.once("exit", () => {
      clearTimeout(t);
      done();
    });
    try {
      proc.kill("SIGTERM");
    } catch {
      clearTimeout(t);
      done();
    }
  });
}

async function captureViewport(cdp, outFile, metrics, name) {
  await cdp.send("Emulation.setDeviceMetricsOverride", metrics);
  await new Promise((r) => setTimeout(r, name === "desktop" ? 350 : 250));
  const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
  writeFileSync(outFile, Buffer.from(shot.data, "base64"));
  const auditRes = await cdp.send("Runtime.evaluate", {
    expression: `${AUDIT_EXPRESSION}("${name}")`,
    returnByValue: true,
  });
  return auditRes.result?.value || {};
}

async function inspectProject(projectDir) {
  const root = resolve(projectDir);
  const distDir = join(root, "dist");
  if (!existsSync(join(distDir, "index.html"))) {
    throw new Error(`Missing ${join(distDir, "index.html")}. Run "npm run build" first.`);
  }
  const chromePath = findChrome();
  if (!chromePath) {
    console.log(
      JSON.stringify({ status: "skipped", reason: "No Chrome/Chromium binary found on host." }),
    );
    return;
  }

  const outDir = join(root, ".yogurt-inspect");
  mkdirSync(outDir, { recursive: true });
  const userDataDir = mkdtempSync(join(tmpdir(), "yogurt-chrome-"));
  const { server, url } = await serveDist(distDir);
  let proc = null;
  let cdp = null;

  try {
    const launched = await launchChrome(chromePath, userDataDir);
    proc = launched.proc;
    const targetsResp = await fetch(`http://127.0.0.1:${launched.port}/json/list`);
    const targets = await targetsResp.json();
    const pageTarget = targets.find((t) => t.type === "page") || targets[0];
    if (!pageTarget?.webSocketDebuggerUrl) {
      throw new Error("No Chrome page target available.");
    }

    cdp = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Log.enable");

    const consoleErrors = [];
    const pageErrors = [];
    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type !== "error") return;
      const msg = (p.args || [])
        .map((a) => a.value ?? a.description ?? "")
        .join(" ")
        .slice(0, 200);
      if (msg) consoleErrors.push(msg);
    });
    cdp.on("Runtime.exceptionThrown", (p) => {
      const ex = p.exceptionDetails;
      pageErrors.push(
        (ex?.exception?.description || ex?.text || "Uncaught exception").slice(0, 220),
      );
    });

    const desktopMetrics = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
    const mobileMetrics = { width: 375, height: 812, deviceScaleFactor: 1, mobile: true };
    await cdp.send("Emulation.setDeviceMetricsOverride", desktopMetrics);
    const loadDone = waitForLoad(cdp, 6000);
    await cdp.send("Page.navigate", { url });
    await loadDone;

    const desktop = await captureViewport(
      cdp,
      join(outDir, "desktop.png"),
      desktopMetrics,
      "desktop",
    );
    const tasteRes = await cdp.send("Runtime.evaluate", {
      expression: TASTE_AUDIT_EXPRESSION,
      returnByValue: true,
    });
    const taste = tasteRes.result?.value || {};
    const mobile = await captureViewport(cdp, join(outDir, "mobile.png"), mobileMetrics, "mobile");
    const mobileTabRes = await cdp.send("Runtime.evaluate", {
      expression: `${MOBILE_TAB_CHECK_EXPRESSION}(${AUDIT_EXPRESSION})`,
      awaitPromise: true,
      returnByValue: true,
    });
    const mobileTabFindings = mobileTabRes.result?.value || [];

    await cdp.send("Emulation.setDeviceMetricsOverride", desktopMetrics);
    await new Promise((r) => setTimeout(r, 150));
    const errorsBeforeClick = consoleErrors.length + pageErrors.length;
    const smokeRes = await cdp.send("Runtime.evaluate", {
      expression: INTERACTION_SMOKE_EXPRESSION,
      awaitPromise: true,
      returnByValue: true,
    });
    const interaction = smokeRes.result?.value || {};
    interaction.errorsAfterClick = consoleErrors.length + pageErrors.length - errorsBeforeClick;

    const declaredTools = loadDeclaredTools(root);
    const hostSafety = declaredTools ? await runMountSafetyAudit(cdp, url, declaredTools) : null;
    const issues = collectAllIssues({
      consoleErrors,
      pageErrors,
      desktop,
      mobile,
      taste,
      mobileTabFindings,
      interaction,
      hostSafety,
    });

    const report = {
      status: issues.length === 0 ? "ok" : "issues_found",
      issueCount: issues.length,
      issues,
      screenshots: {
        desktop: ".yogurt-inspect/desktop.png",
        mobile: ".yogurt-inspect/mobile.png",
      },
      summary: {
        desktop: {
          overflowPx: desktop.horizontalOverflowPx,
          figures: desktop.figureCount,
          figureAreaAboveFoldPct: desktop.figureAreaAboveFoldPct,
          h1AboveFold: desktop.h1AboveFold,
          controlsAboveFold: desktop.controlsAboveFold,
          scrollHeightRatio: desktop.scrollHeightRatio,
        },
        mobile: {
          overflowPx: mobile.horizontalOverflowPx,
          figureAreaAboveFoldPct: mobile.figureAreaAboveFoldPct,
          h1AboveFold: mobile.h1AboveFold,
          controlsAboveFold: mobile.controlsAboveFold,
          scrollHeightRatio: mobile.scrollHeightRatio,
        },
        taste: {
          coloredBorders: taste.coloredBorders?.length || 0,
          pureGlareSurfaces: taste.pureGlareSurfaces?.length || 0,
          nestedCards: taste.nestedCards?.length || 0,
          badgesAboveFold: taste.badgesAboveFold || 0,
          competingBrandCtas: taste.competingBrandCtas?.length || 0,
          lowContrastSvgMarks: taste.lowContrastSvgMarks?.length || 0,
          innerTruncations: taste.innerTruncations?.length || 0,
        },
        interaction,
        ...(hostSafety ? { hostSafety } : {}),
      },
      next: "Read .yogurt-inspect/desktop.png and .yogurt-inspect/mobile.png in parallel with read_file to visually critique hierarchy, typography, focal art, and mobile balance; apply at most ONE surgical polish pass if needed.",
    };
    console.log(JSON.stringify(report, null, 2));
  } finally {
    cdp?.close();
    await terminateChrome(proc);
    server.close();
    try {
      rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    } catch {
      // Best-effort temp profile cleanup.
    }
  }
}

const target = process.argv[2] || ".";
inspectProject(target).catch((err) => {
  console.error(JSON.stringify({ status: "error", message: err.message }));
  process.exitCode = 1;
});
