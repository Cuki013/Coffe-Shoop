// Harga contoh: ganti di sini. [Regular, Large] atau [harga] untuk satu porsi
const MENU = {
  "Kopi Susu": { cat: "Kopi", img: "Kopi-Susu-cream", price: [18000, 23000], best: true },
  "Aren Latte": { cat: "Kopi", img: "Aren-Latte-cream", price: [22000, 27000], best: true },
  "Americano": { cat: "Kopi", img: "americano1-cream", price: [18000, 23000] },
  "Caffe Latte": { cat: "Kopi", img: "caffe-latte1-cream", price: [23000, 28000] },
  "Butterscotch Latte": { cat: "Kopi", img: "butterscotch-latte-cream", price: [25000, 30000], best: true },
  "Jasmine Tea": { cat: "Teh", img: "jasmine-tea-cream", price: [15000, 19000], best: true },
  "Lychee Tea": { cat: "Teh", img: "lychee-tea-cream", price: [20000, 25000], best: true },
  "Sunny Lemonade": { cat: "Teh", img: "sunny-lemonade-cream", price: [20000, 25000] },
  "French Fries": { cat: "Camilan", img: "french-fries-cream", price: [18000], best: true },
  "Banana Fried Cheese": { cat: "Camilan", img: "banana-fried-cheese-cream", price: [20000], best: true }
};
const SIZES = ["Regular", "Large"];
const rupiah = n => "Rp" + n.toLocaleString("id-ID");
const $ = (s, el = document) => el.querySelector(s);
const make = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls || "", textContent: text || "" });
const sizeName = (name, i) => MENU[name].price.length > 1 ? SIZES[i] : "1 porsi";

let memory = [];
function getCart() {
  try { memory = JSON.parse(localStorage.getItem("kafiee-cart")) || []; } catch (e) {}
  return memory.filter(i => MENU[i.n] && MENU[i.n].price[i.s] && i.q > 0);
}
function saveCart(cart) {
  memory = cart;
  try { localStorage.setItem("kafiee-cart", JSON.stringify(cart)); } catch (e) {}
  updateBadge();
}
function updateBadge() {
  const btn = $(".order-btn");
  const badge = $(".cart-count", btn) || btn.appendChild(make("b", "cart-count"));
  const total = getCart().reduce((a, i) => a + i.q, 0);
  badge.textContent = total;
  badge.hidden = !total;
}

function setupMenu() {
  const cards = [...document.querySelectorAll(".product-card")];
  const buttons = [...document.querySelectorAll(".category-btn")];
  const search = $("#searchInput");
  let category = $(".category-btn.active").dataset.category;
  const featured = cards.some(c => "featured" in c.dataset); // beranda: All Menu hanya 3 pilihan

  function filter(animate = true) {
    const key = search.value.trim().toLowerCase();
    let shown = 0;
    cards.forEach(card => {
      const inAll = key || !featured || "featured" in card.dataset;
      const match = (category === "all" ? inAll : card.dataset.category === category) &&
        card.textContent.toLowerCase().includes(key);
      card.style.display = match ? "" : "none";
      card.classList.remove("enter");
      if (match && ++shown && animate) {
        card.style.setProperty("--delay", (shown - 1) * 70 + "ms");
        void card.offsetWidth; // ulang animasi
        card.classList.add("enter");
      } else if (match && !animate) shown++;
    });
    $("#noResult").style.display = shown ? "none" : "block";
  }

  buttons.forEach(button => button.addEventListener("click", () => {
    category = button.dataset.category;
    buttons.forEach(b => {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", b === button);
    });
    filter();
  }));
  search.addEventListener("input", () => filter());
  $("#searchButton").addEventListener("click", () => filter());

  const dialog = document.body.appendChild(make("dialog", "modal"));
  dialog.innerHTML = `
    <button class="modal-close" aria-label="Tutup">✕</button>
    <div class="modal-photo"><img alt=""></div>
    <div class="modal-body">
      <span class="modal-cat"></span><h2></h2>
      <div class="modal-badges"></div><p class="modal-desc"></p>
      <div class="modal-sizes"></div>
      <p class="modal-note">Harga sudah termasuk pajak.</p>
      <div class="modal-qty">Jumlah
        <span><button data-step="-1" aria-label="Kurangi">−</button><output>1</output><button data-step="1" aria-label="Tambah">+</button></span>
      </div>
      <div class="modal-actions"><button class="modal-buy"></button></div>
      <a class="modal-go" href="pesanan.html" hidden>Lihat pesanan</a>
    </div>`;
  let name, size, qty, card;

  // tutup dengan animasi dulu, baru dialog benar-benar ditutup
  function closeModal() {
    if (dialog.classList.contains("closing")) return;
    dialog.classList.add("closing");
    setTimeout(() => { dialog.close(); dialog.classList.remove("closing"); }, 240);
  }
  dialog.addEventListener("cancel", e => { e.preventDefault(); closeModal(); });

  function updatePrice() {
    $("output", dialog).textContent = qty;
    $(".modal-buy", dialog).textContent = "Beli · " + rupiah(MENU[name].price[size] * qty);
  }
  function open(el) {
    card = el;
    name = $("h2, h3", el).textContent.trim();
    size = 0; qty = 1;
    const item = MENU[name];
    $("img", dialog).src = $("img", el).src;
    $("img", dialog).alt = name;
    $(".modal-cat", dialog).textContent = item.cat;
    $("h2", dialog).textContent = name;
    $(".modal-desc", dialog).textContent = $("p", el).textContent.trim();
    $(".modal-badges", dialog).replaceChildren(...(item.best ? ["★ Best Seller", "♥ Favorit pelanggan"] : []).map(t => make("span", "", t)));
    $(".modal-sizes", dialog).replaceChildren(...item.price.map((p, i) => {
      const row = make("label");
      row.innerHTML = `<span><input type="radio" name="size" ${i ? "" : "checked"}> ${sizeName(name, i)}</span><strong>${rupiah(p)}</strong>`;
      $("input", row).onchange = () => { size = i; updatePrice(); };
      return row;
    }));
    $(".modal-go", dialog).hidden = true;
    updatePrice();
    dialog.showModal();
  }

  dialog.addEventListener("click", e => {
    if (e.target === dialog || e.target.closest(".modal-close")) return closeModal();
    if (e.target.dataset.step) {
      qty = Math.min(100, Math.max(1, qty + Number(e.target.dataset.step)));
      updatePrice();
    }
    if (e.target.matches(".modal-buy")) {
      const cart = getCart();
      const found = cart.find(i => i.n === name && i.s === size);
      if (found) found.q = Math.min(100, found.q + qty);
      else cart.push({ n: name, s: size, q: qty });
      saveCart(cart);
      e.target.textContent = "✓ Masuk ke pesanan";
      $(".modal-go", dialog).hidden = false;
      const badge = $(".cart-count");
      badge.classList.remove("bump");
      void badge.offsetWidth;
      badge.classList.add("bump");
    }
  });

  cards.forEach(el => {
    const item = MENU[$("h2, h3", el).textContent.trim()];
    $(".product-info", el).append(make("div", "card-price", rupiah(item.price[0])));
    if (item.best) $(".product-image", el).append(make("span", "product-badge", "Best Seller"));
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.addEventListener("click", () => open(el));
    el.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(el); }
    });
  });

  filter(false);
}

function setupOrder(form) {
  const list = $("#cartList");
  const total = () => getCart().reduce((a, i) => a + MENU[i.n].price[i.s] * i.q, 0);

  function render() {
    const cart = getCart();
    list.replaceChildren(...cart.map((item, index) => {
      const row = make("div", "cart-row");
      row.innerHTML = `<img src="images/${MENU[item.n].img}.png" alt="">
        <div><b>${item.n}</b><small>${sizeName(item.n, item.s)} · ${rupiah(MENU[item.n].price[item.s])}</small></div>
        <span><button type="button" aria-label="Kurangi">−</button> ${item.q} <button type="button" aria-label="Tambah">+</button></span>`;
      row.querySelectorAll("button").forEach((b, k) => b.onclick = () => {
        cart[index].q = Math.min(100, item.q + (k ? 1 : -1));
        saveCart(cart.filter(i => i.q > 0));
        render();
      });
      return row;
    }));
    if (!cart.length) list.innerHTML = `<p>Belum ada pesanan. <a href="katalog.html">Pilih menu dulu</a>.</p>`;
    summary();
  }
  function summary() {
    $("#summaryName").textContent = $("#customerName").value || "-";
    $("#summaryMenu").textContent = getCart().map(i => `${i.q}× ${i.n} (${sizeName(i.n, i.s)})`).join(", ") || "-";
    $("#summaryTotal").textContent = rupiah(total());
    $("#summaryType").textContent = $("#orderType").value || "-";
    $("#summaryPayment").textContent = $("#payment").value || "-";
  }
  form.addEventListener("input", summary);
  form.addEventListener("submit", e => {
    e.preventDefault();
    const result = $("#orderResult");
    const name = $("#customerName").value.trim();
    result.style.display = "block";
    if (!getCart().length || !name) {
      $("h3", result).textContent = "Pesanan belum lengkap";
      $("#resultText").textContent = "Isi nama dan pilih minimal satu menu.";
      return;
    }
    summary();
    $("h3", result).textContent = "Pesanan berhasil dibuat!";
    $("#resultText").textContent = `Terima kasih, ${name}!\nNomor telepon: ${$("#phone").value}\nMenu: ${$("#summaryMenu").textContent}\nTotal: ${rupiah(total())}\n${$("#orderType").value}, bayar dengan ${$("#payment").value}\nCatatan: ${$("#notes").value || "-"}\n\nIni masih simulasi.`;
    saveCart([]);
    list.innerHTML = "<p>Keranjang sudah dikosongkan.</p>";
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
  render();
}

updateBadge();
if ($("#productGrid")) setupMenu();
if ($("#orderForm")) setupOrder($("#orderForm"));
