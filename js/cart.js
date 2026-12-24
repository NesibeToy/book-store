// localStorage, aynı siteye ait verileri tarayıcıda saklar. Böylece
// sayfa yenilense veya başka sayfaya geçilse bile sepet korunur.
const cartKey = "bookstore_cart";

// Sepete yalnızca gerekli alanları alırız. Kayıtlı fiyat değiştirilmiş olsa
// bile tutarı api.js içindeki ortak eser fiyatından yeniden elde ederiz.
function cartItem(book, quantity) {
  const id = normalizeWorkId(book?.id);
  if (!id || typeof book.title !== "string" || !book.title.trim()) return null;
  if (!Number.isSafeInteger(quantity) || quantity < 1) return null;
  const price = getSamplePrice(id);
  if (!Number.isSafeInteger(quantity * price)) return null;
  const validCover = /^https:\/\/covers\.openlibrary\.org\/b\/id\/\d+-M\.jpg(\?default=false)?$/;
  return {
    id,
    title: book.title,
    author: typeof book.author === "string" && book.author.trim() ? book.author : "Yazar bilgisi bulunamadı",
    cover: typeof book.cover === "string" && validCover.test(book.cover) ? book.cover : null,
    price,
    quantity
  };
}

// find aynı eser kimliğine sahip satırı bulur. Tekrar eklenen kitabın
// yeni satır açmak yerine adedini artırırız.
function mergeItem(cart, item) {
  const existing = cart.find(row => row.id === item.id);
  if (existing) existing.quantity += item.quantity;
  else cart.push(item);
}

// localStorage metin saklar. JSON.parse bu metni JavaScript verisine çevirir.
// Dizi dışındaki verileri ve bozuk JSON'u boş sepet kabul ederiz.
// Hatalı satırları atlarken diğer kitapların kaybolmasını önleriz.
function getCart() {
  const error = document.getElementById("cart-error");
  if (error) error.textContent = "";
  try {
    const rows = JSON.parse(localStorage.getItem(cartKey) || "[]");
    if (!Array.isArray(rows)) throw new Error("Geçersiz sepet");
    const cart = [];
    let total = 0;
    for (const row of rows) {
      const item = cartItem(row, row?.quantity);
      if (!item || !Number.isSafeInteger(total + item.quantity * item.price)) {
        if (error) error.textContent = "Geçersiz sepet kayıtları toplamın dışında bırakıldı.";
        continue;
      }
      total += item.quantity * item.price;
      mergeItem(cart, item);
    }
    return cart;
  } catch {
    if (error) error.textContent = "Sepet verileri okunamadı. Tarayıcı depolamasını kontrol edin.";
    return [];
  }
}

// reduce her satırın birim fiyatını adetle çarpıp sıfırdan başlayarak toplar.
function calculateCartTotal(cart) {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

// JSON.stringify sepet dizisini saklanabilir metne dönüştürür.
// Kayıt başarılıysa hem menü hem sepet sayfası aynı veriyle yenilenir.
function saveCart(cart) {
  const error = document.getElementById("cart-error");
  if (!Number.isSafeInteger(calculateCartTotal(cart))) {
    if (error) error.textContent = "Bu adet için toplam hesaplanamıyor.";
    return false;
  }
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
  } catch {
    if (error) error.textContent = "Sepet kaydedilemedi. Tarayıcı depolama izinlerini kontrol edin.";
    return false;
  }
  if (error) error.textContent = "";
  refreshCart(cart);
  return true;
}

// Mağaza ve detay sayfalarından gelen ortak kitap modeli bir adet olarak eklenir.
function addToCart(book) {
  const item = cartItem(book, 1);
  if (!item) return false;
  const cart = getCart();
  mergeItem(cart, item);
  return saveCart(cart);
}

// Sadece seçilen satırı değiştiririz. Sıfır ve kesirli adetlere izin vermeyiz.
function updateCartQuantity(id, quantity) {
  if (!Number.isSafeInteger(quantity) || quantity < 1) return;
  const cart = getCart();
  const item = cart.find(row => row.id === id);
  if (!item) return;
  item.quantity = quantity;
  if (saveCart(cart)) {
    const status = document.getElementById("cart-status");
    if (status) status.textContent = item.title + " için yeni adet " + quantity + ".";
  }
}

// filter, kaldırılacak kimlik dışındaki tüm satırları korur.
function removeFromCart(id) {
  const cart = getCart();
  const removed = cart.find(item => item.id === id);
  if (removed && saveCart(cart.filter(item => item.id !== id))) {
    const status = document.getElementById("cart-status");
    if (status) status.textContent = removed.title + " sepetten kaldırıldı.";
  }
}

// Her düğme kendi kitabının kimliğini kullanır. Bir adette eksi düğmesi kapanır.
function createCartRow(item) {
  const row = document.createElement("article");
  row.className = "item";
  const info = document.createElement("div");
  info.append(
    createTextElement("h2", item.title),
    createTextElement("p", item.author),
    createTextElement("span", "Birim fiyat " + formatPrice(item.price))
  );

  const controls = document.createElement("div");
  controls.className = "quantity";
  const minus = createTextElement("button", "−");
  const plus = createTextElement("button", "+");
  minus.disabled = item.quantity === 1;
  minus.setAttribute("aria-label", item.title + " adedini azalt");
  plus.setAttribute("aria-label", item.title + " adedini artır");
  minus.addEventListener("click", () => updateCartQuantity(item.id, item.quantity - 1));
  plus.addEventListener("click", () => updateCartQuantity(item.id, item.quantity + 1));
  controls.append(minus, createTextElement("span", item.quantity), plus);

  const remove = createTextElement("button", "Kaldır");
  remove.setAttribute("aria-label", "Kaldır, " + item.title);
  remove.className = "remove";
  remove.addEventListener("click", () => removeFromCart(item.id));
  const subtotal = createTextElement("strong", formatPrice(item.price * item.quantity));
  row.append(createCover(item), info, controls, subtotal, remove);
  return row;
}

// Sayaç farklı kitap sayısını değil, tüm adetlerin toplamını gösterir.
// Yalnızca cart.html içinde map ile her kaydı bir HTML satırına dönüştürürüz.
function refreshCart(cart) {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  document.getElementById("cart-count").textContent = "Sepetim (" + count + ")";
  const list = document.getElementById("cart-items");
  if (!list) return;

  // replaceChildren eski düğmeleri kaldırır. Klavye odağını yeni satırdaki
  // aynı düğmeye, satır silindiyse en yakın satıra taşımak için konumu tutarız.
  const active = document.activeElement;
  const row = active.closest(".item");
  const index = Array.from(list.children).indexOf(row);
  const status = document.getElementById("cart-status");
  if (status) status.textContent = "";
  const total = document.querySelector(".total");
  if (!cart.length) {
    const link = createTextElement("a", "Kitapları Keşfet");
    link.href = "shop.html";
    link.className = "button";
    list.replaceChildren(createTextElement("p", "Sepetiniz henüz boş."), link);
    total.replaceChildren();
    if (index >= 0) link.focus();
    return;
  }
  list.replaceChildren(...cart.map(createCartRow));
  if (index >= 0) {
    const newRow = list.children[Math.min(index, cart.length - 1)];
    const buttons = newRow.querySelectorAll("button");
    const target = buttons[Array.from(row.querySelectorAll("button")).indexOf(active)];
    // Adet bire düşünce eksi düğmesi kapalıdır, odağı artıya taşırız.
    if (target) (target.disabled ? buttons[1] : target).focus();
  }
  total.replaceChildren("Toplam tutar ", createTextElement("strong", formatPrice(calculateCartTotal(cart))));
}

// İlk açılışta, geri dönüldüğünde ve başka sekmede sepet değiştiğinde kaydı tekrar okuruz.
refreshCart(getCart());
window.addEventListener("pageshow", event => {
  if (event.persisted) refreshCart(getCart());
});
window.addEventListener("storage", event => {
  if (event.key === cartKey || event.key === null) refreshCart(getCart());
});
