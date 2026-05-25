const fs = require('fs');
const path = require('path');

// Ücretsiz Google Translate Endpoint'i
async function translateText(text) {
    if (!text || typeof text !== 'string') return text;
    try {
        // Parametreleri koruma altına al ({count}, {name} gibi)
        const placeholders = [];
        const protectedText = text.replace(/\{[^}]+\}|\{\{[^}]+\}\}|%\w/g, (match) => {
            placeholders.push(match);
            return `__PH${placeholders.length - 1}__`;
        });

        const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=zh-CN&dt=t&q=${encodeURIComponent(protectedText)}`;
        const res = await fetch(url);
        const data = await res.json();
        let translated = data[0].map(item => item[0]).join('');
        
        // Parametreleri geri yükle
        translated = translated.replace(/__PH(\d+)__/g, (_, i) => placeholders[Number(i)]);
        return translated.trim();
    } catch (err) {
        console.error(`Çeviri hatası: "${text}". 1 saniye sonra tekrar deneniyor...`);
        await new Promise(r => setTimeout(r, 1000));
        return translateText(text); // Tekrar dene
    }
}

// JSON'ı düzleştir (flat)
function flattenJSON(obj, prefix = '') {
    const items = {};
    for (const key in obj) {
        const newKey = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            Object.assign(items, flattenJSON(obj[key], newKey));
        } else {
            items[newKey] = obj[key];
        }
    }
    return items;
}

// Düzleştirilmiş nesneyi tekrar iç içe (nested) hale getir
function unflattenJSON(flatObj) {
    const result = {};
    for (const key in flatObj) {
        const keys = key.split('.');
        let current = result;
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = flatObj[key];
    }
    return result;
}

async function main() {
    const trPath = path.join(__dirname, 'src', 'locales', 'tr.json');
    const zhPath = path.join(__dirname, 'src', 'locales', 'zh.json');

    console.log('📖 tr.json okunuyor...');
    const trData = JSON.parse(fs.readFileSync(trPath, 'utf8'));
    const trFlat = flattenJSON(trData);

    let zhFlat = {};
    if (fs.existsSync(zhPath)) {
        console.log('📖 Mevcut zh.json okunuyor...');
        try {
            const zhData = JSON.parse(fs.readFileSync(zhPath, 'utf8'));
            zhFlat = flattenJSON(zhData);
        } catch (e) {
            console.warn('⚠️ zh.json geçersiz, sıfırdan başlanacak.');
        }
    }

    const trKeys = Object.keys(trFlat);
    const zhKeys = Object.keys(zhFlat);

    console.log(`📝 tr.json içindeki toplam anahtar sayısı: ${trKeys.length}`);
    console.log(`📝 zh.json içindeki toplam anahtar sayısı: ${zhKeys.length}`);

    // zh.json'da eksik olan anahtarları bulalım
    const missingKeys = trKeys.filter(k => !zhFlat[k] || zhFlat[k] === trFlat[k]);
    console.log(`🔍 zh.json içinde eksik olan ${missingKeys.length} adet anahtar tespit edildi.`);

    if (missingKeys.length === 0) {
        console.log('🎉 Harika! zh.json dosyası tamamen güncel ve eksiksiz.');
        return;
    }

    console.log('🚀 Eksik anahtarların Çinceye çevirisi başlıyor...');
    let count = 0;
    for (const key of missingKeys) {
        count++;
        const originalVal = trFlat[key];
        console.log(`[${count}/${missingKeys.length}] Çevriliyor: "${key}" -> "${originalVal}"`);
        
        const translatedVal = await translateText(originalVal);
        zhFlat[key] = translatedVal;

        // Google API istek limiti için kısa bir bekleme (50ms)
        await new Promise(r => setTimeout(r, 50));
    }

    console.log('💾 JSON yapısı yeniden kuruluyor...');
    const finalFlat = {};
    // tr.json'ın birebir orijinal sırasıyla oluşturuyoruz
    for (const key of trKeys) {
        finalFlat[key] = zhFlat[key] || trFlat[key];
    }

    const finalZh = unflattenJSON(finalFlat);
    fs.writeFileSync(zhPath, JSON.stringify(finalZh, null, 4), 'utf8');
    console.log('🎉 Çeviri tamamlama ve senkronizasyon işlemi BAŞARIYLA BİTTİ!');
    console.log(`💾 Dosya güncellendi: ${zhPath}`);
}

main().catch(console.error);
