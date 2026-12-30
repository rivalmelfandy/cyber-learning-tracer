/**
 * Halaman Weekly Review — refleksi mingguan + pengingat backup JSON mingguan
 */

import { updateState, exportStateJSON } from '../store.js';
import { getTodayISO, formatDateID } from '../utils/date.js';
import { escapeHTML, uid } from '../utils/dom.js';
import { showToast } from '../app.js';

let editingId = null;

export function renderWeeklyReviewView(state) {
  const reviews = [...state.weeklyReviews].sort((a, b) => (a.weekDate < b.weekDate ? 1 : -1));
  const editing = editingId ? state.weeklyReviews.find((r) => r.id === editingId) : null;

  const listHTML = reviews.length
    ? reviews
        .map(
          (rev) => `
          <article class="card" style="padding:1rem 1.15rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;">
              <div>
                <span class="badge badge-accent">${escapeHTML(rev.weekLabel)}</span>
                <span style="font-size:0.8rem; color:var(--text-muted); margin-left:0.4rem;">${formatDateID(rev.weekDate)}</span>
              </div>
              <div style="display:flex; gap:0.4rem;">
                <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHTML(rev.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHTML(rev.id)}">Hapus</button>
              </div>
            </div>
            <div class="grid-3" style="margin-top:0.75rem; gap:0.75rem;">
              <div style="background:var(--bg-elevated); padding:0.7rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
                <div style="font-size:0.76rem; color:var(--success); font-weight:600; text-transform:uppercase;">Target Tercapai</div>
                <div style="font-size:0.88rem; margin-top:0.25rem; white-space:pre-wrap;">${escapeHTML(rev.achieved)}</div>
              </div>
              <div style="background:var(--bg-elevated); padding:0.7rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
                <div style="font-size:0.76rem; color:var(--warning); font-weight:600; text-transform:uppercase;">Hambatan</div>
                <div style="font-size:0.88rem; margin-top:0.25rem; white-space:pre-wrap;">${escapeHTML(rev.blockers || '-')}</div>
              </div>
              <div style="background:var(--bg-elevated); padding:0.7rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
                <div style="font-size:0.76rem; color:var(--accent); font-weight:600; text-transform:uppercase;">Rencana Minggu Depan</div>
                <div style="font-size:0.88rem; margin-top:0.25rem; white-space:pre-wrap;">${escapeHTML(rev.nextPlan)}</div>
              </div>
            </div>
          </article>
        `
        )
        .join('')
    : `
      <div class="empty-state">
        <h3>Belum Ada Weekly Review</h3>
        <p>Evaluasi belajarmu setiap akhir minggu untuk melihat progres nyata dan menyesuaikan target.</p>
      </div>
    `;

  return `
    <div class="weekly-review-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Weekly Review</h2>
          <p class="page-subtitle">Refleksi rutin mingguan untuk mengevaluasi pencapaian dan hambatan.</p>
        </div>
      </div>

      <div class="alert alert-info" style="margin-bottom:1.15rem; justify-content:space-between; flex-wrap:wrap; align-items:center;">
        <div>
          <strong>Pengingat Backup Mingguan:</strong> Setelah mengisi Weekly Review, jangan lupa unduh salinan data (<code>Export JSON</code>) agar seluruh progresmu aman!
        </div>
        <button id="btn-weekly-export" type="button" class="btn btn-primary btn-sm">Export Backup JSON</button>
      </div>

      <section class="card" style="margin-bottom:1.25rem;">
        <h3 class="card-title">${editing ? 'Edit Weekly Review' : 'Form Refleksi Mingguan'}</h3>
        <form id="weekly-review-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="wr-label">Label Minggu</label>
              <input id="wr-label" name="weekLabel" class="form-control" placeholder="Contoh: Minggu 1 (Networking Dasar)" value="${escapeHTML(editing?.weekLabel || '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="wr-date">Tanggal Review</label>
              <input id="wr-date" name="weekDate" type="date" class="form-control" value="${escapeHTML(editing?.weekDate || getTodayISO())}" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="wr-achieved">Target Tercapai</label>
            <textarea id="wr-achieved" name="achieved" class="form-control" placeholder="Apa saja target atau lab yang berhasil diselesaikan minggu ini?" required>${escapeHTML(editing?.achieved || '')}</textarea>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="wr-blockers">Hambatan (Opsional)</label>
              <textarea id="wr-blockers" name="blockers" class="form-control" placeholder="Kendala teknis, waktu, atau materi yang sulit...">${escapeHTML(editing?.blockers || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="wr-next">Rencana Minggu Depan</label>
              <textarea id="wr-next" name="nextPlan" class="form-control" placeholder="Fokus utama untuk 7 hari ke depan..." required>${escapeHTML(editing?.nextPlan || '')}</textarea>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">${editing ? 'Simpan Perubahan' : 'Simpan Weekly Review'}</button>
            ${editing ? '<button type="button" id="wr-cancel-edit" class="btn btn-secondary">Batal Edit</button>' : ''}
          </div>
        </form>
      </section>

      <div class="stack-md">
        ${listHTML}
      </div>
    </div>
  `;
}

export function bindWeeklyReviewEvents(container, getState, rerender) {
  const root = container.querySelector('.weekly-review-root');
  if (!root) return;

  root.querySelector('#btn-weekly-export')?.addEventListener('click', () => {
    exportStateJSON();
    showToast('Backup JSON mingguan berhasil diunduh.', 'success');
  });

  root.querySelector('#weekly-review-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const weekLabel = form.weekLabel.value.trim();
    const weekDate = form.weekDate.value;
    const achieved = form.achieved.value.trim();
    const blockers = form.blockers.value.trim();
    const nextPlan = form.nextPlan.value.trim();

    if (!weekLabel || !weekDate || !achieved || !nextPlan) {
      showToast('Label minggu, tanggal, target tercapai, dan rencana minggu depan wajib diisi.', 'warning');
      return;
    }

    const res = updateState((state) => {
      if (editingId) {
        const target = state.weeklyReviews.find((r) => r.id === editingId);
        if (target) {
          target.weekLabel = weekLabel;
          target.weekDate = weekDate;
          target.achieved = achieved;
          target.blockers = blockers;
          target.nextPlan = nextPlan;
        }
      } else {
        state.weeklyReviews.push({
          id: uid('wr'),
          weekLabel,
          weekDate,
          achieved,
          blockers,
          nextPlan,
        });
      }
      return state;
    });

    if (res.ok) {
      showToast(editingId ? 'Weekly Review diperbarui.' : 'Weekly Review tersimpan.', 'success');
      editingId = null;
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.querySelector('#wr-cancel-edit')?.addEventListener('click', () => {
    editingId = null;
    rerender();
  });

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, id } = btn.dataset;

    if (action === 'edit') {
      editingId = id;
      rerender();
      return;
    }

    if (action === 'delete') {
      if (!window.confirm('Hapus catatan Weekly Review ini?')) return;
      const res = updateState((state) => {
        state.weeklyReviews = state.weeklyReviews.filter((r) => r.id !== id);
        return state;
      });
      if (editingId === id) editingId = null;
      showToast(res.ok ? 'Weekly Review dihapus.' : res.error, res.ok ? 'success' : 'error');
      rerender();
    }
  });
}
