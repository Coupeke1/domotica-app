import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type {LucideIcon} from "lucide-react";

interface StatCardProps {
    label: string;
    value: string;
    icon: LucideIcon;
    color?: string;
    isLoading?: boolean;
}

export const StatCard = ({ label, value, icon: Icon, color, isLoading }: StatCardProps) => {
    return (
        <Card className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
                {isLoading ? (
                    <div className="flex items-center gap-3">
                        <Skeleton className="w-5 h-5" />
                        <div className="space-y-1">
                            <Skeleton className="h-3 w-16" />
                            <Skeleton className="h-6 w-12" />
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 ${color ?? "text-blue-600"}`} />
                        <div>
                            <p className="text-sm text-muted-foreground">{label}</p>
                            <p className="text-2xl font-semibold">{value}</p>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
};
