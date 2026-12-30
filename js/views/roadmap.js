/**
 * Halaman Roadmap 12 Bulan — Fase -> Minggu -> Task (CRUD penuh + filter)
 */

import { updateState } from '../store.js';
import { escapeHTML, safeURL, uid } from '../utils/dom.js';
import { showToast } from '../app.js';

const STATUS_META = {
  belum: { label: 'Belum', badge: 'badge-muted' },
  sedang: { label: 'Sedang', badge: 'badge-warning' },
  selesai: { label: 'Selesai', badge: 'badge-success' },
};

let activeFilter = 'semua';

function getPhaseStats(phase) {
  let total = 0;
  let done = 0;
  phase.weeks.forEach((w) => {
    w.tasks.forEach((t) => {
      total += 1;
      if (t.status === 'selesai') done += 1;
    });
  });
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  return { total, done, percent };
}

export function renderRoadmapView(state) {
  const { roadmap, settings } = state;

  const phasesHTML = roadmap.length
    ? roadmap
        .map((phase, pIdx) => {
          const stats = getPhaseStats(phase);
          const weeksHTML = phase.weeks.length
            ? phase.weeks
                .map((week) => {
                  const filteredTasks = week.tasks.filter(
                    (t) => activeFilter === 'semua' || t.status === activeFilter
                  );

                  const tasksHTML = filteredTasks.length
                    ? filteredTasks
                        .map((task) => {
                          const meta = STATUS_META[task.status] || STATUS_META.belum;
                          const link = safeURL(task.url);
                          return `
                            <div class="task-row" data-task-id="${escapeHTML(task.id)}">
                              <div class="task-main">
                                <div class="task-top">
                                  <select
                                    class="status-select ${meta.badge}"
                                    data-action="change-status"
                                    data-phase-id="${escapeHTML(phase.id)}"
                                    data-week-id="${escapeHTML(week.id)}"
                                    data-task-id="${escapeHTML(task.id)}"
                                    aria-label="Status task ${escapeHTML(task.title)}"
                                  >
                                    <option value="belum" ${task.status === 'belum' ? 'selected' : ''}>Belum</option>
                                    <option value="sedang" ${task.status === 'sedang' ? 'selected' : ''}>Sedang</option>
                                    <option value="selesai" ${task.status === 'selesai' ? 'selected' : ''}>Selesai</option>
                                  </select>
                                  <span class="task-title ${task.status === 'selesai' ? 'task-done' : ''}">${escapeHTML(task.title)}</span>
                                </div>
                                <div class="task-meta">
                                  <span>Estimasi: <strong>${Number(task.hours) || 0} jam</strong></span>
                                  ${link ? `<a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer">Sumber Belajar ↗</a>` : ''}
                                  ${task.notes ? `<span class="task-note">Catatan: ${escapeHTML(task.notes)}</span>` : ''}
                                </div>
                              </div>
                              <div class="task-actions">
                                <button type="button" class="btn btn-secondary btn-sm" data-action="edit-task" data-phase-id="${escapeHTML(phase.id)}" data-week-id="${escapeHTML(week.id)}" data-task-id="${escapeHTML(task.id)}">Edit</button>
                                <button type="button" class="btn btn-danger btn-sm" data-action="delete-task" data-phase-id="${escapeHTML(phase.id)}" data-week-id="${escapeHTML(week.id)}" data-task-id="${escapeHTML(task.id)}">Hapus</button>
                              </div>
                            </div>
                          `;
                        })
                        .join('')
                    : `<p style="color:var(--text-muted); font-size:0.86rem; margin:0.4rem 0;">Tidak ada task pada filter "${activeFilter}".</p>`;

                  return `
                    <div class="week-block">
                      <div class="week-header">
                        <h4 class="week-title">${escapeHTML(week.title)}</h4>
                        <div class="week-actions">
                          <button type="button" class="btn btn-secondary btn-sm" data-action="add-task" data-phase-id="${escapeHTML(phase.id)}" data-week-id="${escapeHTML(week.id)}">+ Task</button>
                          <button type="button" class="btn btn-danger btn-sm" data-action="delete-week" data-phase-id="${escapeHTML(phase.id)}" data-week-id="${escapeHTML(week.id)}">Hapus Minggu</button>
                        </div>
                      </div>
                      <div class="task-list">
                        ${tasksHTML}
                      </div>
                    </div>
                  `;
                })
                .join('')
            : `<p style="color:var(--text-muted); font-size:0.88rem;">Belum ada minggu di fase ini.</p>`;

          return `
            <details class="card phase-card" ${pIdx === 0 ? 'open' : ''}>
              <summary class="phase-summary">
                <div class="phase-summary-left">
                  <span class="badge badge-accent">${escapeHTML(phase.monthLabel)}</span>
                  <div>
                    <strong class="phase-heading">${escapeHTML(phase.title)}</strong>
                    <div class="phase-desc">${escapeHTML(phase.description || '')}</div>
                  </div>
                </div>
                <div class="phase-summary-right">
                  <span class="badge ${stats.percent === 100 ? 'badge-success' : 'badge-muted'}">${stats.done}/${stats.total} (${stats.percent}%)</span>
                </div>
              </summary>
              <div class="phase-body">
                <div class="phase-toolbar">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="add-week" data-phase-id="${escapeHTML(phase.id)}">+ Tambah Minggu</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-action="edit-phase" data-phase-id="${escapeHTML(phase.id)}">Edit Fase</button>
                  <button type="button" class="btn btn-danger btn-sm" data-action="delete-phase" data-phase-id="${escapeHTML(phase.id)}">Hapus Fase</button>
                </div>
                <div class="stack-md">
                  ${weeksHTML}
                </div>
              </div>
            </details>
          `;
        })
        .join('')
    : `
      <div class="empty-state">
        <h3>Roadmap Masih Kosong</h3>
        <p>Tambahkan fase belajar pertamamu untuk mulai melacak progres.</p>
      </div>
    `;

  return `
    <div class="roadmap-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Roadmap ${Number(settings.durationMonths) || 12} Bulan</h2>
          <p class="page-subtitle">Fase → Minggu → Task. Ubah status langsung atau tambah/edit sesuai ritme belajarmu.</p>
        </div>
        <button id="btn-add-phase" type="button" class="btn btn-primary">+ Tambah Fase</button>
      </div>

      <div class="filter-bar" style="margin-bottom: 1rem;">
        <span style="font-size:0.86rem; color:var(--text-secondary);">Filter Status:</span>
        ${['semua', 'belum', 'sedang', 'selesai']
          .map(
            (f) => `
            <button
              type="button"
              class="btn btn-sm ${activeFilter === f ? 'btn-primary' : 'btn-secondary'}"
              data-filter="${f}"
            >
              ${f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          `
          )
          .join('')}
      </div>

      <div id="roadmap-form-modal" class="card" style="display:none; margin-bottom:1.25rem; border-color:var(--accent);"></div>

      <div class="stack-md">
        ${phasesHTML}
      </div>
    </div>
  `;
}

function showInlineForm(container, title, fieldsHTML, onSubmit) {
  const modal = container.querySelector('#roadmap-form-modal');
  if (!modal) return;
  modal.style.display = 'block';
  modal.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
      <h3 class="card-title" style="margin:0;">${escapeHTML(title)}</h3>
      <button type="button" id="close-roadmap-modal" class="btn btn-secondary btn-sm">Batal</button>
    </div>
    <form id="roadmap-inline-form">
      ${fieldsHTML}
      <div style="display:flex; gap:0.5rem;">
        <button type="submit" class="btn btn-primary">Simpan</button>
      </div>
    </form>
  `;
  modal.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

  modal.querySelector('#close-roadmap-modal')?.addEventListener('click', () => {
    modal.style.display = 'none';
    modal.innerHTML = '';
  });

  modal.querySelector('#roadmap-inline-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    onSubmit(modal);
  });
}

export function bindRoadmapEvents(container, getState, rerender) {
  const root = container.querySelector('.roadmap-root');
  if (!root) return;

  root.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.filter;
      rerender();
    });
  });

  root.querySelector('#btn-add-phase')?.addEventListener('click', () => {
    showInlineForm(
      root,
      'Tambah Fase Baru',
      `
        <div class="grid-2">
          <div class="form-group">
            <label class="form-label">Label Bulan</label>
            <input name="monthLabel" class="form-control" placeholder="Contoh: Bulan 13" required />
          </div>
          <div class="form-group">
            <label class="form-label">Judul Fase</label>
            <input name="title" class="form-control" placeholder="Contoh: Cloud Security Dasar" required />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Deskripsi Singkat</label>
          <input name="description" class="form-control" placeholder="Opsional" />
        </div>
      `,
      (modal) => {
        const monthLabel = modal.querySelector('[name="monthLabel"]').value.trim();
        const title = modal.querySelector('[name="title"]').value.trim();
        const description = modal.querySelector('[name="description"]').value.trim();
        if (!monthLabel || !title) {
          showToast('Label bulan dan judul fase wajib diisi.', 'warning');
          return;
        }
        const res = updateState((state) => {
          state.roadmap.push({
            id: uid('phase'),
            monthLabel,
            title,
            description,
            weeks: [],
          });
          return state;
        });
        showToast(res.ok ? 'Fase baru ditambahkan.' : res.error, res.ok ? 'success' : 'error');
        rerender();
      }
    );
  });

  root.addEventListener('change', (e) => {
    const select = e.target.closest('[data-action="change-status"]');
    if (!select) return;
    const { phaseId, weekId, taskId } = select.dataset;
    const nextStatus = select.value;

    const res = updateState((state) => {
      const phase = state.roadmap.find((p) => p.id === phaseId);
      const week = phase?.weeks.find((w) => w.id === weekId);
      const task = week?.tasks.find((t) => t.id === taskId);
      if (task) task.status = nextStatus;
      return state;
    });
    if (!res.ok) showToast(res.error, 'error');
    rerender();
  });

  root.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const { action, phaseId, weekId, taskId } = btn.dataset;
    const state = getState();
    const phase = state.roadmap.find((p) => p.id === phaseId);

    if (action === 'edit-phase' && phase) {
      showInlineForm(
        container,
        `Edit Fase: ${phase.monthLabel}`,
        `
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Label Bulan</label>
              <input name="monthLabel" class="form-control" value="${escapeHTML(phase.monthLabel)}" required />
            </div>
            <div class="form-group">
              <label class="form-label">Judul Fase</label>
              <input name="title" class="form-control" value="${escapeHTML(phase.title)}" required />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi</label>
            <input name="description" class="form-control" value="${escapeHTML(phase.description || '')}" />
          </div>
        `,
        (modal) => {
          const monthLabel = modal.querySelector('[name="monthLabel"]').value.trim();
          const title = modal.querySelector('[name="title"]').value.trim();
          const description = modal.querySelector('[name="description"]').value.trim();
          updateState((s) => {
            const target = s.roadmap.find((p) => p.id === phaseId);
            if (target) {
              target.monthLabel = monthLabel;
              target.title = title;
              target.description = description;
            }
            return s;
          });
          showToast('Fase diperbarui.', 'success');
          rerender();
        }
      );
    } else if (action === 'delete-phase' && phase) {
      if (!window.confirm(`Hapus fase "${phase.monthLabel} — ${phase.title}" beserta seluruh task di dalamnya?`)) return;
      updateState((s) => {
        s.roadmap = s.roadmap.filter((p) => p.id !== phaseId);
        return s;
      });
      showToast('Fase dihapus.', 'success');
      rerender();
    } else if (action === 'add-week' && phase) {
      showInlineForm(
        container,
        `Tambah Minggu ke ${phase.monthLabel}`,
        `
          <div class="form-group">
            <label class="form-label">Judul Minggu</label>
            <input name="title" class="form-control" placeholder="Contoh: Minggu 5: Review & Latihan" required />
          </div>
        `,
        (modal) => {
          const title = modal.querySelector('[name="title"]').value.trim();
          if (!title) return;
          updateState((s) => {
            const target = s.roadmap.find((p) => p.id === phaseId);
            target?.weeks.push({ id: uid('week'), title, tasks: [] });
            return s;
          });
          showToast('Minggu baru ditambahkan.', 'success');
          rerender();
        }
      );
    } else if (action === 'delete-week' && phase) {
      if (!window.confirm('Hapus minggu ini beserta task di dalamnya?')) return;
      updateState((s) => {
        const target = s.roadmap.find((p) => p.id === phaseId);
        if (target) target.weeks = target.weeks.filter((w) => w.id !== weekId);
        return s;
      });
      showToast('Minggu dihapus.', 'success');
      rerender();
    } else if (action === 'add-task' && phase) {
      showInlineForm(
        container,
        'Tambah Task Baru',
        `
          <div class="form-group">
            <label class="form-label">Judul Task</label>
            <input name="title" class="form-control" placeholder="Contoh: Latihan analisis PCAP DNS tunneling" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Estimasi Jam</label>
              <input name="hours" type="number" min="0.5" step="0.5" value="2" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label">Link Sumber Belajar (https://...)</label>
              <input name="url" type="url" class="form-control" placeholder="https://..." />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Catatan (Opsional)</label>
            <input name="notes" class="form-control" placeholder="Catatan singkat..." />
          </div>
        `,
        (modal) => {
          const title = modal.querySelector('[name="title"]').value.trim();
          const hours = parseFloat(modal.querySelector('[name="hours"]').value) || 1;
          const url = modal.querySelector('[name="url"]').value.trim();
          const notes = modal.querySelector('[name="notes"]').value.trim();
          if (!title) return;
          updateState((s) => {
            const targetW = s.roadmap.find((p) => p.id === phaseId)?.weeks.find((w) => w.id === weekId);
            targetW?.tasks.push({ id: uid('task'), title, status: 'belum', hours, url, notes });
            return s;
          });
          showToast('Task baru ditambahkan.', 'success');
          rerender();
        }
      );
    } else if (action === 'edit-task' && phase) {
      const week = phase.weeks.find((w) => w.id === weekId);
      const task = week?.tasks.find((t) => t.id === taskId);
      if (!task) return;

      showInlineForm(
        container,
        'Edit Task',
        `
          <div class="form-group">
            <label class="form-label">Judul Task</label>
            <input name="title" class="form-control" value="${escapeHTML(task.title)}" required />
          </div>
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label">Estimasi Jam</label>
              <input name="hours" type="number" min="0.5" step="0.5" value="${Number(task.hours) || 1}" class="form-control" required />
            </div>
            <div class="form-group">
              <label class="form-label">Link Sumber Belajar (https://...)</label>
              <input name="url" type="url" class="form-control" value="${escapeHTML(task.url || '')}" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Catatan</label>
            <input name="notes" class="form-control" value="${escapeHTML(task.notes || '')}" />
          </div>
        `,
        (modal) => {
          const title = modal.querySelector('[name="title"]').value.trim();
          const hours = parseFloat(modal.querySelector('[name="hours"]').value) || 1;
          const url = modal.querySelector('[name="url"]').value.trim();
          const notes = modal.querySelector('[name="notes"]').value.trim();
          updateState((s) => {
            const targetT = s.roadmap
              .find((p) => p.id === phaseId)
              ?.weeks.find((w) => w.id === weekId)
              ?.tasks.find((t) => t.id === taskId);
            if (targetT) {
              targetT.title = title;
              targetT.hours = hours;
              targetT.url = url;
              targetT.notes = notes;
            }
            return s;
          });
          showToast('Task diperbarui.', 'success');
          rerender();
        }
      );
    } else if (action === 'delete-task' && phase) {
      if (!window.confirm('Hapus task ini?')) return;
      updateState((s) => {
        const targetW = s.roadmap.find((p) => p.id === phaseId)?.weeks.find((w) => w.id === weekId);
        if (targetW) targetW.tasks = targetW.tasks.filter((t) => t.id !== taskId);
        return s;
      });
      showToast('Task dihapus.', 'success');
      rerender();
    }
  });
}
