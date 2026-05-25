// Widget Settings Types

export interface WidgetSettings {
    liveViewers: {
        enabled: boolean;
    };
    products: {
        enabled: boolean;
        layout: 'grid' | 'carousel';
    };
    tipJar: {
        enabled: boolean;
        methods: Array<{
            type: 'stripe' | 'paypal' | 'kofi' | 'buymeacoffee';
            url: string;
        }>;
        amounts: number[];
        customAmount: boolean;
    };
    spotify: {
        enabled: boolean;
        showNowPlaying: boolean;
    };
    youtube: {
        enabled: boolean;
        videoId: string;
    };
    instagram: {
        enabled: boolean;
        username: string;
    };
    tiktok: {
        enabled: boolean;
        username: string;
        videos: string[];
    };
    podcast: {
        enabled: boolean;
        feedUrl: string;
        platform: 'spotify' | 'apple' | 'rss';
    };
    qrCode: {
        enabled: boolean;
        showOnProfile: boolean;
        foregroundColor: string;
        backgroundColor: string;
    };
    pdfPortfolio: {
        enabled: boolean;
        files: Array<{
            name: string;
            url: string;
        }>;
    };
}

export const defaultWidgetSettings: WidgetSettings = {
    liveViewers: { enabled: false },
    products: { enabled: false, layout: 'grid' },
    tipJar: { enabled: false, methods: [], amounts: [5, 10, 25], customAmount: true },
    spotify: { enabled: false, showNowPlaying: true },
    youtube: { enabled: false, videoId: '' },
    instagram: { enabled: false, username: '' },
    tiktok: { enabled: false, username: '', videos: [] },
    podcast: { enabled: false, feedUrl: '', platform: 'spotify' },
    qrCode: { enabled: false, showOnProfile: true, foregroundColor: '#000000', backgroundColor: '#ffffff' },
    pdfPortfolio: { enabled: false, files: [] },
};

export interface Product {
    id: string;
    name: string;
    description?: string;
    price: number;
    currency: string;
    imageUrl?: string;
    buyUrl: string;
    isActive: boolean;
    order: number;
}

export interface Education {
    school: string;
    degree: string;
    field?: string;
    startYear?: string;
    endYear?: string;
}

export interface WorkExperience {
    company: string;
    role: string;
    startYear?: string;
    endYear?: string;
    description?: string;
}

export interface ProfileData {
    username: string;
    name: string;
    avatarUrl?: string | null;
    headline?: string | null;
    bio?: string | null;
    skills: string[];
    links: Array<{ title: string; url: string; icon?: string }>;
    parsedWidgetSettings?: WidgetSettings | null;
    products?: Product[];
    contactEmail?: string | null;
    phone?: string | null;
    location?: string | null;
    website?: string | null;
    birthDate?: string | Date | null;
    languages?: string[];
    education?: Education[];
    workHistory?: WorkExperience[];
    theme?: string;
    spotifyConnected?: boolean;
}
