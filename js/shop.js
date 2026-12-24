// shop.html kontrolleri yalnızca bu sayfada kullanılır.
// null, henüz sonuç gelmediğini veya isteğin başarısız olduğunu belirtir.
const searchInput = document.getElementById("search");
const priceSelect = document.getElementById("price");
const bookGrid = document.getElementById("books");
let initialBooks = null;
let currentBooks = null;
let timer;
let controller;

// filter(), mevcut sonuçlardan fiyatı aralığa uyanları seçer.
// Fiyat değişmez ve Open Library'ye yeni istek gönderilmez.
function applyPriceFilter() {
  if (!currentBooks) return;
  const filtered = currentBooks.filter(book => {
    switch (priceSelect.value) {
      case "low": return book.price <= 150;
      case "medium": return book.price >= 151 && book.price <= 300;
      case "high": return book.price >= 301;
      default: return true;
    }
  });

  let message = searchInput.value.trim() ? "Aradığınız kitap bulunamadı." : "Gösterilecek kitap bulunamadı.";
  if (currentBooks.length) message = "Bu fiyat aralığında kitap bulunamadı.";
  renderBooks(bookGrid, filtered, message);
}

// api.js kitapları getirir, main.js içindeki renderBooks kartları gösterir.
// İlk listeyi bellekte tutarak arama temizlendiğinde tekrar indirmeyiz.
async function loadBooks(title) {
  const request = new AbortController();
  controller = request;
  try {
    const books = await fetchBooks(title, 20, request.signal);
    if (request.signal.aborted) return;
    if (!title) initialBooks = books;
    currentBooks = books;
    applyPriceFilter();
  } catch (error) {
    if (!request.signal.aborted) renderBooks(bookGrid, [], error.message);
  }
}

// Debounce, son tuştan sonra 500 ms bekler. Önceki isteği iptal ederek
// yavaş gelen eski bir yanıtın yeni sonuçların üzerine yazılmasını önleriz.
function handleSearch() {
  clearTimeout(timer);
  controller?.abort();
  const title = searchInput.value.trim();
  if (!title && initialBooks) {
    currentBooks = initialBooks;
    applyPriceFilter();
    return;
  }

  currentBooks = null;
  renderBooks(bookGrid, [], "Kitaplar yükleniyor…");
  timer = setTimeout(() => loadBooks(title), title ? 500 : 0);
}

searchInput.addEventListener("input", handleSearch);
priceSelect.addEventListener("change", applyPriceFilter);
handleSearch();
