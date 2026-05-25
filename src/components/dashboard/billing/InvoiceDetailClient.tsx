"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Download, Printer, Share2 } from "lucide-react";
import { format } from "date-fns";
import { enUS, tr } from "date-fns/locale";

interface InvoiceDetailClientProps {
    invoice: any;
    user: any;
}

export function InvoiceDetailClient({ invoice, user }: InvoiceDetailClientProps) {
    const { t, language } = useLanguage();
    const dateLocale = language === "tr" ? tr : enUS;

    if (!invoice) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
                <h1 className="text-2xl font-bold">{t("billing.invoiceNotFound")}</h1>
                <Link href="/dashboard/billing">
                    <Button>{t("billing.returnToBilling")}</Button>
                </Link>
            </div>
        )
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            {/* Header Actions */}
            <div className="flex items-center justify-between print:hidden">
                <Link href="/dashboard/billing">
                    <Button variant="ghost" className="gap-2">
                        <ArrowLeft className="w-4 h-4" />
                        {t("billing.backToBilling")}
                    </Button>
                </Link>
                <div className="flex gap-2">
                    <Button variant="outline" className="gap-2">
                        <Printer className="w-4 h-4" />
                        {t("billing.print")}
                    </Button>
                    <Button className="gap-2">
                        <Download className="w-4 h-4" />
                        {t("billing.downloadPdf")}
                    </Button>
                </div>
            </div>

            {/* Invoice Document */}
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-sm p-8 md:p-12 print:shadow-none print:border-none">
                {/* Invoice Header */}
                <div className="flex justify-between items-start mb-12">
                    <div className="space-y-1">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-zinc-900 to-black dark:from-white dark:to-zinc-200 mb-4 flex items-center justify-center">
                            <span className="font-bold text-white dark:text-black">F</span>
                        </div>
                        <h1 className="text-2xl font-bold">{t("billing.invoice")}</h1>
                        <p className="text-zinc-500">#{invoice.invoiceNumber}</p>
                    </div>
                    <div className="text-right space-y-1 text-sm text-zinc-500">
                        <p className="font-bold text-zinc-900 dark:text-zinc-100 text-lg">Twinly Workspace, Inc.</p>
                        <p>123 AI Boulevard</p>
                        <p>San Francisco, CA 94105</p>
                        <p>United States</p>
                        <p>billing@twinly.inc</p>
                    </div>
                </div>

                {/* Client & Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-12 pb-12 border-b border-zinc-100 dark:border-zinc-800">
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">{t("billing.billTo")}</h3>
                        <p className="font-bold text-zinc-900 dark:text-zinc-100">{user.name}</p>
                        <p className="text-sm text-zinc-500">{user.email}</p>
                    </div>
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">{t("billing.invoiceDetails")}</h3>
                        <div className="space-y-1 text-sm">
                            <div className="flex justify-between">
                                <span className="text-zinc-500">{t("billing.dateIssued")}:</span>
                                <span className="font-medium">{format(new Date(invoice.createdAt), "MMM d, yyyy", { locale: dateLocale })}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-zinc-500">{t("billing.paymentDue")}:</span>
                                <span className="font-medium">{format(new Date(invoice.createdAt), "MMM d, yyyy", { locale: dateLocale })}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-zinc-500">{t("billing.orderId")}:</span>
                                <span className="font-medium text-xs font-mono">{invoice.id.slice(0, 8)}</span>
                            </div>
                        </div>
                    </div>
                    <div>
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-2">{t("billing.paymentMethod")}</h3>
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <div className="w-8 h-5 bg-zinc-200 dark:bg-zinc-800 rounded flex items-center justify-center text-[10px]">VISA</div>
                            <span>**** 4242</span>
                        </div>
                    </div>
                </div>

                {/* Line Items */}
                <div className="mb-12">
                    <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        <div className="col-span-6">{t("billing.itemDescription")}</div>
                        <div className="col-span-2 text-right">{t("billing.quantity")}</div>
                        <div className="col-span-2 text-right">{t("billing.unitPrice")}</div>
                        <div className="col-span-2 text-right">{t("billing.amount")}</div>
                    </div>

                    <div className="space-y-4 md:space-y-0 mt-4">
                        {(() => {
                            let items: any[] = [];
                            try {
                                items = typeof invoice.lineItems === 'string'
                                    ? JSON.parse(invoice.lineItems)
                                    : invoice.lineItems || [];
                            } catch {
                                items = [];
                            }
                            return items.map((item: any, i: number) => (
                                <div key={i} className="grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 py-4 border-b border-zinc-100 dark:border-zinc-800/50 last:border-0 text-sm">
                                    <div className="col-span-6 font-medium">
                                        {item.description}
                                        <div className="md:hidden text-xs text-zinc-500 mt-1">
                                            {t("billing.quantity")}: {item.quantity} x ${(item.unitAmount / 100).toFixed(2)}
                                        </div>
                                    </div>
                                    <div className="hidden md:block col-span-2 text-right text-zinc-500">{item.quantity}</div>
                                    <div className="hidden md:block col-span-2 text-right text-zinc-500">${(item.unitAmount / 100).toFixed(2)}</div>
                                    <div className="flex justify-between md:block col-span-2 text-right font-medium">
                                        <span className="md:hidden text-zinc-500">{t("billing.amount")}</span>
                                        ${(item.amount / 100).toFixed(2)}
                                    </div>
                                </div>
                            ));
                        })()}
                    </div>
                </div>

                {/* Totals */}
                <div className="flex justify-end">
                    <div className="w-full md:w-1/3 space-y-3">
                        <div className="flex justify-between text-sm text-zinc-500">
                            <span>{t("billing.subtotal")}</span>
                            <span>${(invoice.subtotal / 100).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-zinc-500">
                            <span>{t("billing.tax")} (0%)</span>
                            <span>${(invoice.tax / 100).toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-base font-bold text-zinc-900 dark:text-white pt-4 border-t border-zinc-200 dark:border-zinc-800">
                            <span>{t("billing.total")}</span>
                            <span>${(invoice.total / 100).toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="mt-16 pt-8 border-t border-zinc-100 dark:border-zinc-800 text-center text-xs text-zinc-400">
                    <p>{t("billing.thankYou")}</p>
                    <p className="mt-2">Twinly Workspace, Inc. • San Francisco, CA • USA</p>
                </div>
            </div>
        </div>
    );
}

