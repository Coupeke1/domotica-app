import {Card, CardContent, CardHeader} from "@/components/ui/card.tsx";
import {Skeleton} from "@/components/ui/skeleton.tsx";

export function FiltersPanelSkeleton() {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <Skeleton className="h-6 w-32" />
            </CardHeader>
            <CardContent className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                        <Skeleton className="h-4 w-20" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                ))}
                <div className="flex justify-end pt-2">
                    <Skeleton className="h-10 w-32" />
                </div>
            </CardContent>
        </Card>
    );
}

export function TopLightsCardSkeleton() {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-3">
                        <div className="flex items-center gap-3">
                            <Skeleton className="h-6 w-6 rounded-full" />
                            <Skeleton className="h-4 w-32" />
                        </div>
                        <Skeleton className="h-6 w-12" />
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

export function TempChartCardSkeleton() {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <Skeleton className="h-6 w-64" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-64 w-full" />
            </CardContent>
        </Card>
    );
}

export function RecentActivityCardSkeleton() {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <Skeleton className="h-6 w-40" />
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                        <div key={i} className="flex gap-4">
                            <Skeleton className="h-4 flex-1" />
                            <Skeleton className="h-4 flex-1" />
                            <Skeleton className="h-4 flex-1" />
                            <Skeleton className="h-4 flex-1" />
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    );
}

export function ActivityBarCardSkeleton() {
    return (
        <Card className="w-full">
            <CardHeader className="pb-3">
                <Skeleton className="h-6 w-48" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-72 w-full" />
            </CardContent>
        </Card>
    );
}