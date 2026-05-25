export interface Template {
    id: string;
    name: string;
    description: string;
    tags?: string[];
    isPremium?: boolean;
    minTier?: 'free' | 'pro' | 'proplus' | 'enterprise';
    category: 'minimal' | 'dark' | 'bold' | 'gradient' | 'premium';
    colors: string[];
}

export const TEMPLATES: Template[] = [
    {
        id: "blockpixel",
        name: "BlockPixel",
        description: "Sharp, brutalist, grid-based design.",
        tags: ["Modern", "Bold"],
        category: "minimal",
        colors: ["#1a1a1a", "#3b82f6", "#22c55e", "#f59e0b"]
    },
    {
        id: "minimalglass",
        name: "MinimalGlass",
        description: "Soft, rounded, glassmorphism design.",
        tags: ["Clean", "Light"],
        category: "minimal",
        colors: ["#ffffff", "#e0e7ff", "#818cf8", "#6366f1"]
    },
    {
        id: "neobrutal",
        name: "NeoBrutal",
        description: "High contrast, bold borders.",
        tags: ["Bold", "Retro"],
        category: "bold",
        colors: ["#facc15", "#000000", "#ef4444", "#ffffff"]
    },
    {
        id: "swissclean",
        name: "SwissClean",
        description: "Minimalist, typographic portfolio.",
        tags: ["Minimal", "Pro"],
        category: "minimal",
        colors: ["#ffffff", "#000000", "#dc2626", "#f5f5f5"]
    },
    {
        id: "cyberglitch",
        name: "CyberGlitch",
        description: "Futuristic, neon, hacker vibe.",
        tags: ["Dark", "Sci-Fi"],
        category: "dark",
        colors: ["#0a0a0a", "#00ff9f", "#ff00ff", "#00ffff"]
    },
    {
        id: "zenithabstract",
        name: "ZenithAbstract",
        description: "Editorial, abstract shapes.",
        tags: ["Artistic", "Fashion"],
        category: "bold",
        colors: ["#F2F0EB", "#050505", "#FF3300", "#1a1a1a"]
    },
    {
        id: "luminavoid",
        name: "LuminaVoid",
        description: "Deep space, ambient glows.",
        tags: ["Dark", "Ambient"],
        category: "dark",
        colors: ["#030014", "#4f46e5", "#8b5cf6", "#06b6d4"]
    },
    {
        id: "auramesh",
        name: "AuraMesh",
        description: "Bento grid, fluid gradients.",
        tags: ["Modern", "Gradient"],
        category: "gradient",
        colors: ["#0a0a0a", "#3b82f6", "#8b5cf6", "#06b6d4"]
    },
    {
        id: "noirEditorial",
        name: "NoirEditorial",
        description: "Monochrome, high-fashion.",
        tags: ["Dark", "Minimal"],
        category: "dark",
        colors: ["#0a0a0a", "#ffffff", "#1a1a1a", "#4a4a4a"]
    },
    {
        id: "neumorphicnexus",
        name: "NeumorphicNexus",
        description: "Soft UI, tactile feel.",
        tags: ["Light", "Soft"],
        category: "minimal",
        colors: ["#e0e5ec", "#818cf8", "#6366f1", "#a3b1c6"]
    },
    {
        id: "prismFlux",
        name: "PrismFlux",
        description: "Holographic, iridescent.",
        tags: ["Colorful", "Futuristic"],
        category: "gradient",
        colors: ["#0f0f23", "#ff6b6b", "#48dbfb", "#54a0ff"]
    },
    {
        id: "duskMirage",
        name: "DuskMirage",
        description: "Warm sunset, dreamy atmosphere.",
        tags: ["Warm", "Relaxed"],
        category: "gradient",
        colors: ["#0d0d1a", "#e8a87c", "#8b4a54", "#c4705a"]
    },
    {
        id: "titanForge",
        name: "TitanForge",
        description: "Industrial, cyber-punk, dark metallic.",
        tags: ["Dark", "Industrial"],
        category: "dark",
        colors: ["#0a0a0a", "#ff6b00", "#1a1a1a", "#2a2a2a"]
    },
    {
        id: "quantumPulse",
        name: "QuantumPulse",
        description: "Particle fields, neon sci-fi terminal.",
        tags: ["Sci-Fi", "Animated"],
        category: "dark",
        colors: ["#05050f", "#00ffc8", "#0a0a1a", "#00ddb0"]
    },
    {
        id: "velvetShadow",
        name: "VelvetShadow",
        description: "Ultra-luxury, gold accents, elegant.",
        tags: ["Luxury", "Dark"],
        category: "dark",
        colors: ["#0d0812", "#daa520", "#1a0f20", "#b8860b"]
    },
    {
        id: "zenithpro",
        name: "ZenithPro ✨",
        description: "Full widget support: products, tips, media embeds, QR.",
        tags: ["Premium", "Widgets"],
        category: "bold",
        colors: ["#0a0a0a", "#8b5cf6", "#d946ef", "#ffffff"]
    },
    {
        id: "vanguardArchive",
        name: "VanguardArchive",
        description: "Brutalist, industrial, archival.",
        tags: ["Bold", "Industrial"],
        category: "bold",
        colors: ["#050505", "#FFD700", "#f0f0f0", "#000000"]
    },
    {
        id: "bentogridpro",
        name: "BentoGridPro",
        description: "Chrome distortion, fluid metal.",
        tags: ["Modern", "Glass"],
        category: "premium",
        colors: ["#0b0b0f", "#c7c7ff", "#ffffff", "#5b21b6"],
        isPremium: true
    },
    {
        id: "luminaglass",
        name: "LuminaGlass",
        description: "Chrome distortion, fluid metal.",
        tags: ["Modern", "Glass"],
        category: "premium",
        colors: ["#07070a", "#a7f3d0", "#ffffff", "#38bdf8"],
        isPremium: true
    },
    {
        id: "inkflow",
        name: "InkFlow",
        description: "Watercolor, organic fluids, art.",
        tags: ["Premium", "Art"],
        category: "premium",
        colors: ["#f7f5f0", "#1a1a1a", "#fb7185", "#38bdf8"],
        isPremium: true
    },
    {
        id: "liquidmetal",
        name: "LiquidMetal",
        description: "Chrome distortion, fluid metal.",
        tags: ["Premium", "Future"],
        category: "premium",
        colors: ["#e0e0e0", "#ffffff", "#000000", "#b0b0b0"],
        isPremium: true
    },
    {
        id: "noirlux",
        name: "NoirLux",
        description: "Kinetic typography, luxury monochrome.",
        tags: ["Premium", "Luxury"],
        category: "premium",
        colors: ["#000000", "#ffffff", "#333333", "#666666"],
        isPremium: true
    },
    {
        id: "cyberpunk",
        name: "CyberPunk",
        description: "Matrix rain, CRT effects, high-tech.",
        tags: ["Premium", "Sci-Fi"],
        category: "premium",
        colors: ["#030014", "#00ffff", "#ff00ff", "#ffff00"],
        isPremium: true
    },
    {
        id: "hologlass",
        name: "HoloGlass",
        description: "Real glassmorphism, 3D tilt effects.",
        tags: ["Premium", "3D"],
        category: "premium",
        colors: ["#e879f9", "#a5f3fc", "#ffffff", "#000000"],
        isPremium: true
    },
    {
        id: "midnightvelvet",
        name: "MidnightVelvet",
        description: "Gold dust, royal gradients.",
        tags: ["Premium", "Royal"],
        category: "premium",
        colors: ["#050206", "#b38728", "#daa520", "#1a0b1f"],
        isPremium: true
    },
    {
        id: "swissplatinum",
        name: "SwissPlatinum",
        description: "Metallic textures, refined minimalism.",
        tags: ["Premium", "Clean"],
        category: "premium",
        colors: ["#e2e2e2", "#ffffff", "#999999", "#333333"],
        isPremium: true
    },
    {
        id: "etherealaurora",
        name: "EtherealAurora",
        description: "Northern lights, frosted glass.",
        tags: ["Premium", "Calm"],
        category: "premium",
        colors: ["#0f172a", "#38bdf8", "#a855f7", "#ffffff"],
        isPremium: true
    },
    {
        id: "retrohorizon",
        name: "RetroHorizon",
        description: "Synthwave, 80s grid, sunset.",
        tags: ["Premium", "Retro"],
        category: "premium",
        colors: ["#120024", "#f0f", "#0ff", "#ff0"],
        isPremium: true
    },
    {
        id: "crystalcavern",
        name: "CrystalCavern",
        description: "Low-poly, sharp facets, diamond.",
        tags: ["Premium", "Geo"],
        category: "premium",
        colors: ["#0f172a", "#0891b2", "#ffffff", "#1e293b"],
        isPremium: true
    },
    {
        id: "aerovision",
        name: "AeroVision",
        description: "Futuristic glass, elevated UI, holographic details.",
        tags: ["Premium", "Future"],
        category: "premium",
        colors: ["#e0e5ec", "#3b82f6", "#8b5cf6", "#ffffff"],
        isPremium: true
    },
    {
        id: "papercraft",
        name: "PaperCraft",
        description: "Textured paper, serif fonts, writer focused.",
        tags: ["Premium", "Writer"],
        category: "premium",
        colors: ["#f5f0e6", "#2c1810", "#8b4513", "#d2b48c"],
        isPremium: true
    },
    {
        id: "pixelverse",
        name: "PixelVerse",
        description: "Voxel art, gaming aesthetic, Minecraft inspired.",
        tags: ["Premium", "Gaming"],
        category: "premium",
        colors: ["#1a1a1a", "#55efc4", "#0984e3", "#ff7675"],
        isPremium: true
    },
    {
        id: "eduflow",
        name: "EduFlow",
        description: "Clean, structured, academic focus.",
        tags: ["Premium", "Education"],
        category: "premium",
        colors: ["#f8fafc", "#0f172a", "#3b82f6", "#64748b"],
        isPremium: true
    },
    {
        id: "neonflux",
        name: "NeonFlux",
        description: "Cyberpunk, neon pulsating glows.",
        tags: ["Premium", "Neon"],
        category: "premium",
        colors: ["#050505", "#00ff00", "#ff00ff", "#00ffff"],
        isPremium: true
    },
    {
        id: "velvetnoir",
        name: "VelvetNoir",
        description: "Deep luxury, silky textures, gold accents.",
        tags: ["Premium", "Luxury"],
        category: "premium",
        colors: ["#0a0a0a", "#ffd700", "#1a1a1a", "#333333"],
        isPremium: true
    },
    {
        id: "ecosphere",
        name: "EcoSphere",
        description: "Organic, nature-inspired, leafy gradients.",
        tags: ["Premium", "Nature"],
        category: "premium",
        colors: ["#f0fdf4", "#166534", "#22c55e", "#86efac"],
        isPremium: true
    },
    {
        id: "techmatrix",
        name: "TechMatrix",
        description: "Data grid, terminal aesthetics, tech focused.",
        tags: ["Premium", "Tech"],
        category: "premium",
        colors: ["#000000", "#00ff00", "#0a0a0a", "#1a1a1a"],
        isPremium: true
    },
    {
        id: "retrovibe",
        name: "RetroVibe",
        description: "80s synthwave, VHS aesthetics.",
        tags: ["Premium", "Retro"],
        category: "premium",
        colors: ["#2d1b69", "#ff00ff", "#00ffff", "#ffff00"],
        isPremium: true
    },
    {
        id: "zenspace",
        name: "ZenSpace",
        description: "Minimalist, calm, balanced whitespace.",
        tags: ["Premium", "Minimal"],
        category: "premium",
        colors: ["#ffffff", "#525252", "#e5e5e5", "#f5f5f5"],
        isPremium: true
    },
    {
        id: "vantamodern",
        name: "VantaModern",
        description: "Deep ink blacks, high-impact kinetic typography. (PRO)",
        tags: ["Premium", "Minimal", "Bold"],
        category: "premium",
        colors: ["#000000", "#ffffff", "#1a1a1a", "#404040"],
        isPremium: true,
        minTier: 'pro'
    },
    {
        id: "hyperchrome",
        name: "HyperChrome",
        description: "Brushed metallic textures, neon accents. (PRO)",
        tags: ["Premium", "Metallic", "Cyber"],
        category: "premium",
        colors: ["#e5e5e5", "#00ffcc", "#171717", "#404040"],
        isPremium: true,
        minTier: 'pro'
    },
    {
        id: "solarisflux",
        name: "SolarisFlux",
        description: "Dynamic solar flares, liquid distortions. (PRO PLUS)",
        tags: ["Premium", "Dynamic", "Artistic"],
        category: "premium",
        colors: ["#ff4500", "#ff8c00", "#000000", "#1a1a1a"],
        isPremium: true,
        minTier: 'proplus'
    },
    {
        id: "etherealmono",
        name: "EtherealMono",
        description: "Archival paper textures, minimalist 3D depth. (PRO PLUS)",
        tags: ["Premium", "Paper", "Minimal"],
        category: "premium",
        colors: ["#fdfcf0", "#262626", "#e5e5e5", "#d4d4d4"],
        isPremium: true,
        minTier: 'proplus'
    },
    {
        id: "neonzenith",
        name: "NeonZenith",
        description: "Minimalist cyberpunk, pulsating glow borders. (PRO PLUS)",
        tags: ["Premium", "Neon", "Minimal"],
        category: "premium",
        colors: ["#050505", "#ff00ff", "#00ffff", "#171717"],
        isPremium: true,
        minTier: 'proplus'
    }
];

