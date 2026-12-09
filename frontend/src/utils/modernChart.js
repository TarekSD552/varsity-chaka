/**
 * Renders a modern, responsive SVG smooth-spline multi-series area chart
 * with subtle dashed gridlines, Y-axis ticks, gradient fills, and interactive hover tooltips.
 *
 * @param {HTMLElement} container
 * @param {Object} config
 * @param {string[]} config.labels
 * @param {Array<{name: string, color: string, data: number[]}>} config.series
 */
export function renderModernAreaChart(container, { labels = [], series = [] }) {
  if (!container) return;
  if (!labels.length || !series.length) {
    container.innerHTML = `<div style="text-align:center;color:var(--text-muted);font-size:0.82rem;padding:3rem 0;">No analytics data available.</div>`;
    return;
  }

  const safeLabels = labels.map((label) => escapeHtml(label));
  const safeSeries = series.map((item) => {
    const color = typeof item?.color === "string" && /^#[\da-f]{3,8}$/i.test(item.color)
      ? item.color
      : "#64748b";
    return {
      name: escapeHtml(item?.name || ""),
      color,
      data: Array.isArray(item?.data)
        ? item.data.map((value) => {
          const number = Number(value);
          return Number.isFinite(number) ? number : 0;
        })
        : [],
    };
  });

  const width = 620;
  const height = 185;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = safeSeries.flatMap((s) => s.data);
  const rawMax = Math.max(...allVals, 1);
  const maxVal = rawMax <= 4 ? 4 : Math.ceil(rawMax * 1.15);

  const count = safeLabels.length;
  const getX = (i) => (count === 1 ? padL + plotW / 2 : padL + (i / (count - 1)) * plotW);
  const getY = (val) => padT + plotH - (Math.max(0, val) / maxVal) * plotH;

  const uid = `mc-${Math.random().toString(36).slice(2, 8)}`;

  // Smooth Catmull-Rom / cubic bezier path builder
  function buildSmoothPath(pts) {
    if (!pts.length) return "";
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? i : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1];
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x.toFixed(1)} ${Math.min(padT + plotH, Math.max(padT, cp1y)).toFixed(1)}, ${cp2x.toFixed(1)} ${Math.min(padT + plotH, Math.max(padT, cp2y)).toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  // Horizontal gridlines (4 ticks)
  const ticks = [0, 0.33, 0.66, 1].map((r) => Math.round(r * maxVal));
  const uniqueTicks = [...new Set(ticks)];
  const gridLinesSvg = uniqueTicks
    .map((tickVal) => {
      const y = getY(tickVal).toFixed(1);
      return `
        <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="var(--border-subtle, #e2e8f0)" stroke-width="1" stroke-dasharray="3 3" opacity="0.75" />
        <text x="${padL - 8}" y="${Number(y) + 3.5}" text-anchor="end" fill="var(--text-muted, #64748b)" font-size="10" font-weight="600">${tickVal}</text>
      `;
    })
    .join("");

  // Gradients + Area + Line + Dots per series
  const defsSvg = safeSeries
    .map(
      (s, idx) => `
      <linearGradient id="${uid}-grad-${idx}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${s.color}" stop-opacity="0.26" />
        <stop offset="100%" stop-color="${s.color}" stop-opacity="0.01" />
      </linearGradient>
    `
    )
    .join("");

  const seriesSvg = safeSeries
    .map((s, sIdx) => {
      const pts = safeLabels.map((_, i) => ({
        x: getX(i),
        y: getY((s.data && s.data[i]) || 0),
        val: (s.data && s.data[i]) || 0,
      }));
      const linePath = buildSmoothPath(pts);
      const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

      const dotsSvg = pts
        .map(
          (p, i) => `
          <circle class="${uid}-dot-${i}" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="3.5" fill="#ffffff" stroke="${s.color}" stroke-width="2.2" style="transition: r 0.15s ease;" />
        `
        )
        .join("");

      return `
        <path d="${areaPath}" fill="url(#${uid}-grad-${sIdx})" />
        <path d="${linePath}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
        ${dotsSvg}
      `;
    })
    .join("");

  // X-axis labels + interactive hover hit-zones
  const colW = count > 1 ? plotW / (count - 1) : plotW;
  const xLabelsSvg = safeLabels
    .map((lbl, i) => {
      const x = getX(i).toFixed(1);
      const isLast = i === count - 1;
      return `<text x="${x}" y="${height - 6}" text-anchor="middle" fill="${isLast ? "var(--text-main, #0f172a)" : "var(--text-muted, #64748b)"}" font-size="10.5" font-weight="${isLast ? "700" : "600"}">${lbl}</text>`;
    })
    .join("");

  const hoverZonesSvg = safeLabels
    .map((_, i) => {
      const cx = getX(i);
      const rx = Math.max(padL, cx - colW / 2);
      const rw = Math.min(colW, width - padR - rx);
      return `
        <line id="${uid}-guide-${i}" x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(1)}" y2="${padT + plotH}" stroke="var(--text-muted, #94a3b8)" stroke-width="1" stroke-dasharray="3 3" opacity="0" style="pointer-events:none;transition:opacity 0.15s ease;" />
        <rect class="${uid}-hover-col" data-idx="${i}" x="${rx.toFixed(1)}" y="${padT}" width="${Math.max(16, rw).toFixed(1)}" height="${plotH}" fill="transparent" style="cursor:pointer;" />
      `;
    })
    .join("");

  container.innerHTML = `
    <div style="position: relative; width: 100%; height: 100%; min-height: 185px;">
      <svg viewBox="0 0 ${width} ${height}" preserveAspectRatio="none" style="width: 100%; height: 100%; overflow: visible; display: block;">
        <defs>${defsSvg}</defs>
        ${gridLinesSvg}
        ${seriesSvg}
        ${xLabelsSvg}
        ${hoverZonesSvg}
      </svg>
      <div id="${uid}-tooltip" style="display:none; position:absolute; top:4px; left:50%; transform:translateX(-50%); background:rgba(15,23,42,0.92); color:#fff; padding:0.45rem 0.7rem; border-radius:8px; font-size:0.74rem; pointer-events:none; z-index:10; box-shadow:0 8px 20px rgba(0,0,0,0.18); white-space:nowrap; backdrop-filter:blur(6px);"></div>
    </div>
  `;

  const tooltip = document.getElementById(`${uid}-tooltip`);
  container.querySelectorAll(`.${uid}-hover-col`).forEach((rect) => {
    const idx = Number(rect.getAttribute("data-idx"));
    rect.addEventListener("mouseenter", () => {
      const guide = document.getElementById(`${uid}-guide-${idx}`);
      if (guide) guide.setAttribute("opacity", "0.65");
      container.querySelectorAll(`.${uid}-dot-${idx}`).forEach((dot) => dot.setAttribute("r", "5.5"));

      if (tooltip) {
        const rows = safeSeries
          .map(
            (s) => `
            <span style="display:inline-flex;align-items:center;gap:4px;margin-left:8px;">
              <span style="width:7px;height:7px;border-radius:50%;background:${s.color};display:inline-block;"></span>
              <span style="opacity:0.85;">${s.name}:</span>
              <strong>${s.data[idx] ?? 0}</strong>
            </span>
          `
          )
          .join("");
        tooltip.innerHTML = `<strong style="color:#38bdf8;">${safeLabels[idx]}</strong>${rows}`;
        const pct = count > 1 ? Math.min(82, Math.max(18, (idx / (count - 1)) * 100)) : 50;
        tooltip.style.left = `${pct}%`;
        tooltip.style.display = "block";
      }
    });

    rect.addEventListener("mouseleave", () => {
      const guide = document.getElementById(`${uid}-guide-${idx}`);
      if (guide) guide.setAttribute("opacity", "0");
      container.querySelectorAll(`.${uid}-dot-${idx}`).forEach((dot) => dot.setAttribute("r", "3.5"));
      if (tooltip) tooltip.style.display = "none";
    });
  });
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
