"use client";

import React, { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import { Copy, Check, Terminal, Info } from "lucide-react";
// ÖNEMLİ: Highlight stilini değiştirdik, bu tema koyu modda daha net görünür
import "highlight.js/styles/tokyo-night-dark.css"; 

interface MarkdownProps {
  content: string;
  className?: string;
}

// ✨ İyileştirilmiş Kod Bloğu (Contrast Fix)
const CodeBlock = ({ children, className, ...props }: any) => {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || "");
  const language = match ? match[1] : "text";

  const onCopy = () => {
    const content = String(children).replace(/\n$/, "");
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative group my-6 rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 shadow-md">
      {/* Mac Pencere Başlığı */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-900 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-[#FF5F56]" />
          <div className="w-3 h-3 rounded-full bg-[#FFBD2E]" />
          <div className="w-3 h-3 rounded-full bg-[#27C93F]" />
          <span className="ml-3 text-xs font-mono text-zinc-400 font-medium select-none uppercase opacity-80">
            {language}
          </span>
        </div>
        <button
          onClick={onCopy}
          className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-white/10 transition-colors text-zinc-400 hover:text-white"
        >
          {copied ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
        </button>
      </div>
      
      {/* Kod İçeriği - Burada !text-zinc-50 ile beyaz rengi zorluyoruz */}
      <div className="relative bg-[#1a1b26]"> {/* Tokyo Night arkaplanı */}
        <pre className={`${className} !bg-transparent !m-0 !p-5 overflow-x-auto text-sm font-mono custom-scrollbar`}>
          <code className={`${className} !text-zinc-100 font-mono leading-relaxed`} {...props}>
            {children}
          </code>
        </pre>
      </div>
    </div>
  );
};

export function Markdown({ content, className = "" }: MarkdownProps) {
  return (
    <div className={`
      prose prose-zinc dark:prose-invert max-w-none
      
      /* Genel Yazı İyileştirmeleri */
      prose-p:text-zinc-800 dark:prose-p:text-zinc-300 prose-p:leading-7
      
      /* Başlıklar */
      prose-headings:text-zinc-900 dark:prose-headings:text-zinc-100 prose-headings:font-bold
      
      /* Linkler */
      prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-a:no-underline hover:prose-a:underline
      
      /* Kod Blokları Reset - Tailwind'in varsayılan gri rengini eziyoruz */
      prose-pre:m-0 prose-pre:p-0 prose-pre:bg-transparent prose-pre:shadow-none
      prose-code:text-pink-600 dark:prose-code:text-pink-400 prose-code:bg-zinc-100 dark:prose-code:bg-zinc-800/50 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none
      
      ${className}`}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          // ✨ Code Block Bileşeni
          code: ({ inline, className, children, ...props }: any) => {
            const match = /language-(\w+)/.exec(className || "");
            return !inline && match ? (
              <CodeBlock className={className} {...props}>
                {children}
              </CodeBlock>
            ) : (
              <code className="font-mono text-sm font-medium px-1.5 py-0.5 rounded-md bg-zinc-100 dark:bg-zinc-800 text-pink-600 dark:text-pink-400 border border-zinc-200 dark:border-zinc-700" {...props}>
                {children}
              </code>
            );
          },
          // ✨ Listeler (Görseldeki ağaç yapısı için daha temiz görünüm)
          ul: ({ node, ...props }) => (
            <ul className="my-4 space-y-1 pl-5 list-disc marker:text-zinc-400" {...props} />
          ),
          li: ({ node, ...props }) => (
            <li className="pl-1 text-zinc-700 dark:text-zinc-300" {...props} />
          ),
          // ✨ Tablolar
          table: ({ node, ...props }) => (
            <div className="my-6 w-full overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <table className="w-full text-sm text-left" {...props} />
            </div>
          ),
          thead: ({ node, ...props }) => (
            <thead className="bg-zinc-50 dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800" {...props} />
          ),
          th: ({ node, ...props }) => (
            <th className="px-6 py-3 font-semibold text-zinc-900 dark:text-zinc-100" {...props} />
          ),
          td: ({ node, ...props }) => (
            <td className="px-6 py-3 border-b border-zinc-100 dark:border-zinc-800/50 text-zinc-600 dark:text-zinc-400" {...props} />
          ),
          // ✨ Blockquote (Callout Style)
          blockquote: ({ node, ...props }) => (
            <div className="flex gap-3 my-6 p-4 rounded-lg bg-blue-50/50 dark:bg-blue-900/10 border-l-4 border-blue-500">
              <Info className="shrink-0 w-5 h-5 text-blue-500 mt-0.5" />
              <div className="text-zinc-700 dark:text-zinc-300 italic">
                {props.children}
              </div>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
