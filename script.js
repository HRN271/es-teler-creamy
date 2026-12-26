// ===== DATA YANG SERING BERUBAH =====

// Nomor WhatsApp penjual
// Cara mengisi: awali 62, tanpa 0 di depan, +, spasi, atau strip. Contoh: "62xxxxxxxxxx"
const NOMOR_WA = "6289525803753";

// Satu baris untuk satu menu. Harga ditulis angka saja, tanpa Rp dan titik.
// Menu yang belum punya foto ditulis foto: ""
const MENU = [
  { nama: "Es Teler Creamy", harga: 10000, foto: "images/contoh-es-teler.svg" },    // CONTOH
  { nama: "Es Teh Manis", harga: 5000, foto: "images/contoh-es-teh.svg" },          // CONTOH
  { nama: "Es Teh Susu", harga: 7000, foto: "images/contoh-es-teh-susu.svg" },      // CONTOH
  { nama: "Es Jeruk", harga: 7000, foto: "images/contoh-es-jeruk.svg" },            // CONTOH
  { nama: "Es Cincau", harga: 8000, foto: "images/contoh-es-cincau.svg" },          // CONTOH
  { nama: "Sosis Bakar", harga: 5000, foto: "images/contoh-sosis-bakar.svg" },      // CONTOH
];


// ===== MENAMPILKAN DATA KE HALAMAN =====

// Mengubah 10000 menjadi "Rp10.000"
function formatRupiah(angka) {
  return "Rp" + angka.toLocaleString("id-ID");
}

// Menyusun tampilan satu menu. Menu tanpa foto tetap tampil, hanya tanpa gambar.
// Fotonya sebaiknya PNG tanpa latar, supaya gelasnya terlihat keluar dari kartu.
function buatItemMenu(menu) {
  const foto = menu.foto
    ? `<div class="panggung"><img src="${menu.foto}" alt="" width="640" height="860"></div>`
    : "";

  return `
    <li class="item-menu">
      ${foto}
      <h3>${menu.nama}</h3>
      <p class="harga">${formatRupiah(menu.harga)}</p>
      <div class="atur-jumlah">
        <button type="button" aria-label="Kurangi ${menu.nama}" disabled>−</button>
        <span class="jumlah">0</span>
        <button type="button" aria-label="Tambah ${menu.nama}">+</button>
      </div>
    </li>`;
}

document.getElementById("daftar-menu").innerHTML = MENU.map(buatItemMenu).join("");
document.getElementById("nomor-wa").textContent = NOMOR_WA ? "+" + NOMOR_WA : "belum diisi";
document.getElementById("tombol-tanya").href = linkWhatsApp("Halo Es Teler Creamy, saya mau bertanya.");

// Link yang membuka WhatsApp dengan pesan yang sudah terisi
function linkWhatsApp(pesan) {
  return "https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(pesan);
}


// ===== MENGHITUNG PESANAN =====

// Jumlah pesanan tiap menu, urutannya sama dengan MENU. Awalnya semua 0.
const jumlah = MENU.map(() => 0);

const itemMenu = document.querySelectorAll(".item-menu");

// Menyambungkan tombol − dan + di setiap menu
itemMenu.forEach((item, nomor) => {
  const [tombolKurang, tombolTambah] = item.querySelectorAll("button");
  tombolKurang.addEventListener("click", () => ubahJumlah(nomor, -1));
  tombolTambah.addEventListener("click", () => ubahJumlah(nomor, 1));
});

// Menambah atau mengurangi satu menu. Math.max menjaga jumlahnya tidak kurang dari 0.
function ubahJumlah(nomor, perubahan) {
  jumlah[nomor] = Math.max(0, jumlah[nomor] + perubahan);
  tampilkanPesanan();
  if (perubahan > 0) lompatkanGelas(nomor);
}

// Gelasnya melompat sebentar saat ditambah, tanda pesanannya masuk
function lompatkanGelas(nomor) {
  const gambar = itemMenu[nomor].querySelector("img");
  const animasiDimatikan = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!gambar || animasiDimatikan) return;

  gambar.animate(
    [{ transform: "none" }, { transform: "translateY(-26px) rotate(7deg)" }, { transform: "none" }],
    { duration: 380, easing: "ease-out" }
  );
}

// Memperbarui angka di menu, bilah pesanan, dan link WhatsApp
function tampilkanPesanan() {
  let totalItem = 0;
  let totalHarga = 0;

  MENU.forEach((menu, nomor) => {
    totalItem += jumlah[nomor];
    totalHarga += jumlah[nomor] * menu.harga;

    itemMenu[nomor].querySelector(".jumlah").textContent = jumlah[nomor];
    itemMenu[nomor].querySelector("button").disabled = jumlah[nomor] === 0; // tombol −
  });

  document.getElementById("jumlah-item").textContent = totalItem + " item";
  document.getElementById("total-harga").textContent = formatRupiah(totalHarga);
  document.getElementById("bilah-pesanan").hidden = totalItem === 0;
  document.getElementById("tombol-pesan").href = linkWhatsApp(buatPesan(totalHarga));
}

// Menyusun isi pesan WhatsApp. Menu yang jumlahnya 0 tidak ikut ditulis.
function buatPesan(totalHarga) {
  const baris = ["Halo Es Teler Creamy, saya pesan dari website:"];

  MENU.forEach((menu, nomor) => {
    if (jumlah[nomor] > 0) {
      baris.push(`- ${jumlah[nomor]}x ${menu.nama} = ${formatRupiah(jumlah[nomor] * menu.harga)}`);
    }
  });

  baris.push("Total: " + formatRupiah(totalHarga));
  baris.push("Atas nama:");
  return baris.join("\n"); // "\n" artinya pindah baris
}

tampilkanPesanan();
