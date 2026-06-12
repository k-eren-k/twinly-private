# Twinly Mobile (Capacitor) Build Guide

Bu doküman, Twinly uygulamasının Capacitor altyapısını kullanarak nasıl Android APK çıktısı alacağınızı açıklamaktadır.

## 1. Gereksinimler

APK çıktısı alabilmek için bilgisayarınızda aşağıdakilerin kurulu olması gerekir:
- **Node.js ve npm** (Mevcut projenizi çalıştırabildiğiniz sürüm)
- **Android Studio** (En son sürüm önerilir)
- **Java Development Kit (JDK)** (Android Studio ile birlikte gelir veya sürüm 17+ gereklidir)

## 2. Projeyi Senkronize Etme

Uygulamada herhangi bir değişiklik yaptıktan sonra veya ilk kurulumda Capacitor'un güncel ayarlarla senkronize olması için terminalde şu komutları çalıştırın:

```bash
# Bağımlılıkları yükleyin (Eğer yüklemediyseniz)
npm install

# İsteğe bağlı: Web çıktısını alın (Eğer WebView yerine statik kullanıyorsanız)
# npm run build

# Capacitor ile Android klasörünü senkronize edin
npx cap sync android
```

## 3. Android Studio'yu Açma ve APK Alma

Senkronizasyon tamamlandıktan sonra Android projesini Android Studio'da açabilirsiniz:

```bash
npx cap open android
```

Bu komut, `android` klasörünü Android Studio'da açacaktır. Android Studio açıldıktan sonra:

1. Sağ alt köşede Gradle senkronizasyonunun (Gradle Sync) tamamlanmasını bekleyin. Bu işlem internet hızınıza bağlı olarak birkaç dakika sürebilir.
2. Üst menüden **Build** seçeneğine tıklayın.
3. **Build Bundle(s) / APK(s)** seçeneğinin üzerine gelin ve **Build APK(s)** seçeneğine tıklayın.
4. Sağ altta işlemin başladığını göreceksiniz. Bittiğinde size bir bildirim (Locate butonu ile birlikte) gösterecektir.
5. **Locate** butonuna tıklayarak oluşturulan `app-debug.apk` dosyasını bulabilirsiniz (Genellikle `android/app/build/outputs/apk/debug/` klasöründedir).

### İmzalı Yayın APK'sı Alma (Google Play İçin)

Eğer uygulamayı Google Play Store'a yükleyecekseniz veya başkalarına kurmaları için imzalı (Release) bir APK/AAB verecekseniz:

1. Üst menüden **Build > Generate Signed Bundle / APK...** seçeneğine tıklayın.
2. **APK** veya **Android App Bundle** (Google Play için zorunlu) seçin.
3. Yeni bir Key Store oluşturun veya var olanı seçip şifrelerinizi girin.
4. **Release** seçeneğini işaretleyin ve Finish'e tıklayarak build alın.

## 4. Geliştirme (Canlı Test)

Uygulamanın mobil versiyonunu canlı test etmek için telefonunuzu bilgisayara USB ile bağlayın (Geliştirici Seçenekleri ve USB Hata Ayıklama açık olmalıdır). Ardından:

```bash
npx cap run android
```

Bu komut uygulamayı doğrudan bağlı olan telefonunuza veya açık olan emülatöre kurup çalıştıracaktır.

> **Not:** `capacitor.config.ts` dosyasında `server: { url: "https://twinly.me" }` ayarlı olduğu için uygulama canlı sunucuya bağlanır. Eğer lokal geliştirmelerinizi telefonda test etmek isterseniz, bilgisayarınızın lokal IP'sini (örn. `192.168.1.5:3000`) bu dosyaya yazarak test edebilirsiniz.
