/**
 * Utilitas rendering grafik SVG murni (tanpa dependensi eksternal)
 */

import { escapeHTML } from './dom.js';

/**
 * Render grafik batang vertikal sederhana untuk progres per fase
 */
export function renderPhaseProgressChart(phaseStats) {
  if (!phaseStats.length) {
    return '<p style="color:var(--text-muted); font-size:0.9rem;">Belum ada data fase untuk ditampilkan.</p>';
  }

  const width = 680;
  const height = 220;
  const padLeft = 34;
  const padRight = 14;
  const padTop = 20;
  const padBottom = 42;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const step = chartW / phaseStats.length;
  const barW = Math.min(34, step * 0.56);

  const gridLines = [0, 25, 50, 75, 100]
    .map((pct) => {
      const y = padTop + chartH - (pct / 100) * chartH;
      return `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3" />
        <text x="${padLeft - 6}" y="${y + 4}" text-anchor="end" font-size="10" fill="var(--text-muted)">${pct}%</text>
      `;
    })
    .join('');

  const bars = phaseStats
    .map((phase, idx) => {
      const barH = (phase.percent / 100) * chartH;
      const x = padLeft + idx * step + (step - barW) / 2;
      const y = padTop + chartH - barH;
      const shortLabel = escapeHTML(phase.monthLabel.replace('Bulan ', 'B'));

      return `
        <g>
          <rect x="${x}" y="${padTop}" width="${barW}" height="${chartH}" rx="4" fill="var(--bg-elevated)" />
          <rect x="${x}" y="${y}" width="${barW}" height="${Math.max(barH, 0)}" rx="4" fill="var(--accent)" />
          <text x="${x + barW / 2}" y="${padTop + chartH + 16}" text-anchor="middle" font-size="10.5" fill="var(--text-secondary)">${shortLabel}</text>
          <text x="${x + barW / 2}" y="${Math.max(y - 5, 12)}" text-anchor="middle" font-size="10" font-weight="600" fill="var(--text-primary)">${phase.percent}%</text>
        </g>
      `;
    })
    .join('');

  return `
    <div class="chart-scroll">
      <svg viewBox="0 0 ${width} ${height}" class="svg-chart" role="img" aria-label="Grafik persentase progres per fase">
        ${gridLines}
        ${bars}
      </svg>
    </div>
  `;
}

/**
 * Render Radar Chart SVG murni untuk Skill Matrix (skala 0-5)
 * Mendukung perbandingan 2 snapshot (primer vs pembanding)
 */
export function renderSkillRadarChart(areas, primarySnap, compareSnap = null) {
  if (!areas.length || !primarySnap) {
    return '<p style="color:var(--text-muted);">Belum ada data skill untuk ditampilkan.</p>';
  }

  const size = 380;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 128;
  const levels = 5;
  const count = areas.length;

  const pointAt = (index, value) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = (Math.max(0, Math.min(5, value)) / levels) * maxR;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  // Grid polygons (level 1..5)
  const rings = [];
  for (let lvl = 1; lvl <= levels; lvl += 1) {
    const pts = areas
      .map((_, i) => {
        const p = pointAt(i, lvl);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');
    rings.push(`<polygon points="${pts}" fill="none" stroke="var(--border-strong)" stroke-width="1" />`);
  }

  // Axis lines & labels
  const axes = areas
    .map((area, i) => {
      const outer = pointAt(i, levels);
      const labelPos = pointAt(i, levels + 0.95);
      const anchor =
        Math.abs(labelPos.x - cx) < 12 ? 'middle' : labelPos.x > cx ? 'start' : 'end';
      return `
        <line x1="${cx}" y1="${cy}" x2="${outer.x.toFixed(1)}" y2="${outer.y.toFixed(1)}" stroke="var(--border)" stroke-width="1" />
        <text x="${labelPos.x.toFixed(1)}" y="${(labelPos.y + 4).toFixed(1)}" text-anchor="${anchor}" font-size="11" font-weight="600" fill="var(--text-secondary)">${escapeHTML(area)}</text>
      `;
    })
    .join('');

  const buildPolygon = (snap, fill, stroke, dash = '') => {
    const pts = areas
      .map((area, i) => {
        const val = Number(snap.scores?.[area]) || 0;
        const p = pointAt(i, val);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(' ');
    return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ''} />`;
  };

  const comparePoly = compareSnap
    ? buildPolygon(compareSnap, 'rgba(245, 158, 11, 0.16)', 'var(--warning)', '5 3')
    : '';
  const primaryPoly = buildPolygon(primarySnap, 'rgba(6, 182, 212, 0.24)', 'var(--accent)');

  return `
    <div style="display:flex; flex-direction:column; align-items:center;">
      <svg viewBox="0 0 ${size} ${size}" style="width:100%; max-width:380px; height:auto;" role="img" aria-label="Radar Chart Skill Matrix">
        ${rings.join('')}
        ${axes}
        ${comparePoly}
        ${primaryPoly}
      </svg>
      <div style="display:flex; gap:1rem; flex-wrap:wrap; font-size:0.82rem; margin-top:0.35rem;">
        <span style="display:inline-flex; align-items:center; gap:0.35rem;">
          <span style="width:12px; height:12px; border-radius:2px; background:var(--accent); display:inline-block;"></span>
          ${escapeHTML(primarySnap.monthLabel)}
        </span>
        ${
          compareSnap
            ? `<span style="display:inline-flex; align-items:center; gap:0.35rem;">
                <span style="width:12px; height:12px; border-radius:2px; background:var(--warning); display:inline-block;"></span>
                ${escapeHTML(compareSnap.monthLabel)}
              </span>`
            : ''
        }
      </div>
    </div>
  `;
}
