"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Download, ExternalLink } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLanguage } from "@/components/LanguageProvider";
import { enUS, tr } from "date-fns/locale";

interface Invoice {
    id: string;
    invoiceNumber: string;
    total: number;
    status: string;
    createdAt: Date;
    currency: string;
}

interface InvoiceTableProps {
    invoices: Invoice[];
}

export function InvoiceTable({ invoices }: InvoiceTableProps) {
    const { t, language } = useLanguage();
    const dateLocale = language === "tr" ? tr : enUS;

    return (
        <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
                <CardTitle>{t("billing.invoiceHistory")}</CardTitle>
                <CardDescription>{t("billing.viewPastInvoices")}</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>{t("billing.invoice")}</TableHead>
                            <TableHead>{t("billing.date")}</TableHead>
                            <TableHead>{t("billing.amount")}</TableHead>
                            <TableHead>{t("billing.status")}</TableHead>
                            <TableHead className="text-right">{t("billing.actions")}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {invoices.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                                    {t("billing.noInvoices")}
                                </TableCell>
                            </TableRow>
                        ) : (
                            invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                                    <TableCell>{format(new Date(invoice.createdAt), "MMM d, yyyy", { locale: dateLocale })}</TableCell>
                                    <TableCell>
                                        {(invoice.total / 100).toLocaleString(language === 'tr' ? 'tr-TR' : 'en-US', {
                                            style: "currency",
                                            currency: invoice.currency.toUpperCase(),
                                        })}
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={invoice.status === "paid" ? "default" : "destructive"} className="capitalize">
                                            {invoice.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Link href={`/dashboard/billing/invoices/${invoice.id}`}>
                                            <Button variant="ghost" size="sm" className="gap-2">
                                                <ExternalLink className="w-4 h-4" />
                                                {t("billing.details")}
                                            </Button>
                                        </Link>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

