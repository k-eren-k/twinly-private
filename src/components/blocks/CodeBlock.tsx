"use client";

import { useState } from "react";
import { Check, Copy, Code } from "lucide-react";

interface CodeBlockProps {
    content: string;
    language?: string;
    title?: string;
}

const languageColors: Record<string, string> = {
    javascript: "bg-yellow-500",
    typescript: "bg-blue-500",
    python: "bg-green-500",
    html: "bg-orange-500",
    css: "bg-pink-500",
    json: "bg-zinc-500",
    bash: "bg-emerald-600",
    sql: "bg-cyan-500",
    default: "bg-zinc-400"
};

export function CodeBlock({ content, language = "javascript", title }: CodeBlockProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(content);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const langColor = languageColors[language.toLowerCase()] || languageColors.default;

    return (
        <div className="rounded-2xl bg-zinc-900 dark:bg-[#0a0a0a] overflow-hidden border border-zinc-800">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-zinc-800/50 border-b border-zinc-700/50">
                <div className="flex items-center gap-2">
                    <Code className="w-4 h-4 text-zinc-400" />
                    {title && <span className="text-sm font-medium text-zinc-300">{title}</span>}
                </div>
                <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold text-white ${langColor}`}>
                        {language.toUpperCase()}
                    </span>
                    <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-lg hover:bg-zinc-700 transition-colors text-zinc-400 hover:text-white"
                        title="Copy code"
                    >
                        {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                </div>
            </div>

            {/* Code Content */}
            <pre className="p-4 overflow-x-auto text-sm">
                <code className="text-zinc-300 font-mono whitespace-pre-wrap break-words">
                    {content}
                </code>
            </pre>
        </div>
    );
}

