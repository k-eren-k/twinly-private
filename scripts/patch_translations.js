const fs = require('fs');
const path = require('path');

const localesDir = path.join(__dirname, '..', 'src', 'locales');
const files = fs.readdirSync(localesDir).filter(f => f.endsWith('.json'));

const missingKeys = {
    "integrations": {
        "title": "Integrations",
        "subtitle": "Connect your favorite tools and automate your workflow.",
        "searchPlaceholder": "Search integrations...",
        "categories": {
            "all": "All",
            "calendar": "Calendar",
            "crm": "CRM",
            "communication": "Communication",
            "productivity": "Productivity"
        },
        "status": {
            "connected": "Connected",
            "notConnected": "Not Connected",
            "comingSoon": "Coming Soon"
        },
        "connect": "Connect",
        "disconnect": "Disconnect",
        "configure": "Configure",
        "comingSoonTitle": "Coming Soon",
        "comingSoonDesc": "This integration is currently under development.",
        "apiKeys": {
            "title": "API Keys",
            "desc": "Manage your API keys for custom integrations.",
            "createBtn": "Create New Key"
        }
    }
};

const missingKeysTR = {
    "integrations": {
        "title": "Entegrasyonlar",
        "subtitle": "Favori araçlarınızı bağlayın ve iş akışınızı otomatikleştirin.",
        "searchPlaceholder": "Entegrasyonlarda ara...",
        "categories": {
            "all": "Tümü",
            "calendar": "Takvim",
            "crm": "CRM",
            "communication": "İletişim",
            "productivity": "Üretkenlik"
        },
        "status": {
            "connected": "Bağlı",
            "notConnected": "Bağlı Değil",
            "comingSoon": "Yakında"
        },
        "connect": "Bağlan",
        "disconnect": "Bağlantıyı Kes",
        "configure": "Yapılandır",
        "comingSoonTitle": "Çok Yakında",
        "comingSoonDesc": "Bu entegrasyon şu anda geliştirme aşamasındadır.",
        "apiKeys": {
            "title": "API Anahtarları",
            "desc": "Özel entegrasyonlar için API anahtarlarınızı yönetin.",
            "createBtn": "Yeni Anahtar Oluştur"
        }
    }
};

files.forEach(file => {
    const filePath = path.join(localesDir, file);
    try {
        let content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        // ensure nav.comingSoon and public.common.comingSoon exist
        if (!content.nav) content.nav = {};
        if (!content.nav.comingSoon) content.nav.comingSoon = (file === 'tr.json' ? "Yakında Gelecek" : "Coming Soon");

        if (!content.public) content.public = {};
        if (!content.public.common) content.public.common = {};
        if (!content.public.common.comingSoon) content.public.common.comingSoon = (file === 'tr.json' ? "Yakında Gelecek" : "Coming Soon");
        
        // Add integrations if missing
        if (!content.integrations) {
            content.integrations = (file === 'tr.json' ? missingKeysTR.integrations : missingKeys.integrations);
        }
        
        // Ensure careers stats exist
        if (!content.public.careers) content.public.careers = {};
        if (!content.public.careers.stats) {
            content.public.careers.stats = {
                "founded": file === 'tr.json' ? "Kuruluş" : "Founded",
                "teamSize": file === 'tr.json' ? "Ekip Boyutu" : "Team Size",
                "funding": file === 'tr.json' ? "Yatırım" : "Funding",
                "location": file === 'tr.json' ? "Konum" : "Location"
            };
        }
        
        // Add culture and hardcoded keys
        if (!content.public.careers.viewGallery) content.public.careers.viewGallery = file === 'tr.json' ? "Galeriyi Görüntüle" : "View Gallery";
        if (!content.public.careers.allDepartments) content.public.careers.allDepartments = file === 'tr.json' ? "Tümü" : "All";
        if (!content.public.careers.culture) {
            content.public.careers.culture = [
                { "title": file === 'tr.json' ? "Hackathon '24" : "Hackathon '24" },
                { "title": file === 'tr.json' ? "Lizbon Toplantısı" : "Lisbon Retreat" },
                { "title": file === 'tr.json' ? "Ofis Hayatı" : "Office Life" }
            ];
        }

        fs.writeFileSync(filePath, JSON.stringify(content, null, 4));
        console.log(`Updated ${file}`);
    } catch (e) {
        console.error(`Error processing ${file}:`, e);
    }
});
