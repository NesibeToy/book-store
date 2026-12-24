// index.html ve shop.html aynı kartları kullanır. API metnini textContent
// ile eklediğimiz için tarayıcı başlıkları HTML kodu olarak yorumlamaz.
function createTextElement(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

// Hesaplamalarda sayıları korur, sadece ekrana yazarken Türk lirası biçimi veririz.
function formatPrice(price) {
  return price.toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " ₺";
}

// Detay ve sepet sayfasında bağlantı gerekmez. Görsel yüklenemezse aynı alanı koruruz.
function createCover(book, link) {
  const cover = document.createElement(link ? "a" : "div");
  cover.className = "cover";
  if (link) {
    cover.href = link;
    cover.setAttribute("aria-label", book.title + " kitabının detayını gör");
  }

  if (!book.cover) {
    cover.textContent = "Kapak bulunamadı";
    return cover;
  }

  const image = document.createElement("img");
  image.alt = book.title + " kapağı";
  image.loading = "lazy";
  image.addEventListener("error", () => {
    cover.textContent = "Kapak bulunamadı";
  });
  image.src = book.cover;
  cover.append(image);
  return cover;
}

// Mağaza ve detay aynı düğmeyi kullanır. cart.js kaydı tamamladıktan
// sonra düğme kısa süreliğine sonucu gösterir ve tekrar tıklanabilir.
function createAddButton(book) {
  const button = createTextElement("button", "Sepete Ekle");
  button.setAttribute("aria-live", "polite");
  let reset;
  button.addEventListener("click", () => {
    button.textContent = addToCart(book) ? "Kitap sepete eklendi" : "Sepet kaydedilemedi";
    clearTimeout(reset);
    reset = setTimeout(() => { button.textContent = "Sepete Ekle"; }, 1800);
  });
  return button;
}

// Kapak ve başlık aynı eserin detayına gider. Benzer kitaplar da bu kartı kullanır.
function createBookCard(book, isShop) {
  const card = document.createElement("article");
  const work = book.id.split("/").pop();
  const link = "product-detail.html?work=" + encodeURIComponent(work);
  const heading = document.createElement(isShop ? "h2" : "h3");
  const title = createTextElement("a", book.title);
  title.href = link;
  heading.append(title);
  card.append(
    createCover(book, link),
    heading,
    createTextElement("p", book.author),
    createTextElement("strong", formatPrice(book.price))
  );

  if (isShop) {
    const detail = createTextElement("a", "Kitap Detayını Gör");
    detail.href = link;
    card.append(detail, createAddButton(book));
  }
  return card;
}

// DOM, tarayıcının HTML öğelerinden oluşturduğu yapıdır. replaceChildren
// ile kartları sayfa yenilenmeden değiştiririz. Veri geldiğinde durum
// mesajını kaldırır, boş sonuçta veya hatada açıklamayı görünür tutarız.
function renderBooks(grid, books, emptyMessage) {
  document.getElementById("status").textContent = books.length ? "" : emptyMessage;
  const cards = books.map(book => createBookCard(book, grid.id === "books"));
  grid.replaceChildren(...cards);
}

// api.js ortak veri kaynağıdır. Mağazada ikinci bir istek oluşmaması için
// bu fonksiyon yalnızca index.html içinde featured alanı varsa çalışır.
async function loadFeatured(grid) {
  try {
    const books = await fetchBooks("", 4);
    renderBooks(grid, books, "Öne çıkan kitap bulunamadı.");
  } catch (error) {
    renderBooks(grid, [], error.message);
  }
}

const featured = document.getElementById("featured");
if (featured) loadFeatured(featured);
