import { lookup } from "node:dns/promises";
import { BlockList, isIP } from "node:net";

const blocked = new BlockList();
for (const [net, prefix] of [
    ["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16],
    ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 3],
] as const) blocked.addSubnet(net, prefix, "ipv4");

export function isPublicAddress(address: string): boolean {
    const family = isIP(address);
    if (family === 4) return !blocked.check(address, "ipv4");
    // IPv6: yalnızca global unicast (2000::/3); 6to4 ve Teredo hariç.
    if (family === 6) return /^[23]/i.test(address) && !/^(2002:|2001:0{0,4}:)/i.test(address);
    return false;
}

async function assertPublicUrl(url: URL): Promise<void> {
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Blocked URL");
    const host = url.hostname.replace(/^\[|\]$/g, "");
    const addresses = isIP(host) ? [host] : (await lookup(host, { all: true })).map((a) => a.address);
    if (!addresses.length || !addresses.every(isPublicAddress)) throw new Error("Blocked URL");
}

/** İç ağa istek atılmasını engeller; her yönlendirme adımı yeniden kontrol edilir. */
export async function safeFetch(input: string, init: RequestInit = {}, maxRedirects = 4): Promise<Response> {
    let url = new URL(input);
    for (let i = 0; i <= maxRedirects; i++) {
        await assertPublicUrl(url);
        const response = await fetch(url, { ...init, redirect: "manual", signal: AbortSignal.timeout(10_000) });
        const location = response.headers.get("location");
        if (response.status < 300 || response.status >= 400 || !location) return response;
        url = new URL(location, url);
    }
    throw new Error("Too many redirects");
}
