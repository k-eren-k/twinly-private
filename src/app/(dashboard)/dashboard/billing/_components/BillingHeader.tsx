import { useLanguage } from "@/components/LanguageProvider";

export function BillingHeader() {
    const { t } = useLanguage();
    return (
        <div>
            <h1 className="text-3xl font-bold tracking-tight mb-2">{t("billing.title")}</h1>
            <p className="text-muted-foreground">{t("billing.description")}</p>
        </div>
    );
}

