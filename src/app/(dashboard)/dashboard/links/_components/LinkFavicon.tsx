import { useState } from "react";
import { Globe } from "lucide-react";

export function LinkFavicon({ url }: { url: string }) {
    const [imgError, setImgError] = useState(false);
    let domain = "";
    try {
        if (url && url.startsWith("http")) {
            domain = new URL(url).hostname;
        }
    } catch { domain = ""; }

    if (!domain || imgError) {
        return (
            <div className="w-12 h-12 rounded-[18px] bg-gradient-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900 flex items-center justify-center text-zinc-400 shadow-inner">
                <Globe className="w-6 h-6" />
            </div>
        );
    }

    const faviconUrl = `https://img.logo.dev/${domain}?token=pk_RgAtF_tSRcOUp6QfO9NPig`;

    return (
        <div className="relative group overflow-hidden w-12 h-12 rounded-[18px] bg-white dark:bg-black p-2 shadow-sm border border-zinc-200/50 dark:border-zinc-800 flex items-center justify-center transition-all duration-300 hover:shadow-md hover:scale-105">
            <div className="absolute inset-0 bg-gradient-to-tr from-black/5 to-transparent dark:from-white/5 opacity-0 group-hover:opacity-100 transition-opacity" />
            <img
                src={faviconUrl}
                alt={domain}
                className="w-full rounded-[10px] h-full object-contain "
                onError={() => setImgError(true)}
            />
        </div>
    );
}

