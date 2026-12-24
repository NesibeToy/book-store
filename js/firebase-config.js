// Firebase Console → Project settings → General → Your apps → SDK setup and configuration.
// Book Store web uygulamasının Firebase Console'dan alınan yapılandırması.
// Yalnızca genel web ayarları kullanılır. Servis hesabı veya özel anahtar eklemeyin.
const firebaseConfig = {
  apiKey: "AIzaSyCvcssasDPo5Y1Dh-qwI9G8QDPHVJV5090",
  authDomain: "book-store-a1b97.firebaseapp.com",
  projectId: "book-store-a1b97",
  storageBucket: "book-store-a1b97.firebasestorage.app",
  messagingSenderId: "24149873775",
  appId: "1:24149873775:web:131af79cd1edfd2d1d299a",
  measurementId: "G-L26FJK76K5"
};

// Firebase Authentication kayıt, kimlik doğrulama ve oturum yönetimi hizmetidir.
// Resmî SDK, bu hizmetle konuşan JavaScript kütüphanesidir. Yapılandırma
// yoksa SDK yüklemeyiz. İki modül de aynı CDN sürümünden gelir.
// startFirebase, initializeApp ile bu web uygulamasını seçilen projeye bağlar.
// initializeAuth ile oturumun saklanacağı yeri ve Google penceresini ayarlar.
// auth.js bu ortak nesneyi kullanır, her düğmede yeni bağlantı oluşturmaz.
export async function startFirebase() {
  const { apiKey, authDomain, projectId, appId } = firebaseConfig;
  if (![apiKey, authDomain, projectId, appId].every(value => value?.trim())) return null;

  const { initializeApp } = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js");
  const sdk = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js");

  // initializeApp web uygulamasını projeye bağlar. auth.js bunu sayfa başına
  // bir kez çağırır. getAuth(app) varsayılan oturum yöneticisini verir.
  // Burada initializeAuth ile saklama seçeneklerini açıkça belirliyoruz.
  // Firebase oturumu IndexedDB'de korur. Kullanılamıyorsa yalnızca bellekte
  // tutar. Böylece oturum anahtarları localStorage'a yazılmaz.
  const app = initializeApp(firebaseConfig);
  const auth = sdk.initializeAuth(app, {
    persistence: [sdk.indexedDBLocalPersistence, sdk.inMemoryPersistence],
    popupRedirectResolver: sdk.browserPopupRedirectResolver
  });
  return { auth, sdk };
}
