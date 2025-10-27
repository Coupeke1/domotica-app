import {Card, CardContent, CardHeader} from "@/components/ui/card.tsx";
import {Skeleton} from "@/components/ui/skeleton.tsx";

export const StatSkeleton = () => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <Skeleton className="h-4 w-24"/>
            <Skeleton className="h-5 w-5 rounded-full"/>
        </CardHeader>
        <CardContent>
            <Skeleton className="h-6 w-12"/>
            <Skeleton className="h-3 w-20 mt-1"/>
        </CardContent>
    </Card>
);
