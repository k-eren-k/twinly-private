"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { PublicNavbar } from "@/components/PublicNavbar";
import { LanguageProvider, useLanguage } from "@/components/LanguageProvider";
import { Footer } from "@/components/Footer";
import { getBlogPost } from "@/app/actions/blog";
import {
    Calendar, Clock, ArrowLeft, User, Tag, Share2,
    Linkedin, Twitter, Facebook, Link as LinkIcon,
    ChevronRight, Bookmark, PlayCircle
} from "lucide-react";
import { Loader2 } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { Button } from "@/components/ui/button";

// --- COMPONENTS ---

function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100,
        damping: 30,
        restDelta: 0.001
    });

    return (
        <motion.div
            className="fixed top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-500 z-50 origin-left"
            style={{ scaleX }}
        />
    );
}

function BackgroundGlow() {
    return (
        <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
            <div className="absolute top-[10%] left-[20%] w-[600px] h-[600px] rounded-full blur-[120px] bg-violet-500/5 dark:bg-violet-500/10" />
            <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] rounded-full blur-[100px] bg-indigo-500/5 dark:bg-indigo-500/10" />
            <div className="absolute inset-0 bg-[url('/noise.svg')] opacity-20 brightness-100 contrast-150" />
        </div>
    );
}

function ShareButton({ icon: Icon, onClick, label }: { icon: any, onClick?: () => void, label?: string }) {
    return (
        <button
            onClick={onClick}
            className="p-3 rounded-full bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 text-zinc-500 hover:text-violet-600 hover:border-violet-200 dark:hover:border-violet-900 transition-all shadow-sm hover:shadow-md group relative"
            title={label}
        >
            <Icon className="w-5 h-5" />
        </button>
    );
}

function TableOfContents() {
    const { t } = useLanguage();
    // Mock Data for visual structure
    const headings = [
        { id: "intro", text: t("public.blogPost.toc.intro") || "Introduction", level: 1 },
        { id: "why-now", text: t("public.blogPost.toc.whyNow") || "Why is this happening now?", level: 2 },
        { id: "challenges", text: t("public.blogPost.toc.challenges") || "The Core Challenges", level: 2 },
        { id: "solution", text: t("public.blogPost.toc.solution") || "Our Solution", level: 2 },
        { id: "conclusion", text: t("public.blogPost.toc.conclusion") || "Conclusion", level: 1 },
    ];

    return (
        <div className="hidden xl:block sticky top-32 w-64">
            <h4 className="text-sm font-bold uppercase tracking-wider text-zinc-400 mb-4">{t("public.blogPost.onThisPage") || "On this page"}</h4>
            <ul className="space-y-3 border-l-2 border-zinc-200 dark:border-zinc-800">
                {headings.map((head, i) => (
                    <li key={i} className={`pl-4 ${head.level === 2 ? 'ml-2' : ''}`}>
                        <a href={`#${head.id}`} className="text-sm text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 transition-colors block py-1">
                            {head.text}
                        </a>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function BlogPostContent() {
    const { t } = useLanguage();
    const params = useParams();
    const [post, setPost] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (params.slug) {
            fetchPost(params.slug as string);
        }
    }, [params.slug]);

    const fetchPost = async (slug: string) => {
        try {
            // Simulate network delay for skeleton feel
            // await new Promise(r => setTimeout(r, 800));
            const result = await getBlogPost(slug);
            if (result.success && result.data) {
                setPost(result.data);
            }
        } catch (error) {
            console.error("Error fetching post:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-white dark:bg-background flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative w-16 h-16">
                        <div className="absolute inset-0 border-4 border-violet-500/20 rounded-full" />
                        <div className="absolute inset-0 border-4 border-violet-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                    <p className="text-zinc-500 font-medium animate-pulse">{t("public.blogPost.loading") || "Loading article..."}</p>
                </div>
            </div>
        );
    }

    if (!post) {
        return (
            <div className="min-h-screen bg-white dark:bg-background flex flex-col items-center justify-center p-4 text-center">
                <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mb-6">
                    <Tag className="w-10 h-10 text-zinc-400" />
                </div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-white mb-4">{t("public.blogPost.notFoundTitle") || "Post not found"}</h1>
                <p className="text-zinc-500 mb-8 max-w-md">{t("public.blogPost.notFoundDesc") || "The article you are looking for might have been removed or is temporarily unavailable."}</p>
                <Link href="/blog">
                    <Button className="rounded-full px-8 bg-violet-600 hover:bg-violet-700">
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        {t("public.blogPost.backToBlog") || "Back to Blog"}
                    </Button>
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white dark:bg-background text-zinc-900 dark:text-zinc-100 selection:bg-violet-500/20">
            <ScrollProgress />
            <BackgroundGlow />
            <PublicNavbar />

            <main className="pt-28 pb-20">

                {/* HERO HEADER */}
                <div className="relative">
                    <div className="max-w-4xl mx-auto px-4 pt-12 pb-16 text-center">

                        <div className="flex items-center justify-center gap-4 mb-8">
                            <Link href="/blog">
                                <Button variant="ghost" size="sm" className="rounded-full text-zinc-500 hover:text-zinc-900 dark:hover:text-white">
                                    <ArrowLeft className="w-4 h-4 mr-1" /> {t("public.blog.title") || "Blog"}
                                </Button>
                            </Link>
                            <span className="text-zinc-300 dark:text-zinc-700">|</span>
                            <span className="px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-900/20 text-violet-600 dark:text-violet-400 text-xs font-bold uppercase tracking-wider border border-violet-100 dark:border-violet-900/50">
                                {post.category}
                            </span>
                        </div>

                        <motion.h1
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="text-4xl md:text-6xl font-bold text-zinc-900 dark:text-white mb-8 leading-[1.1] tracking-tight"
                        >
                            {post.title}
                        </motion.h1>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 }}
                            className="flex flex-col sm:flex-row items-center justify-center gap-6 text-sm text-zinc-500"
                        >
                            <div className="flex items-center gap-2">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-[#0B0B0C] font-bold shadow-md">
                                    {post.author.charAt(0)}
                                </div>
                                <span className="font-medium text-zinc-900 dark:text-white">{post.author}</span>
                            </div>
                            <div className="hidden sm:block w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                            <div className="flex items-center gap-1">
                                <Calendar className="w-4 h-4" />
                                {new Date(post.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                            </div>
                            <div className="hidden sm:block w-1 h-1 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                            <div className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {post.readTime}
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* MAIN CONTENT LAYOUT */}
                <div className="max-w-[1400px] mx-auto px-4 lg:px-8 grid grid-cols-1 xl:grid-cols-12 gap-12">

                    {/* LEFT SIDEBAR (Socials) */}
                    <div className="hidden xl:flex xl:col-span-2 flex-col items-end pt-8">
                        <div className="sticky top-32 flex flex-col gap-4">
                            <p className="text-xs font-bold uppercase text-zinc-400 mb-2 text-right w-full">{t("public.blogPost.share") || "Share"}</p>
                            <ShareButton icon={Twitter} label={t("public.blogPost.shareTwitter") || "Share on Twitter"} />
                            <ShareButton icon={Linkedin} label={t("public.blogPost.shareLinkedin") || "Share on LinkedIn"} />
                            <ShareButton icon={Facebook} label={t("public.blogPost.shareFacebook") || "Share on Facebook"} />
                            <div className="h-px w-full bg-zinc-200 dark:bg-zinc-800 my-2" />
                            <ShareButton
                                icon={copied ? CheckCircle : LinkIcon}
                                onClick={handleCopyLink}
                                label={t("public.blogPost.copyLink") || "Copy Link"}
                            />
                        </div>
                    </div>

                    {/* CENTER CONTENT */}
                    <div className="xl:col-span-8">
                        {/* Featured Image */}
                        {post.coverImage && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.95 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.2 }}
                                className={`w-full aspect-[21/9] rounded-3xl overflow-hidden mb-12 shadow-2xl ${post.coverImage.includes('from-') ? `bg-gradient-to-br ${post.coverImage}` : ''}`}
                            >
                                {!post.coverImage.includes('from-') && (
                                    <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
                                )}
                            </motion.div>
                        )}

                        {/* Article Body */}
                        <article className="prose prose-lg dark:prose-invert max-w-none 
                            prose-headings:font-bold prose-headings:tracking-tight 
                            prose-h1:text-4xl prose-h2:text-3xl prose-h2:mt-12 prose-h2:mb-6 
                            prose-p:text-zinc-600 dark:prose-p:text-zinc-300 prose-p:leading-relaxed 
                            prose-a:text-violet-600 dark:prose-a:text-violet-400 prose-a:no-underline hover:prose-a:underline
                            prose-blockquote:border-l-4 prose-blockquote:border-violet-500 prose-blockquote:bg-zinc-50 dark:prose-blockquote:bg-zinc-900/50 prose-blockquote:py-4 prose-blockquote:px-6 prose-blockquote:rounded-r-xl prose-blockquote:italic
                            prose-img:rounded-2xl prose-img:shadow-xl
                        ">
                            <div dangerouslySetInnerHTML={{ __html: post.content.replace(/\n/g, '<br/>') }} />
                        </article>

                        {/* Tags */}
                        <div className="mt-12 pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-2">
                            {['AI', 'Technology', 'Future', 'Innovation'].map(tag => (
                                <span key={tag} className="px-3 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-sm hover:bg-zinc-200 dark:hover:bg-zinc-700 cursor-pointer transition-colors">
                                    #{tag}
                                </span>
                            ))}
                        </div>

                        {/* Author Bio */}
                        <div className="mt-16 p-8 rounded-3xl bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row items-center md:items-start gap-6 text-center md:text-left">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-[#0B0B0C] text-2xl font-bold shrink-0 shadow-lg">
                                {post.author.charAt(0)}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">{t("public.blogPost.writtenBy") || "Written by"} {post.author}</h3>
                                <p className="text-zinc-500 mb-4">
                                    {t("public.blogPost.authorBio") || "Senior Tech Editor at Twinly. Passionate about AI, design systems, and the future of digital identity."}
                                </p>
                                <div className="flex justify-center md:justify-start gap-3">
                                    <Button variant="outline" size="sm" className="rounded-full h-8 text-xs">{t("public.blogPost.follow") || "Follow"}</Button>
                                    <Button variant="outline" size="sm" className="rounded-full h-8 text-xs">{t("public.blogPost.viewProfile") || "View Profile"}</Button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT SIDEBAR (TOC) */}
                    <div className="hidden xl:flex xl:col-span-2 flex-col pt-8">
                        <TableOfContents />
                    </div>
                </div>

                {/* RELATED POSTS */}
                <div className="max-w-7xl mx-auto px-4 mt-24">
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">{t("public.blogPost.readNext") || "Read Next"}</h2>
                        <Link href="/blog" className="text-violet-600 font-medium hover:underline flex items-center gap-1">
                            {t("public.blogPost.viewAll") || "View all"} <ChevronRight className="w-4 h-4" />
                        </Link>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[1, 2, 3].map((i) => (
                            <Link key={i} href="#" className="group">
                                <div className="aspect-video rounded-2xl bg-zinc-100 dark:bg-zinc-900 overflow-hidden mb-4 relative">
                                    <div className={`absolute inset-0 bg-gradient-to-br ${i === 1 ? 'from-blue-500 to-cyan-500' : i === 2 ? 'from-emerald-500 to-teal-500' : 'from-orange-500 to-red-500'} opacity-80`} />
                                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                                        <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white">
                                            <PlayCircle className="w-6 h-6" />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-xs font-bold text-violet-600 uppercase">Technology</p>
                                    <h3 className="font-bold text-lg text-zinc-900 dark:text-white group-hover:text-violet-600 transition-colors">
                                        The Evolution of Digital Twins in 2026
                                    </h3>
                                    <p className="text-sm text-zinc-500 line-clamp-2">
                                        How AI is reshaping the way we interact with our digital selves.
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

            </main>
            <Footer />
        </div>
    );
}

// Icon Helper
function CheckCircle(props: any) {
    return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
}

export default function BlogPostPage() {
    return (
        <LanguageProvider>
            <BlogPostContent />
        </LanguageProvider>
    );
}