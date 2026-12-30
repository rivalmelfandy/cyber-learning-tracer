/**
 * Entry point aplikasi Cyber Security Learning Tracer
 * Mengatur routing, tema Dark/Light, navigasi mobile, dan notifikasi toast.
 */

import { getState, updateState, isStorageAvailable } from './store.js';

const ROUTES = {
  dashboard: { title: 'Dashboard', stage: 'Tahap 2' },
  roadmap: { title: 'Roadmap 12 Bulan', stage: 'Tahap 2' },
  'daily-log': { title: 'Daily Log', stage: 'Tahap 3' },
  'lab-ctf': { title: 'Lab & CTF Tracker', stage: 'Tahap 3' },
  notes: { title: 'Notes (Markdown)', stage: 'Tahap 4' },
  portfolio: { title: 'Portofolio & Write-up', stage: 'Tahap 4' },
  certificates: { title: 'Sertifikat & Badge', stage: 'Tahap 4' },
  'skill-matrix': { title: 'Skill Matrix', stage: 'Tahap 4' },
  'weekly-review': { title: 'Weekly Review', stage: 'Tahap 3' },
  settings: { title: 'Pengaturan & Backup', stage: 'Tahap 1' },
  about: { title: 'Tentang & Etika', stage: 'Tahap 4' },
};

export function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3800);
}

function applyTheme(theme) {
  const safeTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', safeTheme);
  const label = document.getElementById('theme-label');
  if (label) {
    label.textContent = safeTheme === 'dark' ? 'Mode Terang' : 'Mode Gelap';
  }
}

function toggleTheme() {
  const current = getState().settings.theme;
  const next = current === 'dark' ? 'light' : 'dark';
  const res = updateState((state) => {
    state.settings.theme = next;
    return state;
  });
  applyTheme(next);
  if (!res.ok) showToast(res.error, 'error');
}

function getCurrentRoute() {
  const hash = window.location.hash.replace('#', '').trim();
  return ROUTES[hash] ? hash : 'dashboard';
}

function setActiveNav(route) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const isActive = link.dataset.route === route;
    link.classList.toggle('active', isActive);
  });
}

function closeMobileSidebar() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebar-backdrop')?.classList.remove('open');
  document.getElementById('menu-toggle')?.setAttribute('aria-expanded', 'false');
}

function openMobileSidebar() {
  document.getElementById('sidebar')?.classList.add('open');
  document.getElementById('sidebar-backdrop')?.classList.add('open');
  document.getElementById('menu-toggle')?.setAttribute('aria-expanded', 'true');
}

function renderStagePlaceholder(route) {
  const info = ROUTES[route];
  const state = getState();
  const totalTasks = state.roadmap.reduce(
    (sum, phase) => sum + phase.weeks.reduce((wSum, w) => wSum + w.tasks.length, 0),
    0
  );

  return `
    <div class="page-header">
      <div>
        <h2 class="page-title">${info.title}</h2>
        <p class="page-subtitle">Fondasi Tahap 1 aktif — fitur lengkap halaman ini akan dibangun pada ${info.stage}.</p>
      </div>
      <span class="badge badge-accent">${info.stage}</span>
    </div>
    <div class="card">
      <h3 class="card-title">Status Data Layer (Tahap 1)</h3>
      <p style="color: var(--text-secondary); margin-top: 0;">
        Data tersimpan aman di <code>localStorage</code> browser Anda. Saat ini sudah tersedia
        <strong>${state.roadmap.length} fase</strong> dan <strong>${totalTasks} task</strong> pada seed Roadmap 12 bulan,
        serta <strong>${state.skillMatrix.areas.length} area skill</strong>.
      </p>
      <div style="display:flex; gap:0.75rem; flex-wrap:wrap; margin-top:1rem;">
        <a href="#settings" class="btn btn-primary">Buka Pengaturan &amp; Test Backup JSON</a>
      </div>
    </div>
  `;
}

async function renderSettingsPreview() {
  const { renderSettingsView, bindSettingsEvents } = await import('./views/settings.js');
  const main = document.getElementById('main-content');
  main.innerHTML = renderSettingsView(getState());
  bindSettingsEvents(main, () => {
    renderRoute();
  });
}

async function renderRoute() {
  const route = getCurrentRoute();
  setActiveNav(route);
  closeMobileSidebar();

  const main = document.getElementById('main-content');
  if (!main) return;

  if (route === 'dashboard') {
    const { renderDashboardView } = await import('./views/dashboard.js');
    main.innerHTML = renderDashboardView(getState());
    return;
  }

  if (route === 'roadmap') {
    const { renderRoadmapView, bindRoadmapEvents } = await import('./views/roadmap.js');
    main.innerHTML = renderRoadmapView(getState());
    bindRoadmapEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'daily-log') {
    const { renderDailyLogView, bindDailyLogEvents } = await import('./views/dailyLog.js');
    main.innerHTML = renderDailyLogView(getState());
    bindDailyLogEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'lab-ctf') {
    const { renderLabCtfView, bindLabCtfEvents } = await import('./views/labCtf.js');
    main.innerHTML = renderLabCtfView(getState());
    bindLabCtfEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'weekly-review') {
    const { renderWeeklyReviewView, bindWeeklyReviewEvents } = await import('./views/weeklyReview.js');
    main.innerHTML = renderWeeklyReviewView(getState());
    bindWeeklyReviewEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'notes') {
    const { renderNotesView, bindNotesEvents } = await import('./views/notes.js');
    main.innerHTML = renderNotesView(getState());
    bindNotesEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'portfolio') {
    const { renderPortfolioView, bindPortfolioEvents } = await import('./views/portfolio.js');
    main.innerHTML = renderPortfolioView(getState());
    bindPortfolioEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'certificates') {
    const { renderCertificatesView, bindCertificatesEvents } = await import('./views/certificates.js');
    main.innerHTML = renderCertificatesView(getState());
    bindCertificatesEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'skill-matrix') {
    const { renderSkillMatrixView, bindSkillMatrixEvents } = await import('./views/skillMatrix.js');
    main.innerHTML = renderSkillMatrixView(getState());
    bindSkillMatrixEvents(main, getState, () => renderRoute());
    return;
  }

  if (route === 'about') {
    const { renderAboutView } = await import('./views/about.js');
    main.innerHTML = renderAboutView();
    return;
  }

  if (route === 'settings') {
    await renderSettingsPreview();
    return;
  }

  main.innerHTML = renderStagePlaceholder(route);
}

function init() {
  const state = getState();
  applyTheme(state.settings.theme);

  if (!isStorageAvailable()) {
    showToast('Peringatan: localStorage tidak tersedia. Data hanya tersimpan sementara di memori.', 'warning');
  }

  document.getElementById('theme-toggle-desktop')?.addEventListener('click', toggleTheme);
  document.getElementById('theme-toggle-mobile')?.addEventListener('click', toggleTheme);
  document.getElementById('menu-toggle')?.addEventListener('click', openMobileSidebar);
  document.getElementById('sidebar-close')?.addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}

document.addEventListener('DOMContentLoaded', init);
