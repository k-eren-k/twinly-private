"use client";

import { InvoiceTable } from "@/components/dashboard/billing/InvoiceTable";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface InvoicesClientProps {
    invoices: any[];
}

export function InvoicesClient({ invoices }: InvoicesClientProps) {
    const { t } = useLanguage();

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/billing">
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <ArrowLeft className="w-5 h-5" />
                    </Button>
                </Link>
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">{t("billing.invoiceHistory")}</h1>
                    <p className="text-muted-foreground">{t("billing.viewPastInvoices")}</p>
                </div>
            </div>

            <InvoiceTable invoices={invoices} />
        </div>
    );
}

