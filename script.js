// Database state pesanan lokal belanja
let cart = {
    Butterscoth: { name: "Butterscoth", price: 15000, qty: 0, classImg: "dummy-Butterscoth" },
    Matchalatte: { name: "Matchalatte", price: 15000, qty: 0, classImg: "dummy-Matchalatte" },
    Gulaaren:    { name: "Gulaaren", price: 15000, qty: 0, classImg: "dummy-Gulaaren" }
};

let totalBiaya = 0;

// --- LOGIKA TOMBOL PLUS MINUS DI HALAMAN 1 ---
document.querySelectorAll('.menu-card').forEach(card => {
    const id = card.getAttribute('data-id');
    const btnPlus = card.querySelector('.btn-plus');
    const btnMinus = card.querySelector('.btn-minus');
    const qtySpan = card.querySelector('.qty');

    btnPlus.addEventListener('click', () => {
        cart[id].qty++;
        qtySpan.innerText = cart[id].qty;
        hitungTotal();
    });

    btnMinus.addEventListener('click', () => {
        if (cart[id].qty > 0) {
            cart[id].qty--;
            qtySpan.innerText = cart[id].qty;
            hitungTotal();
        }
    });
});

function hitungTotal() {
    totalBiaya = 0;
    for (let key in cart) {
        totalBiaya += cart[key].qty * cart[key].price;
    }
    // Update teks total di Halaman 1
    document.getElementById('total-halaman-1').innerText = "Rp " + totalBiaya.toLocaleString('id-ID');
}

// --- NAVIGASI ANTAR HALAMAN PENCET TOMBOL ---
const pageMenu = document.getElementById('menu-page');
const pageDetail = document.getElementById('detail-page');
const pageReceipt = document.getElementById('receipt-page');

// Halaman 1 ke Halaman 2
document.getElementById('ke-halaman-2').addEventListener('click', () => {
    if (totalBiaya === 0) {
        alert("Pilih minimal 1 menu kopi dulu ya!");
        return;
    }
    
    // Render Ringkasan Belanja di Halaman 2
    const container2 = document.getElementById('ringkasan-container');
    container2.innerHTML = "";
    
    for (let key in cart) {
        if (cart[key].qty > 0) {
            let subtotal = cart[key].qty * cart[key].price;
            container2.innerHTML += `
                <div class="summary-card">
                    <div class="mini-img ${cart[key].classImg}"></div>
                    <div class="summary-info">
                        <h4>${cart[key].name}</h4>
                        <p class="qty-calc">${cart[key].qty} x Rp ${cart[key].price.toLocaleString('id-ID')}</p>
                    </div>
                    <span class="item-total">Rp ${subtotal.toLocaleString('id-ID')}</span>
                </div>
            `;
        }
    }
    document.getElementById('total-halaman-2').innerText = "Rp " + totalBiaya.toLocaleString('id-ID');
    
    // Tukar Halaman aktif
    pageMenu.classList.remove('active');
    pageDetail.classList.add('active');
});

// Halaman 2 Kembali ke Halaman 1
document.getElementById('kembali-ke-halaman-1').addEventListener('click', () => {
    pageDetail.classList.remove('active');
    pageMenu.classList.add('active');
});

// Halaman 2 ke Halaman 3 (Struk)
document.getElementById('ke-halaman-3').addEventListener('click', () => {
    const nama = document.getElementById('input-nama').value.trim() || "Pelanggan Tanpa Nama";
    const meja = document.getElementById('input-meja').value.trim() || "Meja Kosong";
    
    // Set Data Atas Struk
    document.getElementById('struk-nama').innerText = ": " + nama;
    document.getElementById('struk-meja').innerText = ": " + meja;
    
    let sekarang = new Date();
    let waktuStr = sekarang.toLocaleDateString('id-ID') + " " + sekarang.toLocaleTimeString('id-ID', {hour: '2-digit', minute:'2-digit'}) + " WIB";
    document.getElementById('struk-waktu').innerText = ": " + waktuStr;

    // Render Item di Struk
    const container3 = document.getElementById('struk-items-container');
    container3.innerHTML = "";
    
    for (let key in cart) {
        if (cart[key].qty > 0) {
            let subtotal = cart[key].qty * cart[key].price;
            container3.innerHTML += `
                <div class="r-item">
                    <span>${cart[key].name} (${cart[key].qty}x)</span>
                    <span>Rp ${subtotal.toLocaleString('id-ID')}</span>
                </div>
            `;
        }
    }
    document.getElementById('total-halaman-3').innerText = "Rp " + totalBiaya.toLocaleString('id-ID');

    pageDetail.classList.remove('active');
    pageReceipt.classList.add('active');
});

// --- TOMBOL RESET ULANGI ORDER ---
document.getElementById('btn-ulang').addEventListener('click', () => {
    for (let key in cart) { cart[key].qty = 0; }
    document.querySelectorAll('.qty').forEach(s => s.innerText = "0");
    document.getElementById('input-nama').value = "";
    document.getElementById('input-meja').value = "";
    hitungTotal();
    
    pageReceipt.classList.remove('active');
    pageMenu.classList.add('active');
});

// --- INTEGRASI MANDIRI KIRIM WHATSAPP BARISTA ---
document.getElementById('btn-kirim-wa').addEventListener('click', () => {
    const nama = document.getElementById('input-nama').value.trim() || "Pelanggan";
    const meja = document.getElementById('input-meja').value.trim() || "Meja 07";
    const nomorWA = "6283896337908"; // Format internasional target kirim

    // Susun format pesan teks rapi
    let teksWA = `*Halo minKOOP!* ☕\n`;
    teksWA += `Berikut detail pesanan baru saya:\n\n`;
    teksWA += `👤 *Nama:* ${nama}\n`;
    teksWA += `📍 *Meja/Opsi:* ${meja}\n`;
    teksWA += `--------------------------------------\n`;
    
    for (let key in cart) {
        if (cart[key].qty > 0) {
            teksWA += `- ${cart[key].name} (${cart[key].qty}x) = Rp ${(cart[key].qty * cart[key].price).toLocaleString('id-ID')}\n`;
        }
    }
    
    teksWA += `--------------------------------------\n`;
    teksWA += `💰 *TOTAL AKHIR:* *Rp ${totalBiaya.toLocaleString('id-ID')}*\n\n`;
    teksWA += `Mohon segera diproses ya barista, terima kasih! 🙏`;

    // Encode teks agar valid masuk ke URL WhatsApp
    let urlWA = `https://api.whatsapp.com/send?phone=${nomorWA}&text=${encodeURIComponent(teksWA)}`;
    
    // Buka aplikasi WhatsApp
    window.open(urlWA, '_blank');
});