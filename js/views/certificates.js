/**
 * Halaman Sertifikat & Badge — lacak status rencana, sedang belajar, atau lulus
 */

import { updateState } from '../store.js';
import { formatDateID } from '../utils/date.js';
import { escapeHTML, safeURL, uid } from '../utils/dom.js';
import { showToast } from '../app.js';

const CERT_STATUS = {
  rencana: { label: 'Rencana', cls: 'badge-muted' },
  'sedang belajar': { label: 'Sedang Belajar', cls: 'badge-warning' },
  lulus: { label: 'Lulus', cls: 'badge-success' },
};

let editingId = null;

export function renderCertificatesView(state) {
  const editing = editingId ? state.certificates.find((c) => c.id === editingId) : null;
  const certs = [...state.certificates];

  const listHTML = certs.length
    ? certs
        .map((c) => {
          const meta = CERT_STATUS[c.status] || CERT_STATUS.rencana;
          const link = safeURL(c.url);
          return `
            <div class="card" style="padding:0.95rem 1.15rem;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;">
                <div>
                  <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
                    <span class="badge ${meta.cls}">${meta.label}</span>
                    <span class="badge badge-accent">${escapeHTML(c.provider)}</span>
                    ${c.targetDate ? `<span style="font-size:0.8rem; color:var(--text-muted);">${formatDateID(c.targetDate)}</span>` : ''}
                  </div>
                  <h4 style="margin:0.4rem 0 0.2rem; font-size:1rem;">${escapeHTML(c.name)}</h4>
                  ${link ? `<a href="${escapeHTML(link)}" target="_blank" rel="noopener noreferrer" style="font-size:0.84rem;">Lihat Kredensial / Info ↗</a>` : ''}
                </div>
                <div style="display:flex; gap:0.4rem;">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHTML(c.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHTML(c.id)}">Hapus</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('')
    : `
      <div class="empty-state">
        <h3>Belum Ada Target Sertifikat</h3>
        <p>Tambahkan target sertifikat atau badge seperti Cisco NetAcad, CompTIA Security+, atau Blue Team Level 1 (BTL1).</p>
      </div>
    `;

  return `
    <div class="certificates-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Sertifikat &amp; Badge</h2>
          <p class="page-subtitle">Lacak rencana sertifikasi gratis maupun profesional menuju karier Blue Team.</p>
        </div>
      </div>

      <section class="card" style="margin-bottom:1.25rem;">
        <h3 class="card-title">${editing ? 'Edit Sertifikat / Badge' : 'Tambah Sertifikat / Badge'}</h3>
        <form id="cert-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="cert-name">Nama Sertifikat / Badge</label>
              <input id="cert-name" name="name" class="form-control" placeholder="Contoh: Cisco Introduction to Cybersecurity / Security+" value="${escapeHTML(editing?.name || '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="cert-provider">Penyelenggara</label>
              <input id="cert-provider" name="provider" class="form-control" placeholder="Contoh: Cisco NetAcad, CompTIA, Security Blue Team" value="${escapeHTML(editing?.provider || '')}" required />
            </div>
          </div>

          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="cert-status">Status</label>
              <select id="cert-status" name="status" class="form-control" required>
                <option value="rencana" ${editing?.status === 'rencana' ? 'selected' : ''}>Rencana</option>
                <option value="sedang belajar" ${editing?.status === 'sedang belajar' ? 'selected' : ''}>Sedang Belajar</option>
                <option value="lulus" ${editing?.status === 'lulus' ? 'selected' : ''}>Lulus</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="cert-date">Tanggal Target / Lulus (Opsional)</label>
              <input id="cert-date" name="targetDate" type="date" class="form-control" value="${escapeHTML(editing?.targetDate || '')}" />
            </div>
            <div class="form-group">
              <label class="form-label" for="cert-url">Link Kredensial / Silabus (Opsional)</label>
              <input id="cert-url" name="url" type="url" class="form-control" placeholder="https://..." value="${escapeHTML(editing?.url || '')}" />
            </div>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">${editing ? 'Simpan Perubahan' : 'Simpan Sertifikat'}</button>
            ${editing ? '<button type="button" id="cert-cancel-edit" class="btn btn-secondary">Batal Edit</button>' : ''}
          </div>
        </form>
      </section>

      <div class="stack-md">
        ${listHTML}
      </div>
    </div>
  `;
}

export function bindCertificatesEvents(container, getState, rerender) {
  const root = container.querySelector('.certificates-root');
  if (!root) return;

  root.querySelector('#cert-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const name = form.name.value.trim();
    const provider = form.provider.value.trim();
    const status = form.status.value;
    const targetDate = form.targetDate.value;
    const url = form.url.value.trim();

    if (!name || !provider) {
      showToast('Nama sertifikat dan penyelenggara wajib diisi.', 'warning');
      return;
    }

    const res = updateState((state) => {
      if (editingId) {
        const target = state.certificates.find((c) => c.id === editingId);
        if (target) {
          target.name = name;
          target.provider = provider;
          target.status = status;
          target.targetDate = targetDate;
          target.url = url;
        }
      } else {
        state.certificates.push({
          id: uid('cert'),
          name,
          provider,
          status,
          targetDate,
          url,
        });
      }
      return state;
    });

    if (res.ok) {
      showToast(editingId ? 'Sertifikat diperbarui.' : 'Sertifikat ditambahkan.', 'success');
      editingId = null;
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.querySelector('#cert-cancel-edit')?.addEventListener('click', () => {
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
      if (!window.confirm('Hapus sertifikat ini?')) return;
      const res = updateState((state) => {
        state.certificates = state.certificates.filter((c) => c.id !== id);
        return state;
      });
      if (editingId === id) editingId = null;
      showToast(res.ok ? 'Sertifikat dihapus.' : res.error, res.ok ? 'success' : 'error');
      rerender();
    }
  });
}
