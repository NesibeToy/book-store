// Open Library satış fiyatı vermez. Eser kimliğindeki sayının 401'e
// bölümünden kalanı kullanarak aynı esere her zaman 50–450 ₺ arasında örnek fiyat veririz.
function getSamplePrice(id) {
  const number = Number(id.match(/\d+/)[0]);
  return 50 + (number % 401);
}

// Geçersiz kimlik için resim isteği göndermeyiz. default=false sayesinde
// sunucuda bulunmayan kapaklar boş resim yerine yükleme hatası döndürür.
function getCoverUrl(coverId) {
  if (!Number.isInteger(coverId) || coverId <= 0) return null;
  return `https://covers.openlibrary.org/b/id/${coverId}-M.jpg?default=false`;
}

// Yazar ve konu dizilerinde yalnızca dolu metinleri saklarız.
function cleanList(values) {
  if (!Array.isArray(values)) return [];
  return values.filter(value => typeof value === "string" && value.trim());
}

// Kısa ve uzun eser kimliklerini aynı biçime getirir. Geçersiz kimliklerle
// fiyat hesaplanmaz, API isteği gönderilmez ve sepet kaydı oluşturulmaz.
function normalizeWorkId(value) {
  if (typeof value !== "string") return null;
  const work = value.replace(/^\/works\//, "");
  return /^OL[1-9]\d{0,14}W$/.test(work) ? "/works/" + work : null;
}

// API alanlarını main.js ve shop.js tarafından kullanılan ortak modele dönüştürür.
// Kimliği olmayan bir kayda güvenilir fiyat ve detay bağlantısı veremeyiz.
function toBook(doc) {
  const id = normalizeWorkId(doc?.key);
  if (!id) return null;

  return {
    id,
    title: (typeof doc.title === "string" && doc.title.trim()) || "Kitap adı yok",
    author: cleanList(doc.author_name).join(", ") || "Yazar bilgisi yok",
    year: Number.isInteger(doc.first_publish_year) ? doc.first_publish_year : null,
    subjects: cleanList(doc.subject),
    cover: getCoverUrl(doc.cover_i),
    price: getSamplePrice(id)
  };
}

// fetch() HTTP isteği gönderir. async/await ile sayfayı kilitlemeden önce
// yanıtı, sonra JSON metninin JavaScript nesnesine çevrilmesini bekleriz.
// JSON, sunucu ile tarayıcı arasında veri taşımak için kullanılan metin biçimidir.
async function fetchBooks(title = "", limit = 20, signal, query = "subject:classics") {
  const params = new URLSearchParams({
    fields: "key,title,author_name,cover_i,first_publish_year,subject",
    limit,
    lang: "tr"
  });
  // URLSearchParams, boşlukları ve & gibi özel karakterleri güvenle kodlar.
  if (title) params.set("title", title);
  else params.set("q", query);

  try {
    const response = await fetch("https://openlibrary.org/search.json?" + params, { signal });
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (!Array.isArray(data?.docs)) throw new Error("Geçersiz yanıt");

    // map her kaydı dönüştürür, filter geçerli kimliği olmayanları ayıklar.
    return data.docs.map(toBook).filter(book => book !== null);
  } catch (error) {
    // Yeni arama nedeniyle iptal edilen istek kullanıcıya hata olarak gösterilmez.
    if (signal?.aborted) throw error;
    throw new Error("Kitaplar şu anda yüklenemiyor. Lütfen tekrar deneyin.");
  }
}

// Works API'den tek eserin açıklamasını ve konularını alırız.
// Ortak toBook modeline geçmeden önce Works alanlarını arama biçimine uyarlarız.
async function fetchBookDetail(id) {
  const response = await fetch("https://openlibrary.org" + id + ".json");
  // 404, sunucuya ulaşıldığı ancak eserin bulunamadığı anlamına gelir.
  // Diğer hatalar detay sayfasındaki catch bloğuna iletilir.
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Eser alınamadı");
  const work = await response.json();
  if (normalizeWorkId(work?.key) !== id) throw new Error("Geçersiz eser");

  const authors = Array.isArray(work.authors) ? work.authors : [];
  const covers = Array.isArray(work.covers) ? work.covers : [];
  const year = String(work.first_publish_date || "").match(/\b\d{4}\b/);
  const book = toBook({
    key: id,
    title: work.title,
    author_name: authors.map(entry => entry?.author?.name || entry?.name),
    cover_i: covers.find(number => Number.isInteger(number) && number > 0),
    first_publish_year: year ? Number(year[0]) : work.first_publish_year,
    subject: work.subjects
  });

  // Açıklama bazen metin, bazen de value alanı olan bir nesnedir.
  const text = work.description?.value ?? work.description;
  book.description = (typeof text === "string" && text.trim()) ||
    "Bu kitap için açıklama bulunmuyor";

  // Works çoğunlukla yalnızca yazar referansı verir. Her yazara ayrı
  // istek göndermek yerine tek eser aramasıyla eksik alanları tamamlarız.
  if (book.author === "Yazar bilgisi yok" || !book.year || !book.cover) {
    try {
      const [extra] = await fetchBooks("", 1, undefined, "key:" + id);
      if (extra?.id === id) {
        if (book.author === "Yazar bilgisi yok") book.author = extra.author;
        book.year ??= extra.year;
        book.cover ??= extra.cover;
        if (!book.subjects.length) book.subjects = extra.subjects;
      }
    } catch {
      // Ek arama başarısız olsa bile eldeki eser gösterilebilir.
    }
  }
  if (book.author === "Yazar bilgisi yok") book.author = "Yazar bilgisi bulunamadı";
  return book;
}
