import fs from 'fs/promises';
import path from 'path';
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const LOCALES_DIR = path.join(process.cwd(), 'src', 'locales');

// Helper to flatten nested object to dot notation
function flatten(obj: any, prefix = '') {
    const acc: any = {};
    for (const k in obj) {
        const pre = prefix.length ? prefix + '.' : '';
        if (typeof obj[k] === 'object' && obj[k] !== null && !Array.isArray(obj[k])) {
            Object.assign(acc, flatten(obj[k], pre + k));
        } else {
            acc[pre + k] = obj[k];
        }
    }
    return acc;
}

// Helper to unflatten dot notation to nested object
function unflatten(data: Record<string, any>) {
    const result: any = {};
    for (const i in data) {
        const keys = i.split('.');
        keys.reduce((r, a, j) => {
            if (keys.length - 1 === j) {
                r[a] = data[i];
                return r[a];
            } else {
                return r[a] || (r[a] = {});
            }
        }, result);
    }
    return result;
}

export async function GET() {
    const session = await auth();
    if (!session?.user?.isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const files = (await fs.readdir(LOCALES_DIR)).filter(f => f.endsWith('.json') && !f.includes('_cleaned') && !f.startsWith('..'));
        const languages = files.map(f => f.replace('.json', ''));
        
        const allTranslations: Record<string, Record<string, string>> = {};
        
        for (const lang of languages) {
            const content = JSON.parse(await fs.readFile(path.join(LOCALES_DIR, `${lang}.json`), 'utf-8'));
            const flattened = flatten(content);
            
            for (const key in flattened) {
                if (!allTranslations[key]) allTranslations[key] = {};
                allTranslations[key][lang] = flattened[key];
            }
        }

        return NextResponse.json({
            languages,
            translations: allTranslations
        });
    } catch (error: any) {
        console.error("[Translations API] GET Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    const session = await auth();
    if (!session?.user?.isAdmin) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    try {
        const { key, values } = await req.json(); // values: { tr: "...", en: "...", ... }
        
        const files = (await fs.readdir(LOCALES_DIR)).filter(f => f.endsWith('.json') && !f.includes('_cleaned') && !f.startsWith('..'));
        
        for (const file of files) {
            const lang = file.replace('.json', '');
            const filePath = path.join(LOCALES_DIR, file);
            
            let content = {};
            try {
                content = JSON.parse(await fs.readFile(filePath, 'utf-8'));
            } catch (e) {}

            const flattened = flatten(content);
            if (values[lang] !== undefined) {
                flattened[key] = values[lang];
            }
            
            const newContent = unflatten(flattened);
            await fs.writeFile(filePath, JSON.stringify(newContent, null, 4), 'utf-8');
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("[Translations API] POST Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
