/**
 * Halaman Notes — catatan belajar dengan dukungan Markdown (aman XSS), search, dan tag
 */

import { updateState } from '../store.js';
import { getTodayISO, formatDateID } from '../utils/date.js';
import { escapeHTML, uid } from '../utils/dom.js';
import { renderSafeMarkdown } from '../utils/markdown.js';
import { showToast } from '../app.js';

let searchQuery = '';
let selectedTag = 'semua';
let editingId = null;

function parseTags(raw) {
  return raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

function renderNotesListOnly(state) {
  const q = searchQuery.trim().toLowerCase();
  const filtered = [...state.notes]
    .filter((n) => {
      const matchTag = selectedTag === 'semua' || (n.tags || []).includes(selectedTag);
      const matchQuery =
        !q ||
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.tags || []).some((t) => t.includes(q));
      return matchTag && matchQuery;
    })
    .sort((a, b) => (a.updatedAt < b.date ? 1 : a.updatedAt < b.updatedAt ? 1 : -1));

  if (!filtered.length) {
    return `
      <div class="empty-state">
        <h3>${state.notes.length ? 'Tidak Ada Catatan yang Cocok' : 'Belum Ada Catatan'}</h3>
        <p>${state.notes.length ? 'Coba kata kunci pencarian atau tag lain.' : 'Tulis ringkasan materi dalam format Markdown untuk referensi cepat.'}</p>
      </div>
    `;
  }

  return filtered
    .map(
      (note) => `
      <article class="card">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap; margin-bottom:0.65rem;">
          <div>
            <h4 style="margin:0; font-size:1.05rem;">${escapeHTML(note.title)}</h4>
            <div style="display:flex; gap:0.4rem; flex-wrap:wrap; align-items:center; margin-top:0.35rem;">
              <span style="font-size:0.78rem; color:var(--text-muted);">Diperbarui ${formatDateID(note.updatedAt)}</span>
              ${(note.tags || [])
                .map((t) => `<span class="badge badge-accent">#${escapeHTML(t)}</span>`)
                .join('')}
            </div>
          </div>
          <div style="display:flex; gap:0.4rem;">
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHTML(note.id)}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHTML(note.id)}">Hapus</button>
          </div>
        </div>
        <div style="border-top:1px solid var(--border); padding-top:0.65rem;">
          ${renderSafeMarkdown(note.content)}
        </div>
      </article>
    `
    )
    .join('');
}

export function renderNotesView(state) {
  const editing = editingId ? state.notes.find((n) => n.id === editingId) : null;

  const allTags = Array.from(
    new Set(state.notes.flatMap((n) => (Array.isArray(n.tags) ? n.tags : [])))
  ).sort();

  const notesHTML = renderNotesListOnly(state);

  return `
    <div class="notes-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Notes (Markdown)</h2>
          <p class="page-subtitle">Catatan per topik dengan live preview Markdown ter-sanitasi XSS, pencarian, dan tag.</p>
        </div>
      </div>

      <section class="card" style="margin-bottom:1.25rem;">
        <h3 class="card-title">${editing ? 'Edit Catatan' : 'Buat Catatan Baru'}</h3>
        <form id="notes-form">
          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="note-title">Judul Catatan</label>
              <input id="note-title" name="title" class="form-control" placeholder="Contoh: Cheat Sheet Perintah Linux & tcpdump" value="${escapeHTML(editing?.title || '')}" required />
            </div>
            <div class="form-group">
              <label class="form-label" for="note-tags">Tag (pisahkan dengan koma)</label>
              <input id="note-tags" name="tags" class="form-control" placeholder="linux, networking, wireshark" value="${escapeHTML((editing?.tags || []).join(', '))}" />
            </div>
          </div>

          <div class="grid-2">
            <div class="form-group">
              <label class="form-label" for="note-content">Isi (Markdown)</label>
              <textarea id="note-content" name="content" class="form-control" style="min-height:170px; font-family:var(--font-mono); font-size:0.85rem;" placeholder="# Judul&#10;- Poin penting&#10;\`\`\`bash&#10;chmod 600 ~/.ssh/id_rsa&#10;\`\`\`" required>${escapeHTML(editing?.content || '')}</textarea>
            </div>
            <div class="form-group">
              <label class="form-label">Live Preview (Aman XSS)</label>
              <div id="note-live-preview" class="md-preview-box">
                ${editing ? renderSafeMarkdown(editing.content) : '<span style="color:var(--text-muted); font-size:0.86rem;">Preview Markdown akan muncul di sini...</span>'}
              </div>
            </div>
          </div>

          <div style="display:flex; gap:0.5rem;">
            <button type="submit" class="btn btn-primary">${editing ? 'Simpan Perubahan' : 'Simpan Catatan'}</button>
            ${editing ? '<button type="button" id="note-cancel-edit" class="btn btn-secondary">Batal Edit</button>' : ''}
          </div>
        </form>
      </section>

      <div class="card" style="margin-bottom:1rem; padding:0.9rem 1rem;">
        <div class="grid-2" style="align-items:center;">
          <input id="notes-search" type="search" class="form-control" placeholder="Cari judul, isi, atau tag..." value="${escapeHTML(searchQuery)}" />
          <div class="filter-bar">
            <span style="font-size:0.84rem; color:var(--text-secondary);">Tag:</span>
            <button type="button" class="btn btn-sm ${selectedTag === 'semua' ? 'btn-primary' : 'btn-secondary'}" data-tag-filter="semua">Semua</button>
            ${allTags
              .map(
                (t) => `<button type="button" class="btn btn-sm ${selectedTag === t ? 'btn-primary' : 'btn-secondary'}" data-tag-filter="${escapeHTML(t)}">#${escapeHTML(t)}</button>`
              )
              .join('')}
          </div>
        </div>
      </div>

      <div id="notes-list-container" class="stack-md">
        ${notesHTML}
      </div>
    </div>
  `;
}

export function bindNotesEvents(container, getState, rerender) {
  const root = container.querySelector('.notes-root');
  if (!root) return;

  const contentInput = root.querySelector('#note-content');
  const previewBox = root.querySelector('#note-live-preview');
  contentInput?.addEventListener('input', () => {
    if (!previewBox) return;
    const val = contentInput.value;
    previewBox.innerHTML = val.trim()
      ? renderSafeMarkdown(val)
      : '<span style="color:var(--text-muted); font-size:0.86rem;">Preview Markdown akan muncul di sini...</span>';
  });

  root.querySelector('#notes-search')?.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    const listContainer = root.querySelector('#notes-list-container');
    if (listContainer) {
      listContainer.innerHTML = renderNotesListOnly(getState());
    }
  });

  root.querySelectorAll('[data-tag-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedTag = btn.dataset.tagFilter;
      rerender();
    });
  });

  root.querySelector('#notes-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const title = form.title.value.trim();
    const tags = parseTags(form.tags.value);
    const content = form.content.value;

    if (!title || !content.trim()) {
      showToast('Judul dan isi catatan wajib diisi.', 'warning');
      return;
    }

    const today = getTodayISO();
    const res = updateState((state) => {
      if (editingId) {
        const target = state.notes.find((n) => n.id === editingId);
        if (target) {
          target.title = title;
          target.tags = tags;
          target.content = content;
          target.updatedAt = today;
        }
      } else {
        state.notes.push({
          id: uid('note'),
          title,
          tags,
          content,
          createdAt: today,
          updatedAt: today,
        });
      }
      return state;
    });

    if (res.ok) {
      showToast(editingId ? 'Catatan diperbarui.' : 'Catatan disimpan.', 'success');
      editingId = null;
      rerender();
    } else {
      showToast(res.error, 'error');
    }
  });

  root.querySelector('#note-cancel-edit')?.addEventListener('click', () => {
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
      if (!window.confirm('Hapus catatan ini?')) return;
      const res = updateState((state) => {
        state.notes = state.notes.filter((n) => n.id !== id);
        return state;
      });
      if (editingId === id) editingId = null;
      showToast(res.ok ? 'Catatan dihapus.' : res.error, res.ok ? 'success' : 'error');
      rerender();
    }
  });
}
