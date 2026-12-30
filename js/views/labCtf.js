/**
 * Halaman Lab & CTF Tracker — pelacakan latihan tanpa menyimpan flag/password
 */

import { updateState } from '../store.js';
import { getTodayISO, formatDateID } from '../utils/date.js';
import { escapeHTML, safeURL, uid } from '../utils/dom.js';
import { showToast } from '../app.js';

const PLATFORMS = [
  'OverTheWire Bandit',
  'TryHackMe',
  'PortSwigger Academy',
  'picoCTF',
  'CyberDefenders',
  'Hack The Box',
  'Lainnya',
];

const STATUS_BADGE = {
  belum: { label: 'Belum', cls: 'badge-muted' },
  sedang: { label: 'Sedang', cls: 'badge-warning' },
  selesai: { label: 'Selesai', cls: 'badge-success' },
};

let filterPlatform = 'semua';
let editingId = null;

function looksLikeSecretOrFlag(text) {
  if (!text) return false;
  return /\b(flag|ctf|thm|picoctf|htb)\s*\{[^}]+\}/i.test(text);
}

export function renderLabCtfView(state) {
  const editingItem = editingId ? state.labCtf.find((item) => item.id === editingId) : null;
  const items = [...state.labCtf]
    .filter((item) => filterPlatform === 'semua' || item.platform === filterPlatform)
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const listHTML = items.length
    ? items
        .map((item) => {
          const badge = STATUS_BADGE[item.status] || STATUS_BADGE.belum;
          const writeupLink = safeURL(item.writeupUrl);
          return `
            <div class="card" style="padding:0.95rem 1.15rem;">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;">
                <div>
                  <div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap;">
                    <span class="badge badge-accent">${escapeHTML(item.platform)}</span>
                    <span class="badge ${badge.cls}">${badge.label}</span>
                    <span style="font-size:0.8rem; color:var(--text-muted);">${formatDateID(item.date)}</span>
                  </div>
                  <h4 style="margin:0.4rem 0 0.2rem; font-size:1rem;">${escapeHTML(item.roomName)}</h4>
                  ${
                    writeupLink
                      ? `<a href="${escapeHTML(writeupLink)}" target="_blank" rel="noopener noreferrer" style="font-size:0.85rem;">Lihat Write-up Pribadi ↗</a>`
                      : `<span style="font-size:0.82rem; color:var(--text-muted);">Belum ada tautan write-up</span>`
                  }
                </div>
                <div style="display:flex; gap:0.4rem;">
                  <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHTML(item.id)}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHTML(item.id)}">Hapus</button>
                </div>
              </div>
            </div>
          `;
        })
        .join('')
    : `
      <div class="empty-state">
        <h3>Belum Ada Catatan Lab &amp; CTF</h3>
        <p>Catat progres room TryHackMe, level OverTheWire Bandit, PortSwigger, picoCTF, atau CyberDefenders di sini.</p>
      </div>
    `;

  return `
    <div class="lab-ctf-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Lab &amp; CTF Tracker</h2>
          <p class="page-subtitle">Lacak progres latihan hands-on dan tautkan write-up pribadimu.</p>
        </div>
      </div>

      <div class="alert alert-danger" style="margin-bottom:1.15rem;">
        <div>
          <strong>Peringatan Etika &amp; Keamanan:</strong>
          <strong>JANGAN menyimpan password level, flag CTF, atau kunci jawaban</strong> di form ini.
          Catat hanya nama room/level, status, tanggal, dan tautan write-up pribadi yang mematuhi aturan platform.
        </div>
      </div>

      <section class="card" style="margin-bottom:1.25rem;">
        <h3 class="card-title">${editingItem ? 'Edit Catatan Lab / CTF' : 'Tambah Catatan Lab / CTF'}</h3>
        <form id="lab-ctf-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="lab-platform">Platform</label>
              <select id="lab-platform" name="platform" class="form-control" required>
                ${PLATFORMS.map(
                  (p) => `<option value="${escapeHTML(p)}" ${editingItem?.platform === p ? 'selected' : ''}>${escapeHTML(p)}</option>`
                ).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="lab-room">Nama Room / Level</label>
              <input id="lab-room" name="roomName" class="form-control" placeholder="Contoh: Bandit Level 0-10 atau Pre Security" value="${escapeHTML(editingItem?.roomName || '')}" required />
            </div>
          </div>

          <div class="grid-3">
            <div class="form-group">
              <label class="form-label" for="lab-date">Tanggal</label>
              <input id="lab-date" name="date" type="date" class="form-control" value="${escapeHTML(editingItem?.date || getTodayISO())}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="lab-status">Status</label>
              <select id="lab-status" name="status" class="form-control" required>
                <option value="belum" ${editingItem?.status === 'belum' ? 'selected' : ''}>Belum</option>
                <option value="sedang" ${editingItem?.status === 'sedang' ? 'selected' : ''}>Sedang</option>
                <option value="selesai" ${editingItem?.status === 'selesai' ? 'selected' : ''}>Selesai</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="lab-writeup">Tautan Write-up Pribadi (Opsional)</label>
              <input id="lab-writeup" name="writeupUrl" type="url" class="form-control" placeholder="https://github.com/..." value="${escapeHTML(editingItem?.writeupUrl || '')}" />
            </div>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">${editingItem ? 'Simpan Perubahan' : 'Simpan Lab / CTF'}</button>
            ${editingItem ? '<button type="button" id="lab-cancel-edit" class="btn btn-secondary">Batal Edit</button>' : ''}
          </div>
        </form>
      </section>

      <div class="filter-bar" style="margin-bottom:1rem;">
        <span style="font-size:0.86rem; color:var(--text-secondary);">Filter Platform:</span>
        <button type="button" class="btn btn-sm ${filterPlatform === 'semua' ? 'btn-primary' : 'btn-secondary'}" data-platform-filter="semua">Semua</button>
        ${PLATFORMS.map(
          (p) => `
          <button type="button" class="btn btn-sm ${filterPlatform === p ? 'btn-primary' : 'btn-secondary'}" data-platform-filter="${escapeHTML(p)}">${escapeHTML(p)}</button>
        `
        ).join('')}
      </div>

      <div class="stack-md">
        ${listHTML}
      </div>
    </div>
  `;
}

export function bindLabCtfEvents(container, getState, rerender) {
  const root = container.querySelector('.lab-ctf-root');
  if (!root) return;

  root.querySelectorAll('[data-platform-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      filterPlatform = btn.dataset.platformFilter;
      rerender();
    });
  });

  root.querySelector('#lab-ctf-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const platform = form.platform.value;
    const roomName = form.roomName.value.trim();
    const date = form.date.value;
    const status = form.status.value;
    const writeupUrl = form.writeupUrl.value.trim();

    if (!platform || !roomName || !date) {
      showToast('Platform, nama room/level, dan tanggal wajib diisi.', 'warning');
      return;
    }

    if (looksLikeSecretOrFlag(roomName) || looksLikeSecretOrFlag(writeupUrl)) {
      showToast('Terdeteksi pola flag CTF! Jangan simpan flag atau password di tracker ini.', 'error');
      return;
    }

    const res = updateState((state) => {
      if (editingId) {
        const target = state.labCtf.find((item) => item.id === editingId);
        if (target) {
          target.platform = platform;
          target.roomName = roomName;
          target.date = date;
          target.status = status;
          target.writeupUrl = writeupUrl;
        }
      } else {
        state.labCtf.push({
          id: uid('lab'),
          platform,
          roomName,
          date,
          status,
          writeupUrl,
        });
      }
      return state;
    });

    if (res.ok) {
      showToast(editingId ? 'Catatan Lab/CTF diperbarui.' : 'Catatan Lab/CTF disimpan.', 'success');
      editingId = null;
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.querySelector('#lab-cancel-edit')?.addEventListener('click', () => {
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
      if (!window.confirm('Hapus catatan Lab/CTF ini?')) return;
      const res = updateState((state) => {
        state.labCtf = state.labCtf.filter((item) => item.id !== id);
        return state;
      });
      if (editingId === id) editingId = null;
      showToast(res.ok ? 'Catatan Lab/CTF dihapus.' : res.error, res.ok ? 'success' : 'error');
      rerender();
    }
  });
}
