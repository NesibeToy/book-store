// Firebase Console → Project settings → General → Your apps → SDK setup and configuration.
// Ömür Kitapevi web uygulamasının Firebase Console'dan alınan yapılandırması.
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
const login = document.querySelector("#login-form");
const register = document.querySelector("#register-form");
const logout = document.querySelector("#logout");
const message = document.querySelector("#auth-message");
const setup = document.querySelector("#setup");
let auth;
let sdk;

function showUser(user) {
  const name = user?.displayName || user?.email;
  const welcome = document.querySelector("#welcome");
  if (welcome) welcome.textContent = name ? translate("Hoş geldin, ", "Welcome, ") + name + "!" : translate("Kitap dünyasına hoş geldiniz!", "Welcome to the world of books!");
  logout.hidden = !user;
  document.querySelector("#account-link span").textContent = user ? translate("Hesabım", "My Account") : translate("Giriş Yap", "Log In");

  // Firebase oturumu yönetir. Tarayıcıda sadece temel profil bilgilerini tutarız.
  try {
    if (user) {
      const { uid, displayName, email } = user;
      localStorage.setItem("bookstore_user", JSON.stringify({ uid, displayName, email }));
    } else {
      localStorage.removeItem("bookstore_user");
    }
  } catch {
    // Depolama kapalıysa oturum yine gösterilebilir.
  }

  if (!login) return;
  message.textContent = "";
  setup.textContent = "";
  login.hidden = Boolean(user);
  register.hidden = true;
  document.querySelector("#profile").hidden = !user;
  document.querySelector("#profile-name").textContent = user?.displayName || translate("Belirtilmemiş", "Not provided");
  document.querySelector("#profile-email").textContent = user?.email || "";
  document.querySelector("#account-title").textContent = user ? translate("Hesabım", "My Account") : translate("Giriş Yap", "Log In");
  document.querySelectorAll("fieldset").forEach(group => group.disabled = false);
}

function switchForm(isRegister) {
  login.reset();
  register.reset();
  login.hidden = isRegister;
  register.hidden = !isRegister;
  message.textContent = "";
  document.querySelector("#account-title").textContent = isRegister ? translate("Kayıt Ol", "Sign Up") : translate("Giriş Yap", "Log In");
}

async function submitForm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const fields = form.elements;
  const email = fields.email.value.trim();
  const password = fields.password.value;
  if (!form.checkValidity() || !password.trim()) {
    message.textContent = translate("Geçerli bir e-posta ve en az 6 karakterli şifre girin. Tüm alanları doldurun.", "Enter a valid email and a password of at least six characters. Complete all fields.");
    return;
  }
  if (form === register) {
    const displayName = fields.fullName.value.trim();
    if (!displayName) {
      message.textContent = translate("Ad soyad girin.", "Enter your full name.");
      return;
    }
    if (password !== fields.confirmation.value) {
      message.textContent = translate("Şifreler eşleşmiyor.", "Passwords do not match.");
      return;
    }
    await runAction(async () => {
      const result = await sdk.createUserWithEmailAndPassword(auth, email, password);
      await sdk.updateProfile(result.user, { displayName });
      showUser(result.user);
      message.textContent = translate("Kayıt başarılı.", "Registration successful.");
    });
  } else {
    await runAction(async () => {
      await sdk.signInWithEmailAndPassword(auth, email, password);
      location.assign("index.html");
    });
  }
}

async function runAction(action) {
  const groups = document.querySelectorAll("fieldset");
  groups.forEach(group => group.disabled = true);
  message.textContent = translate("İşlem sürüyor…", "Please wait…");
  try {
    await action();
  } catch (error) {
    const errors = {
      "auth/email-already-in-use": translate("Bu e-posta zaten kayıtlı.", "This email is already registered."),
      "auth/invalid-credential": translate("E-posta veya şifre hatalı.", "Incorrect email or password."),
      "auth/weak-password": translate("Daha güçlü bir şifre seçin.", "Choose a stronger password."),
      "auth/popup-closed-by-user": translate("Google ile giriş iptal edildi.", "Google sign-in cancelled."),
      "auth/popup-blocked": translate("Açılır pencerelere izin verin.", "Allow pop-ups."),
      "auth/network-request-failed": translate("İnternet bağlantınızı kontrol edin.", "Check your internet connection.")
    };
    message.textContent = errors[error.code] || translate("İşlem tamamlanamadı. Tekrar deneyin.", "Could not complete the request. Try again.");
  } finally {
    groups.forEach(group => group.disabled = false);
  }
}

async function startAuth() {
  try {
    const app = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js");
    sdk = await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js");
    auth = sdk.initializeAuth(app.initializeApp(firebaseConfig), {
      persistence: [sdk.indexedDBLocalPersistence, sdk.inMemoryPersistence],
      popupRedirectResolver: sdk.browserPopupRedirectResolver
    });
    auth.languageCode = english ? "en" : "tr";
    sdk.onAuthStateChanged(auth, showUser);
  } catch {
    if (setup) setup.textContent = translate("Firebase bağlantısı kurulamadı.", "Could not connect to Firebase.");
  }
}

if (login) {
  login.onsubmit = submitForm;
  register.onsubmit = submitForm;
  document.querySelector("#show-register").onclick = () => switchForm(true);
  document.querySelector("#show-login").onclick = () => switchForm(false);
  document.querySelector("#google").onclick = () => runAction(async () => {
    await sdk.signInWithPopup(auth, new sdk.GoogleAuthProvider());
    location.assign("index.html");
  });
}

logout.onclick = async () => {
  try {
    await sdk.signOut(auth);
    if (message) message.textContent = "";
  } catch {
    document.querySelector("#logout-error").textContent = translate("Çıkış yapılamadı.", "Could not log out.");
  }
};
startAuth();
