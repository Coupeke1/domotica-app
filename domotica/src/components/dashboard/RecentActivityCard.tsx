import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {ScrollArea} from "@/components/ui/scroll-area";
import {Badge} from "@/components/ui/badge";
import {Button} from "@/components/ui/button";
import {Skeleton} from "@/components/ui/skeleton";
import {useNavigate} from "react-router-dom";

interface Activity {
    action: string;
    user: string;
    time: string;
}

interface RecentActivityCardProps {
    activities?: Activity[];
    isLoading?: boolean;
}

export const RecentActivityCard = ({activities, isLoading}: RecentActivityCardProps) => {
    const navigate = useNavigate();
    const goToHistory = () => navigate("/history"); //TODO fix route

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Recente Activiteit</CardTitle>
                <CardDescription>Laatste wijzigingen in het systeem</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
                <ScrollArea className="h-[300px] pr-2">
                    {isLoading ? (
                        <div className="space-y-3">
                            {[...Array(4)].map((_, i) => (
                                <div
                                    key={i}
                                    className="flex items-start gap-3 p-3 border rounded-lg"
                                >
                                    <Skeleton className="w-2 h-2 rounded-full mt-2"/>
                                    <div className="flex-1 space-y-2">
                                        <Skeleton className="h-4 w-full"/>
                                        <div className="flex gap-2">
                                            <Skeleton className="h-3 w-12"/>
                                            <Skeleton className="h-3 w-20"/>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : activities && activities.length > 0 ? (
                        <div className="space-y-3">
                            {activities.map((activity, index) => (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 p-3 border rounded-lg
                                             transition transform hover:-translate-y-0.5 hover:shadow-sm hover:bg-muted/50"
                                >
                                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"/>
                                    <div className="flex-1">
                                        <p className="text-sm">{activity.action}</p>
                                        <div className="flex gap-2 mt-1">
                                            <Badge variant="outline" className="text-xs">{activity.time}</Badge>
                                            <span className="text-xs text-muted-foreground">door {activity.user}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted-foreground text-center py-4">Geen recente activiteit</p>
                    )}
                </ScrollArea>
                <Button
                    variant="outline"
                    className="w-full mt-4 transform transition-all duration-150
                             hover:-translate-y-1 hover:shadow-md
                             active:translate-y-0
                             focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-primary"
                    onClick={goToHistory}
                >
                    Volledige geschiedenis
                </Button>
            </CardContent>
        </Card>
    );
};