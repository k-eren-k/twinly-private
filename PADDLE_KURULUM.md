# Twinly - Paddle Entegrasyon ve Kurulum Rehberi

Bu doküman, sisteminize eklenen Paddle abonelik (billing) ve ödeme (pricing) altyapısının sıfırdan nasıl kurulacağını adım adım ve tam detaylı olarak anlatır.

---

## Quick integration checklist

1. Create products and prices in Paddle Catalog to get valid `pri_...` price IDs.
2. Set your default payment link under Paddle Checkout settings (must match your site domain).
3. Create a client-side token under Paddle Developer Tools > Authentication.
4. Add the token, price IDs, API key, and webhook secret to your `.env` file.
5. Restart Next.js and open checkout from the Pricing page to verify.

---

## 1. Paddle Hesabı Oluşturma ve Ayarlama
1. [Paddle](https://www.paddle.com/) web sitesine gidin ve bir satıcı (Seller) hesabı oluşturun.
2. Geliştirme sürecindeyken **Sandbox (Test)** ortamını kullanmanız zorunludur: [sandbox.paddle.com](https://sandbox.paddle.com) adresinden giriş yapabilirsiniz.
3. Hesabınıza giriş yaptıktan sonra, satıcı (Seller) onay süreçlerini tamamlayın (Sandbox ortamı için bu işlem anında veya çok hızlıdır).
4. Hesap açılışından sonra sol alt köşeden **Settings > Account Settings** kısmına girip şirket bilgilerinizi doldurun.

---

## 2. Ürünlerin (Products) ve Fiyatların (Prices) Oluşturulması

Sistemimizde 3 adet ücretli plan bulunmaktadır: **Pro**, **Pro Plus** ve **Enterprise**.
Her biri için Paddle üzerinde önce "Product" (Ürün) sonra da o ürüne ait "Price" (Fiyat) oluşturmalısınız.

### A. PRO Planı Kurulumu
1. Paddle panosunda sol menüden **Catalog > Products** bölümüne gidin.
2. Sağ üstten **Create Product** butonuna basın.
3. **Product Name:** `Twinly Pro`
4. **Description:** `Profesyonel içerik üreticileri için tam güç. Sınırsız İkiz, Sınırsız AI Sohbeti, Tema Oluşturucu ve Özel Alan Adı.`
5. **Tax Category:** `SaaS - Software as a Service` (veya Digital Goods) seçin. Kaydedin.
6. Ürün detay sayfasında **Create Price** butonuna tıklayın ve şu alanları doldurun:
   - **Base Price:** `4.00` (Yanındaki para birimini `USD` seçin)
   - **Sales Tax:** `Account default`
   - **Billing Period:** `Monthly` (Aylık)
   - **Free trial:** `0` Day
   - **Price name:** `Twinly Pro Monthly` (Kullanıcılara ödeme ekranında bu isim görünür)
   - **Internal description:** `Pro Plan`
   - **Minimum/Maximum quantity:** (Dokunmanıza gerek yok)
   - **Custom Data:** Boş bırakabilirsiniz.
   - Tüm bunları doldurup kaydedin.
7. Kaydettiğinizde size `pri_01h...` şeklinde bir **Price ID** verilecektir. Bunu kopyalayıp bir kenara not edin (Bu, `.env` dosyanızdaki `NEXT_PUBLIC_PADDLE_PRO_PRICE_ID` olacaktır).

### B. PRO PLUS Planı Kurulumu
1. Tekrar **Catalog > Products** bölümüne gidin ve **Create Product** deyin.
2. **Product Name:** `Twinly Pro Plus`
3. **Description:** `Kurumsal ihtiyaçlar için ölçeklenebilir çözümler. Ekip Yönetimi, SSO & SAML, Beyaz Etiket (White-label) arayüz.`
4. **Tax Category:** `Digital Goods` veya `Standard` seçin. Kaydedin.
5. Ürün detay sayfasında **Create Price** butonuna tıklayın ve şu alanları doldurun:
   - **Base Price:** `8.00` `USD`
   - **Sales Tax:** `Account default`
   - **Billing Period:** `Monthly`
   - **Free trial:** `0` Day
   - **Price name:** `Twinly Pro Plus Monthly`
   - **Internal description:** `Pro Plus Plan`
   - **Custom Data:** Boş bırakabilirsiniz.
6. Kaydettiğinizde verilen **Price ID**'yi not edin (`NEXT_PUBLIC_PADDLE_PRO_PLUS_PRICE_ID`).

### C. ENTERPRISE Planı Kurulumu
1. **Create Product** deyin.
2. **Product Name:** `Twinly Enterprise`
3. **Description:** `Her şey dahil, tam erişimli, özel yöneticili kurumsal paket.`
4. **Tax Category:** `SaaS - Software as a Service` (veya Digital Goods) seçin.
5. **Create Price** butonuna tıklayın ve şu alanları doldurun:
   - **Base Price:** `99.00` `USD`
   - **Sales Tax:** `Account default`
   - **Billing Period:** `Monthly`
   - **Free trial:** `0` Day
   - **Price name:** `Twinly Enterprise Monthly`
   - **Internal description:** `Enterprise Plan`
   - **Custom Data:** Boş bırakabilirsiniz.
6. Kaydettiğinizde verilen **Price ID**'yi not edin (`NEXT_PUBLIC_PADDLE_ENTERPRISE_PRICE_ID`).

> **Not:** Yıllık ödeme (Yearly) planları da eklemek isterseniz, aynı ürünlerin içine girip "Billing Period: 1 Year" seçerek yeni bir Price oluşturabilirsiniz.

---

## 3. Webhook Ayarları (Sistemin Otomatik Güncellenmesi İçin Çok Önemli!)
Kullanıcı abonelik başlattığında, iptal ettiğinde veya kredi kartı ödemesi başarısız olduğunda sistemin otomatik olarak veritabanını güncellemesi için Webhook kurmalısınız.

1. Paddle panosundan **Developer Tools > Notifications** bölümüne gidin.
2. **New Destination** (veya Add new endpoint) butonuna basın ve tür olarak **Webhook** seçin.
3. **URL** kısmına sitenizin tam adresini ve webhook yolunu girin:
   - Canlı siteniz için: `https://siteniz.com/api/webhooks/paddle`
   - *(Eğer localhost'ta test yapıyorsanız Ngrok veya Localtunnel ile geçici bir link oluşturup sonuna `/api/webhooks/paddle` eklemelisiniz).*
4. **Subscribed Events (Dinlenecek Olaylar)** kısmından şunları işaretleyin:
   - `subscription.created`
   - `subscription.updated`
   - `subscription.canceled`
   - `subscription.past_due`
   - `subscription.activated`
5. Kaydettikten sonra size bir **Webhook Secret** (Örn: `whsec_...`) verilecektir.
6. Bu anahtarı `.env` dosyanıza `PADDLE_WEBHOOK_SECRET` olarak ekleyeceksiniz.

---

## 4. API Anahtarlarını Almak (API Keys)
1. Paddle panosunda sol menüden **Developer Tools > Authentication** bölümüne gidin.
2. Yeni bir API Key oluşturun (Örn: "Twinly Backend API Key").
   - Bu anahtar `test_...` (veya canlıda `live_...`) ile başlar. Bunu `PADDLE_API_KEY` olarak kopyalayın.
3. Aynı sayfada **Client-side tokens** bölümünden yeni bir token oluşturun (Örn: "Twinly Frontend Token").
   - Bu anahtar `test_ct_...` (veya canlıda `live_ct_...`) ile başlar. Bunu `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` olarak kopyalayın.
4. Sol alt köşedeki **Settings > Account Settings** sekmesindeki **Seller ID** numaranızı kopyalayın.

---

## 5. Uygulama İçi .env Dosyasının Ayarlanması

Tüm bu bilgiler ışığında projenizin ana dizinindeki `.env` veya `.env.local` dosyasını açıp en alta şu satırları ekleyin ve kopyaladığınız bilgileri doldurun:

```env
# ==============================================================================
# PADDLE BILLING ENTEGRASYONU
# ==============================================================================

# Ortam (Geliştirme için 'sandbox', canlı site için 'production' yazın)
NEXT_PUBLIC_PADDLE_ENVIRONMENT=sandbox  

# Developer Tools > Authentication altından alınanlar
NEXT_PUBLIC_PADDLE_CLIENT_TOKEN=test_ct_BURAYA_CLIENT_TOKEN_YAZIN
PADDLE_API_KEY=test_BURAYA_API_KEY_YAZIN
PADDLE_WEBHOOK_SECRET=whsec_BURAYA_WEBHOOK_SECRET_YAZIN

# Ürünleri oluştururken aldığınız Price ID'ler
NEXT_PUBLIC_PADDLE_PRO_PRICE_ID=pri_01h...PRO_ID_BURAYA...
NEXT_PUBLIC_PADDLE_PRO_PLUS_PRICE_ID=pri_01h...PRO_PLUS_ID_BURAYA...
NEXT_PUBLIC_PADDLE_ENTERPRISE_PRICE_ID=pri_01h...ENTERPRISE_ID_BURAYA...
```

---

## 6. Test ve Doğrulama
1. Dosyayı kaydettikten sonra açık olan Next.js sunucunuzu (`npm run dev`) durdurup **yeniden başlatın**.
2. Sitenizde herhangi bir ücretli plana ("Pro'ya Geç") tıklayın.
3. Karşınıza **Paddle Ödeme Penceresi (Checkout Overlay)** açılacaktır.
4. **Sandbox Test Kartları:** Test ortamındayken gerçek kredi kartları ÇALIŞMAZ. Satın almayı test etmek için Paddle'ın test kartlarını kullanmalısınız:
   - **Kart Numarası:** `4242 4242 4242 4242`
   - **Son Kullanma Tarihi:** Gelecek bir tarih (Örn: `12 / 30`)
   - **CVC:** `123`
   - **Posta Kodu:** `10001`
5. Test ödemesini tamamladıktan sonra `Dashboard > Billing` sayfasına gittiğinizde aboneliğinizin başladığını, sonraki fatura tarihini ve "Aboneliği İptal Et" ile "Ödeme Yöntemini Güncelle" butonlarını görebileceksiniz.
