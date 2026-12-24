/* emredraw — sonsuz tuval, seçim, geçmiş, dosyalar ve arayüz. */
(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  const stage = $('stage');
  const editor = $('textEditor');
  const panel = $('panel');
  const menu = $('menu');

  const STORAGE_KEY = 'emredraw';
  // Uygulamanın eski adı; eski kayıtlar ve dosyalar açılmaya devam eder.
  const OLD_NAME = 'freedraw';
  const SHAPES = ['rect', 'diamond', 'ellipse'];
  const LINES = ['line', 'arrow'];
  const TYPES = [...SHAPES, ...LINES, 'draw', 'text', 'image'];
  const FONTS = {
    hand: '"Segoe Print", "Bradley Hand", "Chalkboard SE", "Comic Sans MS", cursive',
    normal: 'system-ui, "Segoe UI", Helvetica, Arial, sans-serif',
    code: 'Consolas, "Cascadia Code", Menlo, monospace'
  };
  const LINE_HEIGHT = 1.25;
  const GRID = 20;
  const MIN_ZOOM = 0.1;
  const MAX_ZOOM = 30;
  const ACCENT = '#6965db';
  const STROKES = ['#1e1e1e', '#e03131', '#2f9e44', '#1971c2', '#f08c00', '#9c36b5', '#0c8599', '#e8590c', '#868e96'];
  const FILLS = ['transparent', '#ffc9c9', '#b2f2bb', '#a5d8ff', '#ffec99', '#eebefa', '#99e9f2', '#ffd8a8', '#e9ecef'];
  const BACKGROUNDS = ['#ffffff', '#f8f9fa', '#f5faff', '#fffce8', '#fdf8f6'];

  const ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    palette: '<path d="M12 21a9 9 0 1 1 9-9c0 3-2 4-4 4h-2a2 2 0 0 0-1 3.500c.5.8 0 1.500-2 1.500z"/><path d="M8 11h.01M12 8h.01M16 11h.01"/>',
    open: '<path d="M3 18V6h6l2 2h8v3M3 18l3-7h16l-3 7z"/>',
    save: '<path d="M12 4v11m-4-4 4 4 4-4M4 19h16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V4H4v12h4"/>',
    layers: '<path d="m12 4 9 5-9 5-9-5zM3 14l9 5 9-5"/>',
    curtain: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="8" y="9" width="8" height="6" rx="1"/>',
    grid: '<path d="M4 4h16v16H4zM4 9.300h16M4 14.600h16M9.300 4v16M14.600 4v16"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.7.300-1 .8-1 1.700M12 17h.01"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    hand: '<path d="M8 13V6a1.500 1.500 0 0 1 3 0v5-7a1.500 1.500 0 0 1 3 0v7-5a1.500 1.500 0 0 1 3 0v8c0 4-2 7-6 7-3 0-4-1-6-4l-2-4a1.500 1.500 0 0 1 2.500-1.500z"/>',
    select: '<path d="m5 4 14 7-6 2-2 6z"/>',
    pointer: '<path d="M9 11V5a1.500 1.500 0 0 1 3 0v5l5 1c1.500.3 2 1 2 2.500L18 20H10l-4-6a1.500 1.500 0 0 1 2.500-1.500z"/>',
    rect: '<rect x="4" y="5" width="16" height="14" rx="2"/>',
    diamond: '<path d="m12 3 9 9-9 9-9-9z"/>',
    ellipse: '<circle cx="12" cy="12" r="8.500"/>',
    arrow: '<path d="M4 12h16m-5-5 5 5-5 5"/>',
    line: '<path d="M4 12h16"/>',
    draw: '<path d="m4 20 1-4L16 5l3 3L8 19zM14 7l3 3"/>',
    text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m3 16 5-5 5 5 3-3 5 5M15 9h.01"/>',
    eraser: '<path d="m4 15 10-10 6 6-9 9H8zM9 10l6 6M11 20h9"/>',
    highlighter: '<path d="m9 14 8-10 4 3-8 10zM9 14l-3 3 4 1 3-1M3 21h9"/>',
    minus: '<path d="M5 12h14"/>',
    plus: '<path d="M5 12h14M12 5v14"/>',
    fit: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
    undo: '<path d="M8 5 4 9l4 4M4 9h10a5 5 0 0 1 0 10h-4"/>',
    redo: '<path d="m16 5 4 4-4 4M20 9H10a5 5 0 0 0 0 10h4"/>',
    hachure: '<path d="M4 10 10 4M4 16 16 4M5 20 20 5M11 20l9-9M17 20l3-3"/>',
    cross: '<path d="M4 12 12 4M4 20 20 4M12 20l8-8M4 12l8 8M4 4l16 16M12 4l8 8"/>',
    solid: '<rect x="4" y="4" width="16" height="16" rx="2" fill="currentColor"/>',
    w1: '<path d="M5 12h14" stroke-width="1.500"/>',
    w2: '<path d="M5 12h14" stroke-width="3"/>',
    w4: '<path d="M5 12h14" stroke-width="5.500"/>',
    dashed: '<path d="M4 12h16" stroke-dasharray="4 4"/>',
    dotted: '<path d="M4 12h16" stroke-dasharray="0.1 4" stroke-width="2.500"/>',
    rough0: '<path d="M4 15c5-8 10-8 16 0"/>',
    rough1: '<path d="M4 15c4-9 6-6 8-4s4 2 8-3"/>',
    rough2: '<path d="M3 14c3-9 4-6 5-2s3 5 5-1 3-5 4 0 2 3 4-2"/>',
    sharp: '<path d="M5 20V5h15"/>',
    rounded: '<path d="M5 20v-7a8 8 0 0 1 8-8h7"/>',
    left: '<path d="M4 6h16M4 12h9M4 18h13"/>',
    center: '<path d="M4 6h16M8 12h8M6 18h12"/>',
    right: '<path d="M4 6h16M11 12h9M7 18h13"/>',
    toBack: '<path d="M12 4v11m-4-4 4 4 4-4M5 20h14"/>',
    backward: '<path d="M12 5v14m-5-5 5 5 5-5"/>',
    forward: '<path d="M12 19V5m-5 5 5-5 5 5"/>',
    toFront: '<path d="M12 20V9m-4 4 4-4 4 4M5 4h14"/>',
    group: '<path d="M4 4h16v16H4z" stroke-dasharray="3 3"/><rect x="7" y="7" width="6" height="6"/><rect x="11" y="11" width="6" height="6"/>',
    ungroup: '<rect x="3" y="3" width="8" height="8"/><rect x="13" y="13" width="8" height="8"/>'
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

  /* Durum ---------------------------------------------------------------- */

  let elements = [];
  let committed = elements;
  let undoStack = [];
  let redoStack = [];
  let selected = new Set();
  let files = {};
  const images = new Map();

  const view = { x: 0, y: 0, zoom: 1 };
  let tool = 'draw';
  let locked = false;
  let grid = false;
  let background = '#ffffff';
  let width = 0;
  let height = 0;
  let dpr = 1;

  const style = {
    stroke: '#1e1e1e', fill: 'transparent', fillStyle: 'hachure', strokeWidth: 2, strokeStyle: 'solid',
    rough: 1, round: true, opacity: 100, font: 'hand', fontSize: 28, align: 'left'
  };
  const highlightStyle = { stroke: '#ffd43b', strokeWidth: 2, opacity: 45 };

  let gesture = null;
  let editing = null;
  let spaceDown = false;
  let pointerScene = null;
  let panelOpen = false;
  const pointers = new Map();
  const erasing = new Set();

  const clamp = (v, min, max) => Math.min(Math.max(v, min), Math.max(min, max));
  const newId = () => Math.random().toString(36).slice(2, 11);
  const newSeed = () => Math.floor(Math.random() * 2 ** 31);
  const toScene = (x, y) => ({ x: (x - view.x) / view.zoom, y: (y - view.y) / view.zoom });
  const snap = (v) => (grid ? Math.round(v / GRID) * GRID : v);
  const isShape = (el) => SHAPES.includes(el.type);
  const isLine = (el) => LINES.includes(el.type);
  const selection = () => elements.filter((el) => selected.has(el.id));

  function toast(message, isError = false) {
    const node = document.createElement('div');
    node.className = isError ? 'toast error' : 'toast';
    node.textContent = message;
    $('toasts').append(node);
    while ($('toasts').children.length > 3) {
      $('toasts').firstElementChild.remove();
    }
    setTimeout(() => node.remove(), 4000);
  }

  /* Geometri ve metin ----------------------------------------------------- */

  const geometryCache = new WeakMap();
  const boundsCache = new WeakMap();

  function geometry(el) {
    let value = geometryCache.get(el);
    if (!value) {
      value = Sketch.build(el);
      geometryCache.set(el, value);
    }
    return value;
  }

  function localBounds(el) {
    if (!el.points) {
      return { x: 0, y: 0, w: el.w, h: el.h };
    }
    let value = boundsCache.get(el);
    if (!value) {
      const pts = isLine(el) ? Sketch.sampleCurve(el.points) : el.points;
      let [x1, y1, x2, y2] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const [x, y] of pts) {
        x1 = Math.min(x1, x);
        y1 = Math.min(y1, y);
        x2 = Math.max(x2, x);
        y2 = Math.max(y2, y);
      }
      value = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
      boundsCache.set(el, value);
    }
    return value;
  }

  function bounds(el) {
    const b = localBounds(el);
    return { x: el.x + b.x, y: el.y + b.y, w: b.w, h: b.h };
  }

  function unionBounds(list) {
    if (list.length === 0) {
      return null;
    }
    let [x1, y1, x2, y2] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const el of list) {
      const b = bounds(el);
      x1 = Math.min(x1, b.x);
      y1 = Math.min(y1, b.y);
      x2 = Math.max(x2, b.x + b.w);
      y2 = Math.max(y2, b.y + b.h);
    }
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }

  const measureCtx = document.createElement('canvas').getContext('2d');
  const fontOf = (el) => `${el.fontSize}px ${FONTS[el.font]}`;

  function measureText(el, text) {
    measureCtx.font = fontOf(el);
    const lines = text.split('\n');
    return {
      w: Math.max(4, ...lines.map((line) => measureCtx.measureText(line).width)),
      h: lines.length * el.fontSize * LINE_HEIGHT
    };
  }

  function labelWidth(el) {
    const ratio = el.type === 'rect' ? 1 : el.type === 'ellipse' ? 0.7 : 0.5;
    return Math.max(20, el.w * ratio - 16);
  }

  function wrapLabel(el, text = el.text) {
    measureCtx.font = fontOf(el);
    const max = labelWidth(el);
    const fits = (value) => measureCtx.measureText(value).width <= max;
    const out = [];
    for (const paragraph of text.split('\n')) {
      let line = '';
      for (let word of paragraph.split(' ')) {
        const joined = line ? `${line} ${word}` : word;
        if (fits(joined)) {
          line = joined;
          continue;
        }
        if (line) {
          out.push(line);
        }
        while (word.length > 1 && !fits(word)) {
          let cut = word.length - 1;
          while (cut > 1 && !fits(word.slice(0, cut))) {
            cut -= 1;
          }
          out.push(word.slice(0, cut));
          word = word.slice(cut);
        }
        line = word;
      }
      out.push(line);
    }
    return out;
  }

  // Öğeler değiştirilmez, kopyalanır: geçmiş yalnızca dizi referansları tutar.
  function patch(el, props) {
    const next = { ...el, ...props };
    if (Object.keys(props).every((key) => key === 'x' || key === 'y' || key === 'opacity' || key === 'groupId')) {
      if (geometryCache.has(el)) {
        geometryCache.set(next, geometryCache.get(el));
      }
      if (boundsCache.has(el)) {
        boundsCache.set(next, boundsCache.get(el));
      }
      return next;
    }
    if (next.type === 'text') {
      Object.assign(next, measureText(next, next.text));
    } else if (isShape(next) && next.text && ('text' in props || 'fontSize' in props || 'font' in props)) {
      const ratio = next.type === 'rect' ? 1 : next.type === 'ellipse' ? 0.7 : 0.5;
      next.h = Math.max(next.h, (wrapLabel(next).length * next.fontSize * LINE_HEIGHT + 16) / ratio);
    }
    return next;
  }

  function mapSelected(fn) {
    elements = elements.map((el) => (selected.has(el.id) ? fn(el) : el));
  }

  function replaceElement(next) {
    elements = elements.map((el) => (el.id === next.id ? next : el));
  }

  function insideShape(el, p, grow) {
    const hw = el.w / 2 + grow;
    const hh = el.h / 2 + grow;
    if (hw <= 0 || hh <= 0) {
      return false;
    }
    const dx = Math.abs(p.x - el.x - el.w / 2) / hw;
    const dy = Math.abs(p.y - el.y - el.h / 2) / hh;
    if (el.type === 'rect') {
      return dx <= 1 && dy <= 1;
    }
    return el.type === 'ellipse' ? dx * dx + dy * dy <= 1 : dx + dy <= 1;
  }

  function distanceToPath(points, x, y) {
    let best = Infinity;
    for (let i = 0; i < points.length; i += 1) {
      const [ax, ay] = points[Math.max(0, i - 1)];
      const [bx, by] = points[i];
      const lengthSq = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = lengthSq ? clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / lengthSq, 0, 1) : 0;
      best = Math.min(best, Math.hypot(x - ax - t * (bx - ax), y - ay - t * (by - ay)));
    }
    return best;
  }

  function hits(el, p, tolerance) {
    const b = bounds(el);
    const reach = tolerance + el.strokeWidth * (el.highlight ? 4 : 1);
    if (p.x < b.x - reach || p.y < b.y - reach || p.x > b.x + b.w + reach || p.y > b.y + b.h + reach) {
      return false;
    }
    if (el.points) {
      const pts = isLine(el) ? Sketch.sampleCurve(el.points) : el.points;
      return distanceToPath(pts, p.x - el.x, p.y - el.y) <= reach;
    }
    if (!isShape(el)) {
      return true;
    }
    if (!insideShape(el, p, reach)) {
      return false;
    }
    if (el.fill !== 'transparent' || !insideShape(el, p, -reach)) {
      return true;
    }
    if (!el.text) {
      return false;
    }
    const lines = wrapLabel(el);
    const halfWidth = Math.max(...lines.map((line) => measureCtx.measureText(line).width)) / 2;
    return Math.abs(p.x - el.x - el.w / 2) <= halfWidth
      && Math.abs(p.y - el.y - el.h / 2) <= (lines.length * el.fontSize * LINE_HEIGHT) / 2;
  }

  function hitTop(p, tolerance = 8 / view.zoom) {
    for (let i = elements.length - 1; i >= 0; i -= 1) {
      if (hits(elements[i], p, tolerance)) {
        return elements[i];
      }
    }
    return null;
  }

  /* Çizim ---------------------------------------------------------------- */

  function imageFor(fileId) {
    let image = images.get(fileId);
    if (!image && files[fileId]) {
      image = new Image();
      image.onload = render;
      image.src = files[fileId];
      images.set(fileId, image);
    }
    return image && image.complete && image.naturalWidth ? image : null;
  }

  function drawElement(c, el, alpha = 1) {
    c.save();
    c.translate(el.x, el.y);
    c.globalAlpha = (el.opacity / 100) * alpha;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.strokeStyle = el.stroke;
    c.fillStyle = el.stroke;
    c.lineWidth = el.strokeWidth;

    if (el.type === 'image') {
      const image = imageFor(el.fileId);
      if (image) {
        c.drawImage(image, 0, 0, el.w, el.h);
      } else {
        c.fillStyle = '#e9ecef';
        c.fillRect(0, 0, el.w, el.h);
      }
    } else if (el.type === 'text') {
      if (editing?.id !== el.id) {
        drawLines(c, el, el.text.split('\n'), el.align, 0, el.w, 0);
      }
    } else {
      const g = geometry(el);
      if (g.ribbon) {
        c.fill(g.ribbon);
      } else {
        if (g.clip && el.fill !== 'transparent') {
          c.save();
          c.fillStyle = el.fill;
          c.strokeStyle = el.fill;
          if (g.hachure) {
            c.clip(g.clip);
            c.lineWidth = Math.max(1, el.strokeWidth * 0.75);
            c.stroke(g.hachure);
          } else {
            c.fill(g.clip);
          }
          c.restore();
        }
        if (el.strokeStyle === 'dashed') {
          c.setLineDash([8, 8 + el.strokeWidth]);
        } else if (el.strokeStyle === 'dotted') {
          c.setLineDash([0.1, 5 + el.strokeWidth]);
        }
        c.stroke(g.stroke);
        if (g.head) {
          c.setLineDash([]);
          c.stroke(g.head);
        }
      }
      if (isShape(el) && el.text && editing?.id !== el.id) {
        const lines = wrapLabel(el);
        drawLines(c, el, lines, 'center', 0, el.w, (el.h - lines.length * el.fontSize * LINE_HEIGHT) / 2);
      }
    }
    c.restore();
  }

  function drawLines(c, el, lines, align, x, w, y) {
    c.font = fontOf(el);
    c.textBaseline = 'middle';
    c.textAlign = align;
    const at = align === 'left' ? x : align === 'center' ? x + w / 2 : x + w;
    lines.forEach((line, i) => c.fillText(line, at, y + (i + 0.5) * el.fontSize * LINE_HEIGHT));
  }

  let frame = 0;
  function render() {
    if (!frame) {
      frame = requestAnimationFrame(() => {
        frame = 0;
        paint();
      });
    }
  }

  function paint() {
    const { zoom } = view;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    if (grid) {
      paintGrid();
    }

    ctx.setTransform(dpr * zoom, 0, 0, dpr * zoom, dpr * view.x, dpr * view.y);
    const from = toScene(0, 0);
    const to = toScene(width, height);
    let visible = 0;
    for (const el of elements) {
      const b = bounds(el);
      const pad = 40;
      if (b.x > to.x + pad || b.y > to.y + pad || b.x + b.w < from.x - pad || b.y + b.h < from.y - pad) {
        continue;
      }
      visible += 1;
      drawElement(ctx, el, erasing.has(el.id) ? 0.25 : 1);
    }
    if (gesture?.draft) {
      drawElement(ctx, gesture.draft);
    }
    paintSelection();

    $('welcome').hidden = elements.length > 0 || Boolean(backdrop.type) || Boolean(gesture) || Boolean(editing);
    $('backBtn').hidden = elements.length === 0 || visible > 0 || Boolean(gesture);
    $('zoomLabel').textContent = `${Math.round(zoom * 100)}%`;
    updateScrollbars();
    if (editing) {
      placeEditor();
    }
  }

  function paintGrid() {
    let step = GRID * view.zoom;
    while (step < 12) {
      step *= 5;
    }
    ctx.beginPath();
    for (let x = ((view.x % step) + step) % step; x < width; x += step) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, height);
    }
    for (let y = ((view.y % step) + step) % step; y < height; y += step) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(width, Math.round(y) + 0.5);
    }
    ctx.strokeStyle = 'rgb(0 0 0 / 0.07)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function paintSelection() {
    const px = 1 / view.zoom;
    ctx.strokeStyle = ACCENT;
    ctx.lineWidth = px;

    if (gesture?.kind === 'marquee' && gesture.box) {
      const { x, y, w, h } = gesture.box;
      ctx.fillStyle = 'rgb(105 101 219 / 0.08)';
      ctx.fillRect(x, y, w, h);
      ctx.strokeRect(x, y, w, h);
    }

    const list = selection();
    if (list.length === 0 || editing) {
      return;
    }
    if (list.length > 1) {
      for (const el of list) {
        const b = bounds(el);
        ctx.strokeRect(b.x - 3 * px, b.y - 3 * px, b.w + 6 * px, b.h + 6 * px);
      }
    }
    if (!(list.length === 1 && isLine(list[0]))) {
      const b = unionBounds(list);
      ctx.save();
      if (list.length > 1) {
        ctx.setLineDash([4 * px, 4 * px]);
      }
      ctx.strokeRect(b.x - 6 * px, b.y - 6 * px, b.w + 12 * px, b.h + 12 * px);
      ctx.restore();
    }
    if (gesture?.kind === 'move') {
      return;
    }
    for (const handle of handles(list)) {
      ctx.beginPath();
      if (handle.point === undefined) {
        ctx.roundRect(handle.x - 4 * px, handle.y - 4 * px, 8 * px, 8 * px, 2 * px);
      } else {
        ctx.arc(handle.x, handle.y, (handle.mid ? 4 : 5.5) * px, 0, Math.PI * 2);
      }
      ctx.fillStyle = handle.mid ? '#c5c3ff' : '#ffffff';
      ctx.fill();
      ctx.stroke();
    }
  }

  // Metin ve görseller oranını korur; yalnızca köşelerden boyutlanır.
  const keepsRatio = (list) => list.some((el) => el.type === 'text' || el.type === 'image');

  function handles(list) {
    if (list.length === 0) {
      return [];
    }
    if (list.length === 1 && isLine(list[0])) {
      const el = list[0];
      const out = el.points.map((p, i) => ({ x: el.x + p[0], y: el.y + p[1], point: i, cursor: 'pointer' }));
      const curve = Sketch.sampleCurve(el.points);
      for (let i = 0; i < el.points.length - 1; i += 1) {
        const mid = el.points.length === 2
          ? [(el.points[0][0] + el.points[1][0]) / 2, (el.points[0][1] + el.points[1][1]) / 2]
          : curve[i * 12 + 6];
        out.push({ x: el.x + mid[0], y: el.y + mid[1], point: i + 1, mid: true, cursor: 'pointer' });
      }
      return out;
    }
    const b = unionBounds(list);
    const pad = 6 / view.zoom;
    const out = [];
    for (const [hx, hy, cursor] of [
      [0, 0, 'nwse-resize'], [1, 0, 'nesw-resize'], [1, 1, 'nwse-resize'], [0, 1, 'nesw-resize'],
      [0.5, 0, 'ns-resize'], [1, 0.5, 'ew-resize'], [0.5, 1, 'ns-resize'], [0, 0.5, 'ew-resize']
    ]) {
      const side = hx === 0.5 || hy === 0.5;
      const tooSmall = Math.min(b.w, b.h) * view.zoom < 34;
      if (!side || !(keepsRatio(list) || tooSmall)) {
        out.push({
          x: b.x - pad + hx * (b.w + 2 * pad),
          y: b.y - pad + hy * (b.h + 2 * pad),
          hx, hy, cursor
        });
      }
    }
    return out;
  }

  function hitHandle(p, touch) {
    const reach = (touch ? 16 : 9) / view.zoom;
    return handles(selection()).find((h) => Math.abs(h.x - p.x) <= reach && Math.abs(h.y - p.y) <= reach);
  }

  /* Kaydırma ve yakınlaştırma ---------------------------------------------- */

  function zoomAt(x, y, zoom) {
    const next = clamp(zoom, MIN_ZOOM, MAX_ZOOM);
    const p = toScene(x, y);
    view.zoom = next;
    view.x = x - p.x * next;
    view.y = y - p.y * next;
    viewChanged();
  }

  function viewChanged() {
    render();
    save();
  }

  function zoomToFit() {
    const b = unionBounds(elements);
    if (!b) {
      Object.assign(view, { x: 0, y: 0, zoom: 1 });
    } else {
      const zoom = clamp(Math.min((width - 120) / Math.max(b.w, 1), (height - 200) / Math.max(b.h, 1)), MIN_ZOOM, 1);
      view.zoom = zoom;
      view.x = width / 2 - (b.x + b.w / 2) * zoom;
      view.y = height / 2 - (b.y + b.h / 2) * zoom;
    }
    viewChanged();
  }

  const scrollbars = { x: null, y: null };

  function updateScrollbars() {
    const b = unionBounds(elements);
    for (const axis of ['x', 'y']) {
      const thumb = $(axis === 'x' ? 'scrollX' : 'scrollY');
      if (thumb.classList.contains('dragging')) {
        continue;
      }
      const size = axis === 'x' ? width : height;
      const start = b ? b[axis] * view.zoom + view[axis] : 0;
      const end = b ? start + b[axis === 'x' ? 'w' : 'h'] * view.zoom : 0;
      const min = Math.min(0, start - 40);
      const max = Math.max(size, end + 40);
      thumb.hidden = !b || (start >= 0 && end <= size);
      if (thumb.hidden) {
        continue;
      }
      const track = size - 24;
      const scale = track / (max - min);
      const length = Math.max(30, size * scale);
      const offset = 12 + (-min / Math.max(1, max - min - size)) * (track - length);
      thumb.style[axis === 'x' ? 'left' : 'top'] = `${offset}px`;
      thumb.style[axis === 'x' ? 'width' : 'height'] = `${length}px`;
      scrollbars[axis] = { offset, ratio: (max - min - size) / Math.max(1, track - length), room: track - length };
    }
  }

  for (const axis of ['x', 'y']) {
    const thumb = $(axis === 'x' ? 'scrollX' : 'scrollY');
    let drag = null;
    thumb.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      commitText();
      thumb.setPointerCapture(event.pointerId);
      thumb.classList.add('dragging');
      drag = { at: axis === 'x' ? event.clientX : event.clientY, from: view[axis], ...scrollbars[axis] };
    });
    thumb.addEventListener('pointermove', (event) => {
      if (!drag) {
        return;
      }
      const at = axis === 'x' ? event.clientX : event.clientY;
      const offset = clamp(drag.offset + at - drag.at, 12, 12 + drag.room);
      thumb.style[axis === 'x' ? 'left' : 'top'] = `${offset}px`;
      view[axis] = drag.from - (offset - drag.offset) * drag.ratio;
      viewChanged();
    });
    const end = () => {
      drag = null;
      thumb.classList.remove('dragging');
      render();
    };
    thumb.addEventListener('pointerup', end);
    thumb.addEventListener('pointercancel', end);
  }

  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? height : 1;
    let dx = event.deltaX * unit;
    let dy = event.deltaY * unit;
    if (event.ctrlKey || event.metaKey) {
      zoomAt(event.clientX, event.clientY, view.zoom * Math.exp(-clamp(dy, -15, 15) * 0.01));
      return;
    }
    if (event.shiftKey && dx === 0) {
      [dx, dy] = [dy, 0];
    }
    view.x -= dx;
    view.y -= dy;
    viewChanged();
  }, { passive: false });

  // Ctrl + tekerlek arayüzün üzerindeyken sayfayı büyütmesin.
  window.addEventListener('wheel', (event) => {
    if (event.ctrlKey) {
      event.preventDefault();
    }
  }, { passive: false });

  /* Geçmiş ve kalıcılık ---------------------------------------------------- */

  function commit() {
    if (elements !== committed) {
      undoStack.push(committed);
      if (undoStack.length > 200) {
        undoStack.shift();
      }
      redoStack = [];
      committed = elements;
      save();
    }
    refresh();
  }

  function travel(from, to) {
    commitText();
    if (gesture || from.length === 0) {
      return;
    }
    to.push(committed);
    elements = from.pop();
    committed = elements;
    selected = new Set(selection().map((el) => el.id));
    save();
    refresh();
  }
  const undo = () => travel(undoStack, redoStack);
  const redo = () => travel(redoStack, undoStack);

  let saveTimer = 0;
  let saveFailed = false;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }

  function saveNow() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...sceneData(committed), view, grid }));
      saveFailed = false;
    } catch (error) {
      console.warn('[emredraw] Otomatik kayıt başarısız.', error);
      if (!saveFailed) {
        toast('Tarayıcı deposu dolu. Çizimi menüden dosyaya kaydedin.', true);
      }
      saveFailed = true;
    }
  }
  window.addEventListener('pagehide', () => {
    commitText();
    saveNow();
  });

  function sceneData(list) {
    const used = {};
    for (const el of list) {
      if (el.fileId && files[el.fileId]) {
        used[el.fileId] = files[el.fileId];
      }
    }
    return { type: 'emredraw', version: 1, background, elements: list, files: used };
  }

  // Dosyadan veya panodan gelen veri güvenilmezdir; yalnızca bilinen alanlar alınır.
  function readElement(raw) {
    if (!raw || !TYPES.includes(raw.type)) {
      return null;
    }
    const num = (v, fallback, min = -1e6, max = 1e6) => (Number.isFinite(v) ? clamp(v, min, max) : fallback);
    const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
    const color = (v, fallback) => (typeof v === 'string' && /^(#[0-9a-f]{3,8}|transparent)$/i.test(v) ? v : fallback);
    const el = {
      id: typeof raw.id === 'string' ? raw.id : newId(),
      type: raw.type,
      x: num(raw.x, 0),
      y: num(raw.y, 0),
      w: num(raw.w, 0, 0),
      h: num(raw.h, 0, 0),
      seed: num(raw.seed, 1, 0, 2 ** 31),
      groupId: typeof raw.groupId === 'string' ? raw.groupId : null,
      stroke: color(raw.stroke, '#1e1e1e'),
      fill: color(raw.fill, 'transparent'),
      fillStyle: pick(raw.fillStyle, ['hachure', 'cross', 'solid'], 'hachure'),
      strokeWidth: num(raw.strokeWidth, 2, 0.5, 20),
      strokeStyle: pick(raw.strokeStyle, ['solid', 'dashed', 'dotted'], 'solid'),
      rough: pick(raw.rough, [0, 1, 2], 1),
      round: Boolean(raw.round),
      opacity: num(raw.opacity, 100, 0, 100),
      font: pick(raw.font, Object.keys(FONTS), 'hand'),
      fontSize: num(raw.fontSize, 28, 1, 2000),
      align: pick(raw.align, ['left', 'center', 'right'], 'left'),
      text: typeof raw.text === 'string' ? raw.text.slice(0, 20000) : ''
    };
    if (el.type === 'draw' || isLine(el)) {
      if (!Array.isArray(raw.points)) {
        return null;
      }
      el.points = raw.points
        .filter((p) => Array.isArray(p) && Number.isFinite(p[0]) && Number.isFinite(p[1]))
        .map((p) => (el.type === 'draw' ? [p[0], p[1], num(p[2], 0, 0, 1)] : [p[0], p[1]]));
      el.highlight = Boolean(raw.highlight);
      if (el.points.length < (el.type === 'draw' ? 1 : 2)) {
        return null;
      }
    }
    if (el.type === 'image') {
      if (typeof raw.fileId !== 'string') {
        return null;
      }
      el.fileId = raw.fileId;
    }
    if (el.type === 'text') {
      return el.text ? Object.assign(el, measureText(el, el.text)) : null;
    }
    return el;
  }

  function readScene(text) {
    const data = JSON.parse(text);
    if (![STORAGE_KEY, OLD_NAME].includes(data?.type) || !Array.isArray(data.elements)) {
      throw new Error('emredraw verisi değil');
    }
    for (const [id, src] of Object.entries(data.files ?? {})) {
      if (typeof src === 'string' && /^data:image\//.test(src) && !Object.hasOwn(files, id)) {
        files[id] = src;
      }
    }
    const ids = new Set();
    const list = data.elements.map(readElement).filter((el) => {
      if (!el || ids.has(el.id) || (el.type === 'image' && !Object.hasOwn(files, el.fileId))) {
        return false;
      }
      ids.add(el.id);
      return true;
    });
    return { ...data, elements: list };
  }

  function setBackground(color) {
    background = /^#[0-9a-f]{6}$/i.test(color) ? color : '#ffffff';
    stage.style.background = background;
    for (const button of $('bgSwatches').children) {
      button.setAttribute('aria-pressed', String(button.dataset.color === background));
    }
  }

  function restore() {
    let text = null;
    try {
      text = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(OLD_NAME);
      if (!text) {
        return;
      }
      const data = readScene(text);
      elements = data.elements;
      committed = elements;
      setBackground(data.background);
      grid = Boolean(data.grid);
      const v = data.view;
      if (v && [v.x, v.y, v.zoom].every(Number.isFinite)) {
        Object.assign(view, { x: v.x, y: v.y, zoom: clamp(v.zoom, MIN_ZOOM, MAX_ZOOM) });
      }
    } catch (error) {
      console.warn('[emredraw] Kayıtlı çizim okunamadı.', error);
      toast('Kayıtlı çizim okunamadı.', true);
      try {
        // Okunamayan kaydın üzerine yazmadan önce bir kopyasını tut.
        if (text) {
          localStorage.setItem(`${STORAGE_KEY}-bozuk`, text);
        }
      } catch {
        // Depo kapalıysa yapılacak bir şey yok.
      }
    }
  }

  /* Seçim işlemleri -------------------------------------------------------- */

  function select(ids) {
    const groups = new Set(elements.filter((el) => ids.includes(el.id) && el.groupId).map((el) => el.groupId));
    selected = new Set(elements.filter((el) => ids.includes(el.id) || groups.has(el.groupId)).map((el) => el.id));
  }

  function removeSelected() {
    if (selected.size > 0) {
      elements = elements.filter((el) => !selected.has(el.id));
      selected.clear();
      commit();
    }
  }

  function cloneElements(list, dx, dy) {
    const groups = new Map();
    return list.map((el) => {
      if (el.groupId && !groups.has(el.groupId)) {
        groups.set(el.groupId, newId());
      }
      return { ...el, id: newId(), x: el.x + dx, y: el.y + dy, groupId: groups.get(el.groupId) ?? null };
    });
  }

  function insert(list) {
    elements = [...elements, ...list];
    selected = new Set(list.map((el) => el.id));
    setTool('select', true);
    commit();
  }

  function duplicate() {
    if (selected.size > 0) {
      insert(cloneElements(selection(), 12, 12));
    }
  }

  function reorder(mode) {
    if (selected.size === 0) {
      return;
    }
    const chosen = selection();
    const rest = elements.filter((el) => !selected.has(el.id));
    let at = rest.length;
    if (mode === 'toBack') {
      at = 0;
    } else if (mode === 'backward') {
      const first = elements.findIndex((el) => selected.has(el.id));
      at = Math.max(0, first - 1);
    } else if (mode === 'forward') {
      const last = elements.findLastIndex((el) => selected.has(el.id));
      at = Math.min(rest.length, last - chosen.length + 2);
    }
    const next = [...rest.slice(0, at), ...chosen, ...rest.slice(at)];
    if (next.some((el, i) => el !== elements[i])) {
      elements = next;
      commit();
    }
  }

  function group(on) {
    if (selected.size > (on ? 1 : 0)) {
      const id = on ? newId() : null;
      mapSelected((el) => patch(el, { groupId: id }));
      commit();
    }
  }

  /* Araçlar ---------------------------------------------------------------- */

  function setTool(next, keepSelection = false) {
    commitText();
    if (next === 'image') {
      $('fileImage').click();
      return;
    }
    if (next === 'interact' && !backdrop.type) {
      return;
    }
    tool = next;
    if (!keepSelection) {
      selected.clear();
    }
    stage.classList.toggle('interact', tool === 'interact');
    refresh();
  }

  const ERASER_CURSOR = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="7" fill="white" stroke="#1e1e1e" stroke-width="1.5"/></svg>')}") 10 10, crosshair`;

  function updateCursor(p, touch) {
    let cursor = 'crosshair';
    if (gesture?.kind === 'pan') {
      cursor = 'grabbing';
    } else if (tool === 'hand' || spaceDown) {
      cursor = 'grab';
    } else if (tool === 'eraser') {
      cursor = ERASER_CURSOR;
    } else if (tool === 'text') {
      cursor = 'text';
    } else if (tool === 'select') {
      cursor = 'default';
      if (gesture?.cursor) {
        cursor = gesture.cursor;
      } else if (p) {
        const handle = hitHandle(p, touch);
        cursor = handle ? handle.cursor : hitTop(p) || insideSelection(p) ? 'move' : 'default';
      }
    }
    canvas.style.cursor = cursor;
  }

  function insideSelection(p) {
    const list = selection();
    if (list.length === 0 || (list.length === 1 && isLine(list[0]))) {
      return false;
    }
    const b = unionBounds(list);
    return p.x >= b.x && p.y >= b.y && p.x <= b.x + b.w && p.y <= b.y + b.h;
  }

  function newElement(type, p, extra = {}) {
    return {
      id: newId(), type, x: p.x, y: p.y, w: 0, h: 0, seed: newSeed(), groupId: null, text: '',
      ...style, ...extra
    };
  }

  function startGesture(event) {
    const p = toScene(event.clientX, event.clientY);
    const base = { pointerId: event.pointerId, start: p, before: elements, selectedBefore: new Set(selected) };

    if (event.button === 1 || spaceDown || tool === 'hand') {
      return { ...base, kind: 'pan', x: event.clientX, y: event.clientY };
    }
    if (tool === 'eraser') {
      eraseAt(p);
      return { ...base, kind: 'erase', last: p };
    }
    if (tool === 'draw' || tool === 'highlighter') {
      const highlight = tool === 'highlighter';
      const pressure = event.pointerType === 'pen' ? event.pressure : 0;
      return {
        ...base, kind: 'draw',
        draft: newElement('draw', p, { points: [[0, 0, pressure]], highlight, ...(highlight ? highlightStyle : {}) })
      };
    }
    if (SHAPES.includes(tool) || LINES.includes(tool)) {
      const at = { x: snap(p.x), y: snap(p.y) };
      const extra = LINES.includes(tool) ? { points: [[0, 0], [0, 0]] } : {};
      return { ...base, kind: 'create', start: at, draft: newElement(tool, at, extra) };
    }

    // Seçim aracı
    const handle = hitHandle(p, event.pointerType === 'touch');
    if (handle && handle.point !== undefined) {
      const el = selection()[0];
      let points = el.points;
      if (handle.mid) {
        const at = [handle.x - el.x, handle.y - el.y];
        points = [...points.slice(0, handle.point), at, ...points.slice(handle.point)];
      }
      return { ...base, kind: 'point', el, points, index: handle.point, cursor: 'pointer' };
    }
    if (handle) {
      return { ...base, kind: 'resize', handle, list: selection(), box: unionBounds(selection()), cursor: handle.cursor };
    }

    const hit = hitTop(p);
    if (hit && event.shiftKey) {
      const ids = new Set(selected);
      select([hit.id]);
      const removing = ids.has(hit.id);
      for (const id of selected) {
        if (removing) {
          ids.delete(id);
        } else {
          ids.add(id);
        }
      }
      selected = ids;
      if (removing) {
        return null;
      }
    } else if (hit && !selected.has(hit.id)) {
      select([hit.id]);
    } else if (!hit && !(insideSelection(p) && !event.shiftKey)) {
      if (!event.shiftKey) {
        selected.clear();
      }
      return { ...base, kind: 'marquee', keep: [...selected] };
    }
    if (event.altKey) {
      const copies = cloneElements(selection(), 0, 0);
      elements = [...elements, ...copies];
      selected = new Set(copies.map((el) => el.id));
    }
    return { ...base, kind: 'move', list: selection(), box: unionBounds(selection()), hit, cursor: 'move' };
  }

  function eraseAt(p) {
    for (const el of elements) {
      if (!erasing.has(el.id) && hits(el, p, 6 / view.zoom)) {
        for (const other of elements) {
          if (other === el || (el.groupId && other.groupId === el.groupId)) {
            erasing.add(other.id);
          }
        }
      }
    }
  }

  function snapAngle(from, to) {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const step = Math.PI / 12;
    const angle = Math.round(Math.atan2(to[1] - from[1], to[0] - from[0]) / step) * step;
    return [from[0] + Math.cos(angle) * length, from[1] + Math.sin(angle) * length];
  }

  function moveGesture(event) {
    const g = gesture;
    const p = toScene(event.clientX, event.clientY);

    if (g.kind === 'pan') {
      view.x += event.clientX - g.x;
      view.y += event.clientY - g.y;
      g.x = event.clientX;
      g.y = event.clientY;
      viewChanged();
      return;
    }

    if (g.kind === 'erase') {
      const steps = clamp(Math.ceil((Math.hypot(p.x - g.last.x, p.y - g.last.y) * view.zoom) / 5), 1, 60);
      for (let i = 1; i <= steps; i += 1) {
        eraseAt({ x: g.last.x + ((p.x - g.last.x) * i) / steps, y: g.last.y + ((p.y - g.last.y) * i) / steps });
      }
      g.last = p;
    } else if (g.kind === 'draw') {
      const events = event.getCoalescedEvents?.() ?? [];
      const points = [...g.draft.points];
      for (const e of events.length ? events : [event]) {
        const q = toScene(e.clientX, e.clientY);
        points.push([q.x - g.draft.x, q.y - g.draft.y, e.pointerType === 'pen' ? e.pressure : 0]);
      }
      g.draft = { ...g.draft, points };
    } else if (g.kind === 'create') {
      let dx = snap(p.x) - g.start.x;
      let dy = snap(p.y) - g.start.y;
      if (g.draft.points) {
        const end = event.shiftKey ? snapAngle([0, 0], [dx, dy]) : [dx, dy];
        g.draft = { ...g.draft, points: [[0, 0], end] };
      } else {
        if (event.shiftKey) {
          const size = Math.max(Math.abs(dx), Math.abs(dy));
          dx = size * (Math.sign(dx) || 1);
          dy = size * (Math.sign(dy) || 1);
        }
        g.draft = {
          ...g.draft,
          x: Math.min(g.start.x, g.start.x + dx),
          y: Math.min(g.start.y, g.start.y + dy),
          w: Math.abs(dx),
          h: Math.abs(dy)
        };
      }
    } else if (g.kind === 'move') {
      if (!g.moved && Math.hypot(p.x - g.start.x, p.y - g.start.y) * view.zoom < 3) {
        return;
      }
      g.moved = true;
      let dx = p.x - g.start.x;
      let dy = p.y - g.start.y;
      if (event.shiftKey) {
        [dx, dy] = Math.abs(dx) > Math.abs(dy) ? [dx, 0] : [0, dy];
      }
      if (grid) {
        dx = snap(g.box.x + dx) - g.box.x;
        dy = snap(g.box.y + dy) - g.box.y;
      }
      const moved = new Map(g.list.map((el) => [el.id, patch(el, { x: el.x + dx, y: el.y + dy })]));
      elements = elements.map((el) => moved.get(el.id) ?? el);
    } else if (g.kind === 'point') {
      let at = [snap(p.x) - g.el.x, snap(p.y) - g.el.y];
      if (event.shiftKey) {
        at = snapAngle(g.points[g.index === 0 ? 1 : g.index - 1], at);
      }
      replaceElement({ ...g.el, points: g.points.map((q, i) => (i === g.index ? at : q)) });
    } else if (g.kind === 'resize') {
      resize(g, p, event.shiftKey);
    } else if (g.kind === 'marquee') {
      const box = {
        x: Math.min(g.start.x, p.x), y: Math.min(g.start.y, p.y),
        w: Math.abs(p.x - g.start.x), h: Math.abs(p.y - g.start.y)
      };
      g.box = box;
      const inside = elements.filter((el) => {
        const b = bounds(el);
        return b.x >= box.x && b.y >= box.y && b.x + b.w <= box.x + box.w && b.y + b.h <= box.y + box.h;
      });
      select([...g.keep, ...inside.map((el) => el.id)]);
    }
    render();
  }

  function resize(g, p, shift) {
    const { box, handle } = g;
    const { hx, hy } = handle;
    const anchorX = box.x + (1 - hx) * box.w;
    const anchorY = box.y + (1 - hy) * box.h;
    const cornerX = box.x + hx * box.w + p.x - g.start.x;
    const cornerY = box.y + hy * box.h + p.y - g.start.y;
    let sx = hx === 0.5 || box.w === 0 ? 1 : (snap(cornerX) - anchorX) / ((2 * hx - 1) * box.w);
    let sy = hy === 0.5 || box.h === 0 ? 1 : (snap(cornerY) - anchorY) / ((2 * hy - 1) * box.h);

    if (keepsRatio(g.list)) {
      sx = Math.max(sx, sy, 0.02);
      sy = sx;
    } else if (shift && hx !== 0.5 && hy !== 0.5) {
      const s = Math.max(Math.abs(sx), Math.abs(sy));
      sx = s * (Math.sign(sx) || 1);
      sy = s * (Math.sign(sy) || 1);
    }

    const mapX = (x) => (hx === 0.5 ? x : anchorX + (x - anchorX) * sx);
    const mapY = (y) => (hy === 0.5 ? y : anchorY + (y - anchorY) * sy);
    const resized = new Map(g.list.map((el) => {
      if (el.points) {
        const points = el.points.map((q) => [q[0] * sx, q[1] * sy, ...q.slice(2)]);
        return [el.id, { ...el, x: mapX(el.x), y: mapY(el.y), points }];
      }
      const x = Math.min(mapX(el.x), mapX(el.x + el.w));
      const y = Math.min(mapY(el.y), mapY(el.y + el.h));
      if (el.type === 'text') {
        return [el.id, patch(el, { x, y, fontSize: Math.max(4, el.fontSize * sx) })];
      }
      return [el.id, { ...el, x, y, w: Math.max(1, el.w * Math.abs(sx)), h: Math.max(1, el.h * Math.abs(sy)) }];
    }));
    elements = elements.map((el) => resized.get(el.id) ?? el);
  }

  function endGesture(event) {
    const g = gesture;
    gesture = null;
    if (g.kind === 'erase') {
      if (erasing.size > 0) {
        elements = elements.filter((el) => !erasing.has(el.id));
        erasing.clear();
      }
    } else if (g.kind === 'draw') {
      elements = [...elements, g.draft];
    } else if (g.kind === 'create') {
      const b = localBounds(g.draft);
      if (Math.max(b.w, b.h) * view.zoom >= 5) {
        elements = [...elements, { ...g.draft, w: Math.max(g.draft.w, 1), h: Math.max(g.draft.h, 1) }];
        if (!locked) {
          selected = new Set([g.draft.id]);
          tool = 'select';
        }
      }
    } else if (g.kind === 'move' && !g.moved) {
      // Sürüklenmeyen Alt + tık kopya bırakmaz.
      elements = g.before;
      if (!event.shiftKey) {
        select(g.hit ? [g.hit.id] : []);
      }
    }
    commit();
    updateCursor(toScene(event.clientX, event.clientY));
  }

  function cancelGesture() {
    if (!gesture) {
      return;
    }
    if (gesture.kind !== 'pan') {
      elements = gesture.before;
      selected = gesture.selectedBefore;
    }
    erasing.clear();
    gesture = null;
    refresh();
  }

  let pinch = null;

  function startPinch() {
    cancelGesture();
    const [a, b] = [...pointers.values()];
    pinch = { distance: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function movePinch() {
    const [a, b] = [...pointers.values()];
    const next = { distance: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    view.x += next.x - pinch.x;
    view.y += next.y - pinch.y;
    zoomAt(next.x, next.y, view.zoom * (next.distance / Math.max(1, pinch.distance)));
    pinch = next;
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    closeMenu();
    if (event.pointerType === 'touch') {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      canvas.setPointerCapture(event.pointerId);
      if (pointers.size === 2) {
        startPinch();
        return;
      }
    }
    if (gesture || pinch || event.button === 2) {
      return;
    }
    if (editing) {
      commitText();
      return;
    }
    document.activeElement?.blur();
    if (tool === 'text' && event.button === 0 && !spaceDown) {
      openTextAt(toScene(event.clientX, event.clientY));
      return;
    }
    canvas.setPointerCapture(event.pointerId);
    gesture = startGesture(event);
    updateCursor(toScene(event.clientX, event.clientY));
    refresh();
  });

  canvas.addEventListener('pointermove', (event) => {
    pointerScene = toScene(event.clientX, event.clientY);
    if (pointers.has(event.pointerId)) {
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (pinch) {
      if (pointers.size >= 2) {
        movePinch();
      }
    } else if (gesture?.pointerId === event.pointerId) {
      moveGesture(event);
    } else if (!gesture) {
      updateCursor(pointerScene);
    }
  });

  function pointerEnd(event) {
    pointers.delete(event.pointerId);
    if (pinch) {
      // Kalan parmak yeni bir çizim başlatmasın.
      if (pointers.size === 0) {
        pinch = null;
      }
      return;
    }
    if (gesture?.pointerId === event.pointerId) {
      if (event.type === 'pointercancel') {
        cancelGesture();
      } else {
        endGesture(event);
      }
    }
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  canvas.addEventListener('dblclick', (event) => {
    if (tool === 'select' && !editing) {
      openTextAt(toScene(event.clientX, event.clientY));
    }
  });

  /* Metin düzenleme --------------------------------------------------------- */

  function openTextAt(p) {
    const inShape = elements.findLast((el) => isShape(el) && insideShape(el, p, 0));
    const hit = hitTop(p);
    if (hit?.type === 'text') {
      editText(hit);
    } else if (inShape && (!hit || hit === inShape)) {
      editText(inShape);
    } else {
      const el = newElement('text', { x: p.x, y: p.y - (style.fontSize * LINE_HEIGHT) / 2 });
      editText(el, true);
    }
  }

  function editText(el, isNew = false) {
    editing = { id: el.id, el, isNew };
    selected = new Set(isNew ? [] : [el.id]);
    editor.hidden = false;
    editor.value = el.text;
    refresh();
    placeEditor();
    editor.focus({ preventScroll: true });
    editor.select();
  }

  function placeEditor() {
    const { el } = editing;
    const label = isShape(el);
    const text = editor.value;
    const z = view.zoom;
    const wrapped = label ? wrapLabel(el, text) : null;
    const size = label
      ? { w: labelWidth(el), h: wrapped.length * el.fontSize * LINE_HEIGHT }
      : measureText(el, text);
    const x = label ? el.x + (el.w - size.w) / 2 : el.x;
    const y = label ? el.y + (el.h - size.h) / 2 : el.y;
    editor.classList.toggle('wrap', label);
    Object.assign(editor.style, {
      left: `${x * z + view.x}px`,
      top: `${y * z + view.y}px`,
      width: `${size.w * z + (label ? 1 : el.fontSize * z)}px`,
      height: `${size.h * z + 4}px`,
      font: `${el.fontSize * z}px/${LINE_HEIGHT} ${FONTS[el.font]}`,
      color: el.stroke,
      textAlign: label ? 'center' : el.align,
      opacity: el.opacity / 100
    });
  }

  function commitText() {
    if (!editing) {
      return;
    }
    const { el, isNew } = editing;
    const text = editor.value.replace(/\r/g, '').trimEnd();
    editing = null;
    editor.hidden = true;
    if (el.type === 'text' && !text) {
      elements = isNew ? elements : elements.filter((item) => item.id !== el.id);
      selected.clear();
    } else if (isNew) {
      elements = [...elements, patch(el, { text })];
      selected = new Set([el.id]);
    } else if (text !== el.text) {
      replaceElement(patch(el, { text }));
    }
    if (tool === 'text' && !locked) {
      tool = 'select';
    }
    commit();
  }

  editor.addEventListener('input', placeEditor);
  editor.addEventListener('blur', (event) => {
    // Stil paneline tıklamak metni kapatmaz.
    if (!panel.contains(event.relatedTarget)) {
      commitText();
    }
  });
  editor.addEventListener('keydown', (event) => {
    event.stopPropagation();
    if (event.key === 'Escape' || (event.key === 'Enter' && (event.ctrlKey || event.metaKey))) {
      event.preventDefault();
      commitText();
    }
  });

  /* Stil paneli -------------------------------------------------------------- */

  const FILLABLE = SHAPES;
  const STROKED = [...SHAPES, ...LINES];
  const PROPS = [
    { key: 'stroke', label: 'Çizgi', types: [...STROKED, 'draw', 'text', 'highlighter'], colors: STROKES },
    { key: 'fill', label: 'Dolgu', types: FILLABLE, colors: FILLS },
    { key: 'fillStyle', label: 'Dolgu deseni', types: FILLABLE, needsFill: true, options: [['hachure', 'Tarama', 'hachure'], ['cross', 'Çapraz tarama', 'cross'], ['solid', 'Düz', 'solid']] },
    { key: 'strokeWidth', label: 'Kalınlık', types: [...STROKED, 'draw', 'highlighter'], options: [[1, 'İnce', 'w1'], [2, 'Orta', 'w2'], [4, 'Kalın', 'w4']] },
    { key: 'strokeStyle', label: 'Çizgi stili', types: STROKED, options: [['solid', 'Düz', 'line'], ['dashed', 'Kesikli', 'dashed'], ['dotted', 'Noktalı', 'dotted']] },
    { key: 'rough', label: 'El çizimi', types: STROKED, options: [[0, 'Düzgün', 'rough0'], [1, 'El çizimi', 'rough1'], [2, 'Karalama', 'rough2']] },
    { key: 'round', label: 'Köşeler', types: ['rect', 'diamond'], options: [[false, 'Keskin', 'sharp'], [true, 'Yuvarlak', 'rounded']] },
    { key: 'font', label: 'Yazı tipi', types: ['text', 'label'], options: [['hand', 'El yazısı', 'draw'], ['normal', 'Normal', null, 'A'], ['code', 'Kod', null, '‹›']] },
    { key: 'fontSize', label: 'Yazı boyutu', types: ['text', 'label'], options: [[20, 'Küçük', null, 'S'], [28, 'Orta', null, 'M'], [36, 'Büyük', null, 'L'], [56, 'Çok büyük', null, 'XL']] },
    { key: 'align', label: 'Hizalama', types: ['text'], options: [['left', 'Sola', 'left'], ['center', 'Ortaya', 'center'], ['right', 'Sağa', 'right']] },
    { key: 'opacity', label: 'Opaklık', types: [...TYPES, 'highlighter'], range: true }
  ];
  const ACTIONS = [
    { label: 'Katman', items: [['toBack', 'En arkaya'], ['backward', 'Bir arkaya'], ['forward', 'Bir öne'], ['toFront', 'En öne']] },
    { label: 'İşlemler', items: [['duplicate', 'Çoğalt', 'copy'], ['delete', 'Sil', 'trash'], ['group', 'Grupla', 'group'], ['ungroup', 'Grubu çöz', 'ungroup']] }
  ];

  const kindsOf = (el) => [el.highlight ? 'highlighter' : el.type, ...(isShape(el) && el.text ? ['label'] : [])];
  const applies = (prop, el) => prop.types.some((type) => kindsOf(el).includes(type));

  function panelTargets() {
    return editing ? [editing.el] : selection();
  }

  function applyStyle(prop, value, done = true) {
    const highlighting = tool === 'highlighter' && selected.size === 0;
    const targets = panelTargets();
    if (highlighting) {
      highlightStyle[prop.key] = value;
    } else if (!targets.some((el) => el.highlight)) {
      style[prop.key] = value;
    }
    if (editing) {
      editing.el = { ...editing.el, [prop.key]: value };
      if (!editing.isNew) {
        elements = elements.map((el) => (el.id === editing.id ? patch(el, { [prop.key]: value }) : el));
        editing.el = elements.find((el) => el.id === editing.id);
      }
      refresh();
      editor.focus({ preventScroll: true });
      return;
    }
    if (targets.some((el) => applies(prop, el))) {
      mapSelected((el) => (applies(prop, el) ? patch(el, { [prop.key]: value }) : el));
    }
    if (done) {
      commit();
    } else {
      render();
    }
  }

  function buildPanel() {
    for (const prop of PROPS) {
      const section = document.createElement('section');
      const label = document.createElement('p');
      label.className = 'label';
      label.id = `label-${prop.key}`;
      label.textContent = prop.label;
      section.append(label);
      prop.section = section;

      if (prop.range) {
        const input = document.createElement('input');
        Object.assign(input, { type: 'range', min: 10, max: 100, step: 5 });
        input.setAttribute('aria-labelledby', label.id);
        input.addEventListener('input', () => applyStyle(prop, Number(input.value), false));
        input.addEventListener('change', () => applyStyle(prop, Number(input.value)));
        prop.input = input;
        section.append(input);
      } else {
        const row = document.createElement('div');
        row.className = 'options';
        row.setAttribute('role', 'group');
        row.setAttribute('aria-labelledby', label.id);
        const list = prop.colors ? prop.colors.map((c) => [c, c === 'transparent' ? 'Dolgu yok' : c]) : prop.options;
        prop.buttons = list.map(([value, title, iconName, text]) => {
          const button = document.createElement('button');
          button.type = 'button';
          button.title = title;
          button.setAttribute('aria-label', title);
          if (prop.colors) {
            button.className = value === 'transparent' ? 'swatch none' : 'swatch';
            button.style.setProperty('--c', value);
          } else {
            button.className = 'opt';
            button.innerHTML = iconName ? icon(iconName) : text;
          }
          button.addEventListener('click', () => applyStyle(prop, value));
          row.append(button);
          return { button, value };
        });
        if (prop.colors) {
          const input = document.createElement('input');
          input.type = 'color';
          input.title = 'Özel renk';
          input.setAttribute('aria-label', `${prop.label}: özel renk`);
          input.addEventListener('input', () => applyStyle(prop, input.value, false));
          input.addEventListener('change', () => applyStyle(prop, input.value));
          prop.input = input;
          row.append(input);
        }
        section.append(row);
      }
      panel.append(section);
    }

    for (const { label, items } of ACTIONS) {
      const section = document.createElement('section');
      section.className = 'selection-only';
      section.innerHTML = `<p class="label">${label}</p><div class="options">${items.map(([action, title, iconName]) => (
        `<button type="button" class="opt" data-action="${action}" title="${title}" aria-label="${title}">${icon(iconName ?? action)}</button>`
      )).join('')}</div>`;
      panel.append(section);
    }
  }

  function updatePanel() {
    const targets = panelTargets();
    const kinds = targets.length > 0 ? new Set(targets.flatMap(kindsOf)) : new Set([tool]);
    const source = tool === 'highlighter' ? { ...style, ...highlightStyle } : style;
    let any = false;

    for (const prop of PROPS) {
      const relevant = targets.filter((el) => applies(prop, el));
      const values = relevant.length > 0 ? relevant.map((el) => el[prop.key]) : [source[prop.key]];
      const same = values.every((v) => v === values[0]) ? values[0] : undefined;
      const fills = relevant.length > 0 ? relevant.map((el) => el.fill) : [style.fill];
      const show = prop.types.some((type) => kinds.has(type))
        && !(prop.needsFill && fills.every((fill) => fill === 'transparent'));
      prop.section.hidden = !show;
      any ||= show;
      for (const { button, value } of prop.buttons ?? []) {
        button.setAttribute('aria-pressed', String(value === same));
      }
      if (prop.input && same !== undefined && same !== 'transparent') {
        prop.input.value = same;
      }
    }
    for (const section of panel.querySelectorAll('.selection-only')) {
      section.hidden = selected.size === 0 || Boolean(editing);
    }
    const narrow = window.innerWidth <= 860;
    $('styleBtn').hidden = !(narrow && any);
    $('styleBtn').setAttribute('aria-expanded', String(panelOpen));
    panel.hidden = !any || (narrow && !panelOpen) || !menu.hidden;
  }

  function refresh() {
    for (const button of document.querySelectorAll('[data-tool]')) {
      button.setAttribute('aria-pressed', String(button.dataset.tool === tool));
    }
    $('lockBtn').setAttribute('aria-pressed', String(locked));
    $('gridBtn').setAttribute('aria-pressed', String(grid));
    $('undoBtn').disabled = undoStack.length === 0;
    $('redoBtn').disabled = redoStack.length === 0;
    updatePanel();
    updateCursor(pointerScene);
    render();
  }

  /* Dosyalar ve pano --------------------------------------------------------- */

  function download(blob, extension) {
    const now = new Date();
    const pad = (v) => String(v).padStart(2, '0');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `emredraw-${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.${extension}`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }

  function saveFile() {
    download(new Blob([JSON.stringify(sceneData(elements))], { type: 'application/json' }), 'emredraw');
  }

  async function openFile(file) {
    try {
      const data = readScene(await file.text());
      elements = data.elements;
      selected.clear();
      setBackground(data.background);
      commit();
      zoomToFit();
    } catch (error) {
      console.warn('[emredraw] Dosya açılamadı.', error);
      toast('Bu dosya bir emredraw çizimi değil.', true);
    }
  }

  function exportCanvas() {
    const output = document.createElement('canvas');
    const c = output.getContext('2d');
    const image = backdrop.type === 'image' ? $('backdrop').querySelector('img') : null;

    if (image?.naturalWidth) {
      // Arkadaki görsel ekrana sabittir; ekranda görünen alan aktarılır.
      const scale = Math.max(2, dpr);
      output.width = width * scale;
      output.height = height * scale;
      c.scale(scale, scale);
      c.fillStyle = background;
      c.fillRect(0, 0, width, height);
      const fit = Math.min(width / image.naturalWidth, height / image.naturalHeight);
      const w = image.naturalWidth * fit;
      const h = image.naturalHeight * fit;
      c.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
      c.translate(view.x, view.y);
      c.scale(view.zoom, view.zoom);
      elements.forEach((el) => drawElement(c, el));
      return output;
    }

    const list = selected.size > 0 ? selection() : elements;
    const b = unionBounds(list);
    if (!b) {
      return null;
    }
    const pad = 24;
    const w = b.w + pad * 2;
    const h = b.h + pad * 2;
    const scale = Math.min(2, 8000 / Math.max(w, h));
    output.width = Math.max(1, Math.round(w * scale));
    output.height = Math.max(1, Math.round(h * scale));
    c.fillStyle = background;
    c.fillRect(0, 0, output.width, output.height);
    c.scale(scale, scale);
    c.translate(pad - b.x, pad - b.y);
    list.forEach((el) => drawElement(c, el));
    return output;
  }

  async function exportPng(toClipboard) {
    commitText();
    try {
      const output = exportCanvas();
      if (!output) {
        toast('Tuval boş.', true);
        return;
      }
      const blob = new Promise((resolve, reject) => {
        output.toBlob((value) => (value ? resolve(value) : reject(new Error('PNG oluşturulamadı'))), 'image/png');
      });
      if (toClipboard) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      } else {
        download(await blob, 'png');
      }
      const partial = backdrop.type && backdrop.type !== 'image';
      toast(`PNG ${toClipboard ? 'kopyalandı' : 'indirildi'}.${partial ? ' Arkadaki içerik dahil edilemez.' : ''}`);
    } catch (error) {
      console.error('[emredraw] PNG aktarılamadı.', error);
      toast('PNG oluşturulamadı.', true);
    }
  }

  async function insertImage(file, at) {
    if (!file?.type.startsWith('image/')) {
      toast('Lütfen bir görsel dosyası seçin.', true);
      return;
    }
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      // Otomatik kayıt deposu küçük olduğu için büyük görseller küçültülür.
      const shrink = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
      const copy = document.createElement('canvas');
      copy.width = Math.max(1, Math.round(image.naturalWidth * shrink));
      copy.height = Math.max(1, Math.round(image.naturalHeight * shrink));
      copy.getContext('2d').drawImage(image, 0, 0, copy.width, copy.height);
      const fileId = newId();
      files[fileId] = copy.toDataURL('image/webp', 0.9);
      const scale = Math.min(1, (width * 0.5) / view.zoom / copy.width, (height * 0.5) / view.zoom / copy.height);
      const p = at ?? toScene(width / 2, height / 2);
      const w = copy.width * scale;
      const h = copy.height * scale;
      insert([newElement('image', { x: p.x - w / 2, y: p.y - h / 2 }, { w, h, fileId, opacity: 100 })]);
    } catch (error) {
      console.warn('[emredraw] Görsel açılamadı.', error);
      toast('Görsel açılamadı.', true);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const isTyping = (target) => target instanceof Element
    && target.matches('textarea, input:not([type="range"], [type="color"])');
  const isBlocked = (event) => isTyping(event.target) || Boolean(document.querySelector('dialog[open]')) || !$('curtain').hidden;

  function copySelection(event) {
    if (isBlocked(event) || selected.size === 0) {
      return false;
    }
    event.preventDefault();
    event.clipboardData.setData('text/plain', JSON.stringify(sceneData(selection())));
    return true;
  }
  document.addEventListener('copy', copySelection);
  document.addEventListener('cut', (event) => {
    if (copySelection(event)) {
      removeSelected();
    }
  });
  document.addEventListener('paste', (event) => {
    if (isBlocked(event)) {
      return;
    }
    event.preventDefault();
    const at = pointerScene ?? toScene(width / 2, height / 2);
    const file = [...event.clipboardData.files].find((item) => item.type.startsWith('image/'));
    if (file) {
      insertImage(file, at);
      return;
    }
    const text = event.clipboardData.getData('text/plain').replace(/\r/g, '');
    if (!text.trim()) {
      return;
    }
    try {
      const { elements: list } = readScene(text);
      const b = unionBounds(list);
      if (b) {
        insert(cloneElements(list, at.x - b.x - b.w / 2, at.y - b.y - b.h / 2));
      }
    } catch {
      insert([patch(newElement('text', at), { text: text.trimEnd().slice(0, 20000) })]);
    }
  });

  window.addEventListener('dragover', (event) => event.preventDefault());
  window.addEventListener('drop', (event) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (!file) {
      return;
    }
    if (/\.(emredraw|freedraw)$/i.test(file.name)) {
      openFile(file);
    } else if (file.type === 'application/pdf') {
      loadBackdropFile(file, 'pdf');
    } else {
      insertImage(file, toScene(event.clientX, event.clientY));
    }
  });

  function onFile(id, handler) {
    $(id).addEventListener('change', () => {
      const file = $(id).files[0];
      $(id).value = '';
      if (file) {
        handler(file);
      }
    });
  }
  onFile('fileImage', (file) => insertImage(file));
  onFile('fileScene', openFile);
  onFile('fileBackdropImage', (file) => loadBackdropFile(file, 'image'));
  onFile('filePdf', (file) => loadBackdropFile(file, 'pdf'));

  /* Arkadaki içerik: görsel, PDF, YouTube, web sitesi ------------------------- */

  const backdrop = { type: null, url: null };

  function setBackdrop(type, node, blobUrl = null) {
    if (backdrop.url) {
      URL.revokeObjectURL(backdrop.url);
    }
    backdrop.type = type;
    backdrop.url = blobUrl;
    $('backdrop').replaceChildren(...(node ? [node] : []));
    $('backdrop').hidden = !type;
    $('interactBtn').hidden = !type || type === 'image';
    $('bdRemove').disabled = !type;
    if ($('backdropDialog').open) {
      $('backdropDialog').close();
    }
    if (tool === 'interact') {
      setTool('select');
    }
    refresh();
  }

  function loadBackdropFile(file, type) {
    const valid = type === 'image' ? file.type.startsWith('image/') : file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
    if (!valid) {
      toast(type === 'image' ? 'Lütfen bir görsel dosyası seçin.' : 'Lütfen bir PDF dosyası seçin.', true);
      return;
    }
    const url = URL.createObjectURL(file);
    const node = document.createElement(type === 'image' ? 'img' : 'embed');
    if (type === 'image') {
      node.alt = file.name;
      node.addEventListener('error', () => {
        setBackdrop(null);
        toast('Görsel açılamadı.', true);
      });
    } else {
      node.type = 'application/pdf';
      node.title = file.name;
    }
    node.src = url;
    setBackdrop(type, node, url);
    if (type === 'pdf') {
      toast('PDF sayfalarını kaydırmak için K ile içeriği kullanın.');
    }
  }

  function loadFrame(type, src, title) {
    const node = document.createElement('iframe');
    node.title = title;
    node.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen';
    node.referrerPolicy = 'strict-origin-when-cross-origin';
    node.src = src;
    setBackdrop(type, node);
  }

  function parseUrl(value) {
    try {
      const url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
    } catch {
      return null;
    }
  }

  function youTubeId(value) {
    const valid = (id) => (/^[\w-]{11}$/.test(id ?? '') ? id : null);
    if (valid(value)) {
      return value;
    }
    const url = parseUrl(value);
    const host = url?.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') {
      return valid(url.pathname.split('/')[1]);
    }
    if (host && /(^|\.)youtube(-nocookie)?\.com$/.test(host)) {
      return valid(url.searchParams.get('v')) ?? valid(url.pathname.match(/\/(?:embed|shorts|live)\/([^/]+)/)?.[1]);
    }
    return null;
  }

  function bindUrlForm(form, input, error, message, load) {
    $(form).addEventListener('submit', (event) => {
      event.preventDefault();
      const ok = load($(input).value.trim());
      $(error).hidden = ok;
      $(error).textContent = ok ? '' : message;
      $(input).setAttribute('aria-invalid', String(!ok));
      if (ok) {
        toast('Oynatmak veya kaydırmak için K ile içeriği kullanın.');
      } else {
        $(input).focus();
      }
    });
  }
  // YouTube, kaynağı olmayan file:// sayfalarında oynatmayı reddeder (hata 153).
  const fromFile = location.protocol === 'file:';
  const ytMessage = fromFile
    ? 'YouTube, çift tıklanarak açılan sayfada oynatılamıyor. draw.emrebozkurt.com.tr adresini kullanın.'
    : 'Geçerli bir YouTube bağlantısı girin.';
  bindUrlForm('ytForm', 'ytUrl', 'ytError', ytMessage, (value) => {
    const id = fromFile ? null : youTubeId(value);
    if (id) {
      loadFrame('youtube', `https://www.youtube-nocookie.com/embed/${id}?rel=0`, 'YouTube videosu');
    }
    return Boolean(id);
  });
  bindUrlForm('siteForm', 'siteUrl', 'siteError', 'Geçerli bir web adresi girin.', (value) => {
    const url = value ? parseUrl(value) : null;
    if (url) {
      loadFrame('site', url.href, 'Web sitesi');
    }
    return Boolean(url);
  });
  $('bdImage').addEventListener('click', () => $('fileBackdropImage').click());
  $('bdPdf').addEventListener('click', () => $('filePdf').click());
  $('bdRemove').addEventListener('click', () => setBackdrop(null));

  /* Perde ------------------------------------------------------------------- */

  let hole = null;
  let holeDrag = null;

  function placeHole() {
    hole.w = clamp(hole.w, 120, width - 16);
    hole.h = clamp(hole.h, 90, height - 16);
    hole.x = clamp(hole.x, 8, width - hole.w - 8);
    hole.y = clamp(hole.y, 8, height - hole.h - 8);
    Object.assign($('curtainWindow').style, {
      left: `${hole.x}px`, top: `${hole.y}px`, width: `${hole.w}px`, height: `${hole.h}px`
    });
  }

  function toggleCurtain(on) {
    commitText();
    cancelGesture();
    $('curtain').hidden = !on;
    if (on) {
      const w = Math.min(760, width * 0.64);
      const h = Math.min(520, height * 0.56);
      hole ??= { x: (width - w) / 2, y: (height - h) / 2, w, h };
      placeHole();
      $('curtainWindow').focus({ preventScroll: true });
    } else {
      $('menuBtn').focus({ preventScroll: true });
    }
  }

  $('curtainClose').addEventListener('click', () => toggleCurtain(false));
  $('curtainWindow').addEventListener('pointerdown', (event) => {
    $('curtainWindow').setPointerCapture(event.pointerId);
    holeDrag = { x: event.clientX, y: event.clientY, from: { ...hole }, resize: event.target === $('curtainResize') };
  });
  $('curtainWindow').addEventListener('pointermove', (event) => {
    if (!holeDrag) {
      return;
    }
    const dx = event.clientX - holeDrag.x;
    const dy = event.clientY - holeDrag.y;
    const { from } = holeDrag;
    Object.assign(hole, holeDrag.resize
      ? { w: Math.min(from.w + dx, width - from.x - 8), h: Math.min(from.h + dy, height - from.y - 8) }
      : { x: from.x + dx, y: from.y + dy });
    placeHole();
  });
  for (const type of ['pointerup', 'pointercancel']) {
    $('curtainWindow').addEventListener(type, () => { holeDrag = null; });
  }
  $('curtain').addEventListener('keydown', (event) => {
    const move = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
    if (move) {
      event.preventDefault();
      const [a, b] = event.shiftKey ? ['w', 'h'] : ['x', 'y'];
      hole[a] += move[0];
      hole[b] += move[1];
      placeHole();
    }
  });

  /* Menü, düğmeler ve klavye --------------------------------------------------- */

  function closeMenu() {
    if (!menu.hidden) {
      menu.hidden = true;
      $('menuBtn').setAttribute('aria-expanded', 'false');
      updatePanel();
    }
  }

  function toggleGrid() {
    grid = !grid;
    save();
    refresh();
  }

  const actions = {
    open: () => $('fileScene').click(),
    save: saveFile,
    export: () => exportPng(false),
    copyPng: () => exportPng(true),
    backdrop: () => $('backdropDialog').showModal(),
    curtain: () => toggleCurtain(true),
    grid: toggleGrid,
    help: () => $('helpDialog').showModal(),
    clear: () => $('clearDialog').showModal(),
    zoomIn: () => zoomAt(width / 2, height / 2, view.zoom * 1.2),
    zoomOut: () => zoomAt(width / 2, height / 2, view.zoom / 1.2),
    zoomReset: () => zoomAt(width / 2, height / 2, 1),
    zoomFit: zoomToFit,
    undo,
    redo,
    duplicate,
    delete: removeSelected,
    group: () => group(true),
    ungroup: () => group(false),
    toBack: () => reorder('toBack'),
    backward: () => reorder('backward'),
    forward: () => reorder('forward'),
    toFront: () => reorder('toFront')
  };

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) {
      return;
    }
    // Fareyle tıklanan düğme odakta kalırsa Boşluk tuşu onu yeniden tetikler.
    if (event.detail > 0 && !button.closest('dialog') && !editing) {
      button.blur();
    }
    if (button.dataset.tool) {
      setTool(button.dataset.tool);
    } else if (button.dataset.action) {
      commitText();
      closeMenu();
      actions[button.dataset.action]();
    } else if (button.hasAttribute('data-close')) {
      button.closest('dialog').close();
    }
  });

  $('menuBtn').addEventListener('click', () => {
    menu.hidden = !menu.hidden;
    $('menuBtn').setAttribute('aria-expanded', String(!menu.hidden));
    updatePanel();
  });
  $('styleBtn').addEventListener('click', () => {
    panelOpen = !panelOpen;
    updatePanel();
  });
  $('lockBtn').addEventListener('click', () => {
    locked = !locked;
    refresh();
  });
  $('clearConfirm').addEventListener('click', () => {
    $('clearDialog').close();
    if (elements.length > 0) {
      elements = [];
      selected.clear();
      commit();
    }
  });

  const TOOL_KEYS = {
    h: 'hand', v: 'select', 1: 'select', r: 'rect', 2: 'rect', d: 'diamond', 3: 'diamond', o: 'ellipse', 4: 'ellipse',
    a: 'arrow', 5: 'arrow', l: 'line', 6: 'line', p: 'draw', 7: 'draw', t: 'text', 8: 'text', 9: 'image',
    e: 'eraser', 0: 'eraser', m: 'highlighter', k: 'interact'
  };

  function ctrlShortcut(event, key) {
    if (key === 'z') {
      return event.shiftKey ? redo : undo;
    }
    if (key === 'g') {
      return event.shiftKey ? actions.ungroup : actions.group;
    }
    if (key === 'e' && event.shiftKey) {
      return actions.export;
    }
    if (key === 'a') {
      return () => {
        setTool('select');
        selected = new Set(elements.map((el) => el.id));
        refresh();
      };
    }
    return {
      y: redo, d: duplicate, o: actions.open, s: saveFile, "'": toggleGrid,
      '=': actions.zoomIn, '+': actions.zoomIn, '-': actions.zoomOut, 0: actions.zoomReset,
      '[': actions.backward, ']': actions.forward, '{': actions.toBack, '}': actions.toFront
    }[key];
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !$('curtain').hidden) {
      toggleCurtain(false);
      return;
    }
    if (isBlocked(event)) {
      return;
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;

    // AltGr, Türkçe klavyede [ ] { } üretir ve Ctrl + Alt olarak görünür.
    if (event.ctrlKey || event.metaKey) {
      const run = ctrlShortcut(event, key);
      if (run) {
        event.preventDefault();
        if (!gesture) {
          run();
        }
      }
      return;
    }
    if (key === 'Escape') {
      if (gesture) {
        cancelGesture();
      } else if (!menu.hidden) {
        closeMenu();
        $('menuBtn').focus();
      } else {
        setTool('select');
      }
      return;
    }
    if (gesture) {
      return;
    }
    const onControl = event.target instanceof Element && event.target.matches('button, input');
    if (key === ' ' && !onControl) {
      event.preventDefault();
      spaceDown = true;
      updateCursor(pointerScene);
    } else if (key === 'Delete' || key === 'Backspace') {
      removeSelected();
    } else if (key === 'Enter' && !onControl && selected.size === 1) {
      const [el] = selection();
      if (el.type === 'text' || isShape(el)) {
        event.preventDefault();
        editText(el);
      }
    } else if (key.startsWith('Arrow') && !onControl) {
      event.preventDefault();
      const step = event.shiftKey || grid ? GRID : 1;
      const dx = key === 'ArrowLeft' ? -1 : key === 'ArrowRight' ? 1 : 0;
      const dy = key === 'ArrowUp' ? -1 : key === 'ArrowDown' ? 1 : 0;
      if (selected.size > 0) {
        mapSelected((el) => patch(el, { x: el.x + dx * step, y: el.y + dy * step }));
        commit();
      } else {
        view.x -= dx * 60;
        view.y -= dy * 60;
        viewChanged();
      }
    } else if (event.shiftKey && event.code === 'Digit1') {
      zoomToFit();
    } else if (key === '?') {
      actions.help();
    } else if (key === 'q') {
      locked = !locked;
      refresh();
    } else if (!event.altKey && !event.shiftKey && TOOL_KEYS[key]) {
      event.preventDefault();
      setTool(TOOL_KEYS[key]);
    }
  });

  document.addEventListener('keyup', (event) => {
    if (event.key === ' ') {
      spaceDown = false;
      updateCursor(pointerScene);
    }
  });
  window.addEventListener('blur', () => { spaceDown = false; });

  /* Başlangıç ------------------------------------------------------------------ */

  function fitCanvas() {
    width = stage.clientWidth;
    height = stage.clientHeight;
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    if (!$('curtain').hidden) {
      placeHole();
    }
    updatePanel();
    paint();
  }

  for (const node of document.querySelectorAll('i[data-icon]')) {
    node.innerHTML = icon(node.dataset.icon);
  }
  for (const color of BACKGROUNDS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.title = color;
    button.dataset.color = color;
    button.setAttribute('aria-label', `Tuval rengi ${color}`);
    button.style.setProperty('--c', color);
    button.addEventListener('click', () => {
      setBackground(color);
      save();
    });
    $('bgSwatches').append(button);
  }
  buildPanel();
  setBackground(background);
  restore();
  new ResizeObserver(fitCanvas).observe(stage);
  fitCanvas();
  refresh();
})();
