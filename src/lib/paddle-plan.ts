import * as defaults from "@/lib/paddle-utils";

const TIERS = ["PRO", "PRO_PLUS", "ENTERPRISE"] as const;

/** Plan, istemcinin beyanından değil ödenen fiyat kimliğinden belirlenir. */
export function planFromPriceId(priceId: string | undefined | null): "pro" | "pro_plus" | "enterprise" | null {
    if (!priceId) return null;
    const fallback = defaults as unknown as Record<string, string | undefined>;
    for (const tier of TIERS) {
        const ids = [
            process.env[`NEXT_PUBLIC_PADDLE_${tier}_PRICE_ID`],
            process.env[`NEXT_PUBLIC_PADDLE_${tier}_YEARLY_PRICE_ID`],
            process.env[`NEXT_PUBLIC_PADDLE_PRICE_${tier}`],
            fallback[`DEFAULT_PADDLE_${tier}_PRICE_ID`],
            fallback[`DEFAULT_PADDLE_${tier}_YEARLY_PRICE_ID`],
        ];
        if (ids.includes(priceId)) return tier.toLowerCase() as "pro" | "pro_plus" | "enterprise";
    }
    return null;
}
