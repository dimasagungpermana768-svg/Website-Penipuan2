// ==========================================
// 0. UTILITAS: MOBILE NAVBAR, TOAST, SCROLL REVEAL & SPOTLIGHT
// ==========================================
function initMobileNav() {
    const navContent = document.querySelector(".navbar .nav-content");
    const navLinks = document.querySelector(".navbar .nav-links");
    if (!navContent || !navLinks) return;

    // Lewati jika halaman admin memaksa nav-links tetap horizontal
    if (navLinks.style.display === "flex") return;

    if (!navContent.querySelector(".nav-toggle")) {
        const toggleBtn = document.createElement("button");
        toggleBtn.className = "nav-toggle";
        toggleBtn.type = "button";
        toggleBtn.setAttribute("aria-label", "Buka Menu Navigasi");
        toggleBtn.setAttribute("aria-expanded", "false");
        toggleBtn.innerHTML = `<span></span><span></span><span></span>`;

        navContent.insertBefore(toggleBtn, navLinks);

        const setMenuState = (isOpen) => {
            toggleBtn.classList.toggle("active", isOpen);
            navLinks.classList.toggle("open", isOpen);
            toggleBtn.setAttribute("aria-expanded", String(isOpen));
        };

        toggleBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const willOpen = !navLinks.classList.contains("open");
            setMenuState(willOpen);
        });

        // Tutup menu otomatis saat salah satu link diklik di HP
        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => setMenuState(false));
        });

        // Tutup menu jika pengguna mengetuk area di luar navbar
        document.addEventListener("click", (e) => {
            if (!navContent.contains(e.target) && navLinks.classList.contains("open")) {
                setMenuState(false);
            }
        });
    }
}

function initToastContainer() {
    if (!document.getElementById("toast-container")) {
        const container = document.createElement("div");
        container.id = "toast-container";
        container.className = "toast-container";
        document.body.appendChild(container);
    }
}

function showToast(message, type = "success") {
    initToastContainer();
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    const icon = type === "success" ? "✅" : "🚨";

    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span>${icon} ${escapeHTML(message)}</span>
        <button class="toast-close" aria-label="Tutup">&times;</button>
    `;

    const closeToast = () => {
        toast.classList.add("toast-hide");
        toast.addEventListener("animationend", () => toast.remove(), { once: true });
    };

    toast.querySelector(".toast-close").addEventListener("click", closeToast);
    container.appendChild(toast);

    setTimeout(() => {
        if (document.body.contains(toast)) closeToast();
    }, 4000);
}

function initSpotlightCards() {
    document.querySelectorAll(".step-card, .quiz-box, .form-card").forEach(el => {
        el.classList.add("spotlight-card");
    });

    document.addEventListener("mousemove", (e) => {
        const card = e.target.closest(".spotlight-card");
        if (!card) return;
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
}

function initScrollReveal() {
    const targets = document.querySelectorAll(
        ".section-header, .quiz-box, .form-card, .recent-reports"
    );
    targets.forEach(el => el.classList.add("reveal"));

    document.querySelectorAll(".step-card").forEach((card, idx) => {
        card.classList.add("reveal", `delay-${(idx % 4) + 1}`);
    });

    const revealElements = document.querySelectorAll(".reveal");

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach(el => el.classList.add("active"));
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("active");
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealElements.forEach(el => observer.observe(el));
}

function escapeHTML(str) {
    return String(str ?? "").replace(/[&<>'"]/g, tag => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"
    }[tag]));
}

// ==========================================
// 0B. TYPEWRITER PLACEHOLDER & LIVE DETECTOR
// ==========================================
function initTypewriterPlaceholder() {
    const inputCek = document.getElementById("input-cek");
    if (!inputCek) return;

    const contohTeks = [
        "Cek nomor WA: 0812-0000-1122...",
        "Cek akun IG: @tebusmurah_iphone_beacukai.id...",
        "Cek link: http://cek-status-paket-kurir.top...",
        "Cek file: Undangan_Pernikahan_Digital.apk...",
        "Cek akun TikTok: @titipdana_profit_amanah88..."
    ];

    let idxKalimat = 0;
    let idxHuruf = 0;
    let sedangMenghapus = false;

    function jalankanKetik() {
        if (document.activeElement === inputCek || inputCek.value.trim() !== "") {
            inputCek.placeholder = "Ketik No. HP, @username, atau link mencurigakan...";
            setTimeout(jalankanKetik, 500);
            return;
        }

        const kalimatAktif = contohTeks[idxKalimat];

        if (!sedangMenghapus) {
            idxHuruf++;
            inputCek.placeholder = kalimatAktif.slice(0, idxHuruf) + "|";

            if (idxHuruf === kalimatAktif.length) {
                inputCek.placeholder = kalimatAktif;
                sedangMenghapus = true;
                setTimeout(jalankanKetik, 1800);
                return;
            }
            setTimeout(jalankanKetik, 52);
        } else {
            idxHuruf--;
            inputCek.placeholder = kalimatAktif.slice(0, idxHuruf) + (idxHuruf > 0 ? "|" : "");

            if (idxHuruf === 0) {
                sedangMenghapus = false;
                idxKalimat = (idxKalimat + 1) % contohTeks.length;
                setTimeout(jalankanKetik, 350);
                return;
            }
            setTimeout(jalankanKetik, 28);
        }
    }

    jalankanKetik();
}

function analisisPolaInput(teks) {
    const val = teks.trim();
    if (!val) return null;

    if (/\.(apk|exe|bat|scr)(\?|$|\s)/i.test(val) || val.toLowerCase().includes(".apk")) {
        return {
            level: "danger",
            judul: "Risiko Tinggi: File Aplikasi (.APK) Terdeteksi",
            deskripsi: "File .APK dari chat pribadi sering dipakai mencuri SMS & kode OTP m-banking. Jangan pernah diinstal!"
        };
    }

    const polaDomainPhishing = /\.(xyz|top|site|online|icu|vip|buzz|click|club|work|link|store|fun)(\/|\?|$)/i;
    const polaKataPhishing = /(danakaget|tarif-bank|perubahan-tarif|cek-resi|cek-status-paket|meta-security|klaim-hadiah|tebus-murah|undian-resmi|beacukai-lelang)/i;
    if (polaDomainPhishing.test(val) || polaKataPhishing.test(val)) {
        return {
            level: "danger",
            judul: "Peringatan: Pola Link Phishing Terdeteksi",
            deskripsi: "Domain atau kata kunci ini sangat sering digunakan situs tiruan untuk mencuri PIN, password, dan OTP."
        };
    }

    if (/(bit\.ly|tinyurl\.com|s\.id|cutt\.ly|t\.co|rb\.gy|shorturl\.at)\//i.test(val)) {
        return {
            level: "warning",
            judul: "Waspada: Tautan Diperpendek (URL Shortener)",
            deskripsi: "Link singkat menyembunyikan alamat tujuan asli. Pastikan pengirimnya benar-benar pihak resmi."
        };
    }

    if (/^(\+62|62|0)8[1-9][0-9\-\s]{6,13}$/.test(val)) {
        return {
            level: "info",
            judul: "Format Nomor HP / WhatsApp Terdeteksi",
            deskripsi: "Klik \"Periksa Sekarang\" untuk mencocokkan nomor ini dengan laporan penipuan di database."
        };
    }

    if (/^@[a-zA-Z0-9._]{3,30}$/.test(val)) {
        return {
            level: "info",
            judul: "Format Akun Media Sosial Terdeteksi",
            deskripsi: "Klik \"Periksa Sekarang\" untuk mengecek apakah username ini pernah dilaporkan."
        };
    }

    if (/^https?:\/\//i.test(val) || /^[a-z0-9\-]+\.[a-z]{2,}/i.test(val)) {
        return {
            level: "info",
            judul: "Tautan Website Terdeteksi",
            deskripsi: "Periksa ejaan alamat domain dengan teliti, lalu klik \"Periksa Sekarang\" untuk mengecek database."
        };
    }

    return null;
}

function initLiveDetector() {
    const searchForm = document.getElementById("form-cek");
    const inputCek = document.getElementById("input-cek");
    if (!searchForm || !inputCek) return;

    const detectorBox = document.createElement("div");
    detectorBox.id = "live-detector";
    detectorBox.className = "live-detector hidden";
    searchForm.insertAdjacentElement("afterend", detectorBox);

    inputCek.addEventListener("input", () => {
        const hasilAnalisis = analisisPolaInput(inputCek.value);

        if (!hasilAnalisis) {
            detectorBox.className = "live-detector hidden";
            detectorBox.innerHTML = "";
            return;
        }

        detectorBox.className = `live-detector detector-${hasilAnalisis.level}`;
        detectorBox.innerHTML = `
            <span class="live-detector-dot"></span>
            <div>
                <strong>${escapeHTML(hasilAnalisis.judul)}</strong>
                <span>${escapeHTML(hasilAnalisis.deskripsi)}</span>
            </div>
        `;
    });
}

// ==========================================
// 1. DATA, FILTER & MODAL BLUR MODUS PENIPUAN
// ==========================================
const dataModus = [
    {
        id: 1,
        platform: "WhatsApp",
        judul: "File APK Undangan & Resi Kurir",
        ringkasan: "Pelaku mengirim file berakhiran .APK yang menyamar sebagai undangan pernikahan atau foto paket.",
        detail: "Saat file .APK diinstal, aplikasi berbahaya tersebut meminta izin membaca SMS (termasuk kode OTP m-banking) dan meneruskannya ke pelaku secara diam-diam.",
        pencegahan: "Jangan pernah menginstal file berformat .APK yang dikirim lewat chat pribadi. File dokumen atau foto asli hanya berformat .JPG, .PNG, atau .PDF."
    },
    {
        id: 2,
        platform: "Instagram",
        judul: "Giveaway Palsu & Tebus Murah",
        ringkasan: "Akun tiruan selebgram atau toko besar mengumumkan kamu menang undian berhadiah HP/uang.",
        detail: "Korban diminta mentransfer sejumlah uang terlebih dahulu dengan dalih biaya administrasi, pajak hadiah, atau ongkos kirim sebelum hadiah dikirim.",
        pencegahan: "Periksa tanda centang biru asli, riwayat perubahan username, dan ingat bahwa undian resmi tidak pernah meminta transfer uang di awal."
    },
    {
        id: 3,
        platform: "TikTok",
        judul: "Investasi & Titip Dana Cepat Kaya",
        ringkasan: "Konten memamerkan tangkapan layar saldo besar dengan janji profit berlipat dalam hitungan jam.",
        detail: "Pelaku mengarahkan korban ke grup Telegram dan meminta deposit bertahap. Setelah dana terkumpul besar, akun korban langsung diblokir.",
        pencegahan: "Pastikan entitas investasi terdaftar resmi di OJK. Abaikan tawaran keuntungan pasti dalam waktu singkat."
    },
    {
        id: 4,
        platform: "Facebook",
        judul: "Phishing Peringatan Blokir Halaman",
        ringkasan: "Pesan mengatasnamakan Meta/Facebook menyebut akun melanggar hak cipta dan akan dihapus.",
        detail: "Korban diarahkan ke link palsu untuk mengisi email, password, dan kode otentikasi dua faktor sehingga akun diambil alih.",
        pencegahan: "Cek alamat domain URL dengan teliti. Notifikasi resmi Facebook hanya muncul di menu pengaturan aplikasi, bukan lewat pesan atau komentar."
    }
];

const modusContainer = document.getElementById("modus-container");

function tampilkanModus(filter = "Semua") {
    if (!modusContainer) return;
    modusContainer.innerHTML = "";
    const hasil = filter === "Semua" ? dataModus : dataModus.filter(m => m.platform === filter);

    hasil.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "card spotlight-card";
        card.style.animationDelay = `${index * 0.08}s`;
        card.innerHTML = `
            <div>
                <span class="badge-danger">${escapeHTML(item.platform)}</span>
                <h3>${escapeHTML(item.judul)}</h3>
                <p>${escapeHTML(item.ringkasan)}</p>
            </div>
            <button class="btn-outline" onclick="bukaModal(${item.id})">Pelajari Pola & Pencegahan</button>
        `;
        modusContainer.appendChild(card);
    });
}

document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        document.querySelector(".filter-btn.active").classList.remove("active");
        btn.classList.add("active");
        tampilkanModus(btn.dataset.platform);
    });
});

// Modal Detail dengan Transisi Blur
const modal = document.getElementById("modal-modus");

function bukaModal(id) {
    if (!modal) return;
    const item = dataModus.find(m => m.id === id);
    if (!item) return;

    document.getElementById("modal-platform").textContent = item.platform;
    document.getElementById("modal-judul").textContent = item.judul;
    document.getElementById("modal-deskripsi").textContent = item.detail;
    document.getElementById("modal-pencegahan").textContent = item.pencegahan;

    modal.classList.remove("hidden");
    requestAnimationFrame(() => modal.classList.add("show"));
}

function tutupModal() {
    if (!modal) return;
    modal.classList.remove("show");
    setTimeout(() => {
        if (!modal.classList.contains("show")) {
            modal.classList.add("hidden");
        }
    }, 300);
}

const btnTutupModal = document.getElementById("tutup-modal");
if (btnTutupModal) btnTutupModal.addEventListener("click", tutupModal);
if (modal) {
    modal.addEventListener("click", (e) => {
        if (e.target === modal) tutupModal();
    });
}
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && modal.classList.contains("show")) tutupModal();
});

// ==========================================
// 2. SIMULASI CHAT MEDSOS ASLI (KUIS INTERAKTIF)
// ==========================================
const soalKuis = [
    {
        platform: "WhatsApp",
        pengirim: "+62 812-0000-1122",
        inisial: "WA",
        statusOnline: "online • Nomor Tidak Dikenal",
        diteruskan: true,
        pesan: "Halo Kak, ini foto bukti resi paketnya ya, kurir mau antar ke alamat tapi rumah kosong. Tolong dicek segera.",
        waktu: "10:14",
        lampiran: {
            tipe: "file",
            namaFile: "Cek_Foto_Paket.apk",
            infoFile: "4.2 MB • Aplikasi Android (.APK)"
        },
        opsi: [
            {
                teks: "Klik & unduh file untuk melihat foto resi paket",
                balasanUser: "Sebentar ya, saya unduh dulu fotonya...",
                benar: false
            },
            {
                teks: "Abaikan & blokir karena foto asli tidak berformat .APK",
                balasanUser: "🚫 Blokir nomor & laporkan spam",
                benar: true
            }
        ],
        penjelasan: "Tepat! Foto atau dokumen kurir asli hanya berformat .JPG atau .PDF. File .APK adalah aplikasi berbahaya yang membaca SMS kode OTP m-banking secara diam-diam."
    },
    {
        platform: "Instagram",
        pengirim: "@giveaway_iphone.resmi99",
        inisial: "IG",
        statusOnline: "Instagram • Tidak mengikuti Anda",
        diteruskan: false,
        pesan: "Selamat! 🎉 Akun kamu terpilih menang iPhone 15 Pro Max! Segera klaim hadiah sebelum hangus dalam 15 menit dengan login verifikasi di tautan resmi kami:",
        waktu: "14:32",
        lampiran: {
            tipe: "link",
            domain: "bit.ly",
            judulLink: "Portal Klaim Hadiah Resmi — Verifikasi Login",
            url: "http://bit.ly/klaim-hadiah-ig2026"
        },
        opsi: [
            {
                teks: "Abaikan & hapus DM — ini phishing pencuri akun IG",
                balasanUser: "🗑️ Hapus permintaan pesan & blokir akun",
                benar: true
            },
            {
                teks: "Buka link dan login agar hadiah tidak hangus",
                balasanUser: "Wah serius menang? Saya coba login dulu deh...",
                benar: false
            }
        ],
        penjelasan: "Benar! Memasukkan username dan password Instagram di tautan pihak ketiga adalah metode phishing agar akunmu langsung diambil alih pelaku."
    },
    {
        platform: "WhatsApp",
        pengirim: "+62 857-0000-3344",
        inisial: "CS",
        statusOnline: "Akun Bisnis • Tidak Terverifikasi",
        diteruskan: true,
        pesan: "Yth. Nasabah, mulai hari ini biaya transaksi naik menjadi Rp150.000/bulan. Jika tidak setuju & tetap ingin tarif lama Rp6.500, segera isi formulir pembatalan berikut:",
        waktu: "09:05",
        lampiran: {
            tipe: "link",
            domain: "konfirmasi-perubahan-tarif-bank.xyz",
            judulLink: "Formulir Pembatalan Kenaikan Tarif Nasabah",
            url: "http://konfirmasi-perubahan-tarif-bank.xyz"
        },
        opsi: [
            {
                teks: "Isi formulir agar saldo tidak terpotong Rp150.000",
                balasanUser: "Waduh mahal banget, saya isi formulirnya sekarang...",
                benar: false
            },
            {
                teks: "Abaikan — domain .xyz adalah situs phishing palsu",
                balasanUser: "🚫 Blokir nomor penipu & hubungi call center resmi bank",
                benar: true
            }
        ],
        penjelasan: "Tepat sekali! Bank resmi tidak pernah memakai domain .xyz atau mengirim link perubahan tarif lewat nomor WhatsApp pribadi."
    },
    {
        platform: "Instagram",
        pengirim: "@titipdana_profit_amanah88",
        inisial: "TD",
        statusOnline: "Aktif sekarang",
        diteruskan: false,
        pesan: "Halo kak! Slot titip dana sore ini masih sisa 2 ya 🔥 Modal Rp500.000 langsung cair Rp4.500.000 dalam 2 jam, dijamin amanah 100%. Mau ikut sekarang kak?",
        waktu: "16:48",
        lampiran: null,
        opsi: [
            {
                teks: "Tolak & blokir — investasi bodong janji profit tidak wajar",
                balasanUser: "🚫 Blokir akun & laporkan penipuan investasi",
                benar: true
            },
            {
                teks: "Coba transfer modal kecil dulu untuk tes pencairan",
                balasanUser: "Boleh kak, saya transfer Rp500.000 dulu ya...",
                benar: false
            }
        ],
        penjelasan: "Benar! Tidak ada investasi legal berizin OJK yang mampu menggandakan uang hingga 9 kali lipat dalam hitungan jam."
    }
];

let indeksKuis = 0;
let skor = 0;
let typingTimer = null;
const quizContainer = document.getElementById("quiz-container");

function renderLampiranChat(lampiran) {
    if (!lampiran) return "";

    if (lampiran.tipe === "file") {
        return `
            <div class="chat-attachment-file">
                <div class="chat-file-icon">📦</div>
                <div class="chat-file-meta">
                    <strong>${escapeHTML(lampiran.namaFile)}</strong>
                    <span>${escapeHTML(lampiran.infoFile)}</span>
                </div>
            </div>
        `;
    }

    if (lampiran.tipe === "link") {
        return `
            <div class="chat-attachment-link">
                <div class="link-domain">${escapeHTML(lampiran.domain)}</div>
                <div class="link-title">${escapeHTML(lampiran.judulLink)}</div>
                <div class="link-url">${escapeHTML(lampiran.url)}</div>
            </div>
        `;
    }

    return "";
}

function muatKuis() {
    if (!quizContainer) return;

    if (typingTimer) {
        clearTimeout(typingTimer);
        typingTimer = null;
    }

    const persentase = Math.round((indeksKuis / soalKuis.length) * 100);

    if (indeksKuis >= soalKuis.length) {
        quizContainer.innerHTML = `
            <div class="quiz-progress-wrapper">
                <div class="quiz-progress-bar" style="width: 100%;"></div>
            </div>
            <div class="quiz-stage" style="text-align: center; padding: 1rem 0;">
                <h3>🎉 Simulasi Chat Selesai!</h3>
                <p style="margin: 1rem 0; font-size: 1.05rem; color: var(--text-secondary);">
                    Skor ketelitianmu: <strong style="color: var(--cyan);">${skor} dari ${soalKuis.length}</strong> kasus berhasil dihindari
                </p>
                <button class="btn-primary" onclick="ulangKuis()">Ulangi Simulasi Chat</button>
            </div>
        `;
        return;
    }

    const q = soalKuis[indeksKuis];
    const isWA = q.platform === "WhatsApp";

    quizContainer.innerHTML = `
        <div class="quiz-top-meta">
            <span class="badge-warning">Kasus ${indeksKuis + 1} dari ${soalKuis.length}</span>
            <span class="quiz-score-pill">Skor Aman: ${skor}/${soalKuis.length}</span>
        </div>
        <div class="quiz-progress-wrapper">
            <div class="quiz-progress-bar" style="width: ${persentase}%;"></div>
        </div>

        <div class="quiz-stage">
            <div class="chat-window">
                <div class="chat-header">
                    <div class="chat-user-info">
                        <div class="chat-avatar ${isWA ? "wa-theme" : "ig-theme"}">${escapeHTML(q.inisial)}</div>
                        <div style="min-width: 0;">
                            <div class="chat-sender-name">${escapeHTML(q.pengirim)}</div>
                            <div class="chat-sender-sub is-typing" id="chat-status-text">sedang mengetik...</div>
                        </div>
                    </div>
                    <span class="chat-platform-tag ${isWA ? "wa-tag" : "ig-tag"}">${escapeHTML(q.platform)}</span>
                </div>

                <div class="chat-body" id="chat-body-area">
                    <div class="chat-system-notice">
                        🔒 Pesan masuk dari akun tidak dikenal. Periksa isi pesan sebelum bertindak.
                    </div>
                    <div class="typing-bubble" id="typing-indicator" aria-label="Sedang mengetik">
                        <span></span><span></span><span></span>
                    </div>
                </div>
            </div>

            <div id="quiz-controls-area" class="hidden">
                <span class="quiz-action-label">Pilih tindakan yang akan kamu ambil:</span>
                <div class="quiz-options">
                    ${q.opsi.map((o, i) => `
                        <button class="quiz-opt-btn" data-index="${i}" onclick="jawabKuis(this, ${i})">
                            ${escapeHTML(o.teks)}
                        </button>
                    `).join("")}
                </div>
            </div>

            <div id="quiz-feedback"></div>
        </div>
    `;

    typingTimer = setTimeout(() => {
        const typingEl = document.getElementById("typing-indicator");
        const chatBody = document.getElementById("chat-body-area");
        const statusText = document.getElementById("chat-status-text");
        const controlsArea = document.getElementById("quiz-controls-area");

        if (!chatBody) return;

        if (typingEl) typingEl.remove();
        if (statusText) {
            statusText.textContent = q.statusOnline;
            statusText.classList.remove("is-typing");
        }

        const bubble = document.createElement("div");
        bubble.className = "chat-bubble incoming";
        bubble.innerHTML = `
            ${q.diteruskan ? `<div class="chat-forwarded">↪ Diteruskan berkali-kali</div>` : ""}
            <div>${escapeHTML(q.pesan)}</div>
            ${renderLampiranChat(q.lampiran)}
            <span class="chat-time">${escapeHTML(q.waktu)}</span>
        `;
        chatBody.appendChild(bubble);

        if (controlsArea) controlsArea.classList.remove("hidden");
    }, 1100);
}

function jawabKuis(btnKlik, opsiIdx) {
    const q = soalKuis[indeksKuis];
    const pilihan = q.opsi[opsiIdx];
    const semuaTombol = document.querySelectorAll(".quiz-opt-btn");
    const chatBody = document.getElementById("chat-body-area");

    semuaTombol.forEach((btn, idx) => {
        btn.disabled = true;
        if (q.opsi[idx].benar) {
            btn.classList.add("opt-correct");
        }
    });

    if (pilihan.benar) {
        skor++;
    } else {
        btnKlik.classList.add("opt-wrong");
    }

    if (chatBody) {
        const replyBubble = document.createElement("div");
        replyBubble.className = "chat-bubble outgoing";
        replyBubble.innerHTML = `
            <div>${escapeHTML(pilihan.balasanUser)}</div>
            <span class="chat-time">Baru saja ✓✓</span>
        `;
        chatBody.appendChild(replyBubble);
    }

    const feedback = document.getElementById("quiz-feedback");
    feedback.innerHTML = `
        <div class="quiz-feedback-card ${pilihan.benar ? "result-safe" : "result-danger"}">
            <strong>${pilihan.benar ? "✅ Keputusan Tepat! Kamu Aman dari Penipuan" : "❌ Hati-Hati! Kamu Masuk Jebakan Pelaku"}</strong>
            <p style="margin-top: 0.4rem;">${escapeHTML(q.penjelasan)}</p>
            <button class="btn-primary" style="margin-top: 0.9rem;" onclick="lanjutKuis()">
                ${indeksKuis + 1 < soalKuis.length ? "Lanjut ke Chat Berikutnya →" : "Lihat Skor Akhir"}
            </button>
        </div>
    `;
}

function lanjutKuis() { indeksKuis++; muatKuis(); }
function ulangKuis() { indeksKuis = 0; skor = 0; muatKuis(); }

// ==========================================
// 3. KONEKSI KE MYSQL VIA API.PHP + LOADING SPINNER
// ==========================================
const formCek = document.getElementById("form-cek");
if (formCek) {
    formCek.addEventListener("submit", async (e) => {
        e.preventDefault();
        const keyword = document.getElementById("input-cek").value.trim();
        const boxHasil = document.getElementById("hasil-cek");
        const btnCek = e.target.querySelector("button[type='submit']");
        const teksAsli = btnCek.textContent;

        btnCek.disabled = true;
        btnCek.innerHTML = `<span class="spinner"></span> Memeriksa...`;
        boxHasil.classList.add("hidden");

        try {
            const res = await fetch(`api.php?cari=${encodeURIComponent(keyword)}`);
            const json = await res.json();

            boxHasil.classList.remove("hidden", "result-danger", "result-safe");

            if (json.data && json.data.length > 0) {
                boxHasil.classList.add("result-danger");
                boxHasil.innerHTML = `
                    <strong>🚨 TERINDIKASI PENIPUAN (${json.data.length} Laporan Ditemukan)</strong>
                    <p style="margin-top: 0.4rem;">Target: <b>${escapeHTML(json.data[0].target_penipu)}</b> (${escapeHTML(json.data[0].platform)})</p>
                    <p>Kronologi: ${escapeHTML(json.data[0].kronologi)}</p>
                `;
            } else {
                boxHasil.classList.add("result-safe");
                boxHasil.innerHTML = `
                    <strong>✅ Belum Ada Laporan di Database</strong>
                    <p style="margin-top: 0.4rem;">Data "<b>${escapeHTML(keyword)}</b>" belum tercatat. Tetap waspada dan jangan pernah membagikan kode OTP.</p>
                `;
            }
        } catch (err) {
            boxHasil.classList.remove("hidden", "result-safe");
            boxHasil.classList.add("result-danger");
            boxHasil.innerHTML = `<strong>⚠️ Gagal terhubung ke server PHP/MySQL.</strong> Pastikan website dibuka melalui <code>http://localhost/waspada-sosmed/</code>.`;
        } finally {
            btnCek.disabled = false;
            btnCek.textContent = teksAsli;
        }
    });
}

async function muatLaporanTerbaru() {
    const listContainer = document.getElementById("daftar-laporan");
    if (!listContainer) return;

    listContainer.innerHTML = `<p class="text-muted"><span class="spinner spinner-dark"></span> Memuat data dari database...</p>`;

    try {
        const res = await fetch("api.php");
        const json = await res.json();

        if (!json.data || json.data.length === 0) {
            listContainer.innerHTML = `<p class="text-muted">Belum ada laporan tercatat.</p>`;
            return;
        }

        listContainer.innerHTML = json.data.map((item, idx) => `
            <div class="report-item spotlight-card" style="animation-delay: ${idx * 0.07}s;">
                <span class="badge-danger">${escapeHTML(item.platform)} • ${escapeHTML(item.kategori)}</span>
                <h4 style="margin: 0.4rem 0;">${escapeHTML(item.target_penipu)}</h4>
                <p style="font-size: 0.9rem; color: #475569;">${escapeHTML(item.kronologi)}</p>
            </div>
        `).join("");
    } catch (err) {
        listContainer.innerHTML = `<p class="text-muted">Jalankan via server lokal (XAMPP/Laragon) untuk memuat data MySQL.</p>`;
    }
}

const formLapor = document.getElementById("form-lapor");
if (formLapor) {
    formLapor.addEventListener("submit", async (e) => {
        e.preventDefault();
        const btnKirim = e.target.querySelector("button[type='submit']");
        const teksAsli = btnKirim.textContent;

        const payload = {
            kategori: document.getElementById("lapor-kategori").value,
            platform: document.getElementById("lapor-platform").value,
            target_penipu: document.getElementById("lapor-target").value,
            kronologi: document.getElementById("lapor-kronologi").value
        };

        btnKirim.disabled = true;
        btnKirim.innerHTML = `<span class="spinner"></span> Mengirim Laporan...`;

        try {
            const res = await fetch("api.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            const json = await res.json();

            if (json.status === "success") {
                showToast(json.message, "success");
                e.target.reset();
                muatLaporanTerbaru();
            } else {
                showToast(json.message || "Terjadi kesalahan saat menyimpan.", "error");
            }
        } catch (err) {
            showToast("Gagal mengirim laporan. Pastikan Apache dan MySQL di XAMPP aktif.", "error");
        } finally {
            btnKirim.disabled = false;
            btnKirim.textContent = teksAsli;
        }
    });
}

// ==========================================
// INISIALISASI HALAMAN
// ==========================================
initMobileNav();
initToastContainer();
initSpotlightCards();
initScrollReveal();
initTypewriterPlaceholder();
initLiveDetector();
tampilkanModus();
muatKuis();
muatLaporanTerbaru();