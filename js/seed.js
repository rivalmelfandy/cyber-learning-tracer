/**
 * Data awal (seed) untuk Roadmap 12 Bulan Blue Team & Skill Matrix
 */

import { getTodayISO } from './utils/date.js';

function createTask(id, title, hours, url = '', notes = '') {
  return {
    id,
    title,
    status: 'belum', // 'belum' | 'sedang' | 'selesai'
    hours,
    url,
    notes,
  };
}

export function createSeedRoadmap() {
  return [
    {
      id: 'phase-1',
      monthLabel: 'Bulan 1-2',
      title: 'Fondasi Networking & Linux',
      description: 'Membangun dasar jaringan komputer, sistem operasi Linux di WSL2, dan pemrograman Python awal.',
      weeks: [
        {
          id: 'w-1-1',
          title: 'Minggu 1-2: Dasar Jaringan (OSI, TCP/IP, Subnetting)',
          tasks: [
            createTask('t-1', 'Pelajari model OSI & TCP/IP, IP address, dan subnetting dasar', 8, 'https://www.netacad.com/', 'Cisco NetAcad: Networking Basics'),
            createTask('t-2', 'Pahami protokol inti: DNS, HTTP, DHCP, dan ARP', 6, 'https://www.professormesser.com/network-plus/n10-009/n10-009-video/n10-009-training-course/', 'Professor Messer Network+'),
            createTask('t-3', 'Ikuti modul CCNA: Introduction to Networks (bagian gratis)', 6, 'https://www.netacad.com/', ''),
          ],
        },
        {
          id: 'w-1-2',
          title: 'Minggu 3-4: Linux Dasar di WSL2 & Bash',
          tasks: [
            createTask('t-4', 'Setup WSL2 Ubuntu di Windows dan pelajari navigasi CLI', 4, 'https://linuxjourney.com/', 'Linux Journey'),
            createTask('t-5', 'Pelajari file permission (chmod/chown), manajemen proses, dan bash scripting dasar', 6, 'https://linuxjourney.com/', ''),
          ],
        },
        {
          id: 'w-1-3',
          title: 'Minggu 5-8: OverTheWire Bandit & Python Dasar',
          tasks: [
            createTask('t-6', 'Selesaikan OverTheWire Bandit Level 0 - 20', 10, 'https://overthewire.org/wargames/bandit/', 'Catatan: jangan simpan password level di tracker!'),
            createTask('t-7', 'Mulai Python dasar dari Automate the Boring Stuff (variabel, tipe data, percabangan)', 8, 'https://automatetheboringstuff.com/', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-2',
      monthLabel: 'Bulan 3',
      title: 'Konsep Keamanan Inti',
      description: 'Memahami prinsip dasar keamanan informasi, kriptografi, autentikasi, dan Python untuk jaringan.',
      weeks: [
        {
          id: 'w-2-1',
          title: 'Minggu 9-10: Prinsip Security & Kriptografi',
          tasks: [
            createTask('t-8', 'Pelajari CIA Triad, jenis ancaman siber, kriptografi dasar, autentikasi, dan TLS', 8, 'https://www.professormesser.com/security-plus/sy0-701/sy0-701-video/sy0-701-training-course/', 'Professor Messer Security+'),
            createTask('t-9', 'Selesaikan Cisco Introduction to Cybersecurity & TryHackMe Pre Security (gratis)', 8, 'https://tryhackme.com/path/outline/presecurity', ''),
          ],
        },
        {
          id: 'w-2-2',
          title: 'Minggu 11-12: Python Lanjutan (HTTP & Socket)',
          tasks: [
            createTask('t-10', 'Python: operasi file, loop, dan fungsi', 5, 'https://automatetheboringstuff.com/', ''),
            createTask('t-11', 'Python: eksplorasi library requests dan socket untuk interaksi jaringan', 6, 'https://docs.python.org/3/library/socket.html', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-3',
      monthLabel: 'Bulan 4',
      title: 'Windows untuk Keamanan',
      description: 'Mengenal arsitektur Windows, logging, PowerShell, Active Directory, dan Sysmon di VM pribadi.',
      weeks: [
        {
          id: 'w-3-1',
          title: 'Minggu 13-14: Event Logs, Registry & PowerShell',
          tasks: [
            createTask('t-12', 'Analisis Windows Event Logs penting (ID 4624, 4625, 4688, dll.)', 6, 'https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/basic-audit-logon-events', ''),
            createTask('t-13', 'Pelajari proses, service, Windows Registry, dan PowerShell dasar', 6, 'https://learn.microsoft.com/en-us/powershell/', ''),
          ],
        },
        {
          id: 'w-3-2',
          title: 'Minggu 15-16: Active Directory & Lab VM Sysmon',
          tasks: [
            createTask('t-14', 'Pahami konsep dasar Active Directory & instalasi Sysmon', 6, 'https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon', ''),
            createTask('t-15', 'Bangun & latihan di VM Windows milik sendiri menggunakan VirtualBox', 6, 'https://www.virtualbox.org/', 'Gunakan snapshot sebelum eksperimen'),
          ],
        },
      ],
    },
    {
      id: 'phase-4',
      monthLabel: 'Bulan 5',
      title: 'Dasar Keamanan Web',
      description: 'Memahami cara kerja aplikasi web, basis data SQL, dan kerentanan utama OWASP Top 10.',
      weeks: [
        {
          id: 'w-4-1',
          title: 'Minggu 17-18: HTTP, Session & SQL Dasar',
          tasks: [
            createTask('t-16', 'Pahami HTTP request/response, header, cookie, dan session management', 5, 'https://portswigger.net/web-security', ''),
            createTask('t-17', 'Latihan query SQL dasar di SQLBolt', 5, 'https://sqlbolt.com/', ''),
          ],
        },
        {
          id: 'w-4-2',
          title: 'Minggu 19-20: OWASP Top 10 & PortSwigger Academy',
          tasks: [
            createTask('t-18', 'Pelajari OWASP Top 10 (SQLi, XSS, Broken Access Control, SSRF)', 8, 'https://owasp.org/www-project-top-ten/', ''),
            createTask('t-19', 'Praktik lab gratis di PortSwigger Web Security Academy', 8, 'https://portswigger.net/web-security/all-labs', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-5',
      monthLabel: 'Bulan 6',
      title: 'SIEM & Analisis Log',
      description: 'Mengelola log terpusat, membedakan alert, dan membangun Home Lab SIEM pertama.',
      weeks: [
        {
          id: 'w-5-1',
          title: 'Minggu 21-22: Konsep SIEM & Triage Alert',
          tasks: [
            createTask('t-20', 'Pahami arsitektur SIEM, korelasi event, serta True Positive vs False Positive', 6, 'https://tryhackme.com/path/outline/soclevel1', 'TryHackMe SOC Level 1 (bagian gratis)'),
            createTask('t-21', 'Eksplorasi Wazuh, Splunk Free, atau Elastic Security', 8, 'https://documentation.wazuh.com/', ''),
          ],
        },
        {
          id: 'w-5-2',
          title: 'Minggu 23-24: Milestone Home Lab SIEM',
          tasks: [
            createTask('t-22', 'Milestone: Integrasikan VM Windows + Sysmon ke SIEM (Wazuh/Splunk/Elastic)', 10, '', 'Dokumentasikan arsitektur lab untuk portofolio'),
          ],
        },
      ],
    },
    {
      id: 'phase-6',
      monthLabel: 'Bulan 7',
      title: 'Analisis Jaringan',
      description: 'Inspeksi paket jaringan mendalam dengan Wireshark dan deteksi intrusi berbasis jaringan.',
      weeks: [
        {
          id: 'w-6-1',
          title: 'Minggu 25-28: Wireshark, IDS & Analisis PCAP',
          tasks: [
            createTask('t-23', 'Kuasai filter dan analisis paket di Wireshark', 8, 'https://www.wireshark.org/docs/', ''),
            createTask('t-24', 'Pelajari dasar aturan Suricata / Snort', 6, 'https://docs.suricata.io/', ''),
            createTask('t-25', 'Identifikasi pola trafik mencurigakan & latihan analisis PCAP (Malware-Traffic-Analysis)', 8, 'https://www.malware-traffic-analysis.net/', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-7',
      monthLabel: 'Bulan 8',
      title: 'Incident Response & Threat Intelligence',
      description: 'Memahami framework serangan, siklus penanganan insiden, dan pemanfaatan IOC.',
      weeks: [
        {
          id: 'w-7-1',
          title: 'Minggu 29-32: MITRE ATT&CK, Kill Chain & Siklus IR',
          tasks: [
            createTask('t-26', 'Petakan taktik & teknik serangan menggunakan MITRE ATT&CK dan Cyber Kill Chain', 7, 'https://attack.mitre.org/', ''),
            createTask('t-27', 'Pelajari siklus Incident Response (PICERL / NIST) & pengelolaan IOC', 7, 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-61r2.pdf', ''),
            createTask('t-28', 'Pahami dasar Threat Intelligence (OSINT, MISP, VirusTotal, AbuseIPDB)', 6, '', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-8',
      monthLabel: 'Bulan 9',
      title: 'Digital Forensics',
      description: 'Investigasi artefak sistem, disk, memori, dan menjaga integritas barang bukti.',
      weeks: [
        {
          id: 'w-8-1',
          title: 'Minggu 33-36: Forensik Disk, Memori & Artefak Windows',
          tasks: [
            createTask('t-29', 'Pelajari konsep Chain of Custody, analisis disk, dan memory forensics (Volatility)', 8, '', 'Selaraskan dengan matkul Komputer Forensik'),
            createTask('t-30', 'Eksplorasi artefak Windows (Prefetch, Amcache, Shimcache, MFT, Browser History)', 7, '', ''),
            createTask('t-31', 'Kerjakan lab gratis di CyberDefenders', 8, 'https://cyberdefenders.org/blueteam-ctf-challenges/', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-9',
      monthLabel: 'Bulan 10',
      title: 'Detection Engineering & Otomasi',
      description: 'Menulis aturan deteksi portabel dan mengotomasi tugas triage SOC dengan Python.',
      weeks: [
        {
          id: 'w-9-1',
          title: 'Minggu 37-40: Sigma Rules & Otomasi Python',
          tasks: [
            createTask('t-32', 'Tulis aturan deteksi menggunakan Sigma dan konversi ke query SIEM', 8, 'https://sigmahq.io/', ''),
            createTask('t-33', 'Buat script Python untuk parsing log dan otomasi triage IOC sederhana', 10, '', 'Simpan script rapi di GitHub'),
          ],
        },
      ],
    },
    {
      id: 'phase-10',
      monthLabel: 'Bulan 11',
      title: 'Portofolio & Persiapan Sertifikasi',
      description: 'Mempublikasikan write-up berkualitas, mengasah skill CTF Blue Team, dan latihan ujian sertifikasi.',
      weeks: [
        {
          id: 'w-10-1',
          title: 'Minggu 41-44: Write-up, CTF & Latihan Sertifikasi',
          tasks: [
            createTask('t-34', 'Publikasikan minimal 5 write-up lab/investigasi (tanpa flag/password) & rapikan GitHub/blog', 10, '', ''),
            createTask('t-35', 'Ikuti CTF Blue Team dan latihan soal Security+ / BTL1 / CySA+', 10, '', ''),
          ],
        },
      ],
    },
    {
      id: 'phase-11',
      monthLabel: 'Bulan 12',
      title: 'Capstone & Karier',
      description: 'Proyek akhir Home SOC Lab terintegrasi serta persiapan melamar posisi magang / SOC Tier 1.',
      weeks: [
        {
          id: 'w-11-1',
          title: 'Minggu 45-48: Proyek Capstone & Kesiapan Kerja',
          tasks: [
            createTask('t-36', 'Proyek Capstone: Home SOC Lab lengkap dengan dokumentasi rule deteksi & laporan insiden contoh', 14, '', ''),
            createTask('t-37', 'Finalisasi CV ATS-friendly, optimasi LinkedIn, simulasi wawancara SOC, dan mulai melamar magang', 8, '', ''),
          ],
        },
      ],
    },
  ];
}

export function createInitialState() {
  const today = getTodayISO();
  return {
    version: 1,
    settings: {
      durationMonths: 12,
      startDate: today,
      theme: 'dark',
    },
    roadmap: createSeedRoadmap(),
    dailyLogs: [],
    labCtf: [],
    notes: [],
    portfolio: [],
    certificates: [],
    skillMatrix: {
      areas: ['Networking', 'Linux', 'Windows', 'SIEM', 'Python', 'Forensik', 'Web Security'],
      snapshots: [
        {
          id: 'snap-awal',
          monthLabel: 'Bulan 0 (Awal)',
          date: today,
          scores: {
            Networking: 1,
            Linux: 1,
            Windows: 1,
            SIEM: 0,
            Python: 1,
            Forensik: 0,
            'Web Security': 0,
          },
        },
      ],
    },
    weeklyReviews: [],
  };
}
