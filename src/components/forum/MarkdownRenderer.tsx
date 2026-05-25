"use client";

import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { useState, useCallback } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import Link from 'next/link';

// Import highlight.js styles
import 'highlight.js/styles/github-dark.css';

interface MarkdownRendererProps {
    content: string;
    className?: string;
}

// Code block with copy button
function CodeBlock({
    inline,
    className,
    children,
    ...props
}: {
    inline?: boolean;
    className?: string;
    children?: React.ReactNode;
}) {
    const [copied, setCopied] = useState(false);

    const codeContent = String(children).replace(/\n$/, '');
    const language = className?.replace('language-', '') || 'text';

    const handleCopy = useCallback(async () => {
        try {
            await navigator.clipboard.writeText(codeContent);
            setCopied(true);
            toast.success('Copied to clipboard!');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            toast.error('Failed to copy');
        }
    }, [codeContent]);

    if (inline) {
        return (
            <code
                className="px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 text-sm font-mono border border-zinc-200 dark:border-zinc-700"
                {...props}
            >
                {children}
            </code>
        );
    }

    return (
        <div className="relative group my-4 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-700">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-2 bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
                <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 uppercase tracking-wide">
                    {language}
                </span>
                <button
                    onClick={handleCopy}
                    className={cn(
                        "flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-all",
                        copied
                            ? "bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400"
                            : "bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-600"
                    )}
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5" />
                            Copied!
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy
                        </>
                    )}
                </button>
            </div>

            {/* Code Content */}
            <div className="overflow-x-auto bg-zinc-50 dark:bg-zinc-900">
                <pre className="p-4 text-sm leading-relaxed">
                    <code className={cn(className, "font-mono")} {...props}>
                        {children}
                    </code>
                </pre>
            </div>
        </div>
    );
}

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
    return (
        <div className={cn("markdown-content", className)}>
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={{
                    // Code blocks - detect inline by checking if parent is not pre
                    code: ({ className, children, node, ...props }) => {
                        // Check if this is inline code (not wrapped in pre)
                        const isInline = node?.position && !className?.includes('language-');
                        const hasNewlines = String(children).includes('\n');
                        const shouldRenderAsBlock = className?.includes('language-') || hasNewlines;

                        return (
                            <CodeBlock inline={!shouldRenderAsBlock} className={className} {...props}>
                                {children}
                            </CodeBlock>
                        );
                    },

                    // Pre tag (wrapper for code blocks)
                    pre: ({ children }) => <>{children}</>,

                    // Headings
                    h1: ({ children }) => (
                        <h1 className="text-2xl font-bold mt-8 mb-4 pb-2 border-b border-zinc-200 dark:border-zinc-700">
                            {children}
                        </h1>
                    ),
                    h2: ({ children }) => (
                        <h2 className="text-xl font-bold mt-6 mb-3 text-zinc-900 dark:text-zinc-100">
                            {children}
                        </h2>
                    ),
                    h3: ({ children }) => (
                        <h3 className="text-lg font-semibold mt-5 mb-2 text-zinc-900 dark:text-zinc-100">
                            {children}
                        </h3>
                    ),
                    h4: ({ children }) => (
                        <h4 className="text-base font-semibold mt-4 mb-2 text-zinc-800 dark:text-zinc-200">
                            {children}
                        </h4>
                    ),

                    // Paragraph
                    p: ({ children }) => (
                        <p className="my-3 leading-7 text-zinc-700 dark:text-zinc-300">
                            {children}
                        </p>
                    ),

                    // Links
                    a: ({ href, children }) => {
                        const isExternal = href?.startsWith('http');
                        if (isExternal) {
                            return (
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                                >
                                    {children}
                                    <ExternalLink className="w-3.5 h-3.5" />
                                </a>
                            );
                        }
                        return (
                            <Link
                                href={href || '#'}
                                className="text-indigo-600 dark:text-indigo-400 hover:underline"
                            >
                                {children}
                            </Link>
                        );
                    },

                    // Lists
                    ul: ({ children }) => (
                        <ul className="my-4 pl-6 space-y-2 list-disc marker:text-indigo-500">
                            {children}
                        </ul>
                    ),
                    ol: ({ children }) => (
                        <ol className="my-4 pl-6 space-y-2 list-decimal marker:text-indigo-500 marker:font-semibold">
                            {children}
                        </ol>
                    ),
                    li: ({ children }) => (
                        <li className="text-zinc-700 dark:text-zinc-300 leading-7">
                            {children}
                        </li>
                    ),

                    // Blockquote
                    blockquote: ({ children }) => (
                        <blockquote className="my-4 pl-4 py-2 border-l-4 border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10 rounded-r-lg text-zinc-600 dark:text-zinc-400 italic">
                            {children}
                        </blockquote>
                    ),

                    // Horizontal rule
                    hr: () => (
                        <hr className="my-8 border-none h-px bg-gradient-to-r from-transparent via-zinc-300 dark:via-zinc-600 to-transparent" />
                    ),

                    // Strong/Bold
                    strong: ({ children }) => (
                        <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
                            {children}
                        </strong>
                    ),

                    // Emphasis/Italic
                    em: ({ children }) => (
                        <em className="italic text-zinc-600 dark:text-zinc-400">
                            {children}
                        </em>
                    ),

                    // Strikethrough
                    del: ({ children }) => (
                        <del className="line-through text-zinc-500">
                            {children}
                        </del>
                    ),

                    // Tables (GFM)
                    table: ({ children }) => (
                        <div className="my-6 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-700">
                            <table className="w-full text-sm">
                                {children}
                            </table>
                        </div>
                    ),
                    thead: ({ children }) => (
                        <thead className="bg-zinc-100 dark:bg-zinc-800 border-b border-zinc-200 dark:border-zinc-700">
                            {children}
                        </thead>
                    ),
                    tbody: ({ children }) => (
                        <tbody className="divide-y divide-zinc-200 dark:divide-zinc-700">
                            {children}
                        </tbody>
                    ),
                    tr: ({ children }) => (
                        <tr className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                            {children}
                        </tr>
                    ),
                    th: ({ children }) => (
                        <th className="px-4 py-3 text-left font-semibold text-zinc-900 dark:text-zinc-100">
                            {children}
                        </th>
                    ),
                    td: ({ children }) => (
                        <td className="px-4 py-3 text-zinc-700 dark:text-zinc-300">
                            {children}
                        </td>
                    ),

                    // Task lists (GFM)
                    input: ({ checked, ...props }) => (
                        <input
                            type="checkbox"
                            checked={checked}
                            readOnly
                            className="mr-2 rounded border-zinc-300 dark:border-zinc-600 text-indigo-600 focus:ring-indigo-500"
                            {...props}
                        />
                    ),

                    // Images
                    img: ({ src, alt }) => (
                        <span className="block my-4">
                            <img
                                src={src}
                                alt={alt || ''}
                                className="max-w-full rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-lg"
                                loading="lazy"
                            />
                            {alt && (
                                <span className="block text-center text-sm text-zinc-500 mt-2 italic">
                                    {alt}
                                </span>
                            )}
                        </span>
                    ),
                }}
            >
                {content}
            </ReactMarkdown>
        </div>
    );
}

// Simplified preview for new topic/reply forms
export function MarkdownPreview({ content }: { content: string }) {
    if (!content.trim()) {
        return (
            <div className="text-zinc-400 italic py-8 text-center">
                Nothing to preview yet...
            </div>
        );
    }

    return <MarkdownRenderer content={content} />;
}

