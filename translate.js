const fs = require('fs');
const path = require('path');

// === AYARLAR ===
const CONCURRENT_LIMIT = 15;      // Aynı anda kaç istek
const BATCH_SIZE = 5;             // Her istekte kaç string
const DELAY_MS = 30;              // Batch'ler arası bekleme
const RETRY_DELAY = 500;          // Hata bekleme süresi

// Placeholder koruması
function protectPlaceholders(text) {
    const placeholders = [];
    const protectedText = text.replace(/\{[^}]+\}|\{\{[^}]+\}\}|%\w/g, (match) => {
        placeholders.push(match);
        return `__PH${placeholders.length - 1}__`;
    });
    return { text: protectedText, placeholders };
}

function restorePlaceholders(text, placeholders) {
    return text.replace(/__PH(\d+)__/g, (_, i) => placeholders[Number(i)]);
}

// Batch çeviri (tek istekte birden fazla cümle)
async function translateBatch(texts) {
    // Her text'i koru ve birleştir
    const protected = texts.map(t => protectPlaceholders(t));
    const combined = protected.map(p => p.text).join('\n__SEP__\n');
    
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=tr&tl=zh-CN&dt=t&q=${encodeURIComponent(combined)}`;
    
    try {
        const res = await fetch(url);
        const data = await res.json();
        
        // Yanıtı ayır
        const translated = data[0].map(item => item[0]).join('').split('__SEP__');
        
        return translated.map((t, i) => restorePlaceholders(t.trim(), protected[i].placeholders));
    } catch (err) {
        await new Promise(r => setTimeout(r, RETRY_DELAY));
        return translateBatch(texts); // Retry
    }
}

// Paralel çevirici
async function translateTexts(texts) {
    const results = new Array(texts.length);
    const queue = texts.map((text, index) => ({ text, index }));
    
    async function worker() {
        while (queue.length > 0) {
            const batch = [];
            const indices = [];
            
            // Batch oluştur
            for (let i = 0; i < BATCH_SIZE && queue.length > 0; i++) {
                const item = queue.shift();
                batch.push(item.text);
                indices.push(item.index);
            }
            
            if (batch.length === 0) break;
            
            const translated = await translateBatch(batch);
            translated.forEach((t, i) => {
                results[indices[i]] = t;
            });
            
            await new Promise(r => setTimeout(r, DELAY_MS));
        }
    }
    
    // Worker'ları çalıştır
    const workers = Array(CONCURRENT_LIMIT).fill().map(worker);
    await Promise.all(workers);
    
    return results;
}

// JSON'ı düzleştir (flat) ve çevir
function flattenJSON(obj, prefix = '') {
    const items = [];
    
    for (const key in obj) {
        const newKey = prefix ? `${prefix}.${key}` : key;
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            items.push(...flattenJSON(obj[key], newKey));
        } else if (typeof obj[key] === 'string') {
            items.push({ key: newKey, value: obj[key] });
        }
    }
    
    return items;
}

function unflattenJSON(flatItems) {
    const result = {};
    
    for (const { key, value } of flatItems) {
        const keys = key.split('.');
        let current = result;
        
        for (let i = 0; i < keys.length - 1; i++) {
            if (!current[keys[i]]) current[keys[i]] = {};
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
    }
    
    return result;
}

async function main() {
    const inputPath = path.join(__dirname, 'src', 'locales', 'tr.json');
    const outputPath = path.join(__dirname, 'src', 'locales', 'zh.json');
    
    if (!fs.existsSync(inputPath)) {
        console.error(`Hata: ${inputPath} bulunamadı!`);
        return;
    }
    
    console.log('📖 tr.json okunuyor...');
    const content = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
    
    console.log('🔍 String\'ler çıkarılıyor...');
    const flatItems = flattenJSON(content);
    console.log(`📝 Toplam ${flatItems.length} string bulundu`);
    
    const texts = flatItems.map(item => item.value);
    
    console.log('🚀 Çeviri başlıyor... (Paralel + Batch)');
    const startTime = Date.now();
    
    const translatedTexts = await translateTexts(texts);
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ Çeviri tamamlandı! (${duration} saniye)`);
    
    // Sonuçları birleştir
    const translatedItems = flatItems.map((item, i) => ({
        key: item.key,
        value: translatedTexts[i]
    }));
    
    const translatedContent = unflattenJSON(translatedItems);
    
    fs.writeFileSync(outputPath, JSON.stringify(translatedContent, null, 2), 'utf8');
    console.log(`💾 Kaydedildi: ${outputPath}`);
}

main().catch(console.error);