/**
 * TOTP (Time-based One-Time Password) implementation using native Node.js crypto.
 * Replaces otplib dependency which has ESM/CJS compatibility issues with Next.js turbopack.
 */
import crypto from "crypto";

const DEFAULT_PERIOD = 30;
const DEFAULT_DIGITS = 6;
const DEFAULT_ALGORITHM = "sha1";

function base32Encode(buffer: Buffer): string {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let bits = 0;
    let value = 0;
    let output = "";

    for (let i = 0; i < buffer.length; i++) {
        value = (value << 8) | buffer[i];
        bits += 8;

        while (bits >= 5) {
            output += alphabet[(value >>> (bits - 5)) & 31];
            bits -= 5;
        }
    }

    if (bits > 0) {
        output += alphabet[(value << (5 - bits)) & 31];
    }

    return output;
}

function base32Decode(encoded: string): Buffer {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    const cleanInput = encoded.replace(/=+$/, "").toUpperCase();
    
    let bits = 0;
    let value = 0;
    let index = 0;
    const output = Buffer.alloc(Math.ceil((cleanInput.length * 5) / 8));

    for (let i = 0; i < cleanInput.length; i++) {
        const charIndex = alphabet.indexOf(cleanInput[i]);
        if (charIndex === -1) continue;

        value = (value << 5) | charIndex;
        bits += 5;

        if (bits >= 8) {
            output[index++] = (value >>> (bits - 8)) & 255;
            bits -= 8;
        }
    }

    return output.subarray(0, index);
}

function generateHOTP(secret: Buffer, counter: bigint): string {
    const counterBuffer = Buffer.alloc(8);
    for (let i = 7; i >= 0; i--) {
        counterBuffer[i] = Number(counter & BigInt(0xff));
        counter = counter >> BigInt(8);
    }

    const hmac = crypto.createHmac(DEFAULT_ALGORITHM, secret);
    hmac.update(counterBuffer);
    const hash = hmac.digest();

    const offset = hash[hash.length - 1] & 0xf;
    const binary =
        ((hash[offset] & 0x7f) << 24) |
        ((hash[offset + 1] & 0xff) << 16) |
        ((hash[offset + 2] & 0xff) << 8) |
        (hash[offset + 3] & 0xff);

    const otp = binary % Math.pow(10, DEFAULT_DIGITS);
    return otp.toString().padStart(DEFAULT_DIGITS, "0");
}

/**
 * Drop-in replacement for otplib's authenticator object.
 * Provides generateSecret(), verify(), and keyuri() methods.
 */
export const authenticator = {
    /**
     * Generate a random base32 secret for TOTP
     */
    generateSecret(length: number = 20): string {
        const buffer = crypto.randomBytes(length);
        return base32Encode(buffer);
    },

    /**
     * Generate a TOTP token from a base32 secret
     */
    generate(secret: string): string {
        const secretBuffer = base32Decode(secret);
        const counter = BigInt(Math.floor(Date.now() / 1000 / DEFAULT_PERIOD));
        return generateHOTP(secretBuffer, counter);
    },

    /**
     * Verify a TOTP token against a base32 secret
     * Checks current window and ±1 window for clock skew tolerance
     */
    verify({ token, secret }: { token: string; secret: string }): boolean {
        const secretBuffer = base32Decode(secret);
        const currentCounter = BigInt(Math.floor(Date.now() / 1000 / DEFAULT_PERIOD));

        // Check window: current, -1, +1 (tolerance for clock skew)
        for (let i = -1; i <= 1; i++) {
            const counter = currentCounter + BigInt(i);
            const expectedToken = generateHOTP(secretBuffer, counter);
            if (token === expectedToken) {
                return true;
            }
        }

        return false;
    },

    /**
     * Generate an otpauth:// URI for QR code generation
     */
    keyuri(account: string, issuer: string, secret: string): string {
        const encodedIssuer = encodeURIComponent(issuer);
        const encodedAccount = encodeURIComponent(account);
        return `otpauth://totp/${encodedIssuer}:${encodedAccount}?secret=${secret}&issuer=${encodedIssuer}&algorithm=${DEFAULT_ALGORITHM.toUpperCase()}&digits=${DEFAULT_DIGITS}&period=${DEFAULT_PERIOD}`;
    },
};
