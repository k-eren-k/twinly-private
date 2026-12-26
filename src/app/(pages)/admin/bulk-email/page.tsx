"use client";

import { BulkEmailForm } from "@/components/admin/BulkEmailForm";
import { PageHeader } from "@/components/admin/ui";

export default function BulkEmailPage() {
    return (
        <div className="w-full">
            <PageHeader title="Bulk Email" description="Send newsletters to users who opted into marketing emails." />
            <BulkEmailForm />
        </div>
    );
}
