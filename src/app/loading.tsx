import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
    return (
        <div className="container mx-auto px-4 py-24 max-w-6xl">
            <div className="flex flex-col space-y-8 animate-pulse">
                {/* Header Skeleton */}
                <div className="space-y-4">
                    <Skeleton className="h-12 w-3/4 md:w-1/2" />
                    <Skeleton className="h-6 w-full md:w-2/3" />
                </div>

                {/* Content Skeleton */}
                <div className="space-y-4">
                    <Skeleton className="h-64 w-full rounded-3xl" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <Skeleton className="h-40 w-full rounded-2xl" />
                        <Skeleton className="h-40 w-full rounded-2xl" />
                        <Skeleton className="h-40 w-full rounded-2xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}

