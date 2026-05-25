const Iyzipay = require('iyzipay');

/**
 * Iyzico connection client configuration
 */
export const iyzico = new Iyzipay({
    apiKey: process.env.IYZICO_API_KEY || 'sandbox-placeholder-key',
    secretKey: process.env.IYZICO_SECRET_KEY || 'sandbox-placeholder-secret',
    uri: process.env.IYZICO_BASE_URL || 'https://sandbox-api.iyzipay.com'
});

/**
 * Helper to get card brand from number
 */
export function getCardBrand(cardNumber: string): string {
    const cleaned = cardNumber.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'VISA';
    if (/^5[1-5]/.test(cleaned)) return 'MASTER_CARD';
    if (cleaned.startsWith('9792')) return 'TROY';
    if (/^3[47]/.test(cleaned)) return 'AMEX';
    return 'OTHER';
}

/**
 * Common Buyer Object for Iyzico
 */
export function createIyzicoBuyer(user: { id: string, name?: string | null, email: string, username: string }, ip: string) {
    const [firstName, ...lastNames] = (user.name || user.username).split(' ');
    const lastName = lastNames.join(' ') || 'User';

    return {
        id: user.id,
        name: firstName,
        surname: lastName,
        gsmNumber: '+905000000000', // Default placeholder
        email: user.email,
        identityNumber: '74300864791', // Sandbox testing default
        lastLoginDate: new Date().toISOString().replace(/T/, ' ').replace(/\..+/, ''),
        registrationDate: new Date().toISOString().replace(/T/, ' ').replace(/\..+/, ''),
        registrationAddress: 'Nışantaşı',
        ip: ip,
        city: 'Istanbul',
        country: 'Turkey',
        zipCode: '34732'
    };
}

/**
 * Common Address Object for Iyzico
 */
export function createIyzicoAddress(user: { name?: string | null, username: string }) {
    return {
        contactName: user.name || user.username,
        city: 'Istanbul',
        country: 'Turkey',
        address: 'Nışantaşı',
        zipCode: '34732'
    };
}
