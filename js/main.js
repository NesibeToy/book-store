function formatPrice(price) {
  if (!english) return price.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " ₺";
  if (rate === null) return "Price unavailable";
  if (!rate) return "…";
  return "€" + (price / rate).toFixed(2);
}

function showPrice(element, price) {
  element.dataset.price = price;
  element.textContent = formatPrice(price);
}

async function loadRate() {
  try {
    const response = await fetch("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=TRY");
    if (!response.ok) throw new Error();
    const data = await response.json();
    if (!Number.isFinite(data.rates.TRY) || data.rates.TRY <= 0) throw new Error();
    rate = data.rates.TRY;
  } catch {
    rate = null;
  }
  for (const element of document.querySelectorAll("[data-price]")) {
    element.textContent = formatPrice(Number(element.dataset.price));
  }
  if (document.querySelector("#cart-items")) renderCart();
  const filter = document.querySelector("#price");
  if (filter && rate) {
    filter.options[1].textContent = "Up to " + formatPrice(150);
    filter.options[2].textContent = "Over " + formatPrice(150) + " to " + formatPrice(300);
    filter.options[3].textContent = "Over " + formatPrice(300);
  }
}

let rate;
// Dil seçimi sayfalar arasında korunur.
function selectedLanguage() {
  try {
    return localStorage.getItem("bookstore_language") === "en";
  } catch {
    return false;
  }
}
const english = selectedLanguage();
const language = document.querySelector("#language");
function translate(tr, en) {
  return english ? en : tr;
}

// Tema sayfayı yenilemeden değişir. Tercih diğer sayfalarda da kullanılır.
const theme = document.querySelector("#theme");
function applyTheme(dark) {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.textContent = dark ? "☼" : "☾";
  theme.setAttribute("aria-label", translate("Koyu tema", "Dark mode"));
  theme.title = dark ? translate("Açık temaya geç", "Switch to light mode") : translate("Koyu temaya geç", "Switch to dark mode");
}

function restoreTheme() {
  try {
    applyTheme(localStorage.getItem("bookstore_theme") === "dark");
  } catch {
    applyTheme(false);
  }
}

restoreTheme();
theme.onclick = () => {
  const dark = document.documentElement.dataset.theme !== "dark";
  applyTheme(dark);
  try {
    localStorage.setItem("bookstore_theme", dark ? "dark" : "light");
  } catch {
    // Tarayıcı depolaması kapalıysa seçim yalnızca bu sayfada geçerlidir.
  }
};
window.addEventListener("storage", event => {
  if (event.key === "bookstore_theme" || event.key === null) restoreTheme();
});

if (english) {
  document.documentElement.lang = "en";
  document.querySelector("nav").setAttribute("aria-label", "Main menu");
  language.textContent = "Türkçe";
  language.lang = "tr";
  for (const element of document.querySelectorAll("[data-en]")) {
    element.textContent = element.dataset.en;
  }
}
language.onclick = () => {
  localStorage.setItem("bookstore_language", english ? "tr" : "en");
  location.reload();
};
window.addEventListener("pageshow", event => {
  if (event.persisted) restoreTheme();
  if (event.persisted && selectedLanguage() !== english) location.reload();
});

function bookTitle(book) {
  return translate(book.title, book.titleEn);
}

// Kart, detay ve sepet aynı kapak fonksiyonunu kullanır.
function createCover(book) {
  const cover = document.createElement("div");
  cover.className = "cover";
  const image = document.createElement("img");
  image.src = "images/" + book.cover;
  image.alt = bookTitle(book) + translate(" kapağı", " cover");
  cover.append(image);
  return cover;
}

function createAddButton(book) {
  const button = document.createElement("button");
  button.textContent = translate("Sepete Ekle", "Add to Cart");
  button.addEventListener("click", () => {
    const saved = addToCart(book);
    button.textContent = saved ? translate("Sepete Eklendi", "Added to Cart") : translate("Sepet kaydedilemedi", "Could not save cart");
  });
  return button;
}

function showBooks(grid, list) {
  grid.replaceChildren();
  document.querySelector("#status").textContent = list.length ? "" : translate("Kitap bulunamadı.", "No books found.");
  for (const book of list) {
    const card = document.createElement("article");
    const link = document.createElement("a");
    link.href = "product-detail.html?work=" + book.id;
    const title = document.createElement(grid.id === "books" ? "h2" : "h3");
    title.textContent = bookTitle(book);
    link.append(createCover(book), title);
    const author = document.createElement("p");
    author.textContent = book.author;
    const price = document.createElement("strong");
    showPrice(price, book.price);
    card.append(link, author, price);
    if (grid.id === "books") card.append(createAddButton(book));
    grid.append(card);
  }
}

const featured = document.querySelector("#featured");
if (english && (featured || document.querySelector("#books, #detail, #cart-items"))) loadRate();
if (featured) showBooks(featured, books.slice(0, 4));

const grid = document.querySelector("#books");
if (grid) {
  const search = document.querySelector("#search");
  search.placeholder = translate("Kitap adı yazın", "Enter a book title");
  const price = document.querySelector("#price");

  function filterBooks() {
    const query = search.value.trim().toLocaleLowerCase(translate("tr-TR", "en-GB"));
    const results = books.filter(book => {
      const title = bookTitle(book).toLocaleLowerCase(translate("tr-TR", "en-GB"));
      if (!title.includes(query)) return false;
      if (price.value === "low") return book.price <= 150;
      if (price.value === "medium") return book.price > 150 && book.price <= 300;
      if (price.value === "high") return book.price > 300;
      return true;
    });
    showBooks(grid, results);
  }

  search.addEventListener("input", filterBooks);
  price.addEventListener("change", filterBooks);
  filterBooks();
}

const detail = document.querySelector("#detail");
if (detail) {
  const id = new URLSearchParams(location.search).get("work");
  const book = findBook(id);
  const message = document.querySelector("#detail-message");
  if (!book) {
    message.textContent = translate("Kitap bulunamadı. Mağazadan bir kitap seçin.", "Book not found. Choose a book from the shop.");
  } else {
    message.textContent = "";
    document.title = bookTitle(book) + translate(" | Kitap Mağazası", " | Bookstore");
    document.querySelector("#book-title").textContent = bookTitle(book);
    document.querySelector("#book-author").textContent = book.author;
    document.querySelector("#book-description").textContent = translate(book.description, book.descriptionEn);
    showPrice(document.querySelector("#book-price"), book.price);
    detail.prepend(createCover(book));
    document.querySelector("#book-info").append(createAddButton(book));
    detail.hidden = false;

    // Önce aynı türü, ardından diğer kitapları öner.
    const others = books.filter(item => item.id !== book.id);
    const similar = others.filter(item => item.genre === book.genre);
    const rest = others.filter(item => item.genre !== book.genre);
    document.querySelector("#similar").hidden = false;
    showBooks(document.querySelector("#related"), similar.concat(rest).slice(0, 4));
  }
}
