/**
 * Halaman Dashboard — ringkasan progres, streak, jam minggu ini, fokus, dan pengingat >3 hari
 */

import { getTodayISO, daysBetween, getStartOfWeekISO, formatDateID } from '../utils/date.js';
import { escapeHTML } from '../utils/dom.js';
import { renderPhaseProgressChart } from '../utils/charts.js';

function computePhaseStats(roadmap) {
  return roadmap.map((phase) => {
    let total = 0;
    let done = 0;
    let inProgress = 0;

    phase.weeks.forEach((week) => {
      week.tasks.forEach((task) => {
        total += 1;
        if (task.status === 'selesai') done += 1;
        else if (task.status === 'sedang') inProgress += 1;
      });
    });

    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return {
      id: phase.id,
      monthLabel: phase.monthLabel,
      title: phase.title,
      total,
      done,
      inProgress,
      percent,
    };
  });
}

function computeStreak(dailyLogs, todayISO) {
  if (!dailyLogs.length) return 0;
  const uniqueDates = new Set(dailyLogs.map((log) => log.date).filter(Boolean));
  if (uniqueDates.size === 0) return 0;

  // Streak aktif jika belajar hari ini atau kemarin
  const cursor = new Date(`${todayISO}T00:00:00`);
  const toISO = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  if (!uniqueDates.has(toISO(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
    if (!uniqueDates.has(toISO(cursor))) {
      return 0;
    }
  }

  let streak = 0;
  while (uniqueDates.has(toISO(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function computeWeeklyHours(dailyLogs, todayISO) {
  const weekStart = getStartOfWeekISO(todayISO);
  return dailyLogs
    .filter((log) => log.date >= weekStart && log.date <= todayISO)
    .reduce((sum, log) => sum + (Number(log.hours) || 0), 0);
}

function getMissedDaysInfo(dailyLogs, startDate, todayISO) {
  if (dailyLogs.length > 0) {
    const sorted = [...dailyLogs].sort((a, b) => (a.date < b.date ? 1 : -1));
    const lastDate = sorted[0].date;
    const gap = daysBetween(lastDate, todayISO);
    return { missed: gap > 3, days: gap, lastDate };
  }

  const gapFromStart = daysBetween(startDate || todayISO, todayISO);
  return { missed: gapFromStart > 3, days: gapFromStart, lastDate: null };
}

function pickWeeklyFocus(roadmap) {
  const inProgressTasks = [];
  const nextPendingTasks = [];

  roadmap.forEach((phase) => {
    phase.weeks.forEach((week) => {
      week.tasks.forEach((task) => {
        const item = {
          phaseLabel: phase.monthLabel,
          phaseTitle: phase.title,
          weekTitle: week.title,
          ...task,
        };
        if (task.status === 'sedang') inProgressTasks.push(item);
        else if (task.status === 'belum') nextPendingTasks.push(item);
      });
    });
  });

  if (inProgressTasks.length > 0) {
    return inProgressTasks.slice(0, 3);
  }
  return nextPendingTasks.slice(0, 3);
}

export function renderDashboardView(state) {
  const todayISO = getTodayISO();
  const phaseStats = computePhaseStats(state.roadmap);
  const totalTasks = phaseStats.reduce((s, p) => s + p.total, 0);
  const doneTasks = phaseStats.reduce((s, p) => s + p.done, 0);
  const totalPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  const streak = computeStreak(state.dailyLogs, todayISO);
  const weeklyHours = computeWeeklyHours(state.dailyLogs, todayISO);
  const missedInfo = getMissedDaysInfo(state.dailyLogs, state.settings.startDate, todayISO);
  const focusTasks = pickWeeklyFocus(state.roadmap);

  const daysSinceStart = Math.max(0, daysBetween(state.settings.startDate || todayISO, todayISO));
  const currentWeekNum = Math.floor(daysSinceStart / 7) + 1;
  const totalWeeks = (Number(state.settings.durationMonths) || 12) * 4;

  const reminderBanner = missedInfo.missed
    ? `
      <div class="alert alert-warning" style="margin-bottom: 1.25rem;">
        <div>
          <strong>Pengingat Konsistensi:</strong> Kamu belum mencatat sesi belajar selama
          <strong>${missedInfo.days} hari</strong>${missedInfo.lastDate ? ` (terakhir ${formatDateID(missedInfo.lastDate)})` : ''}.
          Luangkan 15–30 menit hari ini untuk menjaga momentum Blue Team kamu!
          <div style="margin-top:0.5rem;">
            <a href="#daily-log" class="btn btn-primary btn-sm">Catat Daily Log Sekarang</a>
          </div>
        </div>
      </div>
    `
    : '';

  const focusHTML = focusTasks.length
    ? focusTasks
        .map(
          (t) => `
          <div class="focus-item">
            <div style="display:flex; justify-content:space-between; gap:0.5rem; align-items:center;">
              <span class="badge ${t.status === 'sedang' ? 'badge-warning' : 'badge-accent'}">
                ${t.status === 'sedang' ? 'Sedang Dikerjakan' : 'Target Berikutnya'}
              </span>
              <span style="font-size:0.78rem; color:var(--text-muted);">${escapeHTML(t.phaseLabel)} • ${Number(t.hours) || 0} jam</span>
            </div>
            <div style="font-weight:600; margin-top:0.35rem;">${escapeHTML(t.title)}</div>
            <div style="font-size:0.82rem; color:var(--text-secondary);">${escapeHTML(t.weekTitle)}</div>
          </div>
        `
        )
        .join('')
    : `
      <div class="empty-state" style="padding:1.5rem;">
        <h3>Semua Task Selesai!</h3>
        <p>Luar biasa, seluruh task di Roadmap sudah berstatus selesai.</p>
      </div>
    `;

  const phaseRowsHTML = phaseStats
    .map(
      (p) => `
      <div class="phase-progress-row">
        <div class="phase-progress-meta">
          <span><strong>${escapeHTML(p.monthLabel)}</strong> — ${escapeHTML(p.title)}</span>
          <span style="color:var(--text-secondary); font-size:0.84rem;">${p.done}/${p.total} (${p.percent}%)</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${p.percent}%"></div>
        </div>
      </div>
    `
    )
    .join('');

  return `
    <div class="page-header">
      <div>
        <h2 class="page-title">Dashboard Belajar</h2>
        <p class="page-subtitle">
          Minggu ke-${currentWeekNum} dari rencana ${Number(state.settings.durationMonths) || 12} bulan (~${totalWeeks} minggu) • Mulai ${formatDateID(state.settings.startDate)}
        </p>
      </div>
      <a href="#roadmap" class="btn btn-primary">Buka Roadmap</a>
    </div>

    ${reminderBanner}

    <div class="grid-4" style="margin-bottom: 1.25rem;">
      <div class="card stat-card">
        <span class="stat-label">Progres Total</span>
        <div class="stat-value">${totalPercent}%</div>
        <span class="stat-meta">${doneTasks} dari ${totalTasks} task selesai</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Streak Harian</span>
        <div class="stat-value">${streak} <span style="font-size:1rem; font-weight:500;">hari</span></div>
        <span class="stat-meta">${streak > 0 ? 'Pertahankan ritme belajarmu!' : 'Mulai catat log hari ini'}</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Jam Minggu Ini</span>
        <div class="stat-value">${weeklyHours.toFixed(1)} <span style="font-size:1rem; font-weight:500;">jam</span></div>
        <span class="stat-meta">Akumulasi sejak Senin</span>
      </div>
      <div class="card stat-card">
        <span class="stat-label">Lab &amp; Portofolio</span>
        <div class="stat-value">${state.labCtf.length} / ${state.portfolio.length}</div>
        <span class="stat-meta">Lab dicatat / Proyek portofolio</span>
      </div>
    </div>

    <div class="grid-2" style="margin-bottom: 1.25rem;">
      <section class="card">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.75rem;">
          <h3 class="card-title" style="margin:0;">Fokus Minggu Ini</h3>
          <a href="#roadmap" style="font-size:0.84rem;">Kelola Task →</a>
        </div>
        <div class="stack-md">
          ${focusHTML}
        </div>
      </section>

      <section class="card">
        <h3 class="card-title">Grafik Progres per Fase</h3>
        ${renderPhaseProgressChart(phaseStats)}
      </section>
    </div>

    <section class="card">
      <h3 class="card-title">Rincian Progres per Fase</h3>
      <div class="stack-md">
        ${phaseRowsHTML}
      </div>
    </section>
  `;
}
