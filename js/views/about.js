/**
 * Halaman Tentang & Aturan Etika Blue Team
 */

export function renderAboutView() {
  return `
    <div class="about-root">
      <div class="page-header">
        <div>
          <h2 class="page-title">Tentang &amp; Aturan Etika</h2>
          <p class="page-subtitle">Prinsip belajar yang aman, legal, dan bertanggung jawab menuju karier Blue Team.</p>
        </div>
      </div>

      <section class="card" style="margin-bottom:1.25rem; border-color:var(--accent);">
        <h3 class="card-title">Aturan Etika Praktik Cyber Security</h3>
        <ul style="margin:0; padding-left:1.25rem; display:flex; flex-direction:column; gap:0.65rem;">
          <li>
            <strong>Latihan hanya di lingkungan milik sendiri atau platform legal.</strong>
            Gunakan VM pribadi (VirtualBox/WSL2) atau platform latihan resmi seperti OverTheWire, TryHackMe, PortSwigger Academy, picoCTF, dan CyberDefenders.
          </li>
          <li>
            <strong>Jangan mempublikasikan password, flag, atau jawaban level dari platform CTF.</strong>
            Write-up pribadi harus berfokus pada metodologi analisis, perintah, dan cara mitigasi—bukan membocorkan flag atau kredensial level.
          </li>
          <li>
            <strong>Hormati aturan tiap platform.</strong>
            Patuhi Terms of Service, batas cakupan (<em>scope</em>), dan kebijakan publikasi write-up dari setiap platform belajar.
          </li>
        </ul>
      </section>

      <div class="grid-2">
        <section class="card">
          <h3 class="card-title">Tentang Aplikasi</h3>
          <p style="color:var(--text-secondary); margin-top:0;">
            <strong>Cyber Security Learning Tracer</strong> adalah aplikasi web statis tanpa backend dan tanpa akun yang dirancang untuk membantu mahasiswa Teknik Informatika belajar secara konsisten selama 12 bulan menuju peran <strong>SOC Analyst Tier 1</strong>, <strong>DFIR</strong>, atau <strong>Detection Engineering</strong>.
          </p>
        </section>

        <section class="card">
          <h3 class="card-title">Privasi &amp; Penyimpanan Data</h3>
          <p style="color:var(--text-secondary); margin-top:0;">
            Seluruh data Anda disimpan secara lokal di <code>localStorage</code> browser dan tidak dikirim ke server mana pun. Gunakan fitur <strong>Export JSON</strong> di menu Pengaturan atau Weekly Review secara berkala untuk mencadangkan progres Anda.
          </p>
        </section>
      </div>
    </div>
  `;
}
