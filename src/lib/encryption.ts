import {
    randomBytes,
    createCipheriv,
    createDecipheriv,
    scryptSync,
    createHmac,
    CipherGCM,
    DecipherGCM
} from 'node:crypto';
import { gzipSync, gunzipSync } from 'node:zlib';
import CryptoJS from "crypto-js";

// --- TİP TANIMLAMALARI ---
interface EncryptionConfig {
    /**
     * Aktif olarak şifrelemede kullanılacak anahtar versiyonu
     */
    currentKeyVersion: string;

    /**
     * Anahtarlar listesi.
     * Format: { 'v1': 'secret-key-1', 'v2': 'secret-key-2' }
     */
    keys: Record<string, string>;

    /**
     * Arama (Search) işlemleri için kullanılacak sabit anahtar.
     */
    searchKeySecret: string;
}

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || "default-32-char-encryption-key!!";

export class EncryptionService {
    private readonly algorithm = 'aes-256-gcm';
    private readonly keys: Map<string, Buffer>;
    private readonly currentVersion: string;
    private readonly searchKey: Buffer;

    constructor(config: EncryptionConfig) {
        this.keys = new Map();
        this.currentVersion = config.currentKeyVersion;

        const salt = process.env.ENCRYPTION_SALT || 'fixed-app-salt-do-not-change';

        for (const [version, secret] of Object.entries(config.keys)) {
            this.keys.set(version, scryptSync(secret, salt, 32));
        }

        this.searchKey = scryptSync(config.searchKeySecret, 'search-salt', 32);

        if (!this.keys.has(this.currentVersion)) {
            // Fallback for missing current version during initialization
            const fallbackKey = scryptSync(ENCRYPTION_KEY, salt, 32);
            this.keys.set(this.currentVersion, fallbackKey);
        }
    }

    /**
     * Metni şifreler (GCM + Gzip + Versioning)
     */
    public encrypt(text: string): string {
        if (!text) return text;

        try {
            const key = this.keys.get(this.currentVersion)!;
            const iv = randomBytes(12);
            const cipher = createCipheriv(this.algorithm, key, iv) as CipherGCM;

            const compressedData = gzipSync(text);
            const encrypted = Buffer.concat([
                cipher.update(compressedData),
                cipher.final()
            ]);

            const authTag = cipher.getAuthTag();
            const payload = Buffer.concat([
                iv,             // 12 byte
                authTag,        // 16 byte
                encrypted       // variable
            ]).toString('base64');

            return `${this.currentVersion}|${payload}`;
        } catch (error) {
            console.error("Encryption failed:", error);
            return text;
        }
    }

    /**
     * Şifreli metni çözer. Otomatik olarak versiyonu veya eski formatı algılar.
     */
    public decrypt(encryptedFullString: string): string {
        if (!encryptedFullString) return encryptedFullString;

        // 1. Yeni formatı kontrol et (v1|...)
        if (encryptedFullString.includes('|')) {
            try {
                const parts = encryptedFullString.split('|');
                if (parts.length === 2) {
                    const [version, payloadBase64] = parts;
                    const key = this.keys.get(version);

                    if (key) {
                        const payload = Buffer.from(payloadBase64, 'base64');
                        const iv = payload.subarray(0, 12);
                        const authTag = payload.subarray(12, 28);
                        const encryptedData = payload.subarray(28);

                        const decipher = createDecipheriv(this.algorithm, key, iv) as DecipherGCM;
                        decipher.setAuthTag(authTag);

                        const decryptedCompressed = Buffer.concat([
                            decipher.update(encryptedData),
                            decipher.final()
                        ]);

                        return gunzipSync(decryptedCompressed).toString('utf8');
                    }
                }
            } catch (error) {
                console.error("Modern decryption failed, trying legacy...");
            }
        }

        // 2. Geriye dönük uyumluluk: Eski crypto-js formatını dene
        return this.legacyDecrypt(encryptedFullString);
    }

    private legacyDecrypt(encryptedText: string): string {
        try {
            const bytes = CryptoJS.AES.decrypt(encryptedText, ENCRYPTION_KEY);
            const decrypted = bytes.toString(CryptoJS.enc.Utf8);
            return decrypted || encryptedText;
        } catch (error) {
            return encryptedText;
        }
    }

    public hashForSearch(text: string): string {
        if (!text) return "";
        return createHmac('sha256', this.searchKey)
            .update(text)
            .digest('hex');
    }

    public encryptObject<T>(obj: T): string {
        if (!obj) return "";
        return this.encrypt(JSON.stringify(obj));
    }

    public decryptObject<T>(encryptedString: string): T | null {
        const decrypted = this.decrypt(encryptedString);
        if (!decrypted || decrypted === encryptedString) return null;
        try {
            return JSON.parse(decrypted) as T;
        } catch {
            return null;
        }
    }

    public encryptFields<T extends Record<string, any>>(obj: T, fields: (keyof T)[]): T {
        const result = { ...obj };
        for (const field of fields) {
            const val = result[field];
            if (typeof val === 'string') {
                result[field] = this.encrypt(val) as any;
            } else if (val && typeof val === 'object') {
                result[field] = this.encryptObject(val) as any;
            }
        }
        return result;
    }

    public decryptFields<T extends Record<string, any>>(obj: T, fields: (keyof T)[]): T {
        const result = { ...obj };
        for (const field of fields) {
            const val = result[field];
            if (typeof val === 'string') {
                result[field] = this.decrypt(val) as any;
            }
        }
        return result;
    }
}

// Singleton Instance Configuration
const config: EncryptionConfig = {
    currentKeyVersion: 'v1',
    keys: {
        'v1': ENCRYPTION_KEY
    },
    searchKeySecret: process.env.SEARCH_KEY_SECRET || ENCRYPTION_KEY
};

const service = new EncryptionService(config);

// Legacy functional exports for backward compatibility with existing imports
export const encrypt = (text: string) => service.encrypt(text);
export const decrypt = (text: string) => service.decrypt(text);
export const encryptObject = <T>(obj: T) => service.encryptObject(obj);
export const decryptObject = <T>(encryptedText: string) => service.decryptObject(encryptedText);
export const encryptFields = <T extends Record<string, any>>(obj: T, fields: (keyof T)[]) => service.encryptFields(obj, fields);
export const decryptFields = <T extends Record<string, any>>(obj: T, fields: (keyof T)[]) => service.decryptFields(obj, fields);
export const hashForSearch = (text: string) => service.hashForSearch(text);

export default service;

