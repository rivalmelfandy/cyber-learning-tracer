/**
 * Halaman Daily Log — catat tanggal, durasi, topik, dan refleksi harian
 */

import { updateState } from '../store.js';
import { getTodayISO, formatDateID } from '../utils/date.js';
import { escapeHTML, uid } from '../utils/dom.js';
import { showToast } from '../app.js';

let editingId = null;

export function renderDailyLogView(state) {
  const logs = [...state.dailyLogs].sort((a, b) => (a.date < b.date ? 1 : -1));
  const editingLog = editingId ? state.dailyLogs.find((l) => l.id === editingId) : null;
  const totalHours = logs.reduce((sum, l) => sum + (Number(l.hours) || 0), 0);

  const listHTML = logs.length
    ? logs
        .map(
          (log) => `
          <article class="card" style="padding:1rem 1.15rem;">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;">
              <div>
                <div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                  <span class="badge badge-accent">${formatDateID(log.date)}</span>
                  <span class="badge badge-muted">${Number(log.hours) || 0} jam</span>
                </div>
                <h4 style="margin:0.45rem 0 0.25rem; font-size:1rem;">${escapeHTML(log.topic)}</h4>
              </div>
              <div style="display:flex; gap:0.4rem;">
                <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHTML(log.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHTML(log.id)}">Hapus</button>
              </div>
            </div>
            <div class="grid-2" style="margin-top:0.65rem; gap:0.75rem;">
              <div style="background:var(--bg-elevated); padding:0.65rem 0.8rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
                <div style="font-size:0.76rem; color:var(--text-muted); font-weight:600; text-transform:uppercase;">Apa yang saya pelajari</div>
                <div style="font-size:0.88rem; margin-top:0.2rem; white-space:pre-wrap;">${escapeHTML(log.learned)}</div>
              </div>
              <div style="background:var(--bg-elevated); padding:0.65rem 0.8rem; border-radius:var(--radius-sm); border:1px solid var(--border);">
                <div style="font-size:0.76rem; color:var(--text-muted); font-weight:600; text-transform:uppercase;">Apa yang masih bingung</div>
                <div style="font-size:0.88rem; margin-top:0.2rem; white-space:pre-wrap;">${escapeHTML(log.confused || 'Tidak ada catatan kebingungan.')}</div>
              </div>
            </div>
          </article>
        `
        )
        .join('')
    : `
      <div class="empty-state">
        <h3>Belum Ada Daily Log</h3>
        <p>Mulai catat sesi belajarmu hari ini untuk membangun streak harian dan melacak jam belajar.</p>
      </div>
    `;

  return `
    <div class="daily-log-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Daily Log</h2>
          <p class="page-subtitle">Total tercatat: <strong>${logs.length} sesi</strong> (${totalHours.toFixed(1)} jam belajar).</p>
        </div>
      </div>

      <section class="card" style="margin-bottom:1.25rem;">
        <h3 class="card-title">${editingLog ? 'Edit Daily Log' : 'Catat Sesi Belajar'}</h3>
        <form id="daily-log-form">
          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="dl-date">Tanggal</label>
              <input id="dl-date" name="date" type="date" class="form-control" value="${escapeHTML(editingLog?.date || getTodayISO())}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="dl-hours">Durasi (Jam)</label>
              <input id="dl-hours" name="hours" type="number" min="0.25" max="24" step="0.25" class="form-control" value="${editingLog ? Number(editingLog.hours) : 1.5}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="dl-topic">Topik Utama</label>
              <input id="dl-topic" name="topic" class="form-control" placeholder="Contoh: Subnetting IPv4 & Wireshark" value="${escapeHTML(editingLog?.topic || '')}" required />
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="dl-learned">Apa yang saya pelajari</label>
              <textarea id="dl-learned" name="learned" class="form-control" placeholder="Ringkas poin penting yang kamu pahami hari ini..." required>${escapeHTML(editingLog?.learned || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="dl-confused">Apa yang masih bingung (Opsional)</label>
              <textarea id="dl-confused" name="confused" class="form-control" placeholder="Catat konsep yang masih perlu diulang atau ditanyakan...">${escapeHTML(editingLog?.confused || '')}</textarea>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">${editingLog ? 'Simpan Perubahan' : 'Simpan Daily Log'}</button>
            ${editingLog ? '<button type="button" id="dl-cancel-edit" class="btn btn-secondary">Batal Edit</button>' : ''}
          </div>
        </form>
      </section>

      <div class="stack-md">
        ${listHTML}
      </div>
    </div>
  `;
}

export function bindDailyLogEvents(container, getState, rerender) {
  const root = container.querySelector('.daily-log-root');
  if (!root) return;

  root.querySelector('#daily-log-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const date = form.date.value;
    const hours = parseFloat(form.hours.value);
    const topic = form.topic.value.trim();
    const learned = form.learned.value.trim();
    const confused = form.confused.value.trim();

    if (!date || Number.isNaN(hours) || hours <= 0 || !topic || !learned) {
      showToast('Tanggal, durasi valid, topik, dan apa yang dipelajari wajib diisi.', 'warning');
      return;
    }

    const res = updateState((state) => {
      if (editingId) {
        const target = state.dailyLogs.find((l) => l.id === editingId);
        if (target) {
          target.date = date;
          target.hours = hours;
          target.topic = topic;
          target.learned = learned;
          target.confused = confused;
        }
      } else {
        state.dailyLogs.push({
          id: uid('dl'),
          date,
          hours,
          topic,
          learned,
          confused,
        });
      }
      return state;
    });

    if (res.ok) {
      showToast(editingId ? 'Daily Log diperbarui.' : 'Daily Log tersimpan.', 'success');
      editingId = null;
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.querySelector('#dl-cancel-edit')?.addEventListener('click', () => {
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
      if (!window.confirm('Hapus catatan Daily Log ini?')) return;
      const res = updateState((state) => {
        state.dailyLogs = state.dailyLogs.filter((l) => l.id !== id);
        return state;
      });
      if (editingId === id) editingId = null;
      showToast(res.ok ? 'Daily Log dihapus.' : res.error, res.ok ? 'success' : 'error');
      rerender();
    }
  });
}
