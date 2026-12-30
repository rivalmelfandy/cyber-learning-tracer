/**
 * Halaman Pengaturan & Backup Data (JSON)
 */

import {
  updateState,
  exportStateJSON,
  importStateFromJSONText,
  resetStateToSeed,
} from '../store.js';
import { showToast } from '../app.js';

export function renderSettingsView(state) {
  const { durationMonths, startDate, theme } = state.settings;

  return `
    <div class="page-header">
      <div>
        <h2 class="page-title">Pengaturan &amp; Backup</h2>
        <p class="page-subtitle">Atur durasi rencana belajar, tanggal mulai, tampilan, dan cadangan data JSON.</p>
      </div>
    </div>

    <div class="grid-2">
      <section class="card">
        <h3 class="card-title">Rencana &amp; Tampilan</h3>
        <form id="settings-form">
          <div class="form-group">
            <label class="form-label" for="setting-duration">Durasi Rencana (Bulan)</label>
            <input
              id="setting-duration"
              type="number"
              class="form-control"
              min="1"
              max="36"
              value="${Number(durationMonths) || 12}"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="setting-start-date">Tanggal Mulai Belajar</label>
            <input
              id="setting-start-date"
              type="date"
              class="form-control"
              value="${startDate || ''}"
              required
            />
          </div>
          <div class="form-group">
            <label class="form-label" for="setting-theme">Tema Antarmuka</label>
            <select id="setting-theme" class="form-control">
              <option value="dark" ${theme === 'dark' ? 'selected' : ''}>Dark Mode (Cyan/Teal)</option>
              <option value="light" ${theme === 'light' ? 'selected' : ''}>Light Mode</option>
            </select>
          </div>
          <button type="submit" class="btn btn-primary">Simpan Pengaturan</button>
        </form>
      </section>

      <section class="card stack-md">
        <div>
          <h3 class="card-title">Backup &amp; Restore Data (JSON)</h3>
          <p style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0;">
            Semua data tersimpan di <code>localStorage</code> browser ini. Lakukan <strong>Export JSON</strong> secara berkala (minimal seminggu sekali) agar data aman jika cache browser dibersihkan.
          </p>
          <button id="btn-export-json" type="button" class="btn btn-primary">
            Export Data (JSON)
          </button>
        </div>

        <div style="border-top: 1px solid var(--border); padding-top: 1rem;">
          <label class="form-label" for="input-import-json">Import Data dari File JSON</label>
          <input id="input-import-json" type="file" accept="application/json,.json" class="form-control" style="margin-top:0.35rem;" />
        </div>

        <div style="border-top: 1px solid var(--border); padding-top: 1rem;">
          <h4 style="margin:0 0 0.35rem; font-size:0.95rem; color: var(--danger);">Zona Berbahaya</h4>
          <p style="color: var(--text-secondary); font-size: 0.85rem; margin: 0 0 0.65rem;">
            Mengembalikan seluruh data ke kondisi awal (seed Roadmap 12 bulan).
          </p>
          <button id="btn-reset-seed" type="button" class="btn btn-danger btn-sm">
            Reset ke Data Awal
          </button>
        </div>
      </section>
    </div>
  `;
}

export function bindSettingsEvents(container, onUpdated) {
  const form = container.querySelector('#settings-form');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const duration = parseInt(container.querySelector('#setting-duration').value, 10);
    const startDate = container.querySelector('#setting-start-date').value;
    const theme = container.querySelector('#setting-theme').value;

    if (Number.isNaN(duration) || duration < 1 || duration > 36) {
      showToast('Durasi rencana harus antara 1 sampai 36 bulan.', 'warning');
      return;
    }
    if (!startDate) {
      showToast('Tanggal mulai wajib diisi.', 'warning');
      return;
    }

    const res = updateState((state) => {
      state.settings.durationMonths = duration;
      state.settings.startDate = startDate;
      state.settings.theme = theme === 'light' ? 'light' : 'dark';
      return state;
    });

    document.documentElement.setAttribute('data-theme', theme === 'light' ? 'light' : 'dark');
    const themeLabel = document.getElementById('theme-label');
    if (themeLabel) {
      themeLabel.textContent = theme === 'light' ? 'Mode Gelap' : 'Mode Terang';
    }

    if (res.ok) {
      showToast('Pengaturan berhasil disimpan.', 'success');
      onUpdated();
    } else {
      showToast(res.error, 'error');
    }
  });

  container.querySelector('#btn-export-json')?.addEventListener('click', () => {
    exportStateJSON();
    showToast('File backup JSON berhasil diunduh.', 'success');
  });

  container.querySelector('#input-import-json')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = importStateFromJSONText(String(reader.result || ''));
      if (result.ok) {
        document.documentElement.setAttribute('data-theme', result.state.settings.theme || 'dark');
        showToast('Data berhasil di-import!', 'success');
        onUpdated();
      } else {
        showToast(result.error, 'error');
      }
    };
    reader.onerror = () => {
      showToast('Gagal membaca file yang dipilih.', 'error');
    };
    reader.readAsText(file);
  });

  container.querySelector('#btn-reset-seed')?.addEventListener('click', () => {
    const confirmed = window.confirm('Yakin ingin mereset semua data ke kondisi awal? Data saat ini akan hilang jika belum di-export.');
    if (!confirmed) return;

    const res = resetStateToSeed();
    if (res.ok) {
      document.documentElement.setAttribute('data-theme', res.state.settings.theme || 'dark');
      showToast('Data berhasil direset ke seed awal.', 'success');
      onUpdated();
    } else {
      showToast(res.error, 'error');
    }
  });
}
