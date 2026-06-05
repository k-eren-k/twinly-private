export const DEFAULT_PADDLE_CLIENT_TOKEN = "live_82e0c768694bb5f2162d0169754";
export const DEFAULT_PADDLE_API_KEY = "apikey_01ksfyjehwf59b08fnfb1makf0";

export const DEFAULT_PADDLE_PRO_PRICE_ID = "pri_01ksfz0x6jtgzmd5qkacaz1vm6";
export const DEFAULT_PADDLE_PRO_YEARLY_PRICE_ID = "pri_01ksfzhghf1qnj4tf0t7dmm39b";
export const DEFAULT_PADDLE_PRO_PLUS_PRICE_ID = "pri_01ksfz4nk24gck4n90sgz92j6r";
export const DEFAULT_PADDLE_PRO_PLUS_YEARLY_PRICE_ID = "pri_01ksfzf7wp4g8ycz5948xzxsz7";
export const DEFAULT_PADDLE_ENTERPRISE_PRICE_ID = "pri_01ksfz7by6tp65ypqv3g4he13p";
export const DEFAULT_PADDLE_ENTERPRISE_YEARLY_PRICE_ID = "pri_01ksfzawye9h44zb1x2xpg07cp";

export function getCanonicalAppOrigin(): string {
  const rawUrl = process.env.NEXT_PUBLIC_APP_URL || "https://twinly.me";

  try {
    const url = new URL(rawUrl);
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.replace(/^www\./, "");
    }
    return url.origin;
  } catch (error) {
    console.warn("Invalid NEXT_PUBLIC_APP_URL; falling back to https://twinly.me", error);
    return "https://twinly.me";
  }
}

export function normalizePaddlePriceId(value: string): string {
  return value?.trim() || "";
}

export function isValidPaddlePriceId(value: string): boolean {
  return /^pri_[A-Za-z0-9]+$/.test(value);
}
