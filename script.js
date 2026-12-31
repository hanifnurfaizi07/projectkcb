const $ = id => document.getElementById(id);
// hasil: teks, skor, alasan, langkah
const H = (t, s, d, a) => ({
    t, s, d, a
});
// pertanyaan lanjutan: teks, judul, keterangan, opsi
const L = (t, j, k, o) => ({
    t, next: {
        j, k, o
    }
});
const awal = {
    j: "Pilih jenis pesan", k: "Apa isi utama pesan WhatsApp yang kamu terima?", o: [
        L("A. File aplikasi (.APK)", "Siapa pengirim file APK ini?", "APK sering dipakai untuk mencuri SMS dan OTP.", [
            H("Nomor asing / mengaku kurir, bank, PLN, polisi, atau undangan", 100, "Instansi resmi dan kurir tidak mengirim APK lewat chat pribadi.", [
                "Jangan install file tersebut.", "Hapus file lalu blokir pengirimnya."
            ]),
            L("Nomor teman / keluarga yang saya kenal", "Sudah konfirmasi lewat telepon?", "Tanyakan lewat telepon biasa, bukan chat.", [
                H("Sudah, dia memang sengaja mengirim", 10, "Pengiriman sudah dipastikan ke orangnya.", ["Tetap periksa izin akses aplikasi."]),
                H("Belum / menolak ditelepon / banyak alasan", 65, "Akun temanmu bisa saja dipakai orang lain.", [
                    "Telepon lewat panggilan seluler.", "Jangan pasang file dulu."
                ])
            ])
        ]),
        L("B. Link / tautan website", "Bentuk tautannya seperti apa?", "Pilih yang paling mirip.", [
            L("Link singkat (bit.ly, tinyurl, t.me) atau alamat panjang berbelit", "Ada iming-iming atau ancaman?", "Periksa kalimat di sekitar link.", [
                H("Ada hadiah, kerja paruh waktu, atau ancaman blokir", 95, "Dipakai untuk memancing data login dan rekening.", [
                    "Jangan buka link.", "Jangan isi kata sandi atau PIN."
                ]),
                H("Tidak ada, hanya link dari teman atau grup", 45, "Link bisa terkirim otomatis dari akun bermasalah.", ["Tanyakan dulu ke pengirimnya."])
            ]),
            H("Mengaku bank/layanan resmi tapi dari nomor biasa", 90, "Pemberitahuan resmi tidak datang dari nomor biasa tanpa verifikasi.", ["Abaikan, buka aplikasi resminya langsung."]),
            H("Dari akun centang hijau / situs resmi yang biasa dipakai", 0, "Jalur pengirim sesuai kanal resmi.", ["Tetap rahasiakan kata sandi dan OTP."])
        ]),
        L("C. Minta transfer uang / pulsa", "Siapa yang meminta transfer?", "Pilih identitas pengirim.", [
            L("Mengaku teman/keluarga ganti nomor atau nomor asing", "Bagaimana saat diajak telepon?", "Coba telepon atau video call.", [
                H("Menolak, banyak alasan, atau tidak diangkat", 85, "Penipu selalu menghindari suara dan wajah asli.", [
                    "Jangan transfer.", "Telepon nomor lama kerabatmu."
                ]),
                H("Terbukti suara/wajah kerabat asli", 0, "Identitas sudah dipastikan.", ["Simpan bukti transfer."])
            ]),
            H("Mengaku atasan, minta voucher / transfer rahasia", 80, "Penipu memanfaatkan rasa sungkan bawahan.", ["Pastikan lewat tatap muka atau jalur kantor."])
        ]),
        L("D. Minta kode OTP / PIN / password", "Bagaimana kode itu diminta?", "Lihat situasinya.", [
            H("Orang atau CS di chat pribadi meminta kode saya", 100, "Petugas resmi tidak pernah meminta OTP. Itu untuk mengambil alih akun.", [
                "Jangan kirim OTP/PIN.", "Blokir dan aktifkan verifikasi dua langkah."
            ]),
            H("Saya sendiri sedang login di aplikasi resmi", 0, "Wajar karena kamu yang memulai.", ["Masukkan kode hanya di aplikasi resmi."])
        ])
    ]
};
let riwayat = [awal], pilihan = null, akhir = null;
function tampil() {
    const q = riwayat[riwayat.length - 1];
    pilihan = akhir = null;
    $("judul").textContent = q.j;
    $("ket").textContent = q.k;
    $("hasil").hidden = true;
    $("opsi").replaceChildren(...q.o.map(o => {
        const b = document.createElement("button");
        b.className = "pilihan";
        b.textContent = o.t;
        b.onclick = () => {
            pilihan = o;
            document.querySelectorAll(".pilihan").forEach(x => x.classList.toggle("dipilih", x === b));
            $("lanjut").disabled = false;
        };
        return b;
    }));
    $("lanjut").hidden = false;
    $("lanjut").disabled = true;
    $("kembali").hidden = riwayat.length === 1;
    $("kembali").textContent = "Kembali";
    tahap(riwayat.length === 1 ? 1 : 2);
}
function tahap(n) {
    document.querySelectorAll(".tahap span").forEach((s, i) => s.classList.toggle("on", i < n));
}
function hasil(o) {
    akhir = o;
    const [judul, warna] = o.s >= 70 ? [
        "Sangat berisiko, indikasi penipuan", "#c5301f"
    ] : o.s >= 40 ? [
        "Waspada, masih abu-abu", "#96620a"
    ] : [
        "Cenderung aman", "#0b7a5c"
    ];
    $("judul").textContent = $("ket").textContent = "";
    $("opsi").replaceChildren();
    $("hasil").innerHTML = `<div style="background:${warna}"><h3>${judul}</h3><p>Skor risiko ${o.s} / 100</p></div>
    <p>${o.d}</p><ul>${o.a.map(x => `<li>${x}</li>`).join("")}</ul>
    ${o.s >= 70 ? '<button class="btn merah" id="bagi">Bagikan peringatan ke WhatsApp</button>' : ""}`;
    $("hasil").hidden = false;
    if ($("bagi"))
        $("bagi").onclick = () => {
            const teks = `PERINGATAN PENIPUAN WHATSAPP\nCiri: "${akhir.t}"\nJangan klik link, pasang APK, kirim OTP, atau transfer sebelum menelepon langsung.`;
            window.open("https://api.whatsapp.com/send?text=" + encodeURIComponent(teks), "_blank");
        };
    $("lanjut").hidden = true;
    $("kembali").hidden = false;
    $("kembali").textContent = "Cek pesan lain";
    tahap(3);
}
$("lanjut").onclick = () => {
    if (pilihan.next) {
        riwayat.push(pilihan.next);
        tampil();
    }
    else
        hasil(pilihan);
};
$("kembali").onclick = () => {
    if (akhir)
        riwayat = [awal];
    else
        riwayat.pop();
    tampil();
};
tampil();

// Gulir ke bagian tujuan tanpa berpindah alamat (aman di compiler online)
document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
        event.preventDefault();
        const tujuan = document.querySelector(link.getAttribute("href"));
        if (tujuan) {
            tujuan.scrollIntoView({ behavior: "smooth" });
        }
    });
});

// ===== Demba AI (tambahan) =====
(() => {
const kotak = document.getElementById("kotak-demba");
const obrolan = document.getElementById("obrolan");
const tanya = document.getElementById("tanya");
const foto = document.getElementById("foto");
const kirim = document.getElementById("kirim");

document.getElementById("buka-demba").addEventListener("click", () => {
    kotak.hidden = !kotak.hidden;
});

function tambah(teks, kelas) {
    const d = document.createElement("div");
    d.textContent = teks;
    d.className = kelas;
    obrolan.appendChild(d);
    return d;
}

// Foto dikecilkan supaya tidak ditolak server
async function kecilkan(file) {
    const img = await createImageBitmap(file);
    const s = Math.min(1, 1280 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * s;
    c.height = img.height * s;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL("image/jpeg", 0.8).split(",")[1];
}

kirim.addEventListener("click", async () => {
    const teks = tanya.value.trim();
    const file = foto.files[0];
    if (!teks && !file) {
        return;
    }
    tambah(teks || "(mengirim foto)", "saya");
    const balasan = tambah("", "ai mengetik");
    balasan.innerHTML = "<i></i><i></i><i></i>";
    balasan.setAttribute("aria-label", "Demba sedang mengetik");
    obrolan.scrollTop = obrolan.scrollHeight;
    kirim.disabled = true;
    try {
        const gambar = file ? await kecilkan(file) : null;
        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ teks, gambar })
        });
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error);
        }
        balasan.textContent = data.jawaban;
        tanya.value = "";
        foto.value = "";
    } catch (e) {
        balasan.textContent = "Maaf, Demba AI belum bisa menjawab. Silakan coba lagi beberapa saat.";
    }
    balasan.classList.remove("mengetik");
    balasan.removeAttribute("aria-label");
    obrolan.scrollTop = balasan.offsetTop - obrolan.offsetTop;
    kirim.disabled = false;
});

// Sapaan pembuka
tambah("Selamat datang di Demba AI, asisten pemeriksa pesan mencurigakan WA-PhishGuard.\n\nSilakan jelaskan pesan yang Anda terima atau kirimkan tangkapan layarnya. Demi keamanan, mohon tutupi kode OTP, PIN, nomor rekening, dan data pribadi lainnya.", "ai");
})();