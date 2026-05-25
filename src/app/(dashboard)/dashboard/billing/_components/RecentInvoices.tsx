import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { InvoiceTable } from "@/components/dashboard/billing/InvoiceTable";
import { useLanguage } from "@/components/LanguageProvider";

export function RecentInvoices({ invoices }: { invoices: any[] }) {
    const { t } = useLanguage();

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">{t("billing.recentInvoices")}</h2>
                <Link href="/dashboard/billing/invoices">
                    <Button variant="ghost" className="gap-2">
                        {t("billing.viewAll")} <ArrowRight className="w-4 h-4" />
                    </Button>
                </Link>
            </div>
            <InvoiceTable invoices={invoices} />
        </div>
    );
}

