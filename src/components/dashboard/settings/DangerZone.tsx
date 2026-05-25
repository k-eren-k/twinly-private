"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/components/LanguageProvider";
import { Trash2, AlertTriangle, Loader2, Download } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { deleteAccount, exportUserData } from "@/app/actions/settings";
import { toast } from "sonner";
import { signOut } from "next-auth/react";

export function DangerZone() {
    const { t } = useLanguage();
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [isExporting, setIsExporting] = useState(false);
    const [password, setPassword] = useState("");

    const handleDelete = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await deleteAccount({ passwordConfirmation: password });

            if (res.success) {
                toast.success(t("settings.danger.accountDeleted") || "Account deleted successfully");
                setIsOpen(false);
                setTimeout(() => {
                    signOut({ redirectTo: "/" });
                }, 1000);
            } else {
                toast.error(res.error || "Failed to delete account");
                setIsLoading(false);
            }
        } catch (error) {
            toast.error("An unexpected error occurred");
            setIsLoading(false);
        }
    };

    const handleExport = async () => {
        setIsExporting(true);
        try {
            const res = await exportUserData();
            if (res.success && res.data) {
                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(res.data, null, 2));
                const downloadAnchorNode = document.createElement('a');
                downloadAnchorNode.setAttribute("href", dataStr);
                downloadAnchorNode.setAttribute("download", "twinly_data_export.json");
                document.body.appendChild(downloadAnchorNode);
                downloadAnchorNode.click();
                downloadAnchorNode.remove();
                toast.success(t("settings.danger.exportSuccess") || "Data exported successfully");
            } else {
                toast.error(res.error || "Failed to export data");
            }
        } catch (error) {
            toast.error("An unexpected error occurred during export");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h3 className="text-xl font-medium text-red-600 dark:text-red-500 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5" />
                    {t("settings.danger.title") || "Danger Zone"}
                </h3>
                <p className="text-sm text-gray-500 dark:text-zinc-400 mt-1">
                    {t("settings.danger.desc") || "Manage data exports and permanently delete your account."}
                </p>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl border border-zinc-200/60 bg-white/50 dark:border-zinc-800/60 dark:bg-zinc-900/20">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div>
                        <h4 className="font-medium text-gray-900 dark:text-zinc-100">
                            {t("settings.danger.exportData") || "Export Data"}
                        </h4>
                        <p className="text-sm text-gray-500 max-w-md mt-1">
                            {t("settings.danger.exportDesc") || "Download a copy of your data, including your profile information, links, and knowledge base."}
                        </p>
                    </div>

                    <Button
                        variant="outline"
                        onClick={handleExport}
                        disabled={isExporting}
                        className="h-11 rounded-xl whitespace-nowrap w-full sm:w-auto"
                    >
                        {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
                        {t("settings.danger.requestExport") || "Export Data"}
                    </Button>
                </div>
            </div>

            <div className="p-6 sm:p-8 rounded-2xl border border-red-200/60 bg-red-50/50 dark:border-red-900/30 dark:bg-red-950/20">
                <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                    <div>
                        <h4 className="font-medium text-gray-900 dark:text-zinc-100">
                            {t("settings.danger.deleteAccount") || "Delete Account"}
                        </h4>
                        <p className="text-sm text-gray-500 max-w-md mt-1">
                            {t("settings.danger.deleteWarning") || "Once you delete your account, there is no going back. Please be certain."}
                        </p>
                    </div>

                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button variant="destructive" className="h-11 rounded-xl whitespace-nowrap w-full sm:w-auto">
                                <Trash2 className="w-4 h-4 mr-2" />
                                {t("settings.danger.deleteAccount") || "Delete Account"}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-[425px]">
                            <form onSubmit={handleDelete}>
                                <DialogHeader>
                                    <DialogTitle className="text-red-600 flex items-center gap-2">
                                        <AlertTriangle className="w-5 h-5" />
                                        {t("settings.danger.confirmDelete") || "Are you absolutely sure?"}
                                    </DialogTitle>
                                    <DialogDescription className="pt-2">
                                        {t("settings.danger.confirmDesc") || "This action cannot be undone. This will permanently delete your account and remove your data from our servers. Type your password to confirm."}
                                    </DialogDescription>
                                </DialogHeader>

                                <div className="grid gap-4 py-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="password">{t("settings.danger.enterPassword") || "Password"}</Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            required
                                            autoFocus
                                            className="col-span-3"
                                        />
                                    </div>
                                </div>

                                <DialogFooter>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setIsOpen(false)}
                                        disabled={isLoading}
                                    >
                                        {t("public.common.cancel") || "Cancel"}
                                    </Button>
                                    <Button
                                        type="submit"
                                        variant="destructive"
                                        disabled={isLoading || !password}
                                    >
                                        {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                                        {t("settings.danger.deleteBtn") || "Confirm Deletion"}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
            </div>
        </div>
    );
}
