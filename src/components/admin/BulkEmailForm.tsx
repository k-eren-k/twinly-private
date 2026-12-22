"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { sendNewsletter } from "@/app/actions/admin";
import { Loader2, Mail, Send, Info } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

export function BulkEmailForm() {
    const [subject, setSubject] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSend = async () => {
        if (!subject || !content) {
            toast.error("Please fill in both subject and content.");
            return;
        }

        if (!confirm("Are you sure you want to send this email to ALL subscribed users?")) {
            return;
        }

        setLoading(true);
        try {
            const res = await sendNewsletter(subject, content);
            if (res.success) {
                toast.success(res.message);
                setSubject("");
                setContent("");
            } else {
                toast.error(res.error || "Failed to send emails.");
            }
        } catch (error) {
            toast.error("An unexpected error occurred.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card className="w-full max-w-4xl mx-auto border-zinc-200 dark:border-zinc-800 shadow-xl overflow-hidden rounded-[1.25rem]">
            <CardHeader className="bg-zinc-900 text-white p-4 sm:p-6">
                <div className="flex items-center gap-4 mb-2">
                    <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
                        <Mail className="w-6 h-6 text-indigo-400" />
                    </div>
                    <div>
                        <CardTitle className="text-2xl font-bold">Bulk Marketing Email</CardTitle>
                        <CardDescription className="text-zinc-400">
                            Compose and send newsletters to users who opted into marketing.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 space-y-6">
                <div className="bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 p-4 rounded-2xl flex items-start gap-3">
                    <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mt-0.5" />
                    <p className="text-sm text-indigo-700 dark:text-indigo-300">
                        This email will be sent to all users who have <strong>Marketing Emails</strong> enabled in their preferences. 
                        The content supports basic text and will be wrapped in a premium Twinly template.
                    </p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="subject" className="text-base font-semibold">Subject Line</Label>
                    <Input
                        id="subject"
                        placeholder="e.g. Exciting New Features in Twinly!"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="h-12 rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500 w-full"
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="content" className="text-base font-semibold">Email Content (HTML allowed)</Label>
                    <Textarea
                        id="content"
                        placeholder="Type your message here..."
                        rows={8}
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="rounded-xl bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 focus:ring-2 focus:ring-indigo-500 font-sans w-full"
                    />
                </div>
            </CardContent>
            <CardFooter className="p-4 sm:p-6 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
                <p className="text-xs text-zinc-500 italic">
                    Always double-check your content before sending.
                </p>
                <Button 
                    onClick={handleSend} 
                    disabled={loading || !subject || !content}
                    className="h-12 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-[#0B0B0C] font-bold transition-all transform hover:scale-105 w-full sm:w-auto"
                >
                    {loading ? (
                        <Loader2 className="w-5 h-5 animate-spin mr-2" />
                    ) : (
                        <Send className="w-5 h-5 mr-2" />
                    )}
                    Send to All Subscribers
                </Button>
            </CardFooter>
        </Card>
    );
}
