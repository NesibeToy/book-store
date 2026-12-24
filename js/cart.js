const cartKey = "bookstore_cart";
const cart = [];
const list = document.querySelector("#cart-items");
const total = document.querySelector(".total");

// Eski kayıtlardaki /works/ önekini de kabul et.
function readCart() {
  cart.length = 0;
  try {
    const rows = JSON.parse(localStorage.getItem(cartKey) || "[]");
    for (const row of rows) {
      if (typeof row?.id !== "string") continue;
      const id = row.id.replace("/works/", "");
      const book = findBook(id);
      if (!book && list) {
        document.querySelector("#cart-error").textContent = translate("Eski katalogdaki bazı kitaplar artık satışta değil.", "Some books from the previous catalogue are no longer available.");
      }
      if (book && Number.isSafeInteger(row.quantity) && row.quantity > 0) {
        cart.push({ id, quantity: row.quantity });
      }
    }
  } catch {
    if (list) document.querySelector("#cart-error").textContent = translate("Sepet okunamadı.", "Could not read cart.");
  }
}

function saveCart() {
  try {
    localStorage.setItem(cartKey, JSON.stringify(cart));
    renderCart();
    return true;
  } catch {
    readCart();
    if (list) document.querySelector("#cart-error").textContent = translate("Sepet kaydedilemedi.", "Could not save cart.");
    return false;
  }
}

function addToCart(book) {
  const item = cart.find(row => row.id === book.id);
  if (item) item.quantity++;
  else cart.push({ id: book.id, quantity: 1 });
  return saveCart();
}

function createRow(item) {
  const book = findBook(item.id);
  const row = document.createElement("article");
  row.className = "item";
  const info = document.createElement("div");
  const title = document.createElement("h2");
  title.textContent = bookTitle(book);
  const unit = document.createElement("span");
  showPrice(unit, book.price);
  info.append(title, book.author, " · ", unit);

  const controls = document.createElement("div");
  controls.className = "quantity";
  const minus = document.createElement("button");
  minus.textContent = "−";
  minus.disabled = item.quantity === 1;
  minus.onclick = () => {
    item.quantity--;
    saveCart();
  };
  const plus = document.createElement("button");
  plus.textContent = "+";
  plus.onclick = () => {
    item.quantity++;
    saveCart();
  };
  controls.append(minus, String(item.quantity), plus);

  const subtotal = document.createElement("strong");
  subtotal.textContent = formatSubtotal(unitPrice(book.price) * item.quantity);
  const remove = document.createElement("button");
  remove.textContent = translate("Kaldır", "Remove");
  remove.className = "remove";
  remove.onclick = () => {
    cart.splice(cart.indexOf(item), 1);
    saveCart();
  };
  row.append(createCover(book), info, controls, subtotal, remove);
  return row;
}

// Avro hesabında önce birim fiyatı sente yuvarlayıp sonra adetle çarparız.
function unitPrice(price) {
  return english && rate ? Math.round(price / rate * 100) : price;
}

function formatSubtotal(amount) {
  return english && rate ? "€" + (amount / 100).toFixed(2) : formatPrice(amount);
}

function renderCart() {
  let count = 0;
  for (const item of cart) count += item.quantity;
  document.querySelector("#cart-count").textContent = translate("Sepetim (", "My Cart (") + count + ")";
  if (!list) return;

  list.replaceChildren();
  let sum = 0;
  for (const item of cart) {
    list.append(createRow(item));
    sum += unitPrice(findBook(item.id).price) * item.quantity;
  }
  total.replaceChildren();
  if (count) {
    const amount = document.createElement("strong");
    amount.textContent = formatSubtotal(sum);
    total.append(translate("Toplam tutar ", "Total "), amount);
  }
  document.querySelector("#empty-cart").hidden = count > 0;
}

readCart();
renderCart();

// Başka sekmede yapılan değişiklikleri ve geri tuşuyla dönüşü yansıt.
function syncCart() {
  readCart();
  renderCart();
}
window.addEventListener("storage", event => {
  if (event.key === cartKey || event.key === null) syncCart();
});
window.addEventListener("pageshow", event => {
  if (event.persisted) syncCart();
});
