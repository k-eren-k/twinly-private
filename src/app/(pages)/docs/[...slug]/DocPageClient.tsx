"use client";

import Link from "next/link";
import {
    ArrowLeft, ChevronRight,
    ThumbsUp, ThumbsDown, Edit,
    ChevronLeft
} from "lucide-react";
import { PublicNavbar } from "@/components/PublicNavbar";
import { useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { Markdown } from "@/components/Markdown";
import { motion, useScroll, useSpring } from "framer-motion";

// Props definition
interface DocArticleContentProps {
    article: any;
    categories: any[];
    prevArticle: any;
    nextArticle: any;
    articleSlug: string;
}

export function DocPageClient({ article, categories, prevArticle, nextArticle, articleSlug }: DocArticleContentProps) {
    const { t } = useLanguage();
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30 });

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 font-sans">
            <motion.div
                className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 z-50 origin-left"
                style={{ scaleX }}
            />
            <PublicNavbar />

            <div className="pt-24 pb-20">
                <div className="container mx-auto px-4 max-w-[90rem]">
                    <div className="flex gap-12">

                        {/* Desktop Sidebar */}
                        <aside className="hidden lg:block w-64 flex-shrink-0">
                            <div className="sticky top-28 max-h-[calc(100vh-8rem)] overflow-y-auto pr-4">
                                <nav className="space-y-8">
                                    <Link href="/docs" className="inline-flex items-center gap-2 text-sm font-medium text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors group">
                                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                                        {t("docs.backToOverview")}
                                    </Link>

                                    {categories.map(category => (
                                        <div key={category.id}>
                                            <h3 className="font-bold text-sm mb-3 flex items-center gap-2 text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                                                {category.name}
                                            </h3>
                                            <ul className="space-y-1 relative border-l border-zinc-200 dark:border-zinc-800 ml-1.5">
                                                {category.articles.map((a: any) => {
                                                    const isActive = a.slug === articleSlug;
                                                    return (
                                                        <li key={a.id} className="relative pl-4">
                                                            {isActive && (
                                                                <div className="absolute left-[-1px] top-0 bottom-0 w-[2px] bg-indigo-600 dark:bg-indigo-400" />
                                                            )}
                                                            <Link
                                                                href={`/docs/${a.slug}`}
                                                                className={`block text-sm py-1.5 transition-colors ${isActive
                                                                    ? "text-indigo-600 dark:text-indigo-400 font-medium"
                                                                    : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
                                                                    }`}
                                                            >
                                                                {a.title}
                                                            </Link>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    ))}
                                </nav>
                            </div>
                        </aside>

                        {/* Main Content */}
                        <main className="flex-1 min-w-0 max-w-4xl mx-auto lg:mx-0">
                            {/* Breadcrumb */}
                            <div className="flex items-center gap-2 text-sm text-zinc-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
                                <Link href="/docs" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
                                    {t("docs.breadcrumbDocs")}
                                </Link>
                                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                                <span className="font-medium text-zinc-900 dark:text-zinc-100">
                                    {article.category.name}
                                </span>
                            </div>

                            {/* Article Header */}
                            <header className="mb-10">
                                <h1 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight text-zinc-900 dark:text-white">
                                    {article.title}
                                </h1>
                                <p className="text-lg text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                    {t("docs.learnConfigureTitle")} {article.title} {t("docs.learnConfigureSuffix")}
                                </p>
                            </header>

                            {/* Article Body */}
                            <div className="max-w-none">
                                <Markdown content={article.content} />
                            </div>

                            {/* Feedback Section */}
                            <div className="mt-16 pt-8 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between flex-wrap gap-4">
                                <div className="flex items-center gap-2 text-sm text-zinc-500">
                                    <span className="font-medium">{t("docs.wasHelpful")}</span>
                                </div>
                                <div className="flex gap-2">
                                    <button className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-500 hover:text-emerald-600">
                                        <ThumbsUp className="w-4 h-4" />
                                    </button>
                                    <button className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-zinc-500 hover:text-rose-600">
                                        <ThumbsDown className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            {/* Pagination (Prev/Next) */}
                            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
                                {prevArticle ? (
                                    <Link
                                        href={`/docs/${prevArticle.slug}`}
                                        className="group p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all"
                                    >
                                        <div className="flex items-center gap-2 text-sm text-zinc-500 mb-1">
                                            <ChevronLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" />
                                            {t("docs.previous")}
                                        </div>
                                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                            {prevArticle.title}
                                        </div>
                                    </Link>
                                ) : <div />}

                                {nextArticle ? (
                                    <Link
                                        href={`/docs/${nextArticle.slug}`}
                                        className="group p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 hover:border-indigo-500/50 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all text-right"
                                    >
                                        <div className="flex items-center justify-end gap-2 text-sm text-zinc-500 mb-1">
                                            {t("docs.next")}
                                            <ChevronRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                                        </div>
                                        <div className="font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                            {nextArticle.title}
                                        </div>
                                    </Link>
                                ) : <div />}
                            </div>

                        </main>

                        {/* Table of Contents (Right Sidebar) */}
                        <div className="hidden xl:block w-64 flex-shrink-0">
                            <div className="sticky top-32">
                                <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider mb-4">
                                    {t("docs.onThisPage")}
                                </h4>
                                <ul className="space-y-2">
                                    <li>
                                        <a
                                            href="#introduction"
                                            className="text-sm text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block py-0.5"
                                        >
                                            {t("docs.introduction")}
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#installation"
                                            className="text-sm text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block py-0.5"
                                        >
                                            {t("docs.installation")}
                                        </a>
                                    </li>
                                    <li>
                                        <a
                                            href="#configuration"
                                            className="text-sm text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors block py-0.5"
                                        >
                                            {t("docs.configuration")}
                                        </a>
                                    </li>
                                </ul>
                                <div className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-800">
                                    <a href="#" className="inline-flex items-center gap-2 text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors">
                                        <Edit className="w-3 h-3" />
                                        {t("docs.editOnGithub")}
                                    </a>
                                </div>
                            </div>
                        </div>

                    </div>
                </div>
            </div>

            <Footer />
        </div>
    );
}
