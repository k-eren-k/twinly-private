# Onboarding Sistemi - Kurulum Kılavuzu

## Yapılan İşler

### 1. ✅ Onboarding Components
- **OnboardingModal.tsx** - 3 Step Modal (Username → CV Upload → Complete)
- **OnboardingTour.tsx** - Interactive tour/walkthrough sistem
- **OnboardingProvider.tsx** - Context & state management

### 2. ✅ API Routes (Backend)
- `POST /api/user/onboarding-status` - Onboarding durumunu kontrol et
- `POST /api/user/update-profile` - Profili güncelle (username + CV)
- `POST /api/user/extract-cv-knowledge` - CV'den bilgi çıkar
- `POST /api/user/complete-onboarding` - Onboarding tamamla
- `POST /api/auth/check-username` - Username availability kontrol et
- `POST /api/upload/cv` - CV dosyası yükle

### 3. ✅ Dil Desteği
- **tr.json** - Onboarding Türkçe metinleri eklendi
- **en.json** - Onboarding İngilizce metinleri eklendi
  - `onboarding.*` - Modal metinleri
  - `tour.steps.*` - Tour adımları

### 4. ✅ Dashboard Entegrasyonu
- Dashboard layout OnboardingProvider'ı wrap ediyor
- Session başladığında onboarding durumu otomatik kontrol ediliyor

## Flow

```
1. User Dashboard'a giriş yapar
2. OnboardingProvider ilk kez olup olmadığını kontrol eder
3. Onboarding Modal açılır (Username + CV)
4. Tour başlayan adımlara geçilir
5. Completion API'si çağrılır
```

## Navigation Tour Attributes Eklenecek

NavLinks'e şu data-tour attributes'ları ekle:

```tsx
// Dashboard Overview
<Link href="/dashboard" data-tour="overview">
  
// Profile/Identity
<Link href="/dashboard/profile" data-tour="profile">

// Knowledge/Brain  
<Link href="/dashboard/knowledge" data-tour="knowledge">
```

## Testing Checklist

- [ ] Modal açılıyor ve kapanıyor
- [ ] Username validasyonu çalışıyor
- [ ] CV yükleme çalışıyor
- [ ] Tour animasyonlar düzgün
- [ ] Türkçe/İngilizce dil desteği çalışıyor
- [ ] API'ler hata veriyor mu?
- [ ] Onboarding'i tamamladıktan sonra tekrar açılmıyor

## Geliştirme Önerileri

1. **CV Parsing** - PDF/Word'den otomatik bilgi çıkarmak
2. **Advanced Tour** - Her sayfada contextual tips
3. **Analytics** - Onboarding completion rate tracking
4. **Skippable Steps** - Skip onboarding seçeneği ekle
5. **Animated Tooltip** - Tour tooltips için daha gelişmiş animasyonlar
