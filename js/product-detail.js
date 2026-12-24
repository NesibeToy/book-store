// Konu varsa beş sonuç isteriz. filter seçili eseri çıkarır,
// slice ise kalanlardan en fazla dördünü main.js kartlarına gönderir.
async function loadSimilar(book) {
  const grid = document.getElementById("related");
  const subject = book.subjects[0];
  try {
    const results = subject
      ? await fetchBooks("", 5, undefined, "subject:" + JSON.stringify(subject))
      : [];
    const similar = results.filter(item => item.id !== book.id).slice(0, 4);
    renderBooks(grid, similar, "Benzer kitap bulunamadı.");
  } catch {
    renderBooks(grid, [], "Benzer kitaplar şu anda yüklenemiyor.");
  }
}

// URLSearchParams adresin ? işaretinden sonraki alanları okur.
// work doğrulanmadan istek yapılmaz. Sayfa doğrudan bağlantıyla da açılabilir.
async function loadDetail() {
  const id = normalizeWorkId(new URLSearchParams(location.search).get("work"));
  const message = document.getElementById("detail-message");
  if (!id) {
    message.textContent = "Kitap bağlantısı eksik veya geçersiz. Mağazadan bir kitap seçin.";
    return;
  }

  try {
    const book = await fetchBookDetail(id);
    if (!book) {
      message.textContent = "Kitap bulunamadı.";
      return;
    }
    const detail = document.getElementById("detail");
    const info = document.createElement("div");
    document.title = book.title + " | Kitap Mağazası";
    info.append(createTextElement("h1", book.title), createTextElement("p", book.author));
    if (book.year) info.append(createTextElement("p", "İlk yayın yılı " + book.year));

    // API metinlerini HTML olarak çalıştırmadan sayfaya ekleriz.
    info.append(
      createTextElement("p", book.description),
      createTextElement("strong", formatPrice(book.price)),
      createTextElement("small", "Örnek fiyat"),
      createAddButton(book)
    );
    detail.append(createCover(book), info);
    detail.hidden = false;
    message.textContent = "";
    document.getElementById("similar").hidden = false;
    loadSimilar(book);
  } catch {
    message.textContent = "Kitap bilgileri şu anda görüntülenemiyor. Lütfen tekrar deneyin.";
  }
}

loadDetail();
