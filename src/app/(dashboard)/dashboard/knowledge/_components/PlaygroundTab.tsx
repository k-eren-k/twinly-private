"use client";



import { useState, useEffect, useRef } from "react";

import { Search, Info, Check, AlertCircle, Terminal, Cpu, Database, Network, ChevronDown, ChevronUp, Zap } from "lucide-react";

import { Input } from "@/components/ui/input";

import { Button } from "@/components/ui/button";

import { Card } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";

import { useLanguage } from "@/components/LanguageProvider";

import { smartSearch } from "@/app/actions/ai-features";

import { cn } from "@/lib/utils";

import { motion, AnimatePresence } from "framer-motion";



interface PlaygroundTabProps {

    blocks: any[];

}



interface SearchStep {

    id: string;

    message: string;

    type: "info" | "success" | "processing";

    timestamp: string;

}



export function PlaygroundTab({ blocks }: PlaygroundTabProps) {

    const { t } = useLanguage();

    const [query, setQuery] = useState("");

    const [results, setResults] = useState<any[]>([]);

    const [isSearching, setIsSearching] = useState(false);

    const [searchSteps, setSearchSteps] = useState<SearchStep[]>([]);

    const [expandedResult, setExpandedResult] = useState<string | null>(null);



    // Simulated "Neural" stages

    const [stage, setStage] = useState<"idle" | "tokenizing" | "scanning" | "ranking" | "complete">("idle");



    const scrollRef = useRef<HTMLDivElement>(null);



    useEffect(() => {

        if (scrollRef.current) {

            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;

        }

    }, [searchSteps]);



    const addLog = (message: string, type: SearchStep["type"] = "info") => {

        setSearchSteps(prev => [...prev, {

            id: Math.random().toString(36),

            message,

            type,

            timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" }) + "." + new Date().getMilliseconds().toString().padStart(3, "0")

        }]);

    };



    async function handleSearch(e: React.FormEvent) {

        e.preventDefault();

        if (!query.trim()) return;



        setIsSearching(true);

        setResults([]);

        setSearchSteps([]);

        setStage("tokenizing");

        setExpandedResult(null);



        // STAGE 1: Tokenization

        addLog(`Initiating neural retrieval for query: "${query}"`, "processing");

        await new Promise(r => setTimeout(r, 600));

        addLog(`Tokenizing query string...`, "info");

        addLog(`Extracted semantic roots: [${query.split(" ").filter(w => w.length > 3).join(", ")}]`, "processing");



        // STAGE 2: Scanning

        setStage("scanning");

        await new Promise(r => setTimeout(r, 800));

        addLog(`Scanning ${blocks.length} memory blocks in neural mesh...`, "info");

        addLog(`Calculating vector cosine similarities...`, "processing");



        // STAGE 3: Ranking

        setStage("ranking");

        await new Promise(r => setTimeout(r, 600));

        const searchResults = await smartSearch(query, blocks);



        addLog(`Found ${searchResults.length} relevant matches.`, "success");

        addLog(`Re-ranking based on dominance keywords...`, "processing");

        addLog(`Retrieval complete. Rendering results.`, "success");



        setResults(searchResults);

        setStage("complete");

        setIsSearching(false);

    }



    // Generate quick starters from blocks

    const quickStarters = blocks

        .slice(0, 4)

        .map(b => b.title.length > 20 ? b.title.substring(0, 20) + "..." : b.title);



    return (

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-12rem)] min-h-[600px]">

            {/* LEFT COLUMN: Search & Results */}

            <div className="lg:col-span-2 flex flex-col gap-6 overflow-hidden">

                <div className="flex flex-col space-y-2">

                    <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2">

                        <Cpu className="w-6 h-6 text-amber-500" />

                        {t("knowledge.playgroundTitle") || "Knowledge Playground"}

                    </h2>

                    <p className="text-zinc-500 dark:text-zinc-400">

                        {t("knowledge.playgroundDesc") || "Test how your brain retrieves information. See scoring and relevance details."}

                    </p>

                </div>



                <div className="flex flex-col gap-3">

                    <Card className="p-1 pl-1 pr-2 border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 backdrop-blur-sm shadow-sm rounded-2xl flex items-center gap-2 transition-all focus-within:ring-2 focus-within:ring-amber-500/20 focus-within:border-amber-500/50">

                        <div className="pl-4">

                            <Search className={cn("w-5 h-5 text-zinc-400", isSearching && "text-amber-500 animate-pulse")} />

                        </div>

                        <form onSubmit={handleSearch} className="flex-1 flex gap-2">

                            <Input

                                value={query}

                                onChange={(e) => setQuery(e.target.value)}

                                placeholder={t("knowledge.searchPlaceholder") || "Ask your brain something..."}

                                className="flex-1 h-14 text-lg border-none shadow-none focus-visible:ring-0 bg-transparent"

                                disabled={isSearching}

                            />

                            <Button

                                type="submit"

                                disabled={isSearching || !query.trim()}

                                className="h-12 self-center rounded-xl bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-white dark:text-black font-semibold px-6 shadow-lg shadow-zinc-500/10"

                            >

                                {isSearching ? <Cpu className="w-4 h-4 animate-spin" /> : t("knowledge.tabPlayground") || "Run Test"}

                            </Button>

                        </form>

                    </Card>



                    {/* Quick Starters */}

                    {quickStarters.length > 0 && !isSearching && results.length === 0 && (

                        <div className="flex flex-wrap gap-2 px-1">

                            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider py-1.5 self-center mr-1">

                                {t("knowledge.try") || "Try"}:

                            </span>

                            {quickStarters.map((starter, i) => (

                                <button

                                    key={i}

                                    onClick={() => setQuery(starter)}

                                    className="text-xs px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-amber-100 hover:text-amber-700 dark:hover:bg-amber-900/30 dark:hover:text-amber-400 transition-colors border border-transparent hover:border-amber-200 dark:hover:border-amber-800"

                                >

                                    {starter}

                                </button>

                            ))}

                        </div>

                    )}

                </div>



                <div className="flex-1 overflow-y-auto pr-2 space-y-4 min-h-0 custom-scrollbar">

                    <AnimatePresence mode="popLayout">

                        {stage === "idle" && (

                            <motion.div

                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}

                                className="h-full flex flex-col items-center justify-center text-zinc-400 gap-4"

                            >

                                <div className="w-24 h-24 rounded-full bg-zinc-100 dark:bg-zinc-900 flex items-center justify-center">

                                    <Network className="w-10 h-10 opacity-20" />

                                </div>

                                <p>Ready to simulate retrieval</p>

                            </motion.div>

                        )}



                        {stage !== "idle" && results.length === 0 && stage !== "complete" && (

                            <motion.div

                                initial={{ opacity: 0 }} animate={{ opacity: 1 }}

                                className="h-full flex flex-col items-center justify-center gap-6"

                            >

                                <div className="relative">

                                    <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full animate-pulse" />

                                    <Cpu className="w-16 h-16 text-amber-500 animate-bounce relative z-10" />

                                </div>

                                <div className="flex flex-col items-center gap-2">

                                    <p className="font-mono text-amber-600 dark:text-amber-400 font-medium tracking-wider uppercase text-sm">

                                        {stage === "tokenizing" && "Tokenizing Input..."}

                                        {stage === "scanning" && "Scanning Neural Mesh..."}

                                        {stage === "ranking" && "Computing Relevance..."}

                                    </p>

                                    <div className="flex gap-1">

                                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:0ms]" />

                                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:150ms]" />

                                        <div className="w-2 h-2 bg-amber-500 rounded-full animate-bounce [animation-delay:300ms]" />

                                    </div>

                                </div>

                            </motion.div>

                        )}



                        {stage === "complete" && results.length === 0 && (

                            <div className="text-center py-12 text-zinc-500">

                                <AlertCircle className="w-12 h-12 mx-auto mb-3 opacity-20" />

                                <p>No relevant memories found for this query.</p>

                            </div>

                        )}



                        {results.map((result, i) => (

                            <motion.div

                                key={result.id}

                                initial={{ opacity: 0, y: 20 }}

                                animate={{ opacity: 1, y: 0 }}

                                transition={{ delay: i * 0.1 }}

                                layout

                            >

                                <ResultCard

                                    result={result}

                                    index={i}

                                    isExpanded={expandedResult === result.id}

                                    onToggle={() => setExpandedResult(expandedResult === result.id ? null : result.id)}

                                />

                            </motion.div>

                        ))}

                    </AnimatePresence>

                </div>

            </div>



            {/* RIGHT COLUMN: Simulation Log */}

            <div className="lg:col-span-1 border-l border-zinc-200 dark:border-zinc-800 lg:pl-6 flex flex-col h-full overflow-hidden">

                <div className="flex items-center gap-2 mb-4 text-xs font-bold uppercase tracking-wider text-zinc-400">

                    <Terminal className="w-4 h-4" />

                    Neural Engine Log

                </div>



                <div className="flex-1 bg-zinc-950 rounded-xl border border-zinc-800 p-4 font-mono text-xs overflow-hidden flex flex-col shadow-inner">

                    <div className="flex gap-1.5 mb-4 opacity-50">

                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/50" />

                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/50" />

                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/50" />

                    </div>



                    <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">

                        {searchSteps.length === 0 && (

                            <div className="text-zinc-700 italic">Engine idle. Waiting for input...</div>

                        )}

                        {searchSteps.map((step) => (

                            <div key={step.id} className="flex gap-3">

                                <span className="text-zinc-600 shrink-0 select-none">

                                    {step.timestamp}

                                </span>

                                <span className={cn(

                                    step.type === "info" && "text-zinc-400",

                                    step.type === "processing" && "text-amber-400",

                                    step.type === "success" && "text-green-400",

                                )}>

                                    {step.type === "processing" && "> "}

                                    {step.message}

                                </span>

                            </div>

                        ))}

                        {isSearching && (

                            <div className="animate-pulse text-amber-500/50">_</div>

                        )}

                    </div>

                </div>

            </div>

        </div>

    );

}



function ResultCard({ result, index, isExpanded, onToggle }: { result: any, index: number, isExpanded: boolean, onToggle: () => void }) {

    const scoreColor = result.relevance >= 10 ? "text-green-500" : result.relevance >= 5 ? "text-amber-500" : "text-zinc-500";

    const borderColor = index === 0 ? "border-amber-200 dark:border-amber-500/30" : "border-zinc-200 dark:border-zinc-800";

    const bg = index === 0 ? "bg-amber-50/30 dark:bg-amber-900/5" : "bg-white dark:bg-zinc-900";



    return (

        <div className={cn("rounded-2xl border transition-all duration-300", borderColor, bg, isExpanded && "shadow-lg scale-[1.01]")}>

            <div className="p-5 flex items-start gap-4 cursor-pointer" onClick={onToggle}>

                {/* Score Gauge */}

                <div className="shrink-0 flex flex-col items-center">

                    <RelevanceGauge score={result.relevance} />

                </div>



                <div className="flex-1 min-w-0">

                    <div className="flex items-center justify-between mb-1">

                        <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100 truncate pr-2 flex items-center gap-2">

                            {result.title}

                            {index === 0 && (

                                <Badge variant="secondary" className="bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-[10px] h-5 px-1.5">

                                    TOP MATCH

                                </Badge>

                            )}

                        </h3>

                        <div className="text-zinc-400">

                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}

                        </div>

                    </div>



                    <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">

                        {result.snippet}

                    </p>

                </div>

            </div>



            <AnimatePresence>

                {isExpanded && (

                    <motion.div

                        initial={{ height: 0, opacity: 0 }}

                        animate={{ height: "auto", opacity: 1 }}

                        exit={{ height: 0, opacity: 0 }}

                        className="overflow-hidden border-t border-zinc-100 dark:border-zinc-800/50"

                    >

                        <div className="p-5 pt-0 bg-zinc-50/50 dark:bg-zinc-900/50 space-y-4">

                            {/* Breakdown */}

                            <div className="pt-4">

                                <h4 className="text-xs font-bold uppercase text-zinc-400 mb-3 flex items-center gap-2">

                                    <Zap className="w-3 h-3" />

                                    Scoring Factors

                                </h4>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">

                                    {result.breakdown?.map((item: string, idx: number) => (

                                        <div key={idx} className="bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 rounded-lg p-2.5 flex items-start gap-2 text-sm shadow-sm">

                                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-0.5" />

                                            <span className="text-zinc-700 dark:text-zinc-300">{item}</span>

                                        </div>

                                    ))}

                                </div>

                            </div>



                            {/* Raw Data Preview */}

                            <div>

                                <h4 className="text-xs font-bold uppercase text-zinc-400 mb-3 flex items-center gap-2">

                                    <Database className="w-3 h-3" />

                                    Raw Metadata

                                </h4>

                                <pre className="bg-zinc-950 text-zinc-300 p-3 rounded-lg text-xs font-mono overflow-x-auto border border-zinc-800">

                                    {JSON.stringify({

                                        id: result.id,

                                        relevance: result.relevance,

                                        breakdown: result.breakdown

                                    }, null, 2)}

                                </pre>

                            </div>

                        </div>

                    </motion.div>

                )}

            </AnimatePresence>

        </div>

    );

}



function RelevanceGauge({ score }: { score: number }) {

    // Normalize score for visualization (assuming max ~20 usually, but clamping to 100)

    const normalized = Math.min(100, (score / 15) * 100);

    const color = normalized > 80 ? "#22c55e" : normalized > 50 ? "#eab308" : "#71717a";



    return (

        <div className="relative w-12 h-12 flex items-center justify-center">

            <svg className="w-full h-full -rotate-90">

                <circle

                    cx="24" cy="24" r="20"

                    fill="none"

                    stroke="currentColor"

                    strokeWidth="4"

                    className="text-zinc-100 dark:text-zinc-800"

                />

                <motion.circle

                    initial={{ pathLength: 0 }}

                    animate={{ pathLength: normalized / 100 }}

                    transition={{ duration: 1, ease: "easeOut" }}

                    cx="24" cy="24" r="20"

                    fill="none"

                    stroke={color}

                    strokeWidth="4"

                    strokeLinecap="round"

                    className="drop-shadow-sm"

                />

            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">

                <span className="text-sm font-bold text-zinc-900 dark:text-white leading-none">{score}</span>

            </div>

        </div>

    );

}
