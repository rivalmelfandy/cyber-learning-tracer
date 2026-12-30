/**
 * Halaman Portofolio & Write-up — daftar proyek Home Lab, script, dan write-up publik
 */

import { updateState } from '../store.js';
import { getTodayISO, formatDateID } from '../utils/date.js';
import { escapeHTML, safeURL, uid } from '../utils/dom.js';
import { showToast } from '../app.js';

let editingId = null;

export function renderPortfolioView(state) {
  const editing = editingId ? state.portfolio.find((p) => p.id === editingId) : null;
  const items = [...state.portfolio].sort((a, b) => (a.date < b.date ? 1 : -1));

  const listHTML = items.length
    ? items
        .map((item) => {
          const link = safeURL(item.url);
          const tools = Array.isArray(item.tools) ? item.tools : [];
          return `
            <article class="card">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;">
                <div>
                  <span style="font-size:0.8rem; color:var(--text-muted);">${formatDateID(item.date)}</span>
                  <h4 style="margin:0.2rem 0 0.35rem; font-size:1.05rem;">${escapeHTML(item.title)}</h4>
                </div>
                <div style="display:flex; gap:0.4rem;">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHTML(item.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHTML(item.id)}">Hapus</button>
                </div>
              </div>
              <p style="margin:0.25rem 0 0.75rem; color:var(--text-secondary); font-size:0.9rem;">${escapeHTML(item.summary)}</p>
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem;">
                <div style="display:flex; gap:0.35rem; flex-wrap:wrap;">
                  ${tools.map((t) => `<span class="badge badge-muted">${escapeHTML(t)}</span>`).join('')}
                </div>
                ${
                  link
                    ? `<a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer" class="btn btn-secondary btn-sm">Buka GitHub / Blog ↗</a>`
                    : ''
                }
              </div>
            </article>
          `;
        })
        .join('')
    : `
      <div class="empty-state">
        <h3>Portofolio Masih Kosong</h3>
        <p>Tambahkan write-up investigasi, Home SOC Lab, atau script deteksi Python yang sudah kamu buat.</p>
      </div>
    `;

  return `
    <div class="portfolio-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Portofolio &amp; Write-up</h2>
          <p class="page-subtitle">Kumpulkan bukti nyata belajarmu untuk ditunjukkan saat melamar magang atau SOC Tier 1.</p>
        </div>
      </div>

      <section class="card" style="margin-bottom:1.25rem;">
        <h3 class="card-title">${editing ? 'Edit Item Portofolio' : 'Tambah Portofolio / Write-up'}</h3>
        <form id="portfolio-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="pf-title">Judul Proyek / Write-up</label>
              <input id="pf-title" name="title" class="form-control" placeholder="Contoh: Home SOC Lab: Windows Sysmon + Wazuh" value="${escapeHTML(editing?.title || '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="pf-date">Tanggal Publikasi</label>
              <input id="pf-date" name="date" type="date" class="form-control" value="${escapeHTML(editing?.date || getTodayISO())}" required />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="pf-summary">Ringkasan</label>
            <textarea id="pf-summary" name="summary" class="form-control" placeholder="Jelaskan singkat masalah, metodologi, dan hasil yang dicapai..." required>${escapeHTML(editing?.summary || '')}</textarea>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="pf-tools">Tools yang Digunakan (pisahkan koma)</label>
              <input id="pf-tools" name="tools" class="form-control" placeholder="Wazuh, Sysmon, VirtualBox, Sigma" value="${escapeHTML((editing?.tools || []).join(', '))}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="pf-url">Tautan GitHub / Blog (https://...)</label>
              <input id="pf-url" name="url" type="url" class="form-control" placeholder="https://github.com/username/repo" value="${escapeHTML(editing?.url || '')}" />
            </div>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">${editing ? 'Simpan Perubahan' : 'Simpan Portofolio'}</button>
            ${editing ? '<button type="button" id="pf-cancel-edit" class="btn btn-secondary">Batal Edit</button>' : ''}
          </div>
        </form>
      </section>

      <div class="stack-md">
        ${listHTML}
      </div>
    </div>
  `;
}

export function bindPortfolioEvents(container, getState, rerender) {
  const root = container.querySelector('.portfolio-root');
  if (!root) return;

  root.querySelector('#portfolio-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const title = form.title.value.trim();
    const date = form.date.value;
    const summary = form.summary.value.trim();
    const tools = form.tools.value
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const url = form.url.value.trim();

    if (!title || !date || !summary) {
      showToast('Judul, tanggal, dan ringkasan wajib diisi.', 'warning');
      return;
    }

    const res = updateState((state) => {
      if (editingId) {
        const target = state.portfolio.find((p) => p.id === editingId);
        if (target) {
          target.title = title;
          target.date = date;
          target.summary = summary;
          target.tools = tools;
          target.url = url;
        }
      } else {
        state.portfolio.push({
          id: uid('pf'),
          title,
          date,
          summary,
          tools,
          url,
        });
      }
      return state;
    });

    if (res.ok) {
      showToast(editingId ? 'Portofolio diperbarui.' : 'Portofolio disimpan.', 'success');
      editingId = null;
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.querySelector('#pf-cancel-edit')?.addEventListener('click', () => {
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
      if (!window.confirm('Hapus item portofolio ini?')) return;
      const res = updateState((state) => {
        state.portfolio = state.portfolio.filter((p) => p.id !== id);
        return state;
      });
      if (editingId === id) editingId = null;
      showToast(res.ok ? 'Portofolio dihapus.' : res.error, res.ok ? 'success' : 'error');
      rerender();
    }
  });
}
