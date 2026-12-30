/**
 * Halaman Skill Matrix — skala 0-5, Radar Chart, dan perbandingan antar bulan
 */

import { updateState } from '../store.js';
import { getTodayISO, formatDateID } from '../utils/date.js';
import { escapeHTML, uid } from '../utils/dom.js';
import { renderSkillRadarChart } from '../utils/charts.js';
import { showToast } from '../app.js';

let primarySnapId = null;
let compareSnapId = null;

export function renderSkillMatrixView(state) {
  const { areas, snapshots } = state.skillMatrix;
  const latestSnap = snapshots[snapshots.length - 1] || null;
  const firstSnap = snapshots.length > 1 ? snapshots[0] : null;

  const activePrimary = snapshots.find((s) => s.id === primarySnapId) || latestSnap;
  const activeCompare =
    compareSnapId === 'none'
      ? null
      : snapshots.find((s) => s.id === compareSnapId) || (firstSnap && firstSnap.id !== activePrimary?.id ? firstSnap : null);

  const sliderInputs = areas
    .map((area) => {
      const val = Number(activePrimary?.scores?.[area]) ?? 0;
      return `
        <div class="skill-slider-row">
          <div style="display:flex; justify-content:space-between; font-size:0.88rem; margin-bottom:0.25rem;">
            <label for="skill-${escapeHTML(area)}"><strong>${escapeHTML(area)}</strong></label>
            <span class="badge badge-accent" data-score-display="${escapeHTML(area)}">${val} / 5</span>
          </div>
          <input
            id="skill-${escapeHTML(area)}"
            name="skill_${escapeHTML(area)}"
            type="range"
            min="0"
            max="5"
            step="1"
            value="${val}"
            class="skill-range"
            data-area="${escapeHTML(area)}"
          />
        </div>
      `;
    })
    .join('');

  return `
    <div class="skill-matrix-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Skill Matrix</h2>
          <p class="page-subtitle">Nilai kemampuanmu (skala 0–5) setiap bulan dan bandingkan perkembangannya di Radar Chart.</p>
        </div>
      </div>

      <div class="grid-2" style="margin-bottom:1.25rem;">
        <section class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.75rem;">
            <h3 class="card-title" style="margin:0;">Radar Chart Perbandingan</h3>
          </div>
          <div class="grid-2" style="margin-bottom:0.85rem;">
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="snap-primary">Snapshot Utama (Cyan)</label>
              <select id="snap-primary" class="form-control">
                ${snapshots
                  .map(
                    (s) => `<option value="${escapeHTML(s.id)}" ${s.id === activePrimary?.id ? 'selected' : ''}>${escapeHTML(s.monthLabel)} (${formatDateID(s.date)})</option>`
                  )
                  .join('')}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="snap-compare">Pembanding (Kuning)</label>
              <select id="snap-compare" class="form-control">
                <option value="none" ${!activeCompare ? 'selected' : ''}>-- Tidak dibandingkan --</option>
                ${snapshots
                  .map(
                    (s) => `<option value="${escapeHTML(s.id)}" ${s.id === activeCompare?.id ? 'selected' : ''}>${escapeHTML(s.monthLabel)} (${formatDateID(s.date)})</option>`
                  )
                  .join('')}
              </select>
            </div>
          </div>

          ${renderSkillRadarChart(areas, activePrimary, activeCompare)}
        </section>

        <section class="card">
          <h3 class="card-title">Simpan Snapshot Bulan Baru</h3>
          <form id="skill-snapshot-form">
            <div class="grid-2">
              <div class="form-group">
                <label class="form-label" for="snap-label">Label Bulan</label>
                <input id="snap-label" name="monthLabel" class="form-control" placeholder="Contoh: Bulan 1" required />
              </div>
              <div class="form-group">
                <label class="form-label" for="snap-date">Tanggal</label>
                <input id="snap-date" name="date" type="date" class="form-control" value="${getTodayISO()}" required />
              </div>
            </div>

            <div class="stack-md" style="gap:0.6rem; margin-bottom:1rem;">
              ${sliderInputs}
            </div>

            <button type="submit" class="btn btn-primary">Simpan Snapshot Skill</button>
          </form>
        </section>
      </div>

      <section class="card">
        <h3 class="card-title">Riwayat Snapshot Bulanan</h3>
        <div class="stack-md">
          ${snapshots
            .map(
              (s, idx) => `
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; padding:0.65rem 0.85rem; background:var(--bg-elevated); border-radius:var(--radius-sm); border:1px solid var(--border);">
                <div>
                  <strong>${escapeHTML(s.monthLabel)}</strong>
                  <span style="font-size:0.8rem; color:var(--text-muted); margin-left:0.5rem;">${formatDateID(s.date)}</span>
                  <div style="font-size:0.8rem; color:var(--text-secondary); margin-top:0.2rem;">
                    ${areas.map((a) => `${escapeHTML(a)}: <strong>${Number(s.scores?.[a]) || 0}</strong>`).join(' • ')}
                  </div>
                </div>
                ${
                  idx > 0
                    ? `<button type="button" class="btn btn-danger btn-sm" data-action="delete-snap" data-id="${escapeHTML(s.id)}">Hapus</button>`
                    : `<span class="badge badge-muted">Baseline</span>`
                }
              </div>
            `
            )
            .join('')}
        </div>
      </section>
    </div>
  `;
}

export function bindSkillMatrixEvents(container, getState, rerender) {
  const root = container.querySelector('.skill-matrix-root');
  if (!root) return;

  root.querySelector('#snap-primary')?.addEventListener('change', (e) => {
    primarySnapId = e.target.value;
    rerender();
  });

  root.querySelector('#snap-compare')?.addEventListener('change', (e) => {
    compareSnapId = e.target.value;
    rerender();
  });

  root.querySelectorAll('.skill-range').forEach((input) => {
    input.addEventListener('input', () => {
      const area = input.dataset.area;
      const badge = root.querySelector(`[data-score-display="${area}"]`);
      if (badge) badge.textContent = `${input.value} / 5`;
    });
  });

  root.querySelector('#skill-snapshot-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const monthLabel = form.monthLabel.value.trim();
    const date = form.date.value;

    if (!monthLabel || !date) {
      showToast('Label bulan dan tanggal wajib diisi.', 'warning');
      return;
    }

    const scores = {};
    root.querySelectorAll('.skill-range').forEach((input) => {
      scores[input.dataset.area] = parseInt(input.value, 10) || 0;
    });

    const newId = uid('snap');
    const res = updateState((state) => {
      state.skillMatrix.snapshots.push({
        id: newId,
        monthLabel,
        date,
        scores,
      });
      return state;
    });

    if (res.ok) {
      primarySnapId = newId;
      showToast('Snapshot Skill Matrix berhasil disimpan.', 'success');
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action="delete-snap"]');
    if (!btn) return;
    const { id } = btn.dataset;
    if (!window.confirm('Hapus snapshot skill ini?')) return;

    const res = updateState((state) => {
      state.skillMatrix.snapshots = state.skillMatrix.snapshots.filter((s) => s.id !== id);
      return state;
    });
    if (primarySnapId === id) primarySnapId = null;
    if (compareSnapId === id) compareSnapId = null;
    showToast(res.ok ? 'Snapshot dihapus.' : res.error, res.ok ? 'success' : 'error');
    rerender();
  });
}
