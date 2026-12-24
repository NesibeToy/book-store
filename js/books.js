// Yerel katalog. Fiyatlar TL cinsinden örnek değerlerdir.
const books = [
  {
    id: "madonna", title: "Kürk Mantolu Madonna", author: "Sabahattin Ali",
    price: 120, cover: "madonna.svg", genre: "Roman",
    titleEn: "Madonna in a Fur Coat", descriptionEn: "Raif Efendi’s diary tells the story of a love that began with a portrait he saw at a Berlin exhibition.",
    description: "Raif Efendi'nin defteri, Berlin'de bir sergide gördüğü portreyle başlayan aşkını anlatır."
  },
  {
    id: "donusum", title: "Dönüşüm", author: "Franz Kafka",
    price: 95, cover: "donusum.svg", genre: "Fantastik",
    titleEn: "The Metamorphosis", descriptionEn: "Gregor Samsa wakes up one morning transformed into an insect. His relationship with his family begins to change.",
    description: "Gregor Samsa bir sabah böceğe dönüşmüş halde uyanır. Ailesiyle ilişkisi de değişmeye başlar."
  },
  {
    id: "geceler", title: "Beyaz Geceler", author: "Fyodor Dostoyevski",
    price: 145, cover: "geceler.svg", genre: "Roman",
    titleEn: "White Nights", descriptionEn: "A lonely dreamer meets Nastenka over four nights in St Petersburg.",
    description: "Petersburg'da yalnız bir hayalperest, dört gece boyunca Nastenka ile buluşur."
  },
  {
    id: "deniz", title: "Denizler Altında Yirmi Bin Fersah", author: "Jules Verne",
    price: 210, cover: "deniz.svg", genre: "Macera",
    titleEn: "Twenty Thousand Leagues Under the Sea", descriptionEn: "Professor Aronnax explores the depths of the ocean aboard Captain Nemo’s submarine, the Nautilus.",
    description: "Profesör Aronnax, Kaptan Nemo'nun denizaltısı Nautilus ile okyanusların derinliklerine iner."
  },
  {
    id: "OL9170454W", title: "Hamlet", author: "William Shakespeare",
    price: 170, cover: "hamlet.jpg", genre: "Tiyatro",
    titleEn: "Hamlet", descriptionEn: "Prince Hamlet of Denmark seeks the truth about his father’s death.",
    description: "Danimarka prensi Hamlet, babasının ölümünün ardındaki gerçeği öğrenmeye çalışır."
  },
  {
    id: "OL66554W", title: "Gurur ve Önyargı", author: "Jane Austen",
    price: 250, cover: "austen.jpg", genre: "Roman",
    titleEn: "Pride and Prejudice", descriptionEn: "Elizabeth Bennet and Mr Darcy begin to question their first impressions of each other.",
    description: "Elizabeth Bennet ve Bay Darcy, birbirleri hakkındaki ilk izlenimlerini sorgular."
  },
  {
    id: "OL450063W", title: "Frankenstein", author: "Mary Shelley",
    price: 320, cover: "shelley.jpg", genre: "Fantastik",
    titleEn: "Frankenstein", descriptionEn: "Victor Frankenstein’s creation longs for acceptance from his creator and society.",
    description: "Victor Frankenstein'ın yarattığı canlı, yaratıcısından ve toplumdan kabul görmeyi bekler."
  },
  {
    id: "OL85892W", title: "Dracula", author: "Bram Stoker",
    price: 350, cover: "dracula.jpg", genre: "Fantastik",
    titleEn: "Dracula", descriptionEn: "Jonathan Harker’s journey to a castle in Transylvania sets a struggle against Count Dracula in motion.",
    description: "Jonathan Harker'ın Transilvanya'daki bir şatoya yaptığı yolculuk, Kont Dracula ile mücadeleyi başlatır."
  },
  {
    id: "OL498434W", title: "Şato", author: "Franz Kafka",
    price: 180, cover: "12605605.jpg", genre: "Roman",
    titleEn: "The Castle", descriptionEn: "Land surveyor K. tries to reach the castle officials so he can begin his work in a remote village.",
    description: "Kadastrocu K., bir köyde görevine başlayabilmek için şatodaki yetkililere ulaşmaya çalışır."
  },
  {
    id: "OL1317211W", title: "Kendime Düşünceler", author: "Marcus Aurelius",
    price: 110, cover: "211529.jpg", genre: "Felsefe",
    titleEn: "Meditations", descriptionEn: "Roman emperor Marcus Aurelius reflects on duty, virtue and change in his private notes.",
    description: "Roma imparatoru Marcus Aurelius, görev, erdem ve değişim üzerine kendine notlar yazar."
  },
  {
    id: "OL318900W", title: "Ermiş", author: "Halil Cibran",
    price: 85, cover: "418324.jpg", genre: "Felsefe",
    titleEn: "The Prophet", descriptionEn: "Before leaving the city, Almustafa speaks to its people about love, work and freedom.",
    description: "El Mustafa, yıllar sonra ayrılacağı kentin halkına sevgi, emek ve özgürlük üzerine seslenir."
  },
  {
    id: "OL61982W", title: "Odysseia", author: "Homeros",
    price: 240, cover: "9045853.jpg", genre: "Macera",
    titleEn: "The Odyssey", descriptionEn: "After the Trojan War, Odysseus faces many dangers at sea on his journey home to Ithaca.",
    description: "Odysseus, Truva Savaşı sonrasında İthaka’ya dönmek için denizlerde türlü engelleri aşar."
  },
  {
    id: "OL15449W", title: "Prenses ve Goblin", author: "George MacDonald",
    price: 155, cover: "14363454.jpg", genre: "Fantastik",
    titleEn: "The Princess and the Goblin", descriptionEn: "Princess Irene and Curdie, a young miner, uncover a plot by goblins living beneath the mountains.",
    description: "Prenses Irene ile madenci Curdie, dağların altında yaşayan goblinlerin planlarını keşfeder."
  },
  {
    id: "OL10432709W", title: "Karamazov Kardeşler", author: "Fyodor Dostoyevski",
    price: 390, cover: "8272336.jpg", genre: "Roman",
    titleEn: "The Brothers Karamazov", descriptionEn: "A murder investigation deepens the conflict between three brothers and their father.",
    description: "Üç kardeşin babalarıyla yaşadığı çatışma, bir cinayet soruşturmasıyla derinleşir."
  },
  {
    id: "OL41016W", title: "Amontillado Fıçısı", author: "Edgar Allan Poe",
    price: 75, cover: "11887418.jpg", genre: "Öykü",
    titleEn: "The Cask of Amontillado", descriptionEn: "Montresor lures Fortunato into the underground vaults with the promise of tasting a rare wine.",
    description: "Montresor, nadir bir şarabı tatma bahanesiyle Fortunato’yu yeraltı mahzenlerine götürür."
  },
  {
    id: "OL1230715W", title: "Veba", author: "Albert Camus",
    price: 225, cover: "13151272.jpg", genre: "Roman",
    titleEn: "The Plague", descriptionEn: "When an epidemic strikes Oran, Dr Rieux and his neighbours work together to fight the disease.",
    description: "Oran kentinde salgın başlayınca Dr. Rieux ve çevresindekiler hastalığa karşı birlikte mücadele eder."
  },
  {
    id: "OL267096W", title: "Anna Karenina", author: "Leo Tolstoy",
    price: 410, cover: "2560652.jpg", genre: "Roman",
    titleEn: "Anna Karenina", descriptionEn: "Anna’s relationship with Vronsky puts her family ties and society’s expectations into conflict.",
    description: "Anna’nın Vronski ile ilişkisi, aile bağları ve toplumun beklentileri arasında bir çatışmaya dönüşür."
  },
  {
    id: "OL262390W", title: "Oz’a Giden Yol", author: "L. Frank Baum",
    price: 135, cover: "8243922.jpg", genre: "Fantastik",
    titleEn: "The Road to Oz", descriptionEn: "Dorothy and her new friends travel to Oz for a celebration.",
    description: "Dorothy, yolculukta tanıştığı arkadaşlarıyla Oz ülkesindeki bir kutlamaya yetişmeye çalışır."
  },
  {
    id: "OL872932W", title: "Siddhartha", author: "Hermann Hesse",
    price: 160, cover: "6562535.jpg", genre: "Roman",
    titleEn: "Siddhartha", descriptionEn: "Siddhartha explores different teachings and ways of life in his search for meaning.",
    description: "Siddhartha, yaşamın anlamını ararken farklı öğretileri ve yaşam biçimlerini deneyimler."
  },
  {
    id: "OL1455042W", title: "Heidi", author: "Johanna Spyri",
    price: 125, cover: "2668686.jpg", genre: "Macera",
    titleEn: "Heidi", descriptionEn: "Heidi moves in with her grandfather in the Swiss Alps and makes new friends in the mountains.",
    description: "Heidi, İsviçre Alplerinde büyükbabasıyla yaşamaya başlar ve dağlarda yeni arkadaşlar edinir."
  },
  {
    id: "OL1417942W", title: "Mars’ın Tanrıları", author: "Edgar Rice Burroughs",
    price: 280, cover: "207132.jpg", genre: "Macera",
    titleEn: "The Gods of Mars", descriptionEn: "Returning to Mars, John Carter finds himself in a mysterious valley and a new struggle.",
    description: "John Carter, Mars’a dönüşünde kendini gizemli bir vadide ve yeni bir mücadelenin içinde bulur."
  },
  {
    id: "OL468485W", title: "Geceleri Yumuşaktır", author: "F. Scott Fitzgerald",
    price: 230, cover: "6984433.jpg", genre: "Roman",
    titleEn: "Tender Is the Night", descriptionEn: "On the French Riviera, young actress Rosemary enters the world of Dick and Nicole Diver.",
    description: "Fransız Rivierası’nda tatil yapan genç oyuncu Rosemary, Dick ve Nicole Diver çiftinin dünyasına girer."
  },
  {
    id: "OL81294W", title: "Âşık Kadınlar", author: "D. H. Lawrence",
    price: 310, cover: "13140934.jpg", genre: "Roman",
    titleEn: "Women in Love", descriptionEn: "Sisters Ursula and Gudrun explore love and independence through two very different relationships.",
    description: "Ursula ve Gudrun kardeşler, iki farklı ilişki içinde aşkı ve bağımsızlığı sorgular."
  },
  {
    id: "OL262384W", title: "Deniz Perileri", author: "L. Frank Baum",
    price: 140, cover: "1814237.jpg", genre: "Fantastik",
    titleEn: "The Sea Fairies", descriptionEn: "Trot and Captain Bill accept an invitation from mermaids to travel beneath the sea.",
    description: "Trot ve Kaptan Bill, denizkızlarının davetiyle sualtında bir yolculuğa çıkar."
  }
];

function findBook(id) {
  return books.find(book => book.id === id);
}
