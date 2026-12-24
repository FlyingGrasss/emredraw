/* freedraw — el çizimi görünümlü geometri üretimi. Tüm yollar öğenin (x, y) köşesine göredir. */
window.Sketch = (() => {
  'use strict';

  const HACHURE_ANGLE = (-41 * Math.PI) / 180;

  // Aynı tohum her zaman aynı çizgiyi üretir; yeniden çizimde şekiller titremez.
  function random(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sketchLine(path, x1, y1, x2, y2, rough, rnd) {
    if (rough === 0) {
      path.moveTo(x1, y1);
      path.lineTo(x2, y2);
      return;
    }
    const length = Math.hypot(x2 - x1, y2 - y1);
    const gain = length < 200 ? 1 : length > 500 ? 0.4 : 1.2 - length / 625;
    const max = Math.min(2, length / 10) * rough * gain;
    const jitter = (size) => (rnd() * 2 - 1) * size;

    for (let pass = 0; pass < 2; pass += 1) {
      const size = pass === 0 ? max : max / 2;
      const at = 0.2 + rnd() * 0.2;
      const bowX = jitter((rough * gain * (y2 - y1)) / 100);
      const bowY = jitter((rough * gain * (x1 - x2)) / 100);
      path.moveTo(x1 + jitter(size), y1 + jitter(size));
      path.bezierCurveTo(
        bowX + x1 + (x2 - x1) * at + jitter(size),
        bowY + y1 + (y2 - y1) * at + jitter(size),
        bowX + x1 + (x2 - x1) * at * 2 + jitter(size),
        bowY + y1 + (y2 - y1) * at * 2 + jitter(size),
        x2 + jitter(size),
        y2 + jitter(size)
      );
    }
  }

  // Noktalardan geçen Catmull-Rom eğrisinin bezier parçaları.
  function curveSegments(points, closed = false) {
    const n = points.length;
    const get = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
    const segments = [];
    for (let i = 0; i < (closed ? n : n - 1); i += 1) {
      const p0 = get(i - 1);
      const p1 = get(i);
      const p2 = get(i + 1);
      const p3 = get(i + 2);
      segments.push([
        p1,
        [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6],
        [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6],
        p2
      ]);
    }
    return segments;
  }

  function addCurve(path, points, closed = false) {
    curveSegments(points, closed).forEach(([start, c1, c2, end], i) => {
      if (i === 0) {
        path.moveTo(start[0], start[1]);
      }
      path.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], end[0], end[1]);
    });
  }

  function sampleCurve(points) {
    if (points.length < 3) {
      return points;
    }
    const out = [points[0]];
    for (const [a, b, c, d] of curveSegments(points)) {
      for (let i = 1; i <= 12; i += 1) {
        const t = i / 12;
        const u = 1 - t;
        out.push([0, 1].map((k) => (
          u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]
        )));
      }
    }
    return out;
  }

  function cornerRadius(el) {
    return el.round ? Math.min(32, Math.min(el.w, el.h) * 0.25) : 0;
  }

  function diamondPoints({ w, h }) {
    return [[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]];
  }

  function outline(el) {
    const path = new Path2D();
    const { w, h } = el;
    if (el.type === 'ellipse') {
      path.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    } else if (el.type === 'diamond') {
      const pts = diamondPoints(el);
      if (el.round) {
        pts.forEach((p, i) => {
          const next = pts[(i + 1) % 4];
          const prev = pts[(i + 3) % 4];
          const from = [p[0] + (prev[0] - p[0]) * 0.18, p[1] + (prev[1] - p[1]) * 0.18];
          const to = [p[0] + (next[0] - p[0]) * 0.18, p[1] + (next[1] - p[1]) * 0.18];
          if (i === 0) {
            path.moveTo(from[0], from[1]);
          } else {
            path.lineTo(from[0], from[1]);
          }
          path.quadraticCurveTo(p[0], p[1], to[0], to[1]);
        });
      } else {
        pts.forEach((p, i) => (i ? path.lineTo(p[0], p[1]) : path.moveTo(p[0], p[1])));
      }
      path.closePath();
    } else {
      path.roundRect(0, 0, w, h, cornerRadius(el));
    }
    return path;
  }

  function roughOutline(el, rnd) {
    const { w, h, rough } = el;
    if (rough === 0) {
      return outline(el);
    }
    const path = new Path2D();

    if (el.type === 'ellipse') {
      const steps = Math.max(9, Math.min(24, Math.ceil(Math.sqrt(w + h))));
      const size = Math.min(1.4, Math.min(w, h) / 20) * rough;
      for (let pass = 0; pass < 2; pass += 1) {
        const shift = rnd() * Math.PI * 2;
        const pts = [];
        for (let i = 0; i < steps; i += 1) {
          const angle = shift + (i / steps) * Math.PI * 2;
          pts.push([
            w / 2 + (w / 2) * Math.cos(angle) + (rnd() * 2 - 1) * size,
            h / 2 + (h / 2) * Math.sin(angle) + (rnd() * 2 - 1) * size
          ]);
        }
        addCurve(path, pts, true);
      }
      return path;
    }

    if (el.type === 'diamond') {
      const pts = diamondPoints(el);
      const cut = el.round ? 0.18 : 0;
      pts.forEach((p, i) => {
        const next = pts[(i + 1) % 4];
        const dx = next[0] - p[0];
        const dy = next[1] - p[1];
        const end = [next[0] - dx * cut, next[1] - dy * cut];
        sketchLine(path, p[0] + dx * cut, p[1] + dy * cut, end[0], end[1], rough, rnd);
        if (cut) {
          const after = pts[(i + 2) % 4];
          path.moveTo(end[0], end[1]);
          path.quadraticCurveTo(
            next[0],
            next[1],
            next[0] + (after[0] - next[0]) * cut,
            next[1] + (after[1] - next[1]) * cut
          );
        }
      });
      return path;
    }

    const r = cornerRadius(el);
    sketchLine(path, r, 0, w - r, 0, rough, rnd);
    sketchLine(path, w, r, w, h - r, rough, rnd);
    sketchLine(path, w - r, h, r, h, rough, rnd);
    sketchLine(path, 0, h - r, 0, r, rough, rnd);
    if (r) {
      const j = () => (rnd() * 2 - 1) * rough * 0.6;
      for (const [x1, y1, cx, cy, x2, y2] of [
        [w - r, 0, w, 0, w, r],
        [w, h - r, w, h, w - r, h],
        [r, h, 0, h, 0, h - r],
        [0, r, 0, 0, r, 0]
      ]) {
        path.moveTo(x1, y1);
        path.quadraticCurveTo(cx + j(), cy + j(), x2, y2);
      }
    }
    return path;
  }

  function hachure(el, rnd) {
    const path = new Path2D();
    const cx = el.w / 2;
    const cy = el.h / 2;
    const reach = Math.hypot(el.w, el.h) / 2;
    // Çok büyük şekillerde çizgi sayısı sınırlı kalır.
    const gap = Math.max(5, el.strokeWidth * 4, reach / 300);
    const angles = el.fillStyle === 'cross' ? [HACHURE_ANGLE, HACHURE_ANGLE + Math.PI / 2] : [HACHURE_ANGLE];

    for (const angle of angles) {
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      for (let d = -reach; d <= reach; d += gap) {
        const half = Math.sqrt(Math.max(0, reach * reach - d * d));
        const x = cx - sin * d;
        const y = cy + cos * d;
        sketchLine(path, x - cos * half, y - sin * half, x + cos * half, y + sin * half, el.rough, rnd);
      }
    }
    return path;
  }

  function linePath(el, rnd) {
    const path = new Path2D();
    const pts = el.points;
    if (pts.length === 2) {
      sketchLine(path, pts[0][0], pts[0][1], pts[1][0], pts[1][1], el.rough, rnd);
    } else if (pts.length > 2) {
      addCurve(path, pts);
      if (el.rough > 0) {
        const size = el.rough * 1.2;
        addCurve(path, pts.map((p) => [p[0] + (rnd() * 2 - 1) * size, p[1] + (rnd() * 2 - 1) * size]));
      }
    }
    return path;
  }

  function arrowHead(el, rnd) {
    const path = new Path2D();
    const pts = sampleCurve(el.points);
    const tip = pts[pts.length - 1];
    let length = 0;
    for (let i = 1; i < pts.length; i += 1) {
      length += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    }
    const size = Math.min(18 + el.strokeWidth * 2, length / 2);
    let back = pts[0];
    for (let i = pts.length - 2; i >= 0; i -= 1) {
      if (Math.hypot(pts[i][0] - tip[0], pts[i][1] - tip[1]) >= size * 0.6) {
        back = pts[i];
        break;
      }
    }
    const angle = Math.atan2(tip[1] - back[1], tip[0] - back[0]);
    for (const side of [-1, 1]) {
      const a = angle + Math.PI + side * 0.36;
      sketchLine(path, tip[0] + Math.cos(a) * size, tip[1] + Math.sin(a) * size, tip[0], tip[1], el.rough, rnd);
    }
    return path;
  }

  // Serbest çizim: hıza (veya kalem basıncına) göre incelen dolu bir şerit.
  function freehand(el) {
    const path = new Path2D();
    const base = el.highlight ? el.strokeWidth * 8 : el.strokeWidth * 1.7;
    const pts = [];
    for (const p of el.points) {
      const last = pts[pts.length - 1];
      if (!last) {
        pts.push([p[0], p[1], p[2]]);
        continue;
      }
      const next = [last[0] + (p[0] - last[0]) * 0.6, last[1] + (p[1] - last[1]) * 0.6, p[2]];
      if (Math.hypot(next[0] - last[0], next[1] - last[1]) > 0.3) {
        pts.push(next);
      }
    }
    const end = el.points[el.points.length - 1];
    if (el.points.length > 1) {
      pts.push([end[0], end[1], end[2]]);
    }

    let pressure = 0.5;
    const radii = pts.map((p, i) => {
      if (el.highlight) {
        return base / 2;
      }
      if (p[2] > 0) {
        pressure += (p[2] - pressure) * 0.4;
      } else if (i > 0) {
        const speed = Math.min(1, Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) / (base * 4));
        pressure += (0.85 - speed * 0.6 - pressure) * 0.25;
      }
      const edge = pts.length > 6 ? Math.min(1, (Math.min(i, pts.length - 1 - i) + 2) / 5) : 1;
      return Math.max(0.4, base * (0.35 + pressure * 0.6) * edge);
    });

    pts.forEach(([x, y], i) => {
      const r = radii[i];
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, Math.PI * 2);
      if (i === 0) {
        return;
      }
      const [px, py] = pts[i - 1];
      const length = Math.hypot(x - px, y - py);
      if (length === 0) {
        return;
      }
      const nx = -(y - py) / length;
      const ny = (x - px) / length;
      const pr = radii[i - 1];
      // Daireyle aynı yönde sarılır; nonzero dolguda delik oluşmaz.
      path.moveTo(px - nx * pr, py - ny * pr);
      path.lineTo(x - nx * r, y - ny * r);
      path.lineTo(x + nx * r, y + ny * r);
      path.lineTo(px + nx * pr, py + ny * pr);
      path.closePath();
    });
    return path;
  }

  function build(el) {
    const rnd = random(el.seed);
    if (el.type === 'draw') {
      return { ribbon: freehand(el) };
    }
    // Çift geçişli el çizgisi kesikli desende üst üste biner; kesiklide tek geçiş kullanılır.
    const dashed = el.strokeStyle !== 'solid';
    if (el.type === 'line' || el.type === 'arrow') {
      return {
        stroke: linePath(dashed ? { ...el, rough: 0 } : el, rnd),
        head: el.type === 'arrow' && el.points.length > 1 ? arrowHead(el, rnd) : null
      };
    }
    return {
      clip: outline(el),
      stroke: roughOutline(dashed ? { ...el, rough: 0 } : el, rnd),
      hachure: el.fill !== 'transparent' && el.fillStyle !== 'solid' ? hachure(el, rnd) : null
    };
  }

  return { build, sampleCurve, diamondPoints };
})();
