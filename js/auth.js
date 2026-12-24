import { startFirebase } from "./firebase-config.js";

// Bu modül her sayfada menüyü, sadece login.html içinde formları yönetir.
const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const logout = document.querySelector("#logout");
const google = document.querySelector("#google");
const setup = document.querySelector("#setup");
const message = document.querySelector("#auth-message");
const logoutError = document.querySelector("#logout-error");
let firebase;
let busy = false;

// Firebase Authentication hatalarını Türkçeye çeviririz. Hatalı girişte
// e-postanın kayıtlı olup olmadığını açıklamamak için aynı mesajı kullanırız.
function errorMessage(error) {
  switch (error?.code) {
    case "auth/email-already-in-use": return "Bu e-posta zaten kayıtlı. Giriş yapmayı deneyin.";
    case "auth/invalid-email": return "Geçerli bir e-posta adresi girin.";
    case "auth/weak-password":
    case "auth/password-does-not-meet-requirements": return "Şifreniz projenin güvenlik koşullarını karşılamıyor.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found": return "E-posta veya şifre hatalı.";
    case "auth/user-disabled": return "Bu hesap devre dışı bırakılmış.";
    case "auth/too-many-requests": return "Çok fazla deneme yapıldı. Daha sonra tekrar deneyin.";
    case "auth/network-request-failed": return "Bağlantı kurulamadı. İnternet erişiminizi kontrol edin.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request": return "Google ile giriş iptal edildi.";
    case "auth/popup-blocked": return "Google ile giriş için tarayıcıda açılır pencerelere izin verin.";
    case "auth/web-storage-unsupported": return "Giriş için tarayıcıda site verilerinin saklanmasına izin verin.";
    case "auth/operation-not-supported-in-this-environment": return "Giriş için siteyi HTTPS veya localhost üzerinden açın.";
    case "auth/unauthorized-domain": return "Bu alan adı Firebase'de giriş için yetkilendirilmemiş.";
    case "auth/operation-not-allowed": return "Bu giriş yöntemi Firebase'de etkin değil.";
    case "auth/account-exists-with-different-credential": return "Bu e-posta için daha önce kullandığınız yöntemle giriş yapın.";
    case "auth/invalid-api-key":
    case "auth/configuration-not-found": return "Firebase web ayarlarını kontrol edin.";
    default: return "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
  }
}

// textContent mesajları HTML olarak yorumlamaz. Başarılı sonuçlar yeşil görünür.
function showMessage(text, isError = true) {
  if (!message) return;
  message.textContent = text;
  message.classList.toggle("error", isError);
}

// Aynı işlem sürerken ikinci isteği engellemek için düğmeleri kilitleriz.
function setBusy(value) {
  busy = value;
  logout.disabled = value;
  document.querySelectorAll(".account fieldset").forEach(group => {
    group.disabled = value;
  });
  if (google) google.disabled = value || !firebase;
}

// Mesaj yalnızca ilgili alanla ilişkilidir. Alan düzenlenince veya
// form değişince eski hata bilgisi ekran okuyucuda da kalmaz.
function clearFieldError() {
  const field = document.querySelector(".account [aria-invalid]");
  if (field) {
    field.removeAttribute("aria-invalid");
    field.removeAttribute("aria-describedby");
    showMessage("");
  }
}

// Kayıt ve giriş arasında geçerken eski şifreyi ve hata mesajını temizleriz.
function switchForm(registering) {
  clearFieldError();
  loginForm.reset();
  registerForm.reset();
  loginForm.hidden = registering;
  registerForm.hidden = !registering;
  document.querySelector("#account-title").textContent = registering ? "Kayıt Ol" : "Giriş Yap";
  showMessage("");
}

// JavaScript doğrulaması boş veya hatalı alanları Firebase'e göndermeden
// bulur. Hesap ve proje şifre politikası yine Firebase ile doğrulanır.
function validateForm(form) {
  const fields = form.elements;
  if (form === registerForm && !fields.fullName.value.trim()) {
    return [fields.fullName, "Ad soyad girin."];
  }
  const email = fields.email.value.trim();
  if (!email) return [fields.email, "E-posta adresinizi girin."];
  const [local, domain] = email.split("@");
  if (!fields.email.validity.valid || !domain?.includes(".") ||
      local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
    return [fields.email, "Geçerli bir e-posta adresi girin."];
  }
  const password = fields.password.value;
  if (!password.trim()) return [fields.password, "Şifrenizi girin."];
  if (password.length < 6) return [fields.password, "Şifre en az 6 karakter olmalıdır."];
  if (form === registerForm && password !== fields.confirmation.value) {
    return [fields.confirmation, "Şifreler eşleşmiyor."];
  }
  return null;
}

// validatePassword Firebase Console'da belirlenen ek şifre kurallarını denetler.
// createUserWithEmailAndPassword hesabı oluşturur ve oturumu da açar.
// updateProfile ad soyadı aynı Firebase kullanıcısının profiline kaydeder.
// Bu iki işlem ayrı olduğu için ad kaydedilemezse kullanıcıya hesabın
// oluşturulduğunu bildiririz. Böylece aynı e-postayla tekrar kayıt denemez.
async function registerUser() {
  const { sdk, auth } = firebase;
  const fields = registerForm.elements;
  const displayName = fields.fullName.value.trim();
  const password = fields.password.value;
  const email = fields.email.value.trim();
  const policy = await sdk.validatePassword(auth, password);
  if (!policy.isValid) {
    showMessage("Şifreniz projenin şifre koşullarını karşılamıyor. Daha güçlü bir şifre seçin.");
    return;
  }
  const { user } = await sdk.createUserWithEmailAndPassword(auth, email, password);
  try {
    await sdk.updateProfile(user, { displayName });
  } catch {
    showMessage("Hesap oluşturuldu ancak ad soyad kaydedilemedi.");
    return;
  }
  // Profil değişikliği yeni bir giriş olayı üretmediği için görünümü yenileriz.
  handleAuthState(auth.currentUser);
  showMessage("Kayıt başarılı. Oturumunuz açıldı.", false);
}

// signInWithEmailAndPassword bilgileri Firebase'de doğrular. await başarılı
// sonuç gelmeden ana sayfaya geçmememizi sağlar. Şifreyi tarayıcıya
// kaydetmeyiz. Sonraki sayfada oturumu Firebase SDK geri yükler.
async function loginUser() {
  const fields = loginForm.elements;
  await firebase.sdk.signInWithEmailAndPassword(
    firebase.auth, fields.email.value.trim(), fields.password.value
  );
  location.assign("index.html");
}

// GoogleAuthProvider giriş sağlayıcısını seçer. signInWithPopup doğrudan
// tıklama sırasında Google penceresini açar. Ek izin veya token istemeyiz.
// Google şifresi mağaza formuna girilmez. Firebase doğrulama sonucunu
// aldıktan sonra e-posta girişindeki aynı oturum dinleyicisi çalışır.
async function loginWithGoogle() {
  const { auth, sdk } = firebase;
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await sdk.signInWithPopup(auth, provider);
  location.assign("index.html");
}

// signOut gerçek Firebase oturumunu kapatır. Kullanıcı önbelleği
// onAuthStateChanged ile silinir. Sepet anahtarına dokunulmaz.
async function logoutUser() {
  await firebase.sdk.signOut(firebase.auth);
}

// async/await ile işlem bitene kadar bekleriz. try/catch ağ ve Firebase
// hatalarını yakalar. finally hata olsa bile formun kilidini kaldırır.
async function runAction(action) {
  if (busy || !firebase) return;
  setBusy(true);
  clearFieldError();
  if (action === logoutUser) logout.textContent = "Çıkış yapılıyor…";
  else showMessage(action === registerUser ? "Hesap oluşturuluyor…" : "Giriş yapılıyor…", false);
  logoutError.textContent = "";
  try {
    await action();
  } catch (error) {
    if (action === logoutUser) logoutError.textContent = "Çıkış yapılamadı. " + errorMessage(error);
    else showMessage(errorMessage(error));
  } finally {
    logout.textContent = "Çıkış Yap";
    setBusy(false);
  }
}

// localStorage yalnızca temel profilin yardımcı kopyasını tutar.
// Oturum kararı bu kopyadan okunmaz. Şifre veya token kaydetmeyiz.
function cacheProfile(user) {
  try {
    if (user) {
      const { uid, displayName, email } = user;
      localStorage.setItem("bookstore_user", JSON.stringify({ uid, displayName, email }));
    } else {
      localStorage.removeItem("bookstore_user");
    }
  } catch {
    // Tarayıcı depolamayı engellese de Firebase'in bildirdiği kullanıcı gösterilir.
  }
}

// onAuthStateChanged bu fonksiyona girişte Firebase kullanıcısını, çıkışta
// null gönderir. Tüm sayfalar aynı dinleyiciyle menüyü günceller.
// Ana sayfa için displayName yoksa e-posta adresini kullanırız.
// Ad ve e-posta dış kaynaktan geldiği için textContent ile gösterilir.
function handleAuthState(user) {
  cacheProfile(user);
  document.querySelector("#account-link span").textContent = user ? "Hesabım" : "Giriş Yap";
  logout.hidden = !user;
  logoutError.textContent = "";
  const welcome = document.querySelector("#welcome");
  const name = user?.displayName?.trim() || user?.email;
  if (welcome) welcome.textContent = name ? "Hoş geldin, " + name + "!" : "Kitap dünyasına hoş geldiniz!";

  if (loginForm) {
    switchForm(false);
    loginForm.hidden = Boolean(user);
    document.querySelector("#profile").hidden = !user;
    document.querySelector("#profile-name").textContent = user?.displayName || "Belirtilmemiş";
    document.querySelector("#profile-email").textContent = user?.email || "Belirtilmemiş";
    if (user) document.querySelector("#account-title").textContent = "Hesabım";
    setup.textContent = "";
  }
  if (!busy) setBusy(false);
}

// preventDefault tarayıcının formu gönderip sayfayı yenilemesini engeller.
// İlk hatalı alana odaklanır, metinle açıklanan hata düzeltilene kadar bekleriz.
function submitForm(event) {
  event.preventDefault();
  if (busy) return;
  clearFieldError();
  const form = event.currentTarget;
  const problem = validateForm(form);
  if (problem) {
    const [field, text] = problem;
    showMessage(text);
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", "auth-message");
    field.focus();
    return;
  }
  if (!firebase) return showMessage("Hesap işlemleri için Firebase bağlantısı gerekiyor.");
  runAction(form === registerForm ? registerUser : loginUser);
}

// SDK yüklenemezse katalog ve sepet çalışmaya devam eder.
function unavailable(text) {
  firebase = null;
  document.querySelector("#account-link span").textContent = "Giriş Yap";
  if (setup) setup.textContent = text;
  setBusy(false);
}

// onAuthStateChanged ilk açılışta kayıtlı oturumu geri yükledikten sonra,
// ayrıca giriş ve çıkışlarda çağrılır. Böylece her sayfada Firebase'in
// güncel sonucunu bekler, önceki kullanıcıya ait bilgileri göstermeyiz.
async function startAuth() {
  try {
    firebase = await startFirebase();
    if (!firebase) return unavailable("Firebase web ayarları eksik. Giriş ve kayıt henüz kullanılamıyor.");
    firebase.sdk.onAuthStateChanged(firebase.auth, handleAuthState);
  } catch {
    unavailable("Firebase başlatılamadı. İnternet bağlantısını ve web ayarlarını kontrol edin.");
  }
}

// addEventListener ilgili olay gerçekleştiğinde fonksiyonu çalıştırır.
// submit hem Enter tuşunu hem düğmeyi kapsar. Formlar yalnızca login.html'dedir.
for (const form of [loginForm, registerForm]) {
  form?.addEventListener("submit", submitForm);
  form?.addEventListener("input", event => {
    if (event.target.hasAttribute("aria-invalid")) clearFieldError();
  });
}
document.querySelector("#show-register")?.addEventListener("click", () => {
  switchForm(true);
  registerForm.elements.fullName.focus();
});
document.querySelector("#show-login")?.addEventListener("click", () => {
  switchForm(false);
  loginForm.elements.email.focus();
});
google?.addEventListener("click", () => runAction(loginWithGoogle));
logout.addEventListener("click", () => runAction(logoutUser));
startAuth();
